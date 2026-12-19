import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { SlideFrame } from '../components/ui'
import { isPrintView } from '../deck/printView'

const LAYERS = [
  {
    k: '第一層', t: '法律', c: '#3fd0dc', hero: '80%', unit: '禁漁',
    sub: '20% 國內漁業區', note: '國家海洋保護區法',
  },
  {
    k: '第二層', t: '空間', c: '#6fcf97', hero: '100%', unit: '海域管理目標',
    sub: '2030 年完成海洋空間規劃', note: '藍色繁榮計畫・3,500 萬美元冷鏈與養殖',
  },
  {
    k: '第三層', t: '財務', c: '#e9b44c', hero: 'US$100', unit: '原始天堂環境費',
    sub: '每位國際旅客', note: '用觀光財養護海洋',
  },
]

export function S12() {
  return (
    <SlideFrame section="action" title="行動方案：法律 × 空間 × 財務的三層組合拳">
      <div className="flex h-full flex-col justify-center gap-2.5">
        {LAYERS.map((l) => (
          <div
            key={l.t}
            data-anim
            className="card flex items-center gap-8 px-8"
            style={{
              height: 140,
              borderColor: `${l.c}3d`,
              background: `linear-gradient(90deg, ${l.c}12, rgba(10,34,51,0.55) 42%, rgba(10,34,51,0.55))`,
            }}
          >
            <div className="w-[104px] shrink-0">
              <div className="text-[11.5px] tracking-[0.3em]" style={{ color: l.c }}>{l.k}</div>
              <div className="mt-1.5 font-display text-[25px] font-bold text-ink">{l.t}</div>
            </div>
            <div className="flex flex-1 items-baseline gap-3">
              <span className="num font-display text-[60px] font-bold leading-none" style={{ color: l.c }}>{l.hero}</span>
              <span className="text-[21px] font-semibold text-ink/90">{l.unit}</span>
            </div>
            <div className="w-[360px] shrink-0 text-right">
              <div className="text-[14px] text-ink/85">{l.sub}</div>
              <div className="mt-1 text-[12.5px] text-muted">{l.note}</div>
            </div>
          </div>
        ))}
      </div>
    </SlideFrame>
  )
}

const SWOT = {
  S: {
    label: '優勢', en: 'STRENGTHS',
    items: ['世界最嚴格的海洋法制（80% 禁漁）', '流傳百年的 bul 傳統治理', '全球第一個批准《公海條約》的聲望'],
  },
  W: {
    label: '劣勢', en: 'WEAKNESSES',
    items: ['人口僅 1.7 萬，稅基狹窄', '冷鏈、漁港等基礎建設不足', '巡邏船艇有限，執法能量跟不上'],
  },
  O: {
    label: '機會', en: 'OPPORTUNITIES',
    items: ['藍色金融與氣候資金', 'BBNJ 生效後的話語權', '30×30 的國際資金窗口'],
  },
  T: {
    label: '威脅', en: 'THREATS',
    items: ['海水暖化與珊瑚白化', '日本要求開放漁區', '盜漁與微塑膠入侵'],
  },
}

const TOWS = {
  SO: {
    t: '用聲望換資金', c: '#3fd0dc',
    items: ['以 BBNJ 首批准國身分申請藍色金融', '對接氣候基金，補足調適經費缺口', '把保護區成果轉為國際合作籌碼'],
  },
  WO: {
    t: '用科技補短板', c: '#3fd0dc',
    items: ['衛星暗船偵測與合成孔徑雷達', 'eDNA 低成本掌握魚群生態', '冷鏈與集魚裝置，讓本土漁船出得去'],
  },
  ST: {
    t: '用法律擋壓力', c: '#ff6f61',
    items: ['以科學證據回應日本開放要求', '守住 80% 架構與程序正義', '用國際承諾提高片面退出的成本'],
  },
  WT: {
    t: '守底線再轉型', c: '#ff6f61',
    items: ['30% 永久不可交易的禁漁核心', '公正轉型基金照顧漁民與家庭', '分級動態管理，不做一次性砍半'],
  },
}

function SwotHead({ k }) {
  const s = SWOT[k]
  return (
    <div
      data-anim
      className="flex flex-col rounded-xl border border-white/[0.07] bg-surface/50 px-5 py-4"
    >
      <div className="flex items-baseline gap-2.5">
        <span className="font-display text-[27px] font-bold leading-none text-ink">{k}</span>
        <span className="text-[15px] font-semibold text-ink/90">{s.label}</span>
        <span className="text-[10px] tracking-[0.18em] text-faint">{s.en}</span>
      </div>
      <ul className="mt-2.5 space-y-[5px]">
        {s.items.map((it) => (
          <li key={it} className="flex gap-2 text-[12.5px] leading-[1.45] text-muted">
            <span className="mt-[7px] h-[3px] w-[3px] shrink-0 rounded-full bg-muted/60" />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function TowsCell({ k }) {
  const x = TOWS[k]
  return (
    <div
      data-anim
      className="relative flex flex-col overflow-hidden rounded-xl border p-5"
      style={{
        borderColor: `${x.c}33`,
        background: `linear-gradient(155deg, ${x.c}10, rgba(10,34,51,0.55) 62%)`,
      }}
    >
      <div className="flex items-center justify-between">
        <span className="num text-[12px] tracking-[0.28em]" style={{ color: x.c }}>{k}</span>
        <span className="text-[11px] tracking-[0.14em] text-faint">{k[0]} × {k[1]}</span>
      </div>
      <div className="mt-1.5 font-display text-[22px] font-bold leading-tight text-ink">{x.t}</div>
      <ul className="mt-2.5 space-y-[5px]">
        {x.items.map((it) => (
          <li key={it} className="flex gap-2.5 text-[13.5px] leading-[1.45] text-ink/80">
            <span className="mt-[8px] h-[4px] w-[4px] shrink-0 rounded-full" style={{ background: x.c }} />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function S13() {
  return (
    <SlideFrame section="action" title="SWOT × TOWS：扛大國責任的小國口袋">
      <div className="grid h-full grid-cols-[250px_1fr_1fr] grid-rows-[160px_1fr_1fr] gap-3">
        {/* 左上角：讀圖說明 */}
        <div className="flex flex-col justify-center rounded-xl border border-dashed border-white/[0.08] px-5">
          <span className="text-[11.5px] tracking-[0.28em] text-faint">策略配對</span>
          <span className="mt-2 text-[13px] leading-[1.7] text-muted">橫向：內部條件<br />縱向：外部環境</span>
        </div>

        <SwotHead k="S" />
        <SwotHead k="W" />

        <SwotHead k="O" />
        <TowsCell k="SO" />
        <TowsCell k="WO" />

        <SwotHead k="T" />
        <TowsCell k="ST" />
        <TowsCell k="WT" />
      </div>
    </SlideFrame>
  )
}

const S14_X0 = 40
const S14_X1 = 1112
const S14_Y = 190
const S14_DIPS = [
  { c: 176, w: 78, d: 32 },
  { c: 444, w: 82, d: 50 },
  { c: 712, w: 86, d: 70 },
  { c: 980, w: 112, d: 110 },
]
const S14_NAMES = ['執法', '誘因', '科學', '程序赤字']

const s14Surface = (() => {
  let s = `M ${S14_X0} ${S14_Y}`
  S14_DIPS.forEach(({ c, w, d }) => {
    s += ` L ${c - w} ${S14_Y} C ${c - w * 0.5} ${S14_Y} ${c - w * 0.32} ${S14_Y + d} ${c} ${S14_Y + d}`
    s += ` C ${c + w * 0.32} ${S14_Y + d} ${c + w * 0.5} ${S14_Y} ${c + w} ${S14_Y}`
  })
  return `${s} L ${S14_X1} ${S14_Y}`
})()

const s14Gap = (() => {
  let s = `M ${S14_X1} 92 L ${S14_X1} ${S14_Y}`
  ;[...S14_DIPS].reverse().forEach(({ c, w, d }) => {
    s += ` L ${c + w} ${S14_Y} C ${c + w * 0.5} ${S14_Y} ${c + w * 0.32} ${S14_Y + d} ${c} ${S14_Y + d}`
    s += ` C ${c - w * 0.32} ${S14_Y + d} ${c - w * 0.5} ${S14_Y} ${c - w} ${S14_Y}`
  })
  return `${s} L ${S14_X0} ${S14_Y} L ${S14_X0} 92 Z`
})()

export function S14() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (isPrintView()) return
    const root = rootRef.current
    if (!root) return
    const line = root.querySelector('[data-s14-line]')
    const gap = root.querySelector('[data-s14-gap]')
    if (!line) return
    const len = line.getTotalLength()
    gsap.set(line, { strokeDasharray: len, strokeDashoffset: len })
    gsap.set(gap, { opacity: 0 })
    const tl = gsap.timeline({ delay: 0.35, defaults: { ease: 'power2.out' } })
    tl.to(gap, { opacity: 1, duration: 0.8 }, 0.25)
      .to(line, { strokeDashoffset: 0, duration: 1.25, ease: 'power2.inOut' }, 0.25)

    if (import.meta.env.DEV) window.__s14 = { tl }
    return () => tl.kill()
  }, [])

  return (
    <SlideFrame section="action" title="四大核心困境：設計與執行之間的落差">
      <div ref={rootRef} className="relative h-full">
        <svg className="absolute inset-0" width="1152" height="546" viewBox="0 0 1152 546" fill="none">
          <defs>
            <linearGradient id="s14-band" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#3fd0dc" stopOpacity="0.07" />
              <stop offset="0.5" stopColor="#3fd0dc" stopOpacity="0.17" />
              <stop offset="1" stopColor="#3fd0dc" stopOpacity="0.09" />
            </linearGradient>
            <radialGradient id="s14-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ff6f61" stopOpacity="0.13" />
              <stop offset="1" stopColor="#ff6f61" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g transform="translate(0 62)">
          {/* 立法設計帶 */}
          <g data-anim>
            <text x="40" y="43" fill="#3fd0dc" fillOpacity="0.8" fontSize="15.5" letterSpacing="3">立法設計</text>
            <rect x="40" y="58" width="1072" height="46" rx="23" fill="url(#s14-band)" stroke="#3fd0dc" strokeOpacity="0.35" />
            <text x="320" y="88" textAnchor="middle" fill="#bfe9ee" fontSize="18">80% 禁漁</text>
            <text x="576" y="88" textAnchor="middle" fill="#bfe9ee" fontSize="18">100% 海域</text>
            <text x="832" y="88" textAnchor="middle" fill="#bfe9ee" fontSize="18">US$100 環境費</text>
          </g>

          {/* 設計與執行之間的縫 */}
          <path data-s14-gap d={s14Gap} fill="#ff6f61" fillOpacity="0.055" />
          <path data-s14-line d={s14Surface} stroke="#ff6f61" strokeOpacity="0.85" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="980" cy="340" r="150" fill="url(#s14-glow)" />

          <text x="40" y="218" fill="#8fb0bc" fillOpacity="0.8" fontSize="15.5" letterSpacing="3">執行</text>

          {S14_DIPS.map(({ c }, i) => (
            <g key={c} data-anim>
              <text x={c} y="166" textAnchor="middle" fill="#8fb0bc" fontSize="18">
                <tspan fill="#ff6f61" fontWeight="600">{`0${i + 1}`}</tspan>
                <tspan dx="8">{S14_NAMES[i]}</tspan>
              </text>
            </g>
          ))}

          {/* 01 執法 */}
          <g data-anim>
            <text x="176" y="270" textAnchor="middle" fill="#ff6f61" fontSize="36" fontWeight="700" fontFamily="Noto Serif TC">
              62.9 萬
              <tspan dx="5" fontSize="17.5" fontWeight="400" fontFamily="Noto Sans TC" fill="#8fb0bc">km²</tspan>
            </text>
            <text x="176" y="312" textAnchor="middle" fill="#8fb0bc" fontSize="16.5">執法能量跟不上海域面積</text>
          </g>

          {/* 02 誘因 */}
          <g data-anim>
            <text x="444" y="288" textAnchor="middle" fill="#ff6f61" fontSize="36" fontWeight="700" fontFamily="Noto Serif TC">×2</text>
            <text x="444" y="330" textAnchor="middle" fill="#8fb0bc" fontSize="17.5">2026 規費收入</text>
          </g>

          {/* 03 科學 */}
          <g data-anim>
            <text x="712" y="308" textAnchor="middle" fill="#ff6f61" fontSize="36" fontWeight="700" fontFamily="Noto Serif TC">2024</text>
            <text x="712" y="350" textAnchor="middle" fill="#8fb0bc" fontSize="17.5">50%禁漁修法提案</text>
          </g>

          {/* 04 程序赤字 */}
          <g data-anim>
            <text x="972" y="348" textAnchor="end" fill="#ff6f61" fontSize="32" fontWeight="700" fontFamily="Noto Serif TC">70.1%</text>
            <text x="984" y="345" fill="#8fb0bc" fontSize="16.5">支持保護區</text>
            <text x="972" y="398" textAnchor="end" fill="#ff6f61" fontSize="32" fontWeight="700" fontFamily="Noto Serif TC">56.7%</text>
            <text x="984" y="395" fill="#8fb0bc" fontSize="16.5">不知道要修法</text>
          </g>
          </g>
        </svg>
      </div>
    </SlideFrame>
  )
}

const S15_C = 'M 120 300 C 280 300 280 470 390 470 L 1035 470'

// 沿路徑取樣，做出「起點細、終點粗」的漸變線形（SVG 的 stroke 無法直接變寬）
function s15Taper(base, w0, w1, n = 220) {
  const L = base.getTotalLength()
  const left = []
  const right = []
  for (let i = 0; i <= n; i++) {
    const l = (L * i) / n
    const p = base.getPointAtLength(l)
    const a = base.getPointAtLength(Math.max(0, l - 1))
    const b = base.getPointAtLength(Math.min(L, l + 1))
    const dx = b.x - a.x
    const dy = b.y - a.y
    const d = Math.hypot(dx, dy) || 1
    const nx = -dy / d
    const ny = dx / d
    const w = w0 + (w1 - w0) * (i / n)
    left.push(`${p.x + nx * w} ${p.y + ny * w}`)
    right.push(`${p.x - nx * w} ${p.y - ny * w}`)
  }
  return `M ${left.join(' L ')} L ${right.reverse().join(' L ')} Z`
}

const S15_GATES = [780, 890, 1000]
const S15_LINES = [
  ['30% 永久', '不可交易'],
  ['科學規劃', '＋公開聽證'],
  ['公正轉型', '基金'],
]

export function S15() {
  const rootRef = useRef(null)
  const baseRef = useRef(null)
  const [taper, setTaper] = useState('')

  useLayoutEffect(() => {
    if (baseRef.current) setTaper(s15Taper(baseRef.current, 1, 1.7))
  }, [])

  useEffect(() => {
    if (isPrintView()) return
    const root = rootRef.current
    if (!root) return
    const paths = [...root.querySelectorAll('[data-s15-path]')]
    const gates = [...root.querySelectorAll('[data-s15-gate]')]
    const nums = [...root.querySelectorAll('[data-s15-num]')]
    const core = root.querySelector('[data-s15-core]')
    const clip = root.querySelector('[data-s15-clip]')

    paths.forEach((p) => {
      const len = p.getTotalLength()
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
    })
    gates.forEach((g) => {
      const len = g.getTotalLength()
      gsap.set(g, { strokeDasharray: len, strokeDashoffset: len })
    })
    gsap.set(nums, { opacity: 0 })
    gsap.set(clip, { attr: { width: 0 } })
    gsap.set(core, { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' })

    const tl = gsap.timeline({ delay: 0.3, defaults: { ease: 'power2.out' } })
    paths.forEach((p, i) => {
      tl.to(p, { strokeDashoffset: 0, duration: 0.95, ease: 'power2.inOut' }, i * 0.16)
    })
    tl.to(clip, { attr: { width: 940 }, duration: 1.05, ease: 'power2.inOut' }, 0.3)
    tl.to(gates, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut', stagger: 0.14 }, 0.9)
      .to(nums, { opacity: 1, duration: 0.35, stagger: 0.14 }, 1.05)
      .to(core, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, 1.7)

    if (import.meta.env.DEV) window.__s15 = { tl }
    return () => tl.kill()
  }, [])

  return (
    <SlideFrame section="action" title="公正轉型：三條路，三道紅線">
      <div ref={rootRef} className="relative h-full">
        <svg className="absolute inset-0" width="1152" height="546" viewBox="0 0 1152 546" fill="none">
          <defs>
            <radialGradient id="s15-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#3fd0dc" stopOpacity="0.3" />
              <stop offset="1" stopColor="#3fd0dc" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="s15-fade" gradientUnits="userSpaceOnUse" x1="380" y1="0" x2="470" y2="0">
              <stop offset="0" stopColor="#ff6f61" stopOpacity="0.5" />
              <stop offset="1" stopColor="#ff6f61" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="s15-rise" gradientUnits="userSpaceOnUse" x1="120" y1="0" x2="330" y2="0">
              <stop offset="0" stopColor="#3fd0dc" stopOpacity="0.15" />
              <stop offset="1" stopColor="#3fd0dc" stopOpacity="1" />
            </linearGradient>
            <clipPath id="s15-draw">
              <rect data-s15-clip x="110" y="270" width="940" height="240" />
            </clipPath>
          </defs>

          <g transform="translate(0 -44)">
          {/* 起點 */}
          <g data-anim>
            <circle cx="90" cy="300" r="15" stroke="#e9f4f2" strokeOpacity="0.18" />
            <circle cx="90" cy="300" r="5.5" fill="#e9f4f2" fillOpacity="0.9" />
            <text x="90" y="258" textAnchor="middle" fill="#8fb0bc" fontSize="15">2024 修法提案</text>
          </g>

          {/* 三條路：A、B 走不到紅線就斷 */}
          <path data-s15-path d="M 120 300 C 230 300 250 150 370 150 L 468 150" stroke="url(#s15-fade)" strokeWidth="2.6" strokeLinecap="round" />
          <path data-s15-path d="M 120 300 L 468 300" stroke="url(#s15-fade)" strokeWidth="2.6" strokeLinecap="round" />
          <path ref={baseRef} d={S15_C} fill="none" stroke="none" />
          <path data-s15-shape d={taper} fill="url(#s15-rise)" clipPath="url(#s15-draw)" />

          <g data-anim>
            <text x="498" y="140" fill="#ff6f61" fontSize="30" fontWeight="700" fontFamily="Noto Serif TC">A 硬撐 80%</text>
            <text x="498" y="172" fill="#8fb0bc" fontSize="15.5">財政與執法會先垮</text>
          </g>
          <g data-anim>
            <text x="498" y="290" fill="#ff6f61" fontSize="30" fontWeight="700" fontFamily="Noto Serif TC">B 退回 50%</text>
            <text x="498" y="322" fill="#8fb0bc" fontSize="15.5">品牌與礁區生態雙輸</text>
          </g>

          {/* 三道紅線 */}
          {S15_GATES.map((x, i) => (
            <g key={x}>
              <line data-s15-gate x1={x} y1="362" x2={x} y2="498" stroke="#ff6f61" strokeOpacity="0.7" strokeWidth="2" />
              <text data-s15-num x={x} y="350" textAnchor="middle" fill="#ff6f61" fontSize="22" fontWeight="700" fontFamily="Noto Serif TC">{i + 1}</text>
              <text x={x} y="524" textAnchor="middle" fill="#8fb0bc" fontSize="14.5">{S15_LINES[i][0]}</text>
              <text x={x} y="544" textAnchor="middle" fill="#8fb0bc" fontSize="14.5">{S15_LINES[i][1]}</text>
            </g>
          ))}

          {/* C：唯一穿過紅線的路 */}
          <g data-anim>
            <text x="498" y="432" fill="#3fd0dc" fontSize="30" fontWeight="700" fontFamily="Noto Serif TC">C 分級動態管理</text>
            <text x="498" y="524" fill="#8fb0bc" fontSize="14.5">30% 永久核心，50% 附條件開放</text>
          </g>

          <circle cx="1052" cy="470" r="26" fill="url(#s15-glow)" />
          <g data-s15-core>
            <circle cx="1052" cy="470" r="15" stroke="#3fd0dc" strokeOpacity="0.3" />
            <circle cx="1052" cy="470" r="6.5" fill="#3fd0dc" />
          </g>
          </g>
        </svg>
      </div>
    </SlideFrame>
  )
}
