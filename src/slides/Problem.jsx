import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { SlideFrame, Card, CardTitle, Footnote } from '../components/ui'
import { HBar, Donut } from '../components/charts'
import { W, S06_STEP_COUNT } from '../map/engine'
import { PALAU } from '../map/geo'
import { isPrintView } from '../deck/printView'

export function S06({ engineRef, registerStep, onNext }) {
  const rootRef = useRef(null)
  const [step, setStep] = useState(0)

  const hideCards = useCallback(() => {
    const cards = rootRef.current?.querySelectorAll('[data-card]')
    if (!cards) return
    gsap.killTweensOf(cards)
    cards.forEach((c) => {
      delete c.dataset.shown
      gsap.set(c, { opacity: 0, y: 18 })
    })
  }, [])

  // 卡片在指定段落「動畫結束後」才進場：第 3 步群島＋陸地面積、第 4 步人口、第 5 步 EEZ
  const revealCards = useCallback((i) => {
    const cards = rootRef.current?.querySelectorAll('[data-card]')
    if (!cards) return
    const show = []
    if (i === 2) show.push(cards[0], cards[1])
    if (i === 3) show.push(cards[2])
    if (i === 4) show.push(cards[3])
    show.forEach((c) => {
      if (c.dataset.shown) return
      c.dataset.shown = '1'
      gsap.to(c, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' })
    })
  }, [])

  const advance = useCallback(() => {
    const eng = engineRef.current
    if (!eng?.advanceS06) return false
    const consumed = eng.advanceS06()
    if (consumed) setStep(eng.s06Index)
    return consumed
  }, [engineRef])

  useLayoutEffect(() => {
    if (isPrintView()) return
    hideCards()
  }, [hideCards])

  useEffect(() => {
    if (isPrintView()) return
    return registerStep?.(advance)
  }, [advance, registerStep])

  useEffect(() => {
    if (isPrintView()) return
    const eng = engineRef.current
    if (!eng) return
    const onDone = (i) => revealCards(i)
    eng.s06OnStepDone = onDone
    return () => {
      if (eng.s06OnStepDone === onDone) eng.s06OnStepDone = null
    }
  }, [engineRef, revealCards])

  const replay = () => {
    hideCards()
    setStep(0)
    engineRef.current?.apply({ seq: 's06' })
  }

  const onSlideClick = (e) => {
    if (e.target.closest('button')) return
    if (!engineRef.current?.s06Ready) return
    // 最後一段播完後，再點畫面就翻到下一頁
    if (!advance()) onNext?.()
  }

  return (
    <div ref={rootRef} onClick={onSlideClick} className="relative h-full px-16 pt-12 pb-14">
      <header data-anim className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-[38px] font-bold text-ink">國家概況：小島嶼、大海洋</h2>
        </div>
        {!isPrintView() && (
          <div className="mt-1 flex items-center gap-2">
            <span className="num rounded-full border border-faint/25 px-3 py-1.5 text-[11.5px] text-muted">
              {step + 1} / {S06_STEP_COUNT}
            </span>
            {step < S06_STEP_COUNT - 1 && (
              <button
                onClick={advance}
                className="rounded-full border border-lagoon/40 px-4 py-1.5 text-[12.5px] text-lagoon transition-colors hover:bg-lagoon/10"
              >
                下一步 ▸
              </button>
            )}
            <button
              onClick={replay}
              className="rounded-full border border-faint/30 px-4 py-1.5 text-[12.5px] text-muted transition-colors hover:border-lagoon/60 hover:text-lagoon"
            >
              ↻ 重播運鏡
            </button>
          </div>
        )}
      </header>

      <div className="absolute inset-x-16 bottom-12 grid grid-cols-4 gap-3">
        <Card data-card className="!p-4">
          <CardTitle color="#8fb0bc">西太平洋</CardTitle>
          <div className="num font-display text-[24px] font-bold text-ink">340 島・16 州</div>
          <div className="mt-1 text-[12px] text-muted">菲律賓東方，台灣的東南方</div>
        </Card>
        <Card data-card className="!p-4">
          <CardTitle color="#8fb0bc">陸地面積</CardTitle>
          <div className="num font-display text-[24px] font-bold text-ink">466 km²</div>
          <div className="mt-1 text-[12px] text-muted">≈ 1.7 個台北市（272 km²）</div>
        </Card>
        <Card data-card className="!p-4">
          <CardTitle color="#8fb0bc">人口（2020）</CardTitle>
          <div className="num font-display text-[24px] font-bold text-ink">17,614 人</div>
          <div className="mt-1 text-[12px] text-muted">≈ 一所大學的規模</div>
        </Card>
        <Card data-card accent="#3fd0dc" className="!p-4">
          <CardTitle>專屬經濟海域 EEZ</CardTitle>
          <div className="num font-display text-[24px] font-bold text-lagoon">629,000 km²</div>
          <div className="mt-1 text-[12px] text-muted">陸地的 1,350 倍・比法國本土還大</div>
        </Card>
      </div>
    </div>
  )
}

const HISTORY = [
  { y: '殖民以前', t: 'bul 傳統休漁', d: '魚群變少，長老下令暫停捕撈，讓大海喘息', c: '#6fcf97' },
  { y: '2003', t: 'PAN 社區保護區網絡', d: '由村莊社區自主管理的近岸保護區', c: '#6fcf97' },
  { y: '2009', t: '全球第一個鯊魚保護區', d: '全面禁止鯊魚捕撈', c: '#3fd0dc' },
  { y: '2015', t: 'PNMS 立法：80% 禁漁', d: '《國家海洋保護區法》把八成 EEZ 劃為完全禁漁區', c: '#3fd0dc', tag: '關鍵立法', bg: 'bg-lagoon/[0.07]' },
  { y: '2020', t: '禁漁區全面生效', d: '全球讚譽的壯舉正式上路', c: '#3fd0dc' },
  { y: '2024', t: '修法提案：縮至 50%', d: '疫情與財政風暴後，政府提案退縮，引爆全國激辯', c: '#ff6f61', tag: '轉折', bg: 'bg-coral/[0.06]' },
]

export function S07() {
  return (
    <SlideFrame section="problem" title="問題的歷史：從傳統休漁到 80% 禁漁立法">
      <div className="flex h-full flex-col justify-center">
        <div className="flex w-[520px] flex-col">
          {HISTORY.map((h, i) => (
            <div
              key={h.y}
              data-anim
              className={`relative flex gap-4 ${h.bg ? `py-2.5 ${i < HISTORY.length - 1 ? 'mb-4' : ''}` : i < HISTORY.length - 1 ? 'pb-4' : ''}`}
            >
              {h.bg && <span className={`pointer-events-none absolute inset-y-0 -left-3 -right-3 rounded-xl ${h.bg}`} />}
              {i < HISTORY.length - 1 && (
                <span
                  className="absolute w-px bg-faint/25"
                  style={{ left: '124.5px', top: h.bg ? '32px' : '22px', bottom: '-20px' }}
                />
              )}
              <span className="num w-[104px] shrink-0 text-right font-display text-[19px] font-semibold leading-snug" style={{ color: h.c }}>
                {h.y}
              </span>
              <span className="relative mt-[7px] h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: h.c }} />
              <div className="flex-1">
                <div className="flex items-baseline gap-2.5">
                  <span className={`font-medium text-ink ${h.tag ? 'text-[18px]' : 'text-[16.5px]'}`}>{h.t}</span>
                  {h.tag && (
                    <span
                      className="rounded-full px-2 py-[1px] text-[11px]"
                      style={{ color: h.c, background: `${h.c}1a`, border: `1px solid ${h.c}44` }}
                    >
                      {h.tag}
                    </span>
                  )}
                </div>
                <div className="mt-1 text-[13px] leading-relaxed text-muted">{h.d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SlideFrame>
  )
}

function Icon({ d, color, size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {d}
    </svg>
  )
}

const PRESSURES = [
  {
    t: '外礁水溫上升', s: '+0.2–0.3°C／10 年', d: '氣候變遷直接加熱珊瑚的家', c: '#ff6f61',
    icon: <><path d="M12 3v10" /><circle cx="12" cy="17" r="4" /><path d="M12 13v4" /></>,
  },
  {
    t: '珊瑚嚴重白化', s: '2023–25 全球熱浪', d: '魚群失去棲地，潛水觀光受創', c: '#ff6f61',
    icon: <><path d="M12 21V9" /><path d="M12 9 7 4M12 9l5-5M12 14l-4-3M12 14l4-3" /></>,
  },
  {
    t: '海平面上升', s: '低窪農田・海岸設施', d: '鹹水入侵，威脅生存空間', c: '#ff6f61',
    icon: <><path d="M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0" /><path d="M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0" /><path d="M12 3v6m0-6-3 3m3-3 3 3" /></>,
  },
  {
    t: '非法捕魚', s: '關閉 AIS 定位偷捕', d: '遠洋盜漁船在 EEZ 邊界出沒', c: '#e9b44c',
    icon: <><path d="M4 15h16l-2 5H6z" /><path d="M12 15V5m0 0 6 6H6z" /></>,
  },
  {
    t: '微塑膠入侵', s: '隨洋流漂入原始沙灘', d: '看似純淨的海，並不純淨', c: '#e9b44c',
    icon: <><circle cx="7" cy="8" r="1.4" /><circle cx="15" cy="6" r="1.1" /><circle cx="17" cy="13" r="1.5" /><circle cx="9" cy="15" r="1.2" /><circle cx="13" cy="19" r="1" /></>,
  },
]

// 弧形夾擊圖：五個壓力沿以群島為圓心的弧線排開（左三項氣候、右兩項人為），箭頭由弧線射向中央
const S08_CX = 576
const S08_CY = 262
const S08_STOP = 152
const S08_R_ARC = 350
const S08_NODE_W = 210

const s08Polar = (deg) => {
  const r = (deg * Math.PI) / 180
  return { x: S08_CX + S08_R_ARC * Math.cos(r), y: S08_CY + S08_R_ARC * Math.sin(r) }
}

const S08_LEFT = [
  { ...PRESSURES[0], ...s08Polar(212) },
  { ...PRESSURES[1], ...s08Polar(180) },
  { ...PRESSURES[2], ...s08Polar(148) },
]
const S08_RIGHT = [
  { ...PRESSURES[3], ...s08Polar(328) },
  { ...PRESSURES[4], ...s08Polar(32) },
]

// 箭頭起點在弧線上（節點內緣），終點停在距群島中心 152px 處，永不壓到陸地
const S08_ARROWS = [...S08_LEFT, ...S08_RIGHT].map((a) => {
  const dx = S08_CX - a.x
  const dy = S08_CY - a.y
  const len = Math.hypot(dx, dy)
  const ux = dx / len
  const uy = dy / len
  return { ...a, sx: a.x, sy: a.y, x2: S08_CX - ux * S08_STOP, y2: S08_CY - uy * S08_STOP }
})

export function S08({ engineRef }) {
  const rootRef = useRef(null)
  const glowRef = useRef(null)

  useEffect(() => {
    if (isPrintView()) return
    const root = rootRef.current
    if (!root) return
    const nodes = root.querySelectorAll('[data-s08-node]')
    const arrows = root.querySelectorAll('[data-s08-arrow]')

    gsap.set([...nodes, ...arrows], { opacity: 0 })
    // 等運鏡把帛琉推到畫面中央（0.3s 淡入 + 1.9s 同時縮放平移）結束後，壓力才依序浮現
    const tl = gsap.timeline({ delay: 2.15, defaults: { ease: 'power2.out' } })
    nodes.forEach((n, i) => {
      tl.fromTo(n, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, '>-0.15')
      if (arrows[i]) tl.fromTo(arrows[i], { opacity: 0 }, { opacity: 1, duration: 0.4 }, '<0.05')
    })

    if (import.meta.env.DEV) window.__s08 = { tl }

    return () => tl.kill()
  }, [])

  // 光暈跟著運鏡：每幀把帛琉的投影位置換算回投影片座標
  useEffect(() => {
    const eng = engineRef?.current
    const root = rootRef.current
    const glow = glowRef.current
    if (!eng || !root || !glow) return
    const canvas = eng.canvas
    const measure = () => {
      const cr = canvas.getBoundingClientRect()
      const rr = root.getBoundingClientRect()
      const k = cr.width / W || 1
      return { ox: (rr.left - cr.left) / k, oy: (rr.top - cr.top) / k }
    }
    let off = measure()
    const onResize = () => { off = measure() }
    window.addEventListener('resize', onResize)
    let raf
    const loop = () => {
      const p = eng.project(PALAU[0], PALAU[1])
      if (p) glow.style.transform = `translate(${p[0] - off.ox - 170}px, ${p[1] - off.oy - 170}px)`
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [engineRef])

  return (
    <SlideFrame section="problem" title="環境層面：五重壓力夾擊同一片海洋">
      <div ref={rootRef} className="relative h-full">
        <svg className="absolute inset-0" width="1152" height="545" viewBox="0 0 1152 545" fill="none">
          <defs>
            {S08_ARROWS.map((a, i) => (
              <linearGradient
                key={`g${i}`}
                id={`s08-g${i}`}
                gradientUnits="userSpaceOnUse"
                x1={a.sx}
                y1={a.sy}
                x2={a.x2}
                y2={a.y2}
              >
                <stop offset="0" stopColor={a.c} stopOpacity="0" />
                <stop offset="0.5" stopColor={a.c} stopOpacity="0.4" />
                <stop offset="1" stopColor={a.c} stopOpacity="0.95" />
              </linearGradient>
            ))}
            {S08_ARROWS.map((a, i) => (
              <marker
                key={`m${i}`}
                id={`s08-m${i}`}
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M0 0 10 5 0 10z" fill={a.c} fillOpacity="0.95" />
              </marker>
            ))}
          </defs>
          {S08_ARROWS.map((a, i) => (
            <line
              key={a.t}
              data-s08-arrow
              x1={a.sx}
              y1={a.sy}
              x2={a.x2}
              y2={a.y2}
              stroke={`url(#s08-g${i})`}
              strokeWidth="1.8"
              markerEnd={`url(#s08-m${i})`}
            />
          ))}
        </svg>

        {/* 光暈，跟著運鏡鎖定帛琉群島 */}
        <div
          ref={glowRef}
          data-s08-glow
          className="pointer-events-none absolute left-0 top-0 rounded-full"
          style={{
            width: 340,
            height: 340,
            transform: `translate(${S08_CX - 170}px, ${S08_CY - 170}px)`,
            background: 'radial-gradient(circle, rgba(63,208,220,0.14) 0%, rgba(63,208,220,0.05) 45%, rgba(63,208,220,0) 70%)',
          }}
        />

        {/* 弧形左側：氣候變遷（圖示貼齊箭頭起點） */}
        {S08_LEFT.map((n) => (
          <div
            key={n.t}
            className="absolute -translate-y-1/2"
            style={{ left: n.x - S08_NODE_W, top: n.y, width: S08_NODE_W }}
          >
            <div data-s08-node title={n.d} className="flex items-center justify-end gap-3.5">
              <div>
                <div className="text-[19px] font-semibold leading-tight text-ink">{n.t}</div>
                <div className="num mt-1 text-[13.5px] font-semibold" style={{ color: n.c }}>{n.s}</div>
              </div>
              <span
                className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl border"
                style={{ borderColor: `${n.c}33`, background: `${n.c}0d` }}
              >
                <Icon d={n.icon} color={n.c} size={28} />
              </span>
            </div>
          </div>
        ))}

        {/* 弧形右側：人為因素（圖示貼齊箭頭起點） */}
        {S08_RIGHT.map((n) => (
          <div
            key={n.t}
            className="absolute -translate-y-1/2"
            style={{ left: n.x, top: n.y, width: S08_NODE_W }}
          >
            <div data-s08-node title={n.d} className="flex items-center gap-3.5">
              <span
                className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl border"
                style={{ borderColor: `${n.c}33`, background: `${n.c}0d` }}
              >
                <Icon d={n.icon} color={n.c} size={28} />
              </span>
              <div>
                <div className="text-[19px] font-semibold leading-tight text-ink">{n.t}</div>
                <div className="num mt-1 text-[13.5px] font-semibold" style={{ color: n.c }}>{n.s}</div>
              </div>
            </div>
          </div>
        ))}

        <div data-anim className="absolute bottom-0 left-0">
          <Footnote>資料：帛琉第三次國家通訊（2024）、Coral Reef Research Foundation、PICRC。</Footnote>
        </div>
      </div>
    </SlideFrame>
  )
}

export function S09() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (isPrintView()) return
    const root = rootRef.current
    if (!root) return
    const bars = root.querySelectorAll('[data-s09-bar]')
    const fill = root.querySelector('[data-s09-fill]')
    const drop = root.querySelector('[data-s09-drop]')

    gsap.set(bars, { scaleY: 0, transformOrigin: '50% 100%' })
    gsap.set(fill, { scaleX: 0, transformOrigin: '0% 50%' })
    const tl = gsap.timeline({ delay: 0.25, defaults: { ease: 'power3.out' } })
    tl.to(bars, { scaleY: 1, duration: 0.7, stagger: 0.12 })
      .to(fill, { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, '-=0.4')
      .fromTo(drop, { opacity: 0 }, { opacity: 1, duration: 0.45 }, '-=0.55')

    if (import.meta.env.DEV) window.__s09 = { tl }
    return () => tl.kill()
  }, [])

  return (
    <SlideFrame section="problem" title="經濟層面：觀光一柱擎天，漁業缺口難補">
      <div ref={rootRef} className="relative h-full">
        {/* 共同基準線：左、中兩組柱狀圖立在同一條地上 */}
        <div className="absolute h-px bg-[#7fb2c4]/25" style={{ left: 0, top: 452, width: 752 }} />

        {/* 面板標題 */}
        <div data-anim className="absolute left-0 top-3 text-[13px] tracking-[0.16em] text-ink">一根柱子撐起的經濟</div>
        <div data-anim className="absolute top-3 text-[13px] tracking-[0.16em] text-ink" style={{ left: 330 }}>疫情：經濟心臟驟停</div>
        <div data-anim className="absolute top-3 text-[13px] tracking-[0.16em] text-ink" style={{ left: 776 }}>禁漁的財政代價</div>

        {/* 左：一柱擎天——整座經濟靠一根觀光柱撐起 */}
        <div
          data-s09-bar
          className="absolute rounded-t-[10px]"
          style={{ left: 56, top: 152, width: 72, height: 300, background: 'linear-gradient(180deg, rgba(63,208,220,0.9) 0%, rgba(63,208,220,0.3) 100%)' }}
        />
        <div
          data-s09-bar
          className="absolute rounded-t-[10px]"
          style={{ left: 164, top: 367, width: 64, height: 85, background: 'linear-gradient(180deg, rgba(255,111,97,0.9) 0%, rgba(255,111,97,0.3) 100%)' }}
        />

        <div data-anim className="absolute text-center" style={{ left: 32, top: 64, width: 120 }}>
          <div className="num font-display text-[46px] font-bold leading-none text-lagoon">78%</div>
          <div className="mt-1.5 text-[12px] text-lagoon/70">觀光占 GDP</div>
        </div>
        <div data-anim className="num absolute text-center text-[18px] font-semibold text-coral" style={{ left: 136, top: 332, width: 120 }}>22%</div>

        <div data-anim className="absolute text-center text-[12.5px] text-coral" style={{ left: 32, top: 462, width: 120 }}>觀光</div>
        <div data-anim className="absolute text-center text-[12.5px] text-lagoon/70" style={{ left: 136, top: 462, width: 120 }}>其他</div>

        {/* 中：疫情斷崖——兩根旅客柱與落差線 */}
        <div
          data-s09-bar
          className="absolute rounded-t-[10px]"
          style={{ left: 376, top: 154, width: 76, height: 298, background: 'linear-gradient(180deg, rgba(63,208,220,0.9) 0%, rgba(63,208,220,0.22) 100%)' }}
        />
        <div
          data-s09-bar
          className="absolute rounded-t-[10px]"
          style={{ left: 520, top: 440, width: 76, height: 12, background: 'linear-gradient(180deg, rgba(255,111,97,0.95) 0%, rgba(255,111,97,0.55) 100%)' }}
        />

        <div data-anim className="num absolute text-center text-[18px] font-semibold text-lagoon" style={{ left: 359, top: 120, width: 110 }}>89,379</div>
        <div data-anim className="num absolute text-[15px] font-semibold text-coral" style={{ left: 610, top: 424 }}>3,421</div>
        <div data-anim className="absolute text-center text-[12.5px] text-muted" style={{ left: 359, top: 462, width: 110 }}>2019</div>
        <div data-anim className="absolute text-center text-[12.5px] text-coral/90" style={{ left: 503, top: 462, width: 110 }}>2021</div>

        {/* 落差線：從 2019 柱頂水平拉出，穿過 −96%，垂直指向 2021 柱 */}
        <div data-s09-drop className="pointer-events-none absolute inset-0">
          <svg className="absolute" style={{ left: 376, top: 0 }} width="260" height="452" fill="none">
            <defs>
              <marker id="s09-drop-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 10 5 0 10z" fill="#ff6f61" />
              </marker>
            </defs>
            <path d="M 82 158 H 182 V 236" stroke="#ff6f61" strokeOpacity="0.7" strokeWidth="1.6" strokeDasharray="5 5" />
            <path d="M 182 300 V 430" stroke="#ff6f61" strokeOpacity="0.7" strokeWidth="1.6" strokeDasharray="5 5" markerEnd="url(#s09-drop-arrow)" />
          </svg>
          <div className="absolute text-center" style={{ left: 478, top: 232, width: 160 }}>
            <div className="num font-display text-[40px] font-bold leading-none text-coral">−96%</div>
            <div className="mt-1 text-[11.5px] tracking-wide text-faint">旅客量</div>
          </div>
        </div>

        {/* 面板之間的流向 */}
        <div data-anim className="absolute" style={{ left: 303, top: 288 }}>
          <svg width="26" height="20" viewBox="0 0 26 20" fill="none">
            <path d="M2 10h20m0 0-7-7m7 7-7 7" stroke="#7fb2c4" strokeOpacity="0.5" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div data-anim className="absolute" style={{ left: 694, top: 288 }}>
          <svg width="26" height="20" viewBox="0 0 26 20" fill="none">
            <path d="M2 10h20m0 0-7-7m7 7-7 7" stroke="#7fb2c4" strokeOpacity="0.5" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* 右：財政缺口 */}
        <div data-anim className="absolute" style={{ left: 776, top: 152 }}>
          <div className="text-[13px] text-muted">漁業執照與出口稅收消失</div>
          <div className="mt-2.5 flex items-end gap-2.5">
            <span className="num font-display text-[52px] font-bold leading-none text-lagoon">−260 萬</span>
            <span className="pb-2 text-[14px] text-muted">美元／年</span>
          </div>
        </div>

        <div data-anim className="absolute" style={{ left: 776, top: 344, width: 344 }}>
          <div className="text-[13px] text-muted">缺漁港與冷鏈，本土遠洋捕撈補不上缺口</div>
          <div className="mt-3 flex items-end justify-between gap-4">
            <span className="num font-display text-[38px] font-bold leading-none text-ink">
              12 <span className="text-[16px] font-medium text-muted">公噸</span>
            </span>
            <span className="pb-1 text-[12.5px] text-faint">目標 45 公噸／月</span>
          </div>
          <div className="relative mt-4 h-[16px] rounded-full bg-surface2/60">
            <div
              data-s09-fill
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ width: '26.7%', background: 'linear-gradient(90deg, #1fa3b5, #3fd0dc)', boxShadow: '0 0 24px -6px rgba(63,208,220,0.55)' }}
            />
          </div>
          <div className="relative mt-1.5 h-[30px]">
            <span className="absolute top-0 h-[13px] w-px bg-coral/50" style={{ left: '26.7%' }} />
            <span className="absolute right-0 top-0 h-[13px] w-px bg-coral/50" />
            <span className="absolute top-0 border-t border-coral/50" style={{ left: '26.7%', right: 0 }} />
            <span className="absolute text-center text-[12.5px] font-medium text-coral" style={{ left: '26.7%', right: 0, top: 11 }}>缺口 33 公噸／月</span>
          </div>
        </div>
      </div>
    </SlideFrame>
  )
}

function ArrowHead({ x, y, dx, dy, c, attr = 'data-s10-head', size = 7 }) {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const half = size * 0.63
  const bx = x - ux * size
  const by = y - uy * size
  const px = -uy * half
  const py = ux * half
  return (
    <path
      {...{ [attr]: true }}
      d={`M ${x} ${y} L ${bx + px} ${by + py} L ${bx - px} ${by - py} Z`}
      fill={c}
      fillOpacity="0.95"
    />
  )
}

const S10_NODES = [
  { x: 230, y: 348, t: '80% 禁漁上路', c: '#3fd0dc', icon: 0 },
  { x: 576, y: 348, t: '鮪魚變少・價格飆漲', c: '#e9b44c', icon: 1 },
  { x: 922, y: 348, t: '家庭改抓近岸礁魚', c: '#ff6f61', icon: 2 },
]

function ChainIcon({ i, c }) {
  if (i === 0)
    return (
      <g stroke={c} strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 34c8-11 26-12 36-2-10 10-28 11-36 2z" />
        <path d="M14 34 6 27.5v13z" />
        <circle cx="42" cy="30.5" r="1.5" fill={c} stroke="none" />
        <path d="M10 17 54 51" />
      </g>
    )
  if (i === 1)
    return (
      <g stroke={c} strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 50 26 36l8 8 18-24" />
        <path d="M52 20l-2.6 9.7M52 20l-9.7 2.6" />
      </g>
    )
  return (
    <g stroke={c} strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M32 6C17.6 6 8 15.8 8 28.6c0 8.8 4.4 14.8 10.8 18V52a4 4 0 0 0 4 4h18.4a4 4 0 0 0 4-4v-5.4C51.6 43.4 56 37.4 56 28.6 56 15.8 46.4 6 32 6Z" />
      <circle cx="23" cy="29" r="5.5" fill={c} stroke="none" />
      <circle cx="41" cy="29" r="5.5" fill={c} stroke="none" />
      <path d="M32 37l-3.4 5.4h6.8z" fill={c} stroke="none" />
      <path d="M27 56v-7M32 56v-7M37 56v-7" />
    </g>
  )
}

function ChainDiagram() {
  // 單向因果鏈：禁漁 → 鮪魚變少變貴 → 家庭改抓礁魚；三段漸層色表示遞進
  const arcs = [
    { d: 'M 356 341 L 424 341', stroke: 'url(#s10-a1)', c: '#e9b44c', w: 2.4, x: 428, y: 341, dx: 1, dy: 0 },
    { d: 'M 724 341 L 792 341', stroke: 'url(#s10-a2)', c: '#ff6f61', w: 2.4, x: 796, y: 341, dx: 1, dy: 0 },
  ]
  return (
    <svg width="1152" height="546" viewBox="0 0 1152 546" fill="none">
      <defs>
        <linearGradient id="s10-a1" gradientUnits="userSpaceOnUse" x1="356" y1="341" x2="428" y2="341">
          <stop offset="0" stopColor="#3fd0dc" stopOpacity="0.55" />
          <stop offset="1" stopColor="#e9b44c" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="s10-a2" gradientUnits="userSpaceOnUse" x1="724" y1="341" x2="792" y2="341">
          <stop offset="0" stopColor="#e9b44c" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff6f61" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {arcs.map((a, i) => (
        <path
          key={i}
          data-s10-arc
          d={a.d}
          stroke={a.stroke}
          strokeWidth={a.w}
          strokeOpacity={0.85}
          strokeLinecap="round"
        />
      ))}
      {arcs.map((a, i) => (
        <ArrowHead key={`h${i}`} {...a} />
      ))}

      {S10_NODES.map((n) => (
        <g key={n.t} data-s10-node>
          <g transform={`translate(${n.x} 235) scale(1.9) translate(-32 -32)`}>
            <ChainIcon i={n.icon} c={n.c} />
          </g>
          <text x={n.x} y={n.y} textAnchor="middle" fill={n.c} fontSize="21" letterSpacing="0.5">{n.t}</text>
        </g>
      ))}
    </svg>
  )
}

export function S10() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (isPrintView()) return
    const root = rootRef.current
    if (!root) return
    const arcs = [...root.querySelectorAll('[data-s10-arc]')]
    const heads = [...root.querySelectorAll('[data-s10-head]')]
    const nodes = [...root.querySelectorAll('[data-s10-node]')]

    gsap.set(nodes, { opacity: 0, y: 8 })
    gsap.set(heads, { opacity: 0 })
    arcs.forEach((a) => {
      const len = a.getTotalLength()
      gsap.set(a, { strokeDasharray: len, strokeDashoffset: len })
    })

    const d = (v) => ({ opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', ...v })
    const tl = gsap.timeline({ delay: 0.3, defaults: { ease: 'power2.out' } })
    tl.to(nodes[0], d(), 0.4)
      .to(arcs[0], { strokeDashoffset: 0, duration: 0.35, ease: 'power2.inOut' }, 1.0)
      .to(heads[0], { opacity: 1, duration: 0.18 }, 1.22)
      .to(nodes[1], d(), 1.25)
      .to(arcs[1], { strokeDashoffset: 0, duration: 0.35, ease: 'power2.inOut' }, 1.55)
      .to(heads[1], { opacity: 1, duration: 0.18 }, 1.77)
      .to(nodes[2], d(), 1.8)
      .to(arcs[2], { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 2.35)
      .to(heads[2], { opacity: 1, duration: 0.2 }, 3.15)

    if (import.meta.env.DEV) window.__s10 = { tl }
    return () => tl.kill()
  }, [])

  return (
    <SlideFrame section="problem" title="社會層面：保護了遠洋，壓力卻回到餐桌">
      <div ref={rootRef} className="h-full">
        <ChainDiagram />
      </div>
    </SlideFrame>
  )
}

const S11_CX = 612
const S11_CY = 300
const S11_ANGLES = [-90, 150, 30]

// 三片楔形：從畫面外緣向中央收的板子，內緣留一小段距離給島
function wedgePath(deg, r0 = 116, r1 = 900, half = 30) {
  const a0 = ((deg - half) * Math.PI) / 180
  const a1 = ((deg + half) * Math.PI) / 180
  const pt = (r, a) => [S11_CX + r * Math.cos(a), S11_CY + r * Math.sin(a)]
  const [ax, ay] = pt(r0, a0)
  const [bx, by] = pt(r0, a1)
  const [cx, cy] = pt(r1, a1)
  const [dx, dy] = pt(r1, a0)
  return `M ${ax} ${ay} L ${dx} ${dy} L ${cx} ${cy} L ${bx} ${by} Z`
}

export function S11({ engineRef }) {
  const rootRef = useRef(null)

  useEffect(() => {
    if (isPrintView()) return
    const root = rootRef.current
    if (!root) return
    const wedges = [...root.querySelectorAll('[data-s11-wedge]')]
    const labels = [...root.querySelectorAll('[data-s11-label]')]
    const eng = engineRef?.current

    // 三個標籤各自從所屬楔形的方向滑進來，夾緊時再被往內壓一下
    const labelIn = [
      { x: 0, y: -26 },
      { x: -70, y: 0 },
      { x: 70, y: 0 },
    ]
    const labelClamp = [
      { x: 0, y: 20 },
      { x: 18, y: 0 },
      { x: -18, y: 0 },
    ]
    labels.forEach((el, i) => gsap.set(el, { ...labelIn[i], opacity: 0, scale: 1.08 }))

    // 等運鏡把帛琉群島推到中央（0.3s 淡入 + 1.9s 縮放平移）後，三面才開始收
    const tl = gsap.timeline({ delay: 2.05, defaults: { ease: 'power2.out' } })
    labels.forEach((el, i) => {
      tl.to(el, { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.85, ease: 'power3.out' }, i * 0.08)
    })
    wedges.forEach((w, i) => {
      const a = (S11_ANGLES[i] * Math.PI) / 180
      const dx = Math.cos(a)
      const dy = Math.sin(a)
      gsap.set(w, { x: dx * 300, y: dy * 300, opacity: 0 })
      tl.to(w, { x: 0, y: 0, opacity: 1, duration: 1.5, ease: 'power3.out' }, 0.05 + i * 0.06)
        // 到位後再往內壓 30px、彈回，像三塊板子用力夾緊一下
        .to(w, { x: dx * 30, y: dy * 30, duration: 0.38, ease: 'power2.in' }, 1.7 + i * 0.02)
        .to(w, { x: 0, y: 0, duration: 0.7, ease: 'back.out(2)' }, 2.08 + i * 0.02)
    })
    labels.forEach((el, i) => {
      tl.to(el, { ...labelClamp[i], duration: 0.38, ease: 'power2.in' }, 1.7)
        .to(el, { x: 0, y: 0, duration: 0.7, ease: 'back.out(2)' }, 2.08)
    })
    if (eng) {
      // 夾緊的同一拍，地圖大幅縮進去再彈回來
      tl.to(eng.state, { scale: 10350, duration: 0.38, ease: 'power2.in' }, 1.7)
        .to(eng.state, { scale: 11500, duration: 0.9, ease: 'back.out(1.8)' }, 2.08)
    }

    if (import.meta.env.DEV) window.__s11 = { tl }
    return () => tl.kill()
  }, [engineRef])

  return (
    <SlideFrame section="problem" title="政治層面：中央、十六州與大國角力的夾縫">
      <div ref={rootRef} className="relative h-full">
        <svg className="absolute inset-0" width="1152" height="546" viewBox="0 0 1152 546" fill="none">
          <defs>
            <radialGradient id="s11-fade" gradientUnits="userSpaceOnUse" cx={S11_CX} cy={S11_CY} r="640">
              <stop offset="0" stopColor="#ff6f61" stopOpacity="0.16" />
              <stop offset="0.45" stopColor="#ff6f61" stopOpacity="0.09" />
              <stop offset="1" stopColor="#ff6f61" stopOpacity="0.05" />
            </radialGradient>
          </defs>
          {S11_ANGLES.map((deg) => (
            <path
              key={deg}
              data-s11-wedge
              d={wedgePath(deg)}
              fill="url(#s11-fade)"
              stroke="#ff6f61"
              strokeOpacity="0.26"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          ))}
        </svg>

        {/* 三股力量：一句事實、一句重點 */}
        <div data-s11-label className="absolute left-[612px] top-8 w-[460px] -translate-x-1/2 text-center">
          <div className="text-[12.5px] leading-relaxed text-muted">16州政府、傳統領袖與婦女領袖會議</div>
          <div className="mt-1.5 font-display text-[32px] font-bold leading-tight text-coral">實質話語權</div>
        </div>

        <div data-s11-label className="absolute left-[120px] top-[350px] w-[340px] text-right">
          <div className="text-[12.5px] leading-relaxed text-muted">台灣少數邦交國與美國的戰略夥伴</div>
          <div className="mt-1.5 font-display text-[32px] font-bold leading-tight text-coral">美中地緣競爭前線</div>
        </div>

        <div data-s11-label className="absolute left-[752px] top-[350px] w-[340px] text-left">
          <div className="text-[12.5px] leading-relaxed text-muted">日本漁船銳減：32 → 5艘</div>
          <div className="mt-1.5 font-display text-[32px] font-bold leading-tight text-coral">強力要求開放</div>
        </div>
      </div>
    </SlideFrame>
  )
}