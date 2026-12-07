// 把建置好的單檔複製到 docs/，GitHub Pages 就是發佈這個資料夾。
import fs from 'node:fs'

fs.mkdirSync('docs', { recursive: true })
fs.copyFileSync('dist/index.html', 'docs/index.html')
const mb = (fs.statSync('docs/index.html').size / 1048576).toFixed(2)
console.log(`docs/index.html updated (${mb} MB)`)
