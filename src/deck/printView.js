// 列印檢視（#print）不應播放任何動畫：頁面必須一載入就是最終靜態畫面，
// 否則列印／存 PDF 時會拍到動畫中途，或留下持續流動的裝飾動效。
export function isPrintView() {
  return (
    typeof window !== 'undefined' &&
    (window.location.hash === '#print' || document.body.classList.contains('print-mode'))
  )
}
