# 0008 — 全站導覽與免責聲明頁

## Title

Site Header 導覽連結與 `/privacy-policy` 合併免責／隱私說明頁

## Status

Accepted

## Context

ADR-0002 定義 **Site Header** 僅 Logo + 站名；全站僅首頁 `app/page.tsx`（課程搜尋）。使用者需可從任一頁面導覽至課程搜尋與法律聲明，並以靜態頁揭露非官方性質、資料限制與 localStorage 使用。

靜態匯出（ADR-0001）下新增路由為 build-time 預渲染的 `app/privacy-policy/page.tsx`，無額外 API。

## Decision

### 1. 路由與頁面語意

| 項目 | 決策 |
|------|------|
| 路由 | `/privacy-policy` |
| 導覽標籤 | **免責聲明**（合併免責 + 隱私相關說明於單頁） |
| 頁面類型 | Server Component 靜態文案；v1 使用學生專案常見模板，後續可替換全文 |

### 2. Site Header 導覽

| 連結 | 目標 | 備註 |
|------|------|------|
| Logo + 站名 | `/` | 可點擊回首頁 |
| **課程查詢** | `/` | 與首頁同路由 |
| **免責聲明** | `/privacy-policy` | |

- **Active 狀態**：以 `usePathname()` 比對當前路由，active 項使用 `bg-accent` 等語意樣式
- **Header 放置**：各頁各自 render `SiteHeader`（**不**提升至 `app/layout.tsx`），與 ADR-0002 搜尋頁結構一致
- `SiteHeader` 改為 `"use client"`（pathname active 需要）

導覽項目定義於 `lib/site-nav.ts`，供 Header 與未來擴充共用。

### 3. 免責聲明頁版面

- 共用 `SiteHeader`（sticky）
- `main` 區：`max-w-3xl` 置中 prose-like 區塊（無 `@tailwindcss/typography`，以既有 spacing／字級 class 排版）
- 章節（v1 模板）：
  1. 非官方聲明
  2. 資料來源與準確性
  3. 使用風險與免責
  4. 本地儲存與隱私（預排課表 `localStorage`、無帳號、無伺服器端個資收集）

### 4. 明確不做（v1）

- 獨立 `/privacy` 與 `/disclaimer` 分頁
- Footer 重複導覽
- i18n
- CMS 或外部 Markdown 載入

## Consequences

### 正面

- 使用者可發現法律聲明；導覽語意與課程搜尋主功能對齊
- 靜態頁零 runtime 成本，符合 GitHub Pages 部署

### 負面

- `SiteHeader` 需在各新頁重複引入（接受，換取 layout 改動最小）
- 模板文案需日後由維護者替換為正式版本

## Grilling 決策摘要

| 議題 | 決策 | 理由 |
|------|------|------|
| 頁面內容範圍 | 免責 + 隱私合併一頁 | 學生專案常見、減少導覽項 |
| 文案來源 | 常見模板 v1 | 先上線骨架，後補正式文案 |
| 導覽 UX | 文字連結 + active；Logo 回首頁 | 清楚標示當前位置 |
| 路由 | `/privacy-policy` | 與原始需求一致 |
| Header 位置 | 各頁各自 render | 改動範圍小 |

### 實作待辦

- [x] `lib/site-nav.ts`
- [x] `components/layout/site-header.tsx` — 導覽 + active
- [x] `app/privacy-policy/page.tsx`
- [x] `CONTEXT.md` 術語
