import { useEffect, useMemo, useState } from 'react'
import { MapEngine, PRESETS } from '../map/engine'
import { SLIDES } from './slides'

// 每頁地圖的靜態狀態（與運鏡序列的最終畫面一致）
const S06_END = {
  ...PRESETS.eezDim,
  alpha: 1, lon: 133.2, lat: 6.6, scale: 3000, cx: 700, cy: 330,
  eezLine: 1, eezReveal: 1, eezFill: 0.35, france: 1, marker: 0, labels: 0,
}

const S08_END = {
  ...PRESETS.eezDim,
  alpha: 1, lon: 134.5, lat: 7.45, scale: 10000, cx: 640, cy: 382,
  grat: 0.07, eezLine: 0, eezFill: 0, z8020: 0, zoneLabels: 0, marker: 0, labels: 0, sway: 0,
}

const S11_END = {
  ...PRESETS.eezDim,
  alpha: 1, lon: 134.38, lat: 7.33, scale: 11500, cx: 676, cy: 420,
  grat: 0.07, eezLine: 0, eezFill: 0, z8020: 0, zoneLabels: 0, marker: 0, labels: 0, sway: 0,
}

const PRINT_MAPS = {
  cover: PRESETS.cover,
  globeDim: PRESETS.globeDim,
  s06: S06_END,
  s08: S08_END,
  s11: S11_END,
  eezHero: PRESETS.eezHero,
  eezRedline: PRESETS.eezRedline,
  eezDim: PRESETS.eezDim,
  refsDim: PRESETS.refsDim,
  closing: PRESETS.closing,
}

const mapKeyOf = (m) => (m?.seq ? m.seq : m?.preset)

async function buildMaps() {
  try { await document.fonts?.ready } catch { /* ignore */ }
  const canvas = document.createElement('canvas')
  const eng = new MapEngine(canvas)
  eng.destroy()
  eng.applyResolution(2)
  await new Promise((res) => {
    if (eng.geo) return res()
    const iv = setInterval(() => {
      if (eng.geo) { clearInterval(iv); res() }
    }, 60)
  })
  const out = {}
  for (const [key, state] of Object.entries(PRINT_MAPS)) {
    Object.assign(eng.state, state)
    eng.render(0)
    out[key] = canvas.toDataURL('image/png')
  }
  // 先把所有地圖影像解碼完成，避免按下列印時地圖還沒畫進頁面
  await Promise.all(
    Object.values(out).map(
      (src) =>
        new Promise((res) => {
          const img = new Image()
          img.onload = res
          img.onerror = res
          img.src = src
        }),
    ),
  )
  return out
}

export default function PrintDeck() {
  const [maps, setMaps] = useState(null)
  const engineRef = useMemo(() => ({ current: null }), [])

  useEffect(() => {
    document.body.classList.add('print-mode')
    let alive = true
    buildMaps().then((m) => { if (alive) setMaps(m) })
    return () => {
      alive = false
      document.body.classList.remove('print-mode')
    }
  }, [])

  return (
    <div>
      <div className="print-toolbar">
        <a href="#s01">返回簡報</a>
        <button onClick={() => window.print()} disabled={!maps}>
          {maps ? '列印／存成 PDF' : '地圖準備中…'}
        </button>
      </div>
      {SLIDES.map((s) => {
        const Comp = s.Comp
        const key = mapKeyOf(s.map)
        const st = PRINT_MAPS[key]
        return (
          <section key={s.id} className="print-page">
            {s.map && !s.map.hide && maps && st && <img src={maps[key]} alt="" className="print-map" style={{ opacity: st?.alpha ?? 1 }} />}
            <div className="print-vignette" />
            <div className="absolute inset-0">
              <Comp engineRef={engineRef} />
            </div>
          </section>
        )
      })}
    </div>
  )
}
