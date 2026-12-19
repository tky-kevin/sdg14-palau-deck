# SDG 14 在帛琉的行動方案｜22 頁互動式網頁簡報

國立臺灣海洋大學「氣候變遷與科技創新」學期報告・第 2 組

## 播放方式

**離線播放（推薦）**：先執行一次 `npm run build`，產出單一檔案 `dist/index.html`（約 2.3 MB，CSS／JS／字型／地圖資料全部內嵌），之後直接雙擊即可在瀏覽器離線播放，不需網路、不需伺服器。`docs/index.html` 是同一個檔案，供 GitHub Pages 發佈使用。建議按 `F` 進入全螢幕。列印模式（`#print`）會自動轉成黑、白、灰配色，適合紙本與 PDF。

**開發模式**：`npm install` 後執行 `npm run dev`，開啟 http://localhost:5173。

## 成品（GitHub Release）

<https://github.com/tky-kevin/sdg14-palau-deck/releases/latest>

| 檔案 | 用途 |
| --- | --- |
| `sdg14-palau-report-v2.0.html` | 單檔離線簡報（22 頁，與 `docs/index.html` 相同） |
| `sdg14-palau-report-v2.0.pdf` | 完整 22 頁 PDF（16:9 黑、白、灰列印配色） |
| `sdg14-palau-report-v2.0_6up.pdf` | 6 面一頁列印 PDF（A4 橫式、2×3，共 4 張） |

重新產生：先 `npm run build` 更新 `docs/index.html`，再執行 `python tools/build_deliverables.py`（需 Playwright + Chrome、PyMuPDF）。成品會產出在 `成品/`，不納入版控。

## 操作

| 按鍵 | 功能 |
|---|---|
| `←` `→` `空白鍵` `PageUp/Down` | 上一頁／下一頁 |
| `Home` / `End` | 第一頁／最後一頁 |
| `G` 或 `Esc` | 頁碼總覽（點擊跳頁） |
| `N` | 講者備忘錄面板（逐字稿） |
| `F` | 全螢幕 |

底部進度條的刻度也可直接點擊跳頁；網址 `#s07` 可直接定位到 S07。

**S06 的分段運鏡**：S06 地圖拆成 6 段，進入頁面後按 `→`／`空白鍵`／`PageDown` 或直接點畫面，一次前進一段（右上角會顯示目前段數）；第 6 段播完後再按一次才會翻到 S07。按「↻ 重播運鏡」可回到第 1 段，卡片也會跟著段數重新出現。

講者備忘錄可直接在面板裡點擊、修改文字，編輯會先自動存在瀏覽器（`localStorage`），換頁或重新開啟都還在；面板標題會顯示「已修改」，按「還原原文」即可回到檔案目前的備忘錄。

**手機當講稿**：在手機或窄螢幕上，備忘錄會自動以滿版開啟（並對齊實際可視範圍，不受固定 1280px 版面影響），底部兩顆大按鈕可直接上下頁；桌機／平板上，面板右上角有「全螢幕」按鈕，按一下同樣展開成滿版，按「縮小」可回到右側欄。按 `N` 或 `×` 關閉時會一併退出全螢幕。

**要把編輯永久寫進檔案**，請按面板下方的「儲存到檔案」：

- 瀏覽器支援 File System Access API 時，可直接選擇並覆蓋 HTML 檔。
- 不支援時（例如 Firefox 或部分 `file://` 環境）會下載一份 `<原檔名>-已編輯.html`，內含所有頁面的最新備忘錄，用它取代原檔即可。
- 匯出的備忘錄會以 `<script id="palau-notes-data">` 內嵌，之後開啟該檔就會直接顯示編輯後的內容，不需要 `localStorage`。

## 重點設計

- **常駐地圖畫布**：d3-geo 正射投影 + GSAP 運鏡，切頁不重載。
  - S01 深海地球儀緩慢擺盪，帛琉光點 + EEZ 輪廓。
  - S06 一鏡到底：全球 → 西太平洋（台灣／菲律賓參考點）→ 帛琉陸地 → EEZ 邊界一筆畫 + 法國本土面積對比（可按「↻ 重播運鏡」）。
  - S07：80% 禁漁區 × 20% 國內漁業區。S12／S15 改以版面圖表敘事，地圖退為背景。
- **重點頁動效**：S10 保育悖論迴圈逐段畫出、S11 三股力量向內收束、S15 三條路徑與紅線依序出現，皆跟著口頭節奏演出。
- **地理資料**：世界地圖 Natural Earth 50m（world-atlas）；帛琉 EEZ 為 MarineRegions 真實邊界（MRGID 8315，已簡化）。治理分區圓為**示意圖**（依面積比例換算，非精確法定界線），頁內已註明。
- **字型**：Noto Sans TC／Noto Serif TC 子集化內嵌（僅含本簡報用字）。若新增文字出現缺字，執行 `python scripts/subset_fonts.py` 重新子集化（需 `fonts-src/` 原始字型與 fonttools、brotli）。

## 修改內容

- 逐字稿備忘錄：`src/data/content.js`（`NOTES`）為原始內容；播放時可直接在面板內編輯，修改先存於瀏覽器，按「儲存到檔案」則會把內容內嵌回 HTML。
- 各頁圖表與文字：`src/slides/*.jsx`；頁次與地圖運鏡設定：`src/deck/slides.js`。
- 地圖鏡頭與圖層：`src/map/engine.js`（`PRESETS`）。
- 參考文獻與分工表：`src/data/content.js`（`REFS_1`、`REFS_2`、`TEAM`）。

修改後重新 `npm run build` 即可更新離線版本。

## 專案結構

```
src/
├─ slides/     各頁版面與圖表（S01–S22）
├─ deck/       播放器、翻頁、講者備忘錄
├─ map/        d3-geo 地圖、運鏡腳本、地理資料
├─ data/       文字內容、參考文獻、逐字稿
└─ assets/     字型子集
scripts/       建置、字型子集、資料處理腳本
tools/         成品建置（單檔 HTML、完整 PDF、6 面一頁 PDF）
docs/          GitHub Pages 發佈目錄（建置產物）
reference/     書面報告（參考資料）
```

## 部署（GitHub Pages）

```bash
npm run release   # build + 更新 docs/index.html
git add -A && git commit -m "update deck" && git push
```

Pages 設定：Settings → Pages → Deploy from a branch → `main` / `/docs`。
網站會發佈在 `https://<帳號>.github.io/<repo>/`；`docs/index.html` 是自帶所有資源的單檔，不需要任何建置環境。

## 參考資料

- `reference/報告書_SDG14_帛琉.docx`：本組書面報告，與簡報內容互相對應。