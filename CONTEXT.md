# NTUNHS C+ — Domain Glossary

北護課程搜尋前端（`ntunhs-c-plus`）。課程資料與 Facets API 由同 monorepo 的 `course-crawler` 提供。

## Filter Catalog（篩選目錄）

前端 bundle 的 Cold Dimension 靜態定義，路徑 `lib/filter-catalog.ts`。含年級、星期、節次等固定值域；頁面載入時直接 import，不需額外 request。

| 維度                      | 值域                 |
| ------------------------- | -------------------- |
| `grade`                   | `"1"`–`"7"`          |
| `dayNum`                  | `1`–`7`（週一–週日） |
| `periodFrom` / `periodTo` | `1`–`14`             |

節次為查詢區間（overlap），非課程 `startPeriod`/`endPeriod` 欄位精確比對。見 ADR-0001 §5、`course-crawler` ADR-0005。

## Hot Dimension / Cold Dimension

與 `course-crawler/CONTEXT.md` 定義一致。本專案僅維護 Cold Dimension（Filter Catalog）；Hot Dimension（學期、系所）由 runtime fetch `GET /api/v1/facets` 取得。**不做 facets client cache**，每次 mount 直接 fetch，依 Worker CDN cache。

## Static Export（靜態匯出）

Next.js `output: 'export'` 建置產物，部署至 GitHub Pages。無 Node server、無 Next.js API Routes；所有動態資料均在 browser 以 CSR 向 course-crawler Worker 請求。

## Course Search Page（課程搜尋頁）

以 `"use client"` 實作的 CSR 頁面。Filter Catalog 提供冷維度選項；Facets API 提供熱維度；Search API 提供結果。篩選狀態同步至 URL search params 以支援分享連結。

## Semester Resolution（學期解析）

決定搜尋頁初始學期的優先序：**URL param → localStorage → facets 最新學期**。使用者變更學期時同時更新 URL 與 localStorage。見 ADR-0001 §3。
