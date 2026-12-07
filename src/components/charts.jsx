const DEEP = {
  '#3fd0dc': '#1fa3b5',
  '#e9b44c': '#c08a28',
  '#ff6f61': '#e1503f',
  '#6fcf97': '#43a86e',
  '#9a8cff': '#7e70e0',
}

export function HBar({ label, value, max = 100, display, color = '#3fd0dc', target, targetLabel, note }) {
  const pct = Math.min(100, (value / max) * 100)
  const fill = DEEP[color] || color
  return (
    <div className="bar-mark" title={`${label}：${display ?? value}`}>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <span className="text-[13px] text-ink/90">{label}</span>
        <span className="num text-[15px] font-semibold" style={{ color }}>
          {display ?? value}
        </span>
      </div>
      <div className="relative h-[12px] rounded-[6px] bg-surface2/60">
        <div
          className="absolute inset-y-0 left-0 rounded-l-[6px] rounded-r-[4px]"
          style={{ width: `${pct}%`, background: fill }}
        />
        {target != null && (
          <div
            className="absolute -inset-y-[3px] w-[2px] rounded-full"
            style={{ left: `${(target / max) * 100}%`, background: '#e9f4f2' }}
            title={targetLabel}
          />
        )}
      </div>
      {(targetLabel || note) && (
        <div className="mt-1 flex justify-between text-[11.5px] text-faint">
          <span>{note}</span>
          <span>{targetLabel}</span>
        </div>
      )}
    </div>
  )
}

export function Donut({ pct, color = '#3fd0dc', size = 120, stroke = 13, children }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const fill = DEEP[color] || color
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#10314a" strokeWidth={stroke} opacity={0.6} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={fill} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${(pct / 100) * c} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

export function FlowChain({ steps, color = '#3fd0dc', className = '' }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-1.5 gap-y-2 ${className}`}>
      {steps.map((s, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <span
            className="rounded-lg px-3 py-1.5 text-[13px] leading-snug"
            style={{ background: `${color}14`, border: `1px solid ${color}3a`, color: '#e9f4f2' }}
          >
            {s}
          </span>
          {i < steps.length - 1 && (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 5l7 7-7 7" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
      ))}
    </div>
  )
}