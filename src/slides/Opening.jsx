import { COURSE } from '../data/content'
import { SlideFrame, Card, CardTitle, SECTIONS } from '../components/ui'

export function S01() {
  return (
    <div className="flex h-full flex-col justify-center px-20">
      <div data-anim className="mb-4 text-[13.5px] tracking-wide text-muted">
        {COURSE.school}・{COURSE.course}
      </div>
      <div data-anim className="mb-3 text-[15px] tracking-[0.2em] text-lagoon">個案分析</div>
      <h1 data-anim className="font-display text-[58px] font-black leading-[1.18] text-ink">
        SDG 14 在帛琉的
        <br />
        行動方案
      </h1>
      <p data-anim className="mt-5 max-w-[520px] text-[17px] leading-relaxed text-muted">
        小島嶼、大海洋的十字路口——
        <br />
        從 80% 禁漁，看保育與生計的兩難。
      </p>
      <div data-anim className="mt-10 flex items-center gap-4 text-[13.5px] text-faint">
        <span>{COURSE.group}</span>
        <span className="h-3 w-px bg-faint/40" />
        <span>指導老師：{COURSE.teacher}</span>
        <span className="h-3 w-px bg-faint/40" />
        <span>{COURSE.date}</span>
      </div>
      <div data-anim className="mt-4 space-y-1 text-[13px] leading-relaxed text-faint">
        <div className="flex gap-3">
          <span className="shrink-0 text-muted">組長</span>
          <span>
            黃柔倩<span className="num">（01357039）</span>、
            鄧崑巖<span className="num">（01357140）</span>
          </span>
        </div>
        <div className="flex gap-3">
          <span className="shrink-0 text-muted">組員</span>
          <span>
            吳睿凌<span className="num">（01468119）</span>、
            高睿擇<span className="num">（01372035）</span>、
            廖翊岑<span className="num">（01468007）</span>、
            陳孟琪<span className="num">（01377009）</span>
          </span>
        </div>
      </div>
    </div>
  )
}

const AGENDA = [
  { n: '壹', t: 'SDG 14 的定義', p: '03–05', sec: 'sdg' },
  { n: '貳', t: '帛琉的問題描述', p: '06–11', sec: 'problem' },
  { n: '參', t: '行動方案分析與前景評估', p: '12–15', sec: 'action' },
  { n: '肆', t: '結論與討論', p: '16–18', sec: 'conclusion' },
  { n: '伍', t: '參考文獻', p: '19–20', sec: 'refs' },
  { n: '陸', t: '團隊分工與結尾', p: '21–22', sec: 'team' },
]

const QUESTIONS = [
  { q: 'SDG 14 到底在管什麼？', d: '條文天平：保育 × 永續利用', c: '#3fd0dc' },
  { q: '帛琉的海洋出了什麼事？', d: '環境・經濟・社會・政治四層壓力', c: '#ff6f61' },
  { q: '行動方案為何陷入兩難？', d: '三層組合拳 × 四大執行落差', c: '#e9b44c' },
  { q: '我們會給帛琉什麼建議？', d: '公正轉型 × 科技賦能 × 台灣啟示', c: '#6fcf97' },
]

export function S02() {
  return (
    <SlideFrame section="intro" title="簡報大綱：四個核心提問">
      <div className="grid h-full grid-cols-[1.05fr_1fr] gap-10">
        <div className="flex flex-col justify-center gap-3.5">
          {AGENDA.map((a) => (
            <div key={a.n} data-anim className="flex items-center gap-4 rounded-xl border border-transparent px-5 py-3.5 hover:border-faint/20">
              <span className="font-display text-[21px] font-bold" style={{ color: SECTIONS[a.sec].color }}>
                {a.n}
              </span>
              <span className="flex-1 text-[17.5px] text-ink">{a.t}</span>
              <span className="num w-[84px] text-right text-[13px] text-faint">{a.p}</span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 content-center gap-3.5">
          {QUESTIONS.map((q, i) => (
            <Card key={i} data-anim accent={q.c} className="flex items-center gap-4 !py-4">
              <span className="num font-display text-[24px] font-bold" style={{ color: q.c }}>
                Q{i + 1}
              </span>
              <div>
                <div className="text-[17px] font-medium text-ink">{q.q}</div>
                <div className="mt-0.5 text-[13.5px] text-muted">{q.d}</div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </SlideFrame>
  )
}