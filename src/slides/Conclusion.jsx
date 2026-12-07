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
      <div ref={rootRef} className="flex h-full items-center gap-14">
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
          <svg viewBox="-40 95 520 357" fill="none" className="mt-12" style={{ width: '100%', height: 'auto' }}>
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
    </SlideFrame>
  )
}

const S17_NODES = [
  { x: 90, y: 100, t: '環境費・規費', d: '旅客與漁業' },
  { x: 330, y: 160, t: '轉型基金', d: '制度化專款' },
  { x: 560, y: 220, t: '冷鏈・集魚', d: '各州建置' },
  { x: 790, y: 280, t: '平價鮪魚', d: '回到餐桌' },
  { x: 1020, y: 340, t: '減少近岸捕撈', d: '保育的收益，回到承擔代價的家庭與漁民' },
]

function s17Curve(pts) {
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]
    const b = pts[i]
    const dx = (b.x - a.x) * 0.45
    d += ` C ${a.x + dx} ${a.y} ${b.x - dx} ${b.y} ${b.x} ${b.y}`
  }
  return d
}

export function S17() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (isPrintView()) return
    const root = rootRef.current
    if (!root) return
    const pipe = root.querySelector('[data-s17-pipe]')
    const flow = root.querySelector('[data-s17-flow]')
    const len = pipe.getTotalLength()
    gsap.set(pipe, { strokeDasharray: len, strokeDashoffset: len })
    gsap.set(flow, { opacity: 0 })
    const tl = gsap.timeline({ delay: 0.3 })
    tl.to(pipe, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' })
      .to(flow, { opacity: 1, duration: 0.4 }, 1.0)
    const loop = gsap.to(flow, { strokeDashoffset: -40, duration: 1.1, ease: 'none', repeat: -1, delay: 1.3 })
    return () => {
      tl.kill()
      loop.kill()
    }
  }, [])

  return (
    <SlideFrame section="conclusion" title="政策建議（一）：守住底線，把錢導回餐桌">
      <div ref={rootRef} className="flex h-full flex-col">
        {/* 治理條件 */}
        <div data-anim className="flex shrink-0 items-center justify-end gap-3">
          <span className="text-[14px] tracking-[0.3em] text-muted">治理條件</span>
          {['海洋空間規劃數據全公開', '16 州・領袖・婦女進決策', '科學規劃＋公開聽證', '≥30% 不可交易核心'].map((t) => (
            <span key={t} className="rounded-full border border-lagoon/35 px-4 py-2 text-[15px] text-ink/85">
              {t}
            </span>
          ))}
        </div>

        <svg className="mt-4 block min-h-0 w-full flex-1" viewBox="0 20 1180 480" fill="none">
          <defs>
            <radialGradient id="s17-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#3fd0dc" stopOpacity="0.3" />
              <stop offset="1" stopColor="#3fd0dc" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* 資金管路 */}
          <path
            data-s17-pipe
            d={s17Curve(S17_NODES)}
            stroke="#3fd0dc"
            strokeOpacity="0.4"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            data-s17-flow
            d={s17Curve(S17_NODES)}
            stroke="#3fd0dc"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="14 26"
          />

          <circle cx="1020" cy="340" r="52" fill="url(#s17-glow)" />

          {S17_NODES.map((n, i) => (
            <g key={n.t} data-anim>
              <circle cx={n.x} cy={n.y} r="28" fill="#04121e" stroke="#3fd0dc" strokeOpacity="0.55" />
              <text x={n.x} y={n.y + 7} textAnchor="middle" fill="#3fd0dc" fontSize="19" fontWeight="700" fontFamily="Noto Serif TC">
                {i + 1}
              </text>
              <text x={n.x} y={n.y + 62} textAnchor="middle" fill="#e9f4f2" fontSize="24" fontWeight="600" fontFamily="Noto Serif TC">
                {n.t}
              </text>
              <text x={n.x} y={n.y + 102} textAnchor="middle" fill="#8fb0bc" fontSize="16">
                {(n.d.length > 9 ? n.d.split('，') : [n.d]).map((line, li) => (
                  <tspan key={line} x={n.x} dy={li === 0 ? 0 : 21}>
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          ))}
        </svg>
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
    <SlideFrame section="conclusion" title="政策建議（二）：善用籌碼，爭取資源">
      <div className="flex h-full items-center">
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
    </SlideFrame>
  )
}
