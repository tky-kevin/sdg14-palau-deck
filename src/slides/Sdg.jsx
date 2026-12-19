import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { SlideFrame, Footnote } from '../components/ui'
import { isPrintView } from '../deck/printView'

const TARGETS_A = [
  ['14.1', '減少海洋污染'],
  ['14.2', '保護海洋生態系'],
  ['14.3', '應對海水酸化'],
  ['14.5', '劃設海洋保護區'],
]
const TARGETS_B = [
  ['14.4', '終止過漁與非法捕魚'],
  ['14.6', '取消惡性漁業補貼'],
  ['14.7', '提升小島嶼的經濟利益'],
  ['14.b', '保障小規模漁民'],
]

const PAN_TONES = {
  left: { border: 'border-lagoon/30', bg: 'bg-lagoon/[0.035]', text: 'text-lagoon' },
  right: { border: 'border-kelp/30', bg: 'bg-kelp/[0.035]', text: 'text-kelp' },
}

function Dish({ items, side, label, sub }) {
  const tone = PAN_TONES[side]
  return (
    <div
      data-balance="dish"
      data-side={side}
      className={`absolute top-[168px] w-[452px] overflow-hidden rounded-2xl border ${tone.border} ${tone.bg} ${side === 'left' ? 'left-[48px]' : 'right-[48px]'}`}
      style={{
        borderBottomWidth: '5px',
        boxShadow: side === 'left'
          ? '0 26px 50px -26px rgba(63,208,220,0.18)'
          : '0 26px 50px -26px rgba(111,207,151,0.16)',
      }}
    >
      <div className={`flex items-baseline justify-between px-4 pb-1.5 pt-2.5 text-[12px] tracking-wide ${tone.text}`}>
        <span>{label}</span>
        <span className="text-faint">{sub}</span>
      </div>
      <div className="flex flex-col px-2 pb-2">
        {items.map(([code, t], i) => (
          <div key={code} className={`flex items-center gap-3 px-2.5 py-[9px] ${i > 0 ? 'border-t border-[#7fb2c4]/10' : ''}`}>
            <span className={`num w-[36px] shrink-0 text-[12.5px] font-semibold ${tone.text}`}>{code}</span>
            <span className="text-[14.5px] text-ink">{t}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function S03() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (isPrintView()) return
    const root = rootRef.current
    if (!root) return
    const q = (sel) => root.querySelector(sel)
    const beam = q('[data-balance="beam"]')
    const dot = q('[data-balance="dot"]')
    const pivot = q('[data-balance="pivot"]')
    const post = q('[data-balance="post"]')
    const chains = q('[data-balance="chains"]')
    const ground = q('[data-balance="ground"]')
    const dishes = root.querySelectorAll('[data-balance="dish"]')

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.fromTo(beam, { scaleX: 0.55, opacity: 0, svgOrigin: '576 64' }, { scaleX: 1, opacity: 1, duration: 0.7 })
      .fromTo(pivot, { scale: 0, opacity: 0, svgOrigin: '576 76' }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, '-=0.4')
      .fromTo(post, { scaleY: 0, opacity: 0, svgOrigin: '576 112' }, { scaleY: 1, opacity: 1, duration: 0.55 }, '-=0.35')
      .fromTo(ground, { opacity: 0 }, { opacity: 1, duration: 0.4 }, '-=0.3')
      .fromTo(chains, { opacity: 0 }, { opacity: 1, duration: 0.45 }, '-=0.3')
      .fromTo(dishes, { y: -44, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, stagger: 0.14 }, '-=0.35')

    // 待機：整座天秤以樞紐為軸左右擺動（-2° ↔ +2°，樑、鏈、托盤同步），樞紐光點脈動
    const dishL = root.querySelector('[data-balance="dish"][data-side="left"]')
    const dishR = root.querySelector('[data-balance="dish"][data-side="right"]')
    const swing = { duration: 3.2, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.4 }
    const idle = [
      gsap.fromTo([beam, chains], { rotation: -2, svgOrigin: '576 64' }, { ...swing, rotation: 2 }),
      gsap.fromTo(dishL, { rotation: -2, transformOrigin: '528px -104px' }, { ...swing, rotation: 2 }),
      gsap.fromTo(dishR, { rotation: -2, transformOrigin: '-76px -104px' }, { ...swing, rotation: 2 }),
      gsap.fromTo(dot, { scale: 1 }, { scale: 1.3, svgOrigin: '576 64', duration: 1.6, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.4 }),
    ]

    if (import.meta.env.DEV) window.__s03 = { tl, idle }

    return () => {
      tl.kill()
      idle.forEach((tw) => tw.kill())
      gsap.set([beam, chains, dishL, dishR], { rotation: 0 })
    }
  }, [])
  return (
    <SlideFrame section="sdg" title="SDG 14：保育及永續利用海洋與海洋資源">
      <div ref={rootRef} className="relative h-full">
        <div data-anim className="absolute left-1/2 top-[22px] -translate-x-1/2 text-[13px] tracking-[0.25em] text-faint">
          SDG 14 的內在天平
        </div>

        {/* 天秤結構：金屬橫樑、軸扣、支點三角、收腰支柱與吊鏈 */}
        <svg className="absolute left-0 top-0" width="1152" height="500" viewBox="0 0 1152 500" fill="none">
          <defs>
            <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9db8c2" stopOpacity="0.8" />
              <stop offset="0.5" stopColor="#6d8895" stopOpacity="0.65" />
              <stop offset="1" stopColor="#3f5a67" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="post" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#6d8895" stopOpacity="0.15" />
              <stop offset="0.5" stopColor="#9db8c2" stopOpacity="0.5" />
              <stop offset="1" stopColor="#3f5a67" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="pivot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8fa9b4" stopOpacity="0.35" />
              <stop offset="1" stopColor="#8fa9b4" stopOpacity="0.08" />
            </linearGradient>
            <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#9db8c2" stopOpacity="0.12" />
              <stop offset="1" stopColor="#9db8c2" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ground" gradientUnits="userSpaceOnUse" x1="424" y1="0" x2="728" y2="0">
              <stop offset="0" stopColor="#9db8c2" stopOpacity="0" />
              <stop offset="0.5" stopColor="#9db8c2" stopOpacity="0.5" />
              <stop offset="1" stopColor="#9db8c2" stopOpacity="0" />
            </linearGradient>
          </defs>

          <ellipse cx="576" cy="84" rx="150" ry="60" fill="url(#halo)" />

          <g data-balance="beam">
            <rect x="262" y="62" width="628" height="7" rx="3.5" fill="url(#beam)" />
            <circle cx="274" cy="65.5" r="9" stroke="#8fa9b4" strokeWidth="1.6" fill="#0a2233" />
            <circle cx="274" cy="65.5" r="3" fill="#6d8895" />
            <circle cx="878" cy="65.5" r="9" stroke="#8fa9b4" strokeWidth="1.6" fill="#0a2233" />
            <circle cx="878" cy="65.5" r="3" fill="#6d8895" />
            <circle cx="576" cy="64" r="12" fill="#0a2233" stroke="#8fa9b4" strokeOpacity="0.7" strokeWidth="1.8" />
            <circle data-balance="dot" cx="576" cy="64" r="4" fill="#b3c6cf" />
          </g>

          <path data-balance="pivot" d="M576 76 L603 112 L549 112 Z" fill="url(#pivot)" stroke="#8fa9b4" strokeOpacity="0.55" strokeWidth="1.6" strokeLinejoin="round" />

          <g data-balance="post">
            <path d="M570.5 112 L581.5 112 L579 470 L573 470 Z" fill="url(#post)" />
          </g>

          <line data-balance="ground" x1="424" y1="470" x2="728" y2="470" stroke="url(#ground)" strokeWidth="2" strokeLinecap="round" />

          <g data-balance="chains">
            <g stroke="#7d97a3" strokeOpacity="0.4" strokeWidth="1.3" strokeDasharray="3 5">
              <path d="M274 74 L126 164" />
              <path d="M274 74 L422 164" />
              <path d="M878 74 L726 164" />
              <path d="M878 74 L1026 164" />
            </g>
            <g fill="#6d8895">
              <circle cx="126" cy="166" r="3" />
              <circle cx="422" cy="166" r="3" />
              <circle cx="726" cy="166" r="3" />
              <circle cx="1026" cy="166" r="3" />
            </g>
          </g>
        </svg>

        <Dish items={TARGETS_A} side="left" label="海洋保育" sub="修復環境" />
        <Dish items={TARGETS_B} side="right" label="永續利用" sub="規範拿取與公平" />
      </div>
    </SlideFrame>
  )
}

const ARCH = [
  { k: '倡議', c: '#3fd0dc', t: '聯合國海洋大會', d: '每三年凝聚各國政治承諾', m: '2017 → 2022 → 2025', hard: false },
  { k: '承諾', c: '#6fcf97', t: '30×30 目標', d: '2030 年前保護三成海洋', m: '昆明—蒙特婁框架', hard: false },
  { k: '規則', c: '#e9b44c', t: 'WTO 漁業補貼協定', d: '禁止助長非法捕魚與過漁補貼', m: '2025.09.15 生效', hard: true },
  { k: '法律', c: '#9a8cff', t: '公海條約 BBNJ', d: '填補公海治理的制度空白', m: '2026.01.17 生效', hard: true },
]

// 階梯軌道：四張卡沿軸線逐級升高，軸線由虛線漸變為發光實線，代表「從倡議走向法律約束」
const CARD_W = 255
const CARD_H = 176
const CARD_X = [0, 299, 598, 897]
const CARD_Y = [162, 108, 54, 0]
const AXIS_Y = [352, 298, 244, 190]
const AXIS_D = 'M 0 352 H 277 V 298 H 576 V 244 H 875 V 190 H 1152'

export function S04() {
  const trackRef = useRef(null)

  useEffect(() => {
    if (isPrintView()) return
    const root = trackRef.current
    if (!root) return
    const reveal = root.querySelector('[data-axis-reveal]')
    const cards = root.querySelectorAll('[data-arch-card]')
    const glow = root.querySelector('[data-arch-glow]')

    gsap.set(reveal, { scaleX: 0, svgOrigin: '0 0' })
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.to(reveal, {
      scaleX: 1,
      duration: 1.0,
      ease: 'power2.inOut',
      onComplete: () => gsap.set(reveal, { clearProps: 'transform' }),
    })
      .fromTo(cards, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.12 }, 0.2)
      .fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 1.0)

    if (import.meta.env.DEV) window.__s04 = { tl }

    return () => tl.kill()
  }, [])

  return (
    <SlideFrame section="sdg" title="聯合國的具體行動：從倡議走向法律約束">
      <div className="flex h-full flex-col">
        <div ref={trackRef} className="relative my-auto h-[360px] w-full">
          <svg className="absolute inset-0" width="1152" height="360" viewBox="0 0 1152 360" fill="none">
            <defs>
              <linearGradient id="s04-axis-solid" gradientUnits="userSpaceOnUse" x1="360" y1="0" x2="880" y2="0">
                <stop offset="0" stopColor="#c6dde4" stopOpacity="0" />
                <stop offset="0.5" stopColor="#c6dde4" stopOpacity="0.85" />
                <stop offset="1" stopColor="#e9f4f2" stopOpacity="1" />
              </linearGradient>
              <radialGradient id="s04-axis-glow" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#e9f4f2" stopOpacity="0.65" />
                <stop offset="0.4" stopColor="#9a8cff" stopOpacity="0.28" />
                <stop offset="1" stopColor="#9a8cff" stopOpacity="0" />
              </radialGradient>
              <filter id="s04-axis-blur" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="5" />
              </filter>
              <clipPath id="s04-axis-clip">
                <rect data-axis-reveal x="0" y="150" width="1152" height="220" />
              </clipPath>
            </defs>

            <circle data-arch-glow cx="1152" cy="190" r="62" fill="url(#s04-axis-glow)" />

            <g clipPath="url(#s04-axis-clip)">
              <path d={AXIS_D} stroke="#8fb0bc" strokeOpacity="0.32" strokeWidth="1.6" strokeDasharray="4 6" />
              <path d={AXIS_D} stroke="url(#s04-axis-solid)" strokeWidth="8" strokeOpacity="0.62" filter="url(#s04-axis-blur)" />
              <path d={AXIS_D} stroke="url(#s04-axis-solid)" strokeWidth="2.4" />
              {AXIS_Y.map((y, i) => (
                <line
                  key={y}
                  x1={CARD_X[i] + CARD_W / 2}
                  y1={CARD_Y[i] + CARD_H}
                  x2={CARD_X[i] + CARD_W / 2}
                  y2={y}
                  stroke="#8fb0bc"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
              ))}
            </g>
          </svg>

          {ARCH.map((a, i) => (
            <div
              key={a.t}
              data-arch-card
              className={`absolute rounded-2xl p-5 ${a.hard ? 'bg-surface/75' : 'bg-surface/35'}`}
              style={{
                left: CARD_X[i],
                top: CARD_Y[i],
                width: CARD_W,
                height: CARD_H,
                border: `1px ${a.hard ? 'solid' : 'dashed'} ${a.c}${a.hard ? 'aa' : '4d'}`,
                boxShadow: a.hard ? `0 24px 56px -20px ${a.c}cc, 0 0 26px -6px ${a.c}55` : 'none',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-medium tracking-wide" style={{ color: a.c }}>{a.k}</span>
                {a.hard && (
                  <span
                    className="rounded-full px-2 py-[2px] text-[11px]"
                    style={{ background: `${a.c}1c`, color: a.c, border: `1px solid ${a.c}44` }}
                  >
                    已生效
                  </span>
                )}
              </div>
              <div className="mt-2.5 text-[19.5px] font-semibold leading-snug text-ink">{a.t}</div>
              <div className="mt-2 text-[14.5px] leading-[1.6] text-muted">{a.d}</div>
              <div className="num absolute bottom-4 left-5 text-[13px]" style={{ color: a.c }}>{a.m}</div>
            </div>
          ))}
        </div>

        <Footnote>整理自 UN（2025）、UN BBNJ（2026）、WTO（2025）、UN News（2025）。</Footnote>
      </div>
    </SlideFrame>
  )
}

const MINI_STATS = [
  {
    label: '魚類資源已達生物不可永續水準',
    value: 35.5,
    display: '35.5%',
    note: '超過三分之一的魚群被過度捕撈',
  },
  {
    label: '全球珊瑚礁遭熱浪白化威脅',
    value: 84,
    display: '84%',
    note: '2023–2025 年全球白化事件',
  },
]

export function S05() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (isPrintView()) return
    const root = rootRef.current
    if (!root) return
    const fill = root.querySelector('[data-gap-fill]')
    const target = root.querySelector('[data-gap-target]')
    const bracket = root.querySelector('[data-gap-bracket]')

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.fromTo(fill, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 1.2, ease: 'power2.inOut' })
      .fromTo(target, { opacity: 0 }, { opacity: 1, duration: 0.5 }, '-=0.2')
      .fromTo(bracket, { opacity: 0 }, { opacity: 1, duration: 0.45 }, '-=0.15')

    if (import.meta.env.DEV) window.__s05 = { tl }

    return () => tl.kill()
  }, [])

  return (
    <SlideFrame section="sdg" title="全球進展的落差：承諾很漂亮，執行很骨感">
      <div ref={rootRef} className="flex h-full flex-col justify-center gap-5">
        {/* 主視覺：30×30 落差尺 */}
        <div>
          <div className="text-[14px] tracking-wide text-muted">全球海洋保護區覆蓋率</div>

          <div className="relative mt-3 h-[240px]">
            <div className="absolute bottom-[152px] left-0">
              <div className="num font-display text-[58px] font-bold leading-none text-lagoon">8.4%</div>
              <div className="mt-1.5 text-[12.5px] text-faint">2025 現況</div>
            </div>
            <div className="absolute bottom-[152px] -translate-x-1/2 text-center" style={{ left: '30%' }}>
              <div className="num font-display text-[32px] font-bold leading-none text-ink/85">30%</div>
              <div className="mt-1.5 text-[12.5px] text-faint">2030 目標</div>
            </div>

            <div className="absolute inset-x-0 bottom-[88px] h-[44px] rounded-full bg-surface2/60">
              <div
                data-gap-fill
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ width: '8.4%', background: 'linear-gradient(90deg, #1fa3b5, #3fd0dc)', boxShadow: '0 0 26px -4px rgba(63,208,220,0.55)' }}
              />
            </div>

            <div
              data-gap-target
              className="absolute bottom-[74px] h-[72px] border-l-2 border-dashed border-ink/70"
              style={{ left: '30%' }}
            />

            <div className="absolute bottom-[66px] left-0 text-[11.5px] text-faint">0%</div>
            <div className="absolute bottom-[66px] right-0 text-[11.5px] text-faint">100%</div>

            <div data-gap-bracket className="absolute bottom-[6px] h-[34px]" style={{ left: '8.4%', width: '21.6%' }}>
              <span className="absolute left-0 top-0 h-[16px] w-px bg-lagoon/60" />
              <span className="absolute right-0 top-0 h-[16px] w-px bg-lagoon/60" />
              <span className="absolute inset-x-0 top-0 border-t border-lagoon/60" />
              <span className="absolute inset-x-0 top-[13px] text-center text-[13px] font-medium text-lagoon">還差 21.6 個百分點</span>
            </div>
          </div>
        </div>

        {/* 另外兩項：與主視覺同一套語言（無卡片框、無分隔線） */}
        <div data-anim className="pt-4">
          <div className="grid grid-cols-2 gap-16">
            {MINI_STATS.map((s) => (
              <div key={s.label}>
                <div className="text-[14px] tracking-wide text-muted">{s.label}</div>
                <div className="mt-3 flex items-end justify-between gap-4">
                  <span className="num font-display text-[60px] font-bold leading-none text-ink">
                    {s.display}
                  </span>
                  <span className="pb-2.5 text-right text-[13px] leading-snug text-muted">{s.note}</span>
                </div>
                <div className="mt-5 h-[16px] rounded-full bg-surface2/60">
                  <div className="h-full rounded-full bg-ink/90" style={{ width: `${s.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <Footnote>數據：聯合國 2025 年 SDG 報告／HLPF SDG 14 事實清單。</Footnote>
      </div>
    </SlideFrame>
  )
}