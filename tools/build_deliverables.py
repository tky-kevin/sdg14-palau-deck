# -*- coding: utf-8 -*-
"""產生成品資料夾：單檔 HTML、完整 PDF、六面一頁列印 PDF。"""
import asyncio
import os
import shutil
from pathlib import Path

import pymupdf as fitz
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "成品"
BASE = "115-1-氣候變遷與科技創新學期報告-第二組-SDG14-帛琉-1151219-第二版"
HTML = OUT / (BASE + ".html")
PDF = OUT / (BASE + ".pdf")
PDF6 = OUT / (BASE + "_6面一頁.pdf")
PAGES = 22


def build_single_html():
    """把建置好的單檔簡報複製到成品資料夾（與 docs/index.html 相同）。"""
    shutil.copyfile(ROOT / "docs" / "index.html", HTML)


def clean_out():
    """清空成品資料夾，避免舊檔名殘留。"""
    os.makedirs(OUT, exist_ok=True)
    for name in os.listdir(OUT):
        p = OUT / name
        if p.is_dir():
            shutil.rmtree(p)
        else:
            os.remove(p)


async def print_pdf():
    """以 Chrome 的 #print 列印檢視輸出 22 頁、16:9 完整 PDF。"""
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome")
        page = await browser.new_page(viewport={"width": 1280, "height": 720})
        await page.goto(HTML.as_uri() + "#print")
        await page.wait_for_function(
            f"document.querySelectorAll('.print-page').length === {PAGES}",
            timeout=20000,
        )
        await page.wait_for_function(
            "() => { const b = document.querySelector('.print-toolbar button'); return !!b && !b.disabled }",
            timeout=30000,
        )
        await page.evaluate("() => document.fonts && document.fonts.ready")
        await page.wait_for_timeout(800)
        await page.pdf(
            path=str(PDF),
            width="13.333in",
            height="7.5in",
            print_background=True,
            prefer_css_page_size=True,
        )
        await browser.close()


def make_six_up():
    """把完整 PDF 排成 A4 橫式、2 欄 × 3 列、每張 6 面的列印版。"""
    src = fitz.open(PDF)
    out = fitz.open()

    PW, PH = 841.89, 595.28  # A4 橫式
    COLS, ROWS = 2, 3
    GAP, MARGIN = 12.0, 24.0
    CELL_H = (PH - 2 * MARGIN - (ROWS - 1) * GAP) / ROWS
    CELL_W = CELL_H * 16 / 9
    LEFT = (PW - (COLS * CELL_W + (COLS - 1) * GAP)) / 2
    TOP = (PH - (ROWS * CELL_H + (ROWS - 1) * GAP)) / 2

    for start in range(0, src.page_count, COLS * ROWS):
        sheet = out.new_page(width=PW, height=PH)
        for i in range(COLS * ROWS):
            idx = start + i
            if idx >= src.page_count:
                break
            col, row = i % COLS, i // COLS
            x = LEFT + col * (CELL_W + GAP)
            y = TOP + row * (CELL_H + GAP)
            rect = fitz.Rect(x, y, x + CELL_W, y + CELL_H)
            sheet.show_pdf_page(rect, src, idx)
            sheet.draw_rect(rect, color=(0.85, 0.88, 0.92), width=0.6)

    out.save(PDF6, deflate=True, garbage=3)
    out.close()
    src.close()


def main():
    clean_out()
    build_single_html()
    asyncio.run(print_pdf())
    full = fitz.open(PDF).page_count
    if full != PAGES:
        raise SystemExit(f"完整 PDF 應為 {PAGES} 頁，實際為 {full} 頁")
    make_six_up()
    six = fitz.open(PDF6).page_count
    print("full pages:", full)
    print("6-up sheets:", six, "(should be", -(-full // 6), ")")
    for f in (HTML, PDF, PDF6):
        print(f.name, round(os.path.getsize(f) / 1024 / 1024, 2), "MB")


if __name__ == "__main__":
    main()
