// 把編輯後的講者備忘錄寫回單檔 HTML。
// 靜態網頁不能未經同意直接改寫自己被開啟的檔案，因此優先使用 File System Access API
// 讓使用者選擇／覆蓋檔案；瀏覽器不支援時（例如 Firefox、部分 file:// 環境）改用下載。

let sourceHtml = ''
let captured = false

const EMBED_ID = 'palau-notes-data'

// 在 React 掛載前擷取乾淨的原始 HTML（#root 還是空的），之後匯出時以它為模板。
export function captureSource() {
  if (captured) return
  captured = true
  try {
    sourceHtml = '<!doctype html>\n' + document.documentElement.outerHTML
  } catch {
    sourceHtml = ''
  }
}

export function readEmbeddedNotes() {
  try {
    const el = document.getElementById(EMBED_ID)
    const parsed = JSON.parse(el?.textContent || 'null')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

const jsonForScript = (notes) =>
  JSON.stringify(notes)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')

export function buildExportHtml(notes) {
  if (!captured) captureSource()
  if (!sourceHtml) throw new Error('無法取得原始 HTML')

  // 若檔案裡已有上一次嵌入的備忘錄，先移除再換成最新版本
  let src = sourceHtml.replace(
    /<script[^>]*\bid="palau-notes-data"[^>]*>[\s\S]*?<\/script>\s*/g,
    '',
  )
  const tag = `<script id="${EMBED_ID}" type="application/json">${jsonForScript(notes)}</script>`
  if (/<head[^>]*>/i.test(src)) src = src.replace(/<head[^>]*>/i, (m) => `${m}\n    ${tag}`)
  else src = `${tag}\n${src}`

  // 開發模式（外部 /src/main.jsx）匯出的檔案不能離線使用，直接拒絕
  if (/src="\/src\/main\.jsx"/.test(src)) throw new Error('開發模式請先 build 再儲存')
  return src
}

function suggestedName() {
  try {
    const name = decodeURIComponent(location.pathname.split('/').pop() || '')
    if (/\.html?$/i.test(name)) return name
  } catch {
    /* ignore */
  }
  return 'SDG14-帛琉-互動簡報.html'
}

export async function saveNotesToFile(notes) {
  let html
  try {
    html = buildExportHtml(notes)
  } catch (err) {
    return { ok: false, message: err?.message || '無法建立檔案' }
  }

  const filename = suggestedName()
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })

  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: 'HTML 簡報', accept: { 'text/html': ['.html', '.htm'] } }],
      })
      const writable = await handle.createWritable()
      await writable.write(blob)
      await writable.close()
      return { ok: true, wroteFile: true, message: '已寫回檔案，重新整理即可確認' }
    } catch (err) {
      if (err?.name === 'AbortError') return { ok: false, cancelled: true, message: '' }
      // 其他錯誤（例如 file:// 不允許檔案系統 API）改用下載
    }
  }

  const a = document.createElement('a')
  const url = URL.createObjectURL(blob)
  a.href = url
  a.download = `${filename.replace(/\.html?$/i, '')}-已編輯.html`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
  return { ok: true, wroteFile: false, message: '已下載含備忘錄的 HTML，請用它取代原檔' }
}
