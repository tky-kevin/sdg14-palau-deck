export const SECTIONS = {
  intro: { label: '開場', color: '#8fb0bc' },
  sdg: { label: '壹・SDG 14 的定義', color: '#3fd0dc', weight: '10%' },
  problem: { label: '貳・帛琉的問題描述', color: '#ff6f61', weight: '40%' },
  action: { label: '參・行動方案與前景', color: '#e9b44c', weight: '30%' },
  conclusion: { label: '肆・結論與討論', color: '#6fcf97', weight: '20%' },
  refs: { label: '伍・參考文獻', color: '#8fb0bc' },
  team: { label: '陸・分工與結尾', color: '#9a8cff' },
}

export function SlideFrame({ section, title, sub, children }) {
  return (
    <div className="flex h-full flex-col px-16 pt-12 pb-14">
      <header data-anim className="mb-6 flex items-end justify-between">
        <div>
          <h2 className="font-display text-[38px] font-bold leading-tight text-ink">{title}</h2>
        </div>
        {sub && <div className="pb-1 text-right text-[13px] leading-relaxed text-muted">{sub}</div>}
      </header>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  )
}

export function Card({ children, className = '', accent, ...rest }) {
  return (
    <div
      className={`card p-5 ${className}`}
      style={accent ? { borderColor: `${accent}55` } : undefined}
      {...rest}
    >
      {children}
    </div>
  )
}

export function CardTitle({ children, color = '#3fd0dc', className = '' }) {
  return (
    <div className={`mb-2 text-[13px] font-medium tracking-wide ${className}`} style={{ color }}>
      {children}
    </div>
  )
}

export function Stat({ value, unit, label, sub, color = '#e9f4f2', size = 'text-[34px]' }) {
  return (
    <div>
      <div className={`num font-display font-bold leading-none ${size}`} style={{ color }}>
        {value}
        {unit && <span className="ml-1 text-[16px] font-medium text-muted">{unit}</span>}
      </div>
      <div className="mt-1.5 text-[13.5px] text-ink/90">{label}</div>
      {sub && <div className="mt-0.5 text-[12px] leading-snug text-muted">{sub}</div>}
    </div>
  )
}

export function Chip({ children, color = '#3fd0dc', filled = false }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px]"
      style={
        filled
          ? { background: `${color}22`, color, border: `1px solid ${color}44` }
          : { border: `1px solid ${color}55`, color }
      }
    >
      {children}
    </span>
  )
}

export function LegendDot({ color, children }) {
  return (
    <span className="inline-flex items-center gap-2 text-[12.5px] text-muted">
      <span className="inline-block h-2.5 w-2.5 rounded-[3px]" style={{ background: color }} />
      {children}
    </span>
  )
}

export function Footnote({ children }) {
  return <div className="text-[11.5px] leading-relaxed text-faint">{children}</div>
}

export function Arrow({ color = '#5e7e8c', size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
      <path d="M5 12h14m0 0-6-6m6 6-6 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}