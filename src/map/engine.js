import gsap from 'gsap'
import { geoOrthographic, geoPath, geoGraticule10, geoDistance } from 'd3-geo'
import { loadGeo, PALAU } from './geo'

export const W = 1280
export const H = 720

// 運鏡一律開啟：不提供關閉，也不受系統「減少動態效果」偏好影響
let motionOn = true

export function setMotion(v) {
  motionOn = v
}

const CAM = {
  globe: { lon: 150, lat: 8, scale: 300 },
  region: { lon: 127.5, lat: 15.5, scale: 1350 },
  land: { lon: 134.5, lat: 7.45, scale: 26000 },
  eez: { lon: 133.2, lat: 6.6, scale: 3300 },
}

const BASE = {
  cx: W / 2, cy: H / 2, alpha: 1, land: 1, grat: 0.5,
  eezLine: 0, eezReveal: 1, eezFill: 0,
  z8020: 0, z50: 0, zCore: 0, zoneLabels: 0,
  france: 0, labels: 0, marker: 0, sway: 0,
}

export const PRESETS = {
  cover: { ...BASE, ...CAM.globe, cx: 890, cy: 395, eezLine: 0.9, eezFill: 0.5, marker: 1, sway: 1, grat: 0.45 },
  globeDim: { ...BASE, ...CAM.globe, alpha: 0.16, eezLine: 0.4, eezFill: 0.2, marker: 0.4, sway: 1, grat: 0.4 },
  eezHero: { ...BASE, ...CAM.eez, cx: 880, cy: 370, grat: 0.12, eezLine: 1, z8020: 1, zoneLabels: 1 },
  eezRedline: { ...BASE, ...CAM.eez, cx: 880, cy: 370, grat: 0.12, eezLine: 1, z50: 1, zCore: 1, zoneLabels: 1 },
  eezDim: { ...BASE, ...CAM.eez, cx: 880, cy: 370, alpha: 0.13, grat: 0.1, eezLine: 0.5, eezFill: 0.15 },
  refsDim: { ...BASE, ...CAM.eez, cx: 880, cy: 370, alpha: 0.06, grat: 0.08, eezLine: 0.3 },
  closing: { ...BASE, ...CAM.globe, scale: 285, alpha: 0.95, eezLine: 0.7, eezFill: 0.4, marker: 1, sway: 1, grat: 0.4 },
}

// S06 的運鏡拆成逐段步驟：每一段都要按一下才前進，方便講者按自己的節奏解說。
const S06_STEPS = [
  {
    to: { alpha: 1, cx: W / 2, cy: H / 2 },
    duration: 0.5,
  },
  {
    to: { ...CAM.region, cy: 340, labels: 1, marker: 0.6 },
    duration: 2.0,
    ease: 'power2.inOut',
  },
  {
    to: { lon: CAM.land.lon, lat: CAM.land.lat, scale: 2200, labels: 0, eezLine: 0 },
    duration: 1.3,
    ease: 'power2.inOut',
  },
  {
    to: { scale: CAM.land.scale, marker: 0 },
    duration: 1.8,
    ease: 'power2.in',
  },
  {
    to: { ...CAM.eez, scale: 3000, cx: 700, cy: 330 },
    duration: 2.0,
    ease: 'power2.inOut',
    also: { eezLine: 1, eezReveal: 1, duration: 1.6, ease: 'power1.inOut' },
  },
  {
    to: { eezFill: 0.35, france: 1 },
    duration: 0.9,
  },
]

export const S06_STEP_COUNT = S06_STEPS.length

export class MapEngine {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.dpr = 0
    this.applyResolution(1)
    this.state = { ...PRESETS.cover }
    this.swayBase = PRESETS.cover.lon
    this.projection = geoOrthographic().precision(0.2)
    this.graticule = geoGraticule10()
    this.geo = null
    this.tl = null
    this.t0 = performance.now()
    this.last = this.t0
    if (import.meta.env.DEV) window.__d3geo = { geoPath, geoGraticule10 }
    if (import.meta.env.DEV) window.__mapEngine = this
    this.hatch = this.makeHatch()
    loadGeo().then((g) => { this.geo = g })
    this.raf = requestAnimationFrame(this.tick)
  }

  applyResolution(stageScale) {
    const factor = Math.min(2, Math.max(1, stageScale * Math.min(window.devicePixelRatio || 1, 1.5)))
    if (Math.abs(factor - this.dpr) < 0.01) return
    this.dpr = factor
    this.canvas.width = Math.round(W * factor)
    this.canvas.height = Math.round(H * factor)
    this.lastSig = null
  }

  setResolution(stageScale) {
    this.applyResolution(stageScale)
  }

  makeHatch() {
    const c = document.createElement('canvas')
    c.width = c.height = 10
    const x = c.getContext('2d')
    x.strokeStyle = 'rgba(255,111,97,0.85)'
    x.lineWidth = 1.6
    x.beginPath()
    x.moveTo(-2, 12); x.lineTo(12, -2)
    x.moveTo(-2, 2); x.lineTo(2, -2)
    x.moveTo(8, 12); x.lineTo(12, 8)
    x.stroke()
    return this.ctx.createPattern(c, 'repeat')
  }

  apply(map) {
    if (!map) return
    if (this.tl) this.tl.kill()
    this.s06Ready = false
    this.s06Tl = null
    const s = this.state
    const d = (v) => (motionOn ? v : 0)
    if (map.seq === 's06') {
      this.setupS06()
      return
    }
    if (map.seq === 's08') {
      gsap.set(s, { z8020: 0, z50: 0, zCore: 0, zoneLabels: 0, eezReveal: 0, eezLine: 0, eezFill: 0, france: 0, sway: 0, labels: 0, marker: 0 })
      const tl = gsap.timeline()
      tl.to(s, { alpha: 1, duration: d(0.3) })
      // 縮放與平移同時進行，一鏡直接到位把帛琉群島放到畫面中央（不顯示 EEZ）
      tl.to(s, {
        lon: CAM.land.lon,
        lat: CAM.land.lat,
        scale: 10000,
        cx: W / 2,
        cy: 382,
        grat: 0,
        duration: d(1.9),
        ease: 'power2.inOut',
      })
      this.tl = tl
      return
    }
    if (map.seq === 's11') {
      gsap.set(s, { z8020: 0, z50: 0, zCore: 0, zoneLabels: 0, eezReveal: 0, eezLine: 0, eezFill: 0, france: 0, sway: 0, labels: 0, marker: 0 })
      const tl = gsap.timeline()
      tl.to(s, { alpha: 1, duration: d(0.3) })
      // 先運鏡：把帛琉群島搬到版面中央偏下（對齊楔形收束點 612, 285）
      tl.to(s, {
        lon: 134.38,
        lat: 7.33,
        scale: 11500,
        cx: 676,
        cy: 420,
        grat: 0,
        duration: d(1.9),
        ease: 'power2.inOut',
      })
      this.tl = tl
      return
    }
    const preset = PRESETS[map.preset]
    if (!preset) return
    this.swayBase = preset.lon
    this.tl = gsap.to(s, { ...preset, duration: d(map.dur ?? 1.4), ease: 'power2.inOut' })
  }

  setupS06() {
    const s = this.state
    // 回到地球視角；第一段只負責淡入與置中，之後每一段都停下來等使用者按一下
    gsap.set(s, {
      ...CAM.globe,
      cx: W / 2,
      cy: H / 2,
      z8020: 0,
      z50: 0,
      zCore: 0,
      zoneLabels: 0,
      eezReveal: 0,
      eezLine: 0,
      eezFill: 0,
      france: 0,
      sway: 0,
      labels: 0,
      marker: 0,
    })
    this.s06Index = 0
    this.s06Ready = true
    this.playS06Step(0)
  }

  playS06Step(i) {
    const step = S06_STEPS[i]
    if (!step) return
    const d = (v) => (motionOn ? v : 0)
    const tl = gsap.timeline({
      onComplete: () => {
        if (this.s06Tl === tl) this.s06Tl = null
        // 卡片要等這一段運鏡結束後才進場
        this.s06OnStepDone?.(i)
      },
    })
    tl.to(this.state, { ...step.to, duration: d(step.duration), ease: step.ease })
    if (step.also) {
      const { duration, ease, ...rest } = step.also
      tl.to(this.state, { ...rest, duration: d(duration), ease }, '<')
    }
    this.s06Tl = tl
    this.tl = tl
  }

  // 回傳 true 表示這次「下一頁」已被地圖吃掉；false 代表所有片段都播完，可以翻到下一頁。
  advanceS06() {
    if (!this.s06Ready) return false
    const active = !!this.s06Tl?.isActive()
    if (active) this.s06Tl.progress(1)
    if (this.s06Index >= S06_STEPS.length - 1) return active
    this.s06Index += 1
    this.playS06Step(this.s06Index)
    return true
  }

  project(lon, lat) {
    const s = this.state
    return this.projection.rotate([-s.lon, -s.lat]).scale(s.scale).translate([s.cx, s.cy])([lon, lat])
  }

  tick = (now) => {
    const dt = Math.min((now - this.last) / 1000, 0.1)
    this.last = now
    const t = (now - this.t0) / 1000
    const s = this.state
    if (s.sway > 0 && (!this.tl || !this.tl.isActive())) {
      if (this.swayT0 == null) this.swayT0 = t
      const st = t - this.swayT0
      const amp = Math.min(1, st / 4)
      s.lon = this.swayBase + 7 * Math.sin(st * 0.09) * amp * s.sway
    } else {
      this.swayT0 = null
    }
    const animated = s.marker > 0.01 || s.sway > 0 || (this.tl && this.tl.isActive())
    const moving = this.tl && this.tl.isActive()
    const sig = `${s.lon},${s.lat},${s.scale},${s.cx},${s.cy},${s.alpha},${s.land},${s.grat},${s.eezLine},${s.eezReveal},${s.eezFill},${s.z8020},${s.z50},${s.zCore},${s.zoneLabels},${s.france},${s.labels}`
    const idleAnim = animated && !moving
    if ((animated || sig !== this.lastSig) && (!idleAnim || now - this.lastDraw >= 32)) {
      this.lastSig = sig
      this.lastDraw = now
      this.render(t)
    }
    this.raf = requestAnimationFrame(this.tick)
  }

  render(t) {
    const { ctx, dpr } = this
    const s = this.state
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)
    if (this.lastAlpha !== s.alpha) {
      this.canvas.style.opacity = s.alpha
      this.lastAlpha = s.alpha
    }

    const proj = this.projection
      .rotate([-s.lon, -s.lat])
      .scale(s.scale)
      .translate([s.cx, s.cy])
    const path = geoPath(proj, ctx)

    // 海洋球體
    const r = Math.max(s.scale, 400)
    const grad = ctx.createRadialGradient(s.cx, s.cy, 0, s.cx, s.cy, r * 1.05)
    grad.addColorStop(0, '#0b2e46')
    grad.addColorStop(0.7, '#061a2b')
    grad.addColorStop(1, '#04121e')
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = grad; ctx.fill()

    // 經緯網
    if (s.grat > 0.01 && s.scale < 2000) {
      ctx.beginPath(); path(this.graticule)
      ctx.strokeStyle = `rgba(127,178,196,${0.14 * s.grat})`
      ctx.lineWidth = 0.5
      ctx.stroke()
    }

    const g = this.geo
    if (g) {
      // 依鏡頭剔除畫面外的國家：正交投影下，離畫面中心超過 viewA 的整塊 feature 不必投影
      const far = Math.max(
        Math.hypot(s.cx, s.cy),
        Math.hypot(W - s.cx, s.cy),
        Math.hypot(s.cx, H - s.cy),
        Math.hypot(W - s.cx, H - s.cy),
      )
      const cam = [s.lon, s.lat]
      const viewA = Math.asin(Math.min(1, (far + 24) / Math.max(s.scale, 1)))
      const visible = (it) => geoDistance(cam, it.c) - it.r <= viewA

      // 陸地（依縮放切換細節層級；深縮放只保留鄰近國家與帛琉）
      if (s.land > 0.01) {
        const set = s.scale > 2500 ? g.nearbyPolys : s.scale < 800 ? g.coarsePolys : g.finePolys
        ctx.beginPath()
        for (const it of set) if (visible(it)) path(it.p)
        ctx.fillStyle = '#0d2839'
        ctx.fill()
        ctx.strokeStyle = 'rgba(63,208,220,0.20)'
        ctx.lineWidth = 0.5
        ctx.stroke()
        if (g.palauLand && s.scale > 2000) {
          ctx.beginPath(); path(g.palauLand)
          ctx.fillStyle = 'rgba(31,163,181,0.9)'
          ctx.fill()
          ctx.strokeStyle = '#3fd0dc'
          ctx.lineWidth = 1
          ctx.stroke()
        }
        // 台灣比照帛琉高亮，隨區域標籤淡入淡出
        if (g.taiwanLand && s.labels > 0.01) {
          ctx.beginPath(); path(g.taiwanLand)
          ctx.fillStyle = `rgba(31,163,181,${0.9 * s.labels})`
          ctx.fill()
          ctx.strokeStyle = `rgba(63,208,220,${s.labels})`
          ctx.lineWidth = 1.2
          ctx.stroke()
        }
      }

      // EEZ 底色
      if (s.eezFill > 0.01) {
        ctx.beginPath(); path(g.eez)
        ctx.fillStyle = `rgba(31,163,181,${0.2 * s.eezFill})`
        ctx.fill()
      }

      // 治理分區（示意）
      const zBase = Math.max(s.z8020, s.z50)
      if (zBase > 0.01 || s.zCore > 0.01) {
        ctx.save()
        ctx.beginPath(); path(g.eez); ctx.clip()
        if (zBase > 0.01) {
          ctx.beginPath(); path(g.eez)
          ctx.fillStyle = `rgba(31,163,181,${0.3 * zBase})`
          ctx.fill()
        }
        const drawCircle = (poly, alpha, fill, stroke) => {
          if (alpha <= 0.01) return
          ctx.beginPath(); path(poly)
          ctx.fillStyle = fill(alpha); ctx.fill()
          ctx.strokeStyle = stroke(alpha); ctx.lineWidth = 1.5
          ctx.stroke()
        }
        drawCircle(g.zones.dfz20, s.z8020,
          (a) => `rgba(192,138,40,${0.5 * a})`, (a) => `rgba(233,180,76,${0.9 * a})`)
        drawCircle(g.zones.dfz50, s.z50,
          (a) => `rgba(192,138,40,${0.5 * a})`, (a) => `rgba(233,180,76,${0.9 * a})`)
        if (s.zCore > 0.01) {
          ctx.beginPath(); path(g.zones.core30)
          ctx.globalAlpha = 0.5 * s.zCore
          ctx.fillStyle = this.hatch; ctx.fill()
          ctx.globalAlpha = 1
          ctx.strokeStyle = `rgba(255,111,97,${0.95 * s.zCore})`
          ctx.lineWidth = 2
          ctx.stroke()
        }
        ctx.restore()
      }

      // EEZ 邊界（一筆畫揭示）
      if (s.eezLine > 0.01) {
        const pts = g.eezOuter.map((p) => proj(p)).filter(Boolean)
        if (pts.length > 2) {
          let L = 0
          for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
          ctx.beginPath()
          ctx.moveTo(pts[0][0], pts[0][1])
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
          ctx.closePath()
          if (s.eezReveal < 0.999) ctx.setLineDash([L * s.eezReveal, L + 2])
          ctx.strokeStyle = `rgba(63,208,220,${0.9 * s.eezLine})`
          ctx.lineWidth = 1.6
          ctx.stroke()
          ctx.setLineDash([])
        }
      }

      // 法國本土面積對比
      if (s.france > 0.01 && g.franceRelocated) {
        ctx.beginPath(); path(g.franceRelocated)
        ctx.setLineDash([6, 5])
        ctx.strokeStyle = `rgba(233,180,76,${0.85 * s.france})`
        ctx.lineWidth = 1.4
        ctx.stroke()
        ctx.setLineDash([])
        const ring = g.franceRelocated.coordinates[0]
        let minY = Infinity, sx = 0, n = 0
        for (const pt of ring) {
          const q = proj(pt)
          if (q) { minY = Math.min(minY, q[1]); sx += q[0]; n++ }
        }
        if (n) this.label('法國本土 551,695 km²', sx / n, minY - 10, `rgba(233,180,76,${s.france})`, 13, 'center')
      }

      // 分區標示
      if (s.zoneLabels > 0.01) {
        const zl = s.zoneLabels
        if (s.z8020 > 0.5) {
          this.geoLabel(proj, [131.4, 10.0], '80% 禁漁保護區', `rgba(63,208,220,${zl})`)
          this.geoLabel(proj, [134.6, 5.2], '20% 國內漁業區', `rgba(233,180,76,${zl})`)
        }
        if (s.z50 > 0.5) {
          this.geoLabel(proj, [134.6, 3.6], '50% 國內漁業區（2024 提案）', `rgba(233,180,76,${zl})`)
        }
        if (s.zCore > 0.5) {
          this.geoLabel(proj, [134.6, 10.7], '≥30% 不可交易核心區', `rgba(255,111,97,${zl})`)
        }
      }

      // 帛琉光點
      if (s.marker > 0.01 && geoDistance([s.lon, s.lat], PALAU) < Math.PI / 2) {
        const p = proj(PALAU)
        if (p) {
          const pulse = 12 + 4 * Math.sin(t * 2.2)
          const glow = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], pulse * 2.2)
          glow.addColorStop(0, `rgba(63,208,220,${0.85 * s.marker})`)
          glow.addColorStop(0.4, `rgba(63,208,220,${0.3 * s.marker})`)
          glow.addColorStop(1, 'rgba(63,208,220,0)')
          ctx.beginPath(); ctx.arc(p[0], p[1], pulse * 2.2, 0, Math.PI * 2)
          ctx.fillStyle = glow; ctx.fill()
          ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(233,244,242,${s.marker})`; ctx.fill()
        }
      }

      // 區域參考標籤
      if (s.labels > 0.01) {
        const refs = [
          { p: [121.2, 23.8], t: '臺灣' },
          { p: [134.6, 7.6], t: '帛琉' },
        ]
        for (const { p, t: txt } of refs) {
          const q = proj(p)
          if (!q || q[0] < -40 || q[0] > W + 40 || q[1] < -40 || q[1] > H + 40) continue
          ctx.beginPath(); ctx.arc(q[0], q[1], 2.4, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(233,244,242,${0.9 * s.labels})`; ctx.fill()
          this.label(txt, q[0] + 9, q[1] + 5, `rgba(233,244,242,${0.92 * s.labels})`, 15)
        }
      }
    }

    // 球體輪廓與光暈
    if (s.scale < 900) {
      ctx.beginPath(); path({ type: 'Sphere' })
      ctx.strokeStyle = 'rgba(63,208,220,0.3)'
      ctx.lineWidth = 1.2
      ctx.shadowColor = 'rgba(63,208,220,0.4)'
      ctx.shadowBlur = 26
      ctx.stroke()
      ctx.shadowBlur = 0
    }
  }

  geoLabel(proj, lonlat, txt, color) {
    const q = proj(lonlat)
    if (q) this.label(txt, q[0], q[1], color, 14, 'center')
  }

  label(txt, x, y, color, size = 14, align = 'left') {
    const { ctx } = this
    ctx.font = `500 ${size}px "Noto Sans TC","Microsoft JhengHei",sans-serif`
    ctx.textAlign = align
    ctx.lineWidth = 3.5
    ctx.strokeStyle = 'rgba(4,18,30,0.85)'
    ctx.strokeText(txt, x, y)
    ctx.fillStyle = color
    ctx.fillText(txt, x, y)
    ctx.textAlign = 'left'
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    if (this.tl) this.tl.kill()
  }
}