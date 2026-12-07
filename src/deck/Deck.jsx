import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import MapCanvas from '../map/MapCanvas'
import { W, H } from '../map/engine'
import { SLIDES } from './slides'
import { readEmbeddedNotes, saveNotesToFile } from './notesFile'
import { SECTIONS } from '../components/ui'

const pad = (n) => String(n + 1).padStart(2, '0')

// 講者備忘錄可直接在面板內編輯，修改自動存在瀏覽器（localStorage），換頁或重開都還在。
const NOTES_STORE_KEY = 'palau-sdg14:notes'

function readStoredNotes() {
  try {
    const parsed = JSON.parse(localStorage.getItem(NOTES_STORE_KEY) || 'null')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function writeStoredNotes(notes) {
  try {
    if (Object.keys(notes).length) localStorage.setItem(NOTES_STORE_KEY, JSON.stringify(notes))
    else localStorage.removeItem(NOTES_STORE_KEY)
  } catch {
    /* 無痕模式或瀏覽器限制時仍可編輯，只是不會保存 */
  }
}

function fromHash() {
  const m = location.hash.match(/^#s(\d{2})$/)
  if (m) {
    const i = parseInt(m[1], 10) - 1
    if (i >= 0 && i < SLIDES.length) return i
  }
  return 0
}

export default function Deck() {
  const [index, setIndex] = useState(fromHash)
  const [overview, setOverview] = useState(false)
  const [notes, setNotes] = useState(false)
  const [editedNotes, setEditedNotes] = useState(readStoredNotes)
  const [baseNotes, setBaseNotes] = useState(readEmbeddedNotes)
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')
  const [scale, setScale] = useState(1)
  const [mapOn, setMapOn] = useState(() => !SLIDES[fromHash()].map?.hide)
  const engineRef = useRef(null)
  const contentRef = useRef(null)
  const stepHandlerRef = useRef(null)

  useEffect(() => {
    const onResize = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H))
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    engineRef.current?.setResolution(scale)
  }, [scale])

  useEffect(() => {
    writeStoredNotes(editedNotes)
  }, [editedNotes])

  useEffect(() => {
    const onHash = () => setIndex(fromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = useCallback((i) => {
    setIndex(Math.max(0, Math.min(SLIDES.length - 1, i)))
    setOverview(false)
  }, [])

  const step = useCallback((d) => {
    // 這一頁若還有分段（例如 S06 的地圖運鏡），先讓它吃掉「下一頁」
    if (d > 0 && stepHandlerRef.current?.()) {
      setOverview(false)
      return
    }
    setIndex((i) => Math.max(0, Math.min(SLIDES.length - 1, i + d)))
    setOverview(false)
  }, [])

  const registerStep = useCallback((fn) => {
    stepHandlerRef.current = fn
    return () => {
      if (stepHandlerRef.current === fn) stepHandlerRef.current = null
    }
  }, [])

  useEffect(() => {
    const s = SLIDES[index]
    if (!s.map?.hide) {
      setMapOn(true)
      return
    }
    // 非地圖頁：一進頁就開始淡出，讓地圖邊繼續運鏡邊淡出，而不是先走到定點才消失
    setMapOn(false)
  }, [index])

  useEffect(() => {
    const slide = SLIDES[index]
    if (slide.map) engineRef.current?.apply(slide.map)
    history.replaceState(null, '', `#s${pad(index)}`)
    const el = contentRef.current
    if (el) {
      const targets = el.querySelectorAll('[data-anim]')
      gsap.killTweensOf(targets)
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out' })
      gsap.fromTo(
        targets,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.055, delay: 0.08, ease: 'power2.out' },
      )
      // 保險：若瀏覽器暫停動畫時鐘（背景分頁等），仍強制顯示內容
      const safety = setTimeout(() => gsap.set([el, ...targets], { opacity: 1, y: 0 }), 1400)
      return () => clearTimeout(safety)
    }
  }, [index])

  useEffect(() => {
    const onKey = (e) => {
      // 正在編輯備忘錄時，把按鍵留給文字輸入（空白、方向鍵、N 等都不要觸發翻頁）
      const t = e.target
      if (t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) {
        if (e.key === 'Escape') t.blur()
        return
      }
      if (e.key === 'Escape') { setOverview((v) => !v); return }
      if (overview) return
      switch (e.key) {
        case 'ArrowRight': case 'ArrowDown': case ' ': case 'PageDown':
          e.preventDefault(); step(1); break
        case 'ArrowLeft': case 'ArrowUp': case 'PageUp':
          e.preventDefault(); step(-1); break
        case 'Home': e.preventDefault(); go(0); break
        case 'End': e.preventDefault(); go(SLIDES.length - 1); break
        case 'g': case 'G': setOverview(true); break
        case 'n': case 'N': setNotes((v) => !v); break
        case 'f': case 'F':
          if (document.fullscreenElement) document.exitFullscreen()
          else document.documentElement.requestFullscreen()
          break
        default: break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, overview, go, step])

  const slide = SLIDES[index]
  const Comp = slide.Comp
  const sec = SECTIONS[slide.sec]
  const baseline = baseNotes[slide.id] ?? slide.notes ?? ''
  const noteText = editedNotes[slide.id] ?? baseline
  const noteEdited = noteText !== baseline

  const onNoteChange = (e) => {
    const value = e.target.value
    setEditedNotes((prev) => {
      const next = { ...prev }
      if (value === baseline) delete next[slide.id]
      else next[slide.id] = value
      return next
    })
  }

  const resetNote = () => {
    setEditedNotes((prev) => {
      if (!Object.prototype.hasOwnProperty.call(prev, slide.id)) return prev
      const next = { ...prev }
      delete next[slide.id]
      return next
    })
  }

  const saveAllNotes = async () => {
    if (saving) return
    setSaving(true)
    setSaveMsg('')
    const merged = {}
    for (const s of SLIDES) {
      const text = editedNotes[s.id] ?? baseNotes[s.id] ?? s.notes ?? ''
      if (text !== (s.notes ?? '')) merged[s.id] = text
    }
    const res = await saveNotesToFile(merged)
    if (res.ok && res.wroteFile) {
      setBaseNotes(merged)
      setEditedNotes({})
    }
    setSaving(false)
    if (res.message) {
      setSaveMsg(res.message)
      setTimeout(() => setSaveMsg(''), 6000)
    }
  }

  return (
    <div className="flex h-full items-center justify-center">
      <div style={{ width: W * scale, height: H * scale }} className="relative">
        <div
          className="absolute left-0 top-0 overflow-hidden bg-abyss"
          style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left' }}
        >
          <div
            className="absolute inset-0 transition-opacity duration-500"
            style={{ opacity: mapOn ? 1 : 0 }}
            aria-hidden={!mapOn}
          >
            <MapCanvas engineRef={engineRef} />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(2,10,18,0.55)_100%)]" />
          <div ref={contentRef} key={slide.id} className="absolute inset-0">
            <Comp engineRef={engineRef} registerStep={registerStep} onNext={() => step(1)} />
          </div>

          {/* 底部控制列：左、右區塊各自絕對定位，中央進度條永遠固定在畫面正中 */}
          <div className="absolute inset-x-0 bottom-0 h-10">
            <div className="absolute left-6 top-1/2 flex -translate-y-1/2 items-center gap-1.5 text-[11px] text-faint">
              <button onClick={() => setOverview(true)} className="rounded px-2 py-1 transition-colors hover:bg-surface2/60 hover:text-muted" title="頁碼總覽（G）">
                總覽 G
              </button>
              <button onClick={() => setNotes((v) => !v)} className={`rounded px-2 py-1 transition-colors hover:bg-surface2/60 hover:text-muted ${notes ? 'text-lagoon' : ''}`} title="講者備忘錄（N）">
                備忘錄 N
              </button>
              <button
                onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())}
                className="rounded px-2 py-1 transition-colors hover:bg-surface2/60 hover:text-muted"
                title="全螢幕（F）"
              >
                全螢幕 F
              </button>
              <button
                onClick={() => window.open(`${location.href.split('#')[0]}#print`, '_blank')}
                className="rounded px-2 py-1 transition-colors hover:bg-surface2/60 hover:text-muted"
                title="列印模式：22 頁一次排好（另開新頁）"
              >
                列印
              </button>
            </div>
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-[5px]">
              {SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => go(i)}
                  title={`${pad(i)} ${s.title}`}
                  className="group py-1.5"
                >
                  <span
                    className="block h-[3px] w-[14px] rounded-full transition-all group-hover:opacity-100"
                    style={{
                      background: i === index ? SECTIONS[s.sec].color : '#5e7e8c',
                      opacity: i === index ? 1 : 0.35,
                    }}
                  />
                </button>
              ))}
            </div>
            <div className="absolute right-6 top-1/2 flex -translate-y-1/2 items-center gap-3 text-[11.5px]">
              <span style={{ color: sec.color }}>{sec.label}</span>
              <span className="num text-muted">{pad(index)}／{SLIDES.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 講者備忘錄 */}
      {notes && (
        <aside className="fixed right-0 top-0 z-50 flex h-full w-[400px] flex-col border-l hairline bg-[#050f1a]/[0.97] backdrop-blur-md">
          <div className="flex items-center justify-between border-b hairline px-5 py-3.5">
            <div>
              <div className="text-[12px] tracking-wide text-lagoon">
                講者備忘錄
                {noteEdited && (
                  <span className="ml-2 text-[11px] font-normal text-gold">已修改・自動儲存</span>
                )}
              </div>
              <div className="mt-0.5 text-[13px] text-muted">
                <span className="num">{pad(index)}</span>・{slide.title}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {noteEdited && (
                <button onClick={resetNote} className="rounded px-2 py-1 text-[11.5px] text-gold hover:bg-surface2/60" title="還原這一頁的原始備忘錄">
                  還原原文
                </button>
              )}
              <button onClick={() => setNotes(false)} className="rounded px-2 py-1 text-[16px] text-faint hover:text-ink" title="關閉（N）">
                ×
              </button>
            </div>
          </div>
          <textarea
            key={slide.id}
            value={noteText}
            onChange={onNoteChange}
            spellCheck={false}
            autoComplete="off"
            placeholder="可以直接在這裡編輯這一頁的講者備忘錄…"
            aria-label="講者備忘錄"
            className="notes-scroll notes-editor min-h-0 flex-1 overflow-y-auto px-6 py-5 text-[15px] leading-[2] text-ink/90"
          />
          <div className="flex items-center gap-3 border-t hairline px-5 py-2.5">
            <button
              onClick={saveAllNotes}
              disabled={saving}
              className="shrink-0 rounded-full border border-lagoon/40 px-3 py-1 text-[11.5px] text-lagoon transition-colors hover:bg-lagoon/10 disabled:cursor-default disabled:opacity-50"
              title="把目前所有頁面的備忘錄寫進 HTML 檔"
            >
              {saving ? '儲存中…' : '儲存到檔案'}
            </button>
            <span className="text-[11px] leading-snug text-faint">
              {saveMsg || '含全部頁面的備忘錄'}
            </span>
          </div>
          <div className="flex items-center justify-between border-t hairline px-5 py-3 text-[12px] text-faint">
            <button onClick={() => go(index - 1)} disabled={index === 0} className="rounded px-2 py-1 hover:text-muted disabled:opacity-30">
              ← 上一頁
            </button>
            <span className="num">{index + 1} / {SLIDES.length}</span>
            <button onClick={() => go(index + 1)} disabled={index === SLIDES.length - 1} className="rounded px-2 py-1 hover:text-muted disabled:opacity-30">
              下一頁 →
            </button>
          </div>
        </aside>
      )}

      {/* 頁碼總覽 */}
      {overview && (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-abyss/[0.97] backdrop-blur-sm">
          <div className="mx-auto max-w-[1200px] px-10 py-10">
            <div className="mb-6 flex items-baseline justify-between">
              <h3 className="font-display text-[24px] font-bold text-ink">簡報總覽</h3>
              <span className="text-[12.5px] text-faint">點擊跳頁・Esc 返回・← → 翻頁・N 備忘錄</span>
            </div>
            <div className="grid grid-cols-6 gap-3">
              {SLIDES.map((s, i) => {
                const c = SECTIONS[s.sec].color
                return (
                  <button
                    key={s.id}
                    onClick={() => go(i)}
                    className={`card flex h-[104px] flex-col justify-between !rounded-xl p-3.5 text-left transition-transform hover:-translate-y-0.5 ${i === index ? '!border-lagoon/70' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="num font-display text-[20px] font-bold" style={{ color: c }}>
                        {pad(i)}
                      </span>
                    </div>
                    <div className="text-[12px] leading-snug text-ink/85">{s.title}</div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}