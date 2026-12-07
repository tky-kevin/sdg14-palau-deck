import { Fragment } from 'react'
import { SlideFrame, Footnote } from '../components/ui'
import { REFS_1, REFS_2, TEAM, COURSE } from '../data/content'

function RefList({ items, className = '' }) {
  return (
    <ol className={`flex flex-col gap-2.5 ${className}`}>
      {items.map((r, i) => (
        <li key={i} data-anim className="pl-6 -indent-6 text-[12.5px] leading-[1.6] text-ink/85">
          {r}
        </li>
      ))}
    </ol>
  )
}

export function S19() {
  return (
    <SlideFrame section="refs" title="參考文獻（一）：中文文獻與官方英文報告" sub="APA 第七版格式">
      <div className="flex h-full flex-col">
        <RefList items={REFS_1} />
      </div>
    </SlideFrame>
  )
}

export function S20() {
  return (
    <SlideFrame section="refs" title="參考文獻（二）：國際組織與新聞網站資料" sub="APA 第七版格式">
      <div className="grid h-full grid-cols-2 gap-x-10">
        <RefList items={REFS_2.slice(0, 6)} />
        <RefList items={REFS_2.slice(6)} />
      </div>
    </SlideFrame>
  )
}

const TEAM_ROWS = []
for (let i = 0; i < TEAM.length; i += 2) TEAM_ROWS.push(TEAM.slice(i, i + 2))

export function S21() {
  return (
    <SlideFrame section="team" title="團隊分工表">
      <div className="flex h-full flex-col justify-center">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b hairline text-[13px] tracking-wide text-faint">
              <th className="w-[14%] pb-3 pr-4 font-medium">姓名</th>
              <th className="w-[36%] pb-3 pr-10 font-medium">負責工作</th>
              <th className="w-[14%] pb-3 pr-4 font-medium">姓名</th>
              <th className="w-[36%] pb-3 font-medium">負責工作</th>
            </tr>
          </thead>
          <tbody>
            {TEAM_ROWS.map((pair, i) => (
              <tr key={i} data-anim className="border-b hairline">
                {pair.map((m) => (
                  <Fragment key={m.sid}>
                    <td className="py-5 pr-4 text-[15.5px] font-medium text-ink">{m.name}</td>
                    <td className="py-5 pr-10 text-[14px] text-muted">{m.work}</td>
                  </Fragment>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SlideFrame>
  )
}

export function S22() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <h2 data-anim className="font-display text-[52px] font-black leading-tight text-ink">
        簡報完畢・敬請指教
      </h2>
      <p data-anim className="mt-5 text-[16px] text-muted">
        感謝聆聽——歡迎老師與各位同學提問。
      </p>
      <div data-anim className="mt-10 text-[13.5px] text-faint">
        {COURSE.group}｜指導老師：{COURSE.teacher}
      </div>
    </div>
  )
}