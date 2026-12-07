import fs from 'node:fs'
import path from 'node:path'
import { NOTES } from '../src/data/content.js'

const dist = path.resolve('dist')
const htmlPath = path.join(dist, 'index.html')
let html = fs.readFileSync(htmlPath, 'utf8')

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// inline stylesheet
const inlined = []
html = html.replace(
  /<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
  (_, href) => {
    const file = path.join(dist, href.replace(/^\.\//, ''))
    inlined.push(file)
    return `<style>${fs.readFileSync(file, 'utf8')}</style>`
  },
)

// inline module scripts
html = html.replace(
  /<script[^>]+type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
  (_, src) => {
    const file = path.join(dist, src.replace(/^\.\//, ''))
    inlined.push(file)
    return `<script type="module">${fs.readFileSync(file, 'utf8')}</script>`
  },
)

// drop modulepreload links (no external chunks remain)
html = html.replace(/<link[^>]+rel="modulepreload"[^>]*>/g, '')

// 把講者備忘錄一併寫進單檔，開檔即是最新逐字稿（面板仍可用「儲存到檔案」覆寫）
const jsonForScript = (notes) =>
  JSON.stringify(notes)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
const notesTag = `<script id="palau-notes-data" type="application/json">${jsonForScript(NOTES)}</script>`
html = html.replace(/<script[^>]*\bid="palau-notes-data"[^>]*>[\s\S]*?<\/script>\s*/g, '')
html = html.replace(/<head[^>]*>/i, (m) => `${m}\n    ${notesTag}`)

if (/src="\.\/assets\//.test(html) || /href="\.\/assets\//.test(html)) {
  console.error('Some asset references were not inlined:')
  console.error(html.match(/[^"]*assets\/[^"]*/g))
  process.exit(1)
}

fs.writeFileSync(htmlPath, html)
for (const f of inlined) {
  try { fs.unlinkSync(f) } catch { /* 若檔案被佔用則保留，不影響單檔播放 */ }
}
console.log(`inlined single file: ${(fs.statSync(htmlPath).size / 1048576).toFixed(2)} MB`)
