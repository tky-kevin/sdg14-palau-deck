import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { SlideFrame } from '../components/ui'
import { isPrintView } from '../deck/printView'

const FINDINGS = [
  { no: '01', t: '小國也能立法領先', hero: '1st', note: 'BBNJ 全球首個批准國；但責任遠大於能力', c: '#3fd0dc' },
  { no: '02', t: '立法領先 ≠ 治理成功', hero: '≠', note: '缺執法、數據與冷鏈，保護區容易紙上談兵', c: '#3fd0dc' },
  { no: '03', t: '天花板在國庫與餐桌', hero: '70%', note: '支持很厚，但 56.7% 不知道要修法', c: '#3fd0dc', warn: '56.7%' },
]

export function S16() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (isPrintView()) return
    const root = rootRef.current
    if (!root) return
    const bars = [...root.querySelectorAll('[data-s16-bar]')]
    gsap.set(bars, { scaleY: 0, transformOrigin: '50% 100%' })
    const tl = gsap.timeline({ delay: 0.35 })
    tl.to(bars, { scaleY: 1, duration: 0.9, ease: 'power3.out', stagger: 0.12 })
    return () => tl.kill()
  }, [])

  return (
    <SlideFrame section="conclusion" title="四個洞察：再高的立法，也頂不住氣候天花板">
      <div className="flex h-full flex-col">
        <div ref={rootRef} className="flex min-h-0 flex-1 items-center gap-14">
        {/* 洞察 01–03 */}
        <div className="flex h-full w-[600px] shrink-0 flex-col">
          {FINDINGS.map((f, i) => (
            <div
              key={f.no}
              data-anim
              className={`flex flex-1 items-center gap-6 ${i < FINDINGS.length - 1 ? 'border-b border-white/10' : ''}`}
            >
              <div className="num w-[56px] shrink-0 font-display text-[52px] font-bold leading-none" style={{ color: f.c }}>
                {f.no}
              </div>
              <div className="flex-1">
                <div className="font-display text-[26px] font-bold leading-tight text-ink">{f.t}</div>
                <div className="mt-2.5 text-[15.5px] leading-relaxed text-muted">
                  {f.warn ? (
                    <>支持很厚，但 <span className="text-coral">{f.warn}</span> 不知道要修法</>
                  ) : (
                    f.note
                  )}
                </div>
              </div>
              <div className="num shrink-0 font-display text-[46px] font-bold leading-none" style={{ color: f.c }}>
                {f.hero}
              </div>
            </div>
          ))}
        </div>

        {/* 洞察 04：物理上限 */}
        <div data-anim className="relative flex flex-1 flex-col self-start pt-[57px]">
          <div className="flex items-center gap-6">
            <div className="num w-[56px] shrink-0 font-display text-[52px] font-bold leading-none" style={{ color: '#3fd0dc' }}>
              04
            </div>
            <div className="flex-1">
              <div className="font-display text-[26px] font-bold leading-tight text-ink">氣候變遷是物理上限</div>
              <div className="mt-2.5 text-[15.5px] leading-relaxed text-muted">就算 100% 海域禁漁，也擋不住全球暖化</div>
            </div>
          </div>
          <svg viewBox="-40 95 520 357" fill="none" className="mt-6" style={{ width: '100%', height: 'auto' }}>
            <defs>
              <linearGradient id="s16-cost" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#ff6f61" stopOpacity="0.25" />
                <stop offset="1" stopColor="#ff6f61" stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="s16-adapt" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#ff6f61" stopOpacity="0.15" />
                <stop offset="1" stopColor="#ff6f61" stopOpacity="0.55" />
              </linearGradient>
            </defs>

            <line x1="0" y1="420" x2="440" y2="420" stroke="#8fb0bc" strokeOpacity="0.25" />

            <rect data-s16-bar x="92" y="366" width="64" height="54" rx="3" fill="#3fd0dc" fillOpacity="0.3" />
            <rect data-s16-bar x="204" y="285" width="64" height="135" rx="3" fill="url(#s16-adapt)" />
            <rect data-s16-bar x="316" y="123" width="64" height="297" rx="3" fill="url(#s16-cost)" />

            <text x="124" y="356" textAnchor="middle" fill="#3fd0dc" fontSize="25" fontWeight="700" fontFamily="Noto Serif TC">1×</text>
            <text x="236" y="275" textAnchor="middle" fill="#ff6f61" fontSize="25" fontWeight="700" fontFamily="Noto Serif TC">×2.5</text>
            <text x="348" y="113" textAnchor="middle" fill="#ff6f61" fontSize="25" fontWeight="700" fontFamily="Noto Serif TC">×5.5</text>

            <text x="124" y="444" textAnchor="middle" fill="#8fb0bc" fontSize="13">帛琉 GDP</text>
            <text x="236" y="444" textAnchor="middle" fill="#8fb0bc" fontSize="13">調適成本</text>
            <text x="348" y="444" textAnchor="middle" fill="#8fb0bc" fontSize="13">氣候經費</text>
          </svg>
        </div>
        </div>

        {/* 交棒給兩頁政策建議 */}
        <div data-anim className="shrink-0 border-t border-white/10 pt-4">
          <div className="flex items-baseline gap-4">
            <span className="shrink-0 text-[12.5px] tracking-[0.3em] text-lagoon">接續</span>
            <p className="text-[15.5px] leading-relaxed text-ink/85">
              四個洞察，收束成兩條政策建議：
              <span className="font-semibold text-ink">對內</span>守住底線，把錢導回餐桌；
              <span className="font-semibold text-ink">對外</span>善用籌碼，把資源換回島上。
            </p>
          </div>
        </div>
      </div>
    </SlideFrame>
  )
}

const POLICY_PARTS = [
  { k: 'in', n: '1', tag: '對內', t: '守住底線，把錢導回餐桌', href: '#s17' },
  { k: 'out', n: '2', tag: '對外', t: '善用籌碼，把資源換回島上', href: '#s18' },
]

// 兩頁政策建議共用的「同一組結論・兩個部分」位置指示；點另一段可直接跳到該頁
function PolicySplit({ active }) {
  return (
    <div data-anim className="flex shrink-0 items-stretch self-start rounded-full border border-white/[0.08] bg-surface/45 p-1">
      {POLICY_PARTS.map((p) => {
        const on = p.k === active
        const inner = (
          <>
            <span
              className={`num flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[11.5px] font-bold ${
                on ? 'bg-lagoon text-abyss' : 'border border-white/15 text-faint'
              }`}
            >
              {p.n}
            </span>
            <span className={`font-semibold tracking-[0.18em] ${on ? 'text-lagoon' : 'text-muted'}`}>{p.tag}</span>
            <span className={on ? 'text-ink' : 'text-faint'}>{p.t}</span>
          </>
        )
        const cls = `flex items-center gap-2.5 rounded-full px-4 py-[7px] text-[14px] leading-none ${
          on ? 'bg-lagoon/[0.14] shadow-[inset_0_0_0_1px_rgba(63,208,220,0.28)]' : 'hover:bg-white/[0.04]'
        }`
        return on ? (
          <div key={p.k} className={cls} aria-current="step">
            {inner}
          </div>
        ) : (
          <a key={p.k} href={p.href} className={cls}>
            {inner}
          </a>
        )
      })}
    </div>
  )
}

const S17_STEPS = [
  { x: 112, stage: '財源', t: ['觀光環境費', '與漁業規費'], d: ['旅客環境費與入漁規費，', '成為穩定的保育財源'] },
  { x: 344, stage: '制度', t: ['海洋公正', '轉型基金'], d: ['兩筆收入制度化、專款專用，', '不與一般預算混用'] },
  { x: 576, stage: '建設', t: ['各州冷鏈', '與集魚裝置'], d: ['在 16 州建置小型冷鏈，', '讓本土漁船捕得到、運得回'] },
  { x: 808, stage: '供應', t: ['平價鮪魚', '回到餐桌'], d: ['以合理價格供應本地市場，', '取代進口與高價鮪魚'] },
  { x: 1040, stage: '減壓', t: ['近岸捕撈', '壓力下降'], d: ['家庭不必回頭抓礁魚，', '珊瑚礁生態得以喘息'] },
]

export function S17() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (isPrintView()) return
    const root = rootRef.current
    if (!root) return
    const glow = root.querySelector('[data-s17-glow]')
    if (!glow) return

    // 只保留「光輝沿著水平軸流動」：一道柔光由左掃到右，週而復始
    gsap.set(glow, { x: -160, opacity: 0 })
    const tl = gsap.timeline({ delay: 0.35 })
    tl.to(glow, { opacity: 1, duration: 0.7 })
    const loop = gsap.to(glow, {
      x: 1290,
      duration: 4.8,
      ease: 'none',
      repeat: -1,
      delay: 0.4,
    })

    if (import.meta.env.DEV) window.__s17 = { tl, loop }
    return () => {
      tl.kill()
      loop.kill()
    }
  }, [])

  return (
    <SlideFrame
      section="conclusion"
      title={
        <>
          政策建議（一）
          <span className="mx-3 inline-block rounded-full border border-lagoon/45 bg-lagoon/10 px-3.5 py-[3px] align-[4px] font-body text-[15px] font-semibold tracking-[0.22em] text-lagoon">
            對內
          </span>
          守住底線，把錢導回餐桌
        </>
      }
      sub={
        <>
          <div>政策建議 1／2・對內</div>
          <div className="mt-0.5 text-[12px] text-faint">對應 TOWS：WO・WT</div>
        </>
      }
    >
      <div ref={rootRef} className="flex h-full flex-col">
        <PolicySplit active="in" />

        {/* 治理條件 */}
        <div data-anim className="mt-3 flex shrink-0 items-center gap-3">
          <span className="shrink-0 text-[13.5px] tracking-[0.3em] text-muted">治理條件</span>
          {['海洋空間規劃數據全公開', '16 州・領袖・婦女進決策', '科學規劃＋公開聽證', '≥30% 不可交易核心'].map((t) => (
            <span key={t} className="rounded-full border border-lagoon/35 px-4 py-1.5 text-[14.5px] text-ink/85">
              {t}
            </span>
          ))}
        </div>

        <svg className="my-auto block w-full" viewBox="0 0 1152 300" fill="none">
          <defs>
            <linearGradient id="s17-axis" gradientUnits="userSpaceOnUse" x1="72" y1="0" x2="1112" y2="0">
              <stop offset="0" stopColor="#3fd0dc" stopOpacity="0.22" />
              <stop offset="0.55" stopColor="#3fd0dc" stopOpacity="0.55" />
              <stop offset="1" stopColor="#6fcf97" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="s17-sweep" gradientUnits="userSpaceOnUse" x1="-160" y1="0" x2="160" y2="0">
              <stop offset="0" stopColor="#e9f4f2" stopOpacity="0" />
              <stop offset="0.5" stopColor="#e9f4f2" stopOpacity="0.95" />
              <stop offset="1" stopColor="#e9f4f2" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="s17-orb" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#c8f4f8" stopOpacity="0.5" />
              <stop offset="1" stopColor="#3fd0dc" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="s17-end" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#6fcf97" stopOpacity="0.26" />
              <stop offset="1" stopColor="#6fcf97" stopOpacity="0" />
            </radialGradient>
            <filter id="s17-soft" x="-60%" y="-600%" width="220%" height="1300%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <clipPath id="s17-rail-clip">
              <rect x="72" y="136" width="1044" height="64" />
            </clipPath>
          </defs>

          {/* 水平主軸：一條不彎曲的資金動線，由左流向餐桌 */}
          <line x1="72" y1="168" x2="1112" y2="168" stroke="#8fb0bc" strokeOpacity="0.16" strokeWidth="2" />
          <line x1="72" y1="168" x2="1112" y2="168" stroke="url(#s17-axis)" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M 1102 161 L 1114 168 L 1102 175"
            stroke="#6fcf97"
            strokeOpacity="0.8"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <circle cx="1040" cy="168" r="54" fill="url(#s17-end)" />

          {/* 流動光輝：沿水平軸由左掃到右，不超出軸線 */}
          <g clipPath="url(#s17-rail-clip)">
            <g data-s17-glow opacity="0" filter="url(#s17-soft)">
              <rect x="-160" y="164" width="320" height="8" rx="4" fill="url(#s17-sweep)" />
              <ellipse cx="0" cy="168" rx="42" ry="16" fill="url(#s17-orb)" />
            </g>
          </g>

          {S17_STEPS.map((s, i) => {
            const last = i === S17_STEPS.length - 1
            const c = last ? '#6fcf97' : '#3fd0dc'
            return (
              <g key={s.stage} data-anim>
                <text x={s.x} y="34" textAnchor="middle" fill={c} fillOpacity="0.9" fontSize="12.5" letterSpacing="4">
                  {s.stage}
                </text>
                <text x={s.x} y="72" textAnchor="middle" fill="#e9f4f2" fontSize="21" fontWeight="600" fontFamily="Noto Serif TC">
                  {s.t[0]}
                </text>
                <text x={s.x} y="101" textAnchor="middle" fill="#e9f4f2" fontSize="21" fontWeight="600" fontFamily="Noto Serif TC">
                  {s.t[1]}
                </text>
                <line x1={s.x} y1="120" x2={s.x} y2="144" stroke={c} strokeOpacity="0.3" strokeWidth="1.2" />
                <circle cx={s.x} cy="168" r="25" fill="#04121e" stroke={c} strokeOpacity="0.5" strokeWidth="1.5" />
                <circle cx={s.x} cy="168" r="25" fill={c} fillOpacity="0.07" />
                <text x={s.x} y="175" textAnchor="middle" fill={c} fontSize="17" fontWeight="700" fontFamily="Noto Serif TC">
                  {`0${i + 1}`}
                </text>
                {s.d.map((line, li) => (
                  <text key={line} x={s.x} y={216 + li * 25} textAnchor="middle" fill="#8fb0bc" fontSize="14.5">
                    {line}
                  </text>
                ))}
              </g>
            )
          })}
        </svg>

        {/* 一句話總結整條動線 */}
        <div data-anim className="shrink-0 border-t border-white/10 pt-4">
          <div className="flex items-baseline gap-4">
            <span className="shrink-0 text-[12.5px] tracking-[0.3em] text-kelp">結果</span>
            <p className="text-[15.5px] leading-relaxed text-ink/85">
              保育的收益沿著制度流回餐桌：家庭不必回頭抓礁魚，近岸珊瑚礁的壓力自然下降。
            </p>
          </div>
        </div>
      </div>
    </SlideFrame>
  )
}

const S18_TECH = [
  {
    name: '衛星暗船偵測',
    en: 'DARK VESSEL DETECTION',
    desc: '抓出關閉定位系統、偷偷捕魚的非法漁船。',
  },
  {
    name: '合成孔徑雷達',
    en: 'SAR',
    desc: '不受天氣與黑夜影響，全天候監看海域。',
  },
  {
    name: '環境 DNA 監測',
    en: 'eDNA',
    desc: '只需採集海水，就能掌握魚群生態。',
  },
]

const S18_DEALS = [
  {
    t: '港口基礎建設投資',
    d: '以基礎建設合作，換取漁業議題的彈性。',
  },
  {
    t: '成立合資企業聯合經營',
    d: '以共同經營與收益共享，取代漁權讓步。',
  },
]

export function S18() {
  return (
    <SlideFrame
      section="conclusion"
      title={
        <>
          政策建議（二）
          <span className="mx-3 inline-block rounded-full border border-lagoon/45 bg-lagoon/10 px-3.5 py-[3px] align-[4px] font-body text-[15px] font-semibold tracking-[0.22em] text-lagoon">
            對外
          </span>
          善用籌碼，把資源換回島上
        </>
      }
      sub={
        <>
          <div>政策建議 2／2・對外</div>
          <div className="mt-0.5 text-[12px] text-faint">對應 TOWS：WO・ST</div>
        </>
      }
    >
      <div className="flex h-full flex-col">
        <PolicySplit active="out" />

        <div className="flex min-h-0 flex-1 items-center">
          <div className="flex w-full gap-12">
          {/* 01 科技賦能：用國際聲望換三項監測科技 */}
        <div data-anim className="relative flex min-w-0 flex-1 basis-0 flex-col">
          <div className="flex items-center gap-3">
            <span className="num text-[13px] tracking-[0.22em] text-lagoon">01</span>
            <span className="text-[13px] tracking-[0.32em] text-lagoon">科技賦能</span>
            <span className="h-px flex-1 bg-lagoon/20" />
          </div>

          <h3 className="mt-4 font-display text-[36px] font-bold leading-tight text-ink">
            用聲望，<span className="text-lagoon">換三項科技</span>
          </h3>
          <p className="mt-2.5 max-w-[440px] text-[14.5px] leading-relaxed text-muted">
            全球第一個批准《公海條約》的國家，用國際環保聲望向國際組織爭取科技，補上巡邏船的不足。
          </p>

          <div className="mt-6 flex flex-col gap-4">
            {S18_TECH.map((t, i) => (
              <div key={t.name} className={`flex gap-4 ${i > 0 ? 'border-t border-white/10 pt-4' : ''}`}>
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-lagoon/35 bg-lagoon/[0.07]">
                  <span className="h-1.5 w-1.5 rounded-full bg-lagoon" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2.5">
                    <span className="font-display text-[21px] font-bold text-ink">{t.name}</span>
                    <span className="text-[11px] tracking-[0.2em] text-faint">{t.en}</span>
                  </div>
                  <p className="mt-1 text-[14.5px] leading-relaxed text-muted">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="w-px shrink-0 self-stretch bg-white/[0.08]" />

        {/* 02 外交轉型：不拿保護區交換，改換投資與經營籌碼 */}
        <div data-anim className="relative flex min-w-0 flex-1 basis-0 flex-col">
          <div className="flex items-center gap-3">
            <span className="num text-[13px] tracking-[0.22em] text-lagoon">02</span>
            <span className="text-[13px] tracking-[0.32em] text-lagoon">外交轉型</span>
            <span className="h-px flex-1 bg-lagoon/20" />
          </div>

          <h3 className="mt-4 font-display text-[36px] font-bold leading-tight text-ink">
            不犧牲保護區，<span className="text-lagoon">改換籌碼</span>
          </h3>
          <p className="mt-2.5 max-w-[440px] text-[14.5px] leading-relaxed text-muted">
            面對日本要求開放捕魚的壓力，在堅守 80% 禁漁精神下，把談判桌上的一手從「漁權」換成「投資與經營」。
          </p>

          <div className="mt-6 flex flex-col gap-4">
            {S18_DEALS.map((d, i) => (
              <div key={d.t} className={`flex gap-4 ${i > 0 ? 'border-t border-white/10 pt-4' : ''}`}>
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-lagoon/35 bg-lagoon/[0.07]">
                  <span className="h-1.5 w-1.5 rounded-full bg-lagoon" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-[21px] font-bold text-ink">{d.t}</div>
                  <p className="mt-1 text-[14.5px] leading-relaxed text-muted">{d.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        </div>
        </div>

        {/* 與 S17 相同的「結果」收束 */}
        <div data-anim className="shrink-0 border-t border-white/10 pt-4">
          <div className="flex items-baseline gap-4">
            <span className="shrink-0 text-[12.5px] tracking-[0.3em] text-kelp">結果</span>
            <p className="text-[15.5px] leading-relaxed text-ink/85">
              不必在保育與外交之間二選一：用聲望換來的科技補上執法缺口，用投資與合資換掉漁權讓步。
            </p>
          </div>
        </div>
      </div>
    </SlideFrame>
  )
}
