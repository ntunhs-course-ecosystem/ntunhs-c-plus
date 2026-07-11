# NTUNHS C+ — Domain Glossary

北護課程搜尋前端（`ntunhs-c-plus`）。課程資料與 Facets API 由同 monorepo 的 `course-crawler` 提供。

## Design Token（設計語意色）

色彩定義於 `app/globals.css`（OKLCH CSS variables），元件僅使用 Tailwind 語意 class（`bg-primary`、`text-muted-foreground` 等）。見 ADR-0003。

| 術語 | 說明 |
|------|------|
| **Brand Color（品牌主色）** | `#4a9f90` → `oklch(0.623 0.086 174.7)`，映射至 `--primary`（light） |
| **Teal Wash（青綠底色）** | Light mode 背景／卡片極低 chroma 青綠 tint，強化品牌感 |
| **Lighter Teal Primary** | Dark mode `--primary` 提高亮度（`oklch(0.75 0.10 175)`），確保深色底對比 |
| **Semantic Token** | shadcn 語意變數：`primary`、`secondary`、`muted`、`accent`、`destructive` 等 |
| **Theme Toggle** | Header 右側按鈕，以 `next-themes` 在 light / dark 間切換；預設跟隨 `system` |

## Course Type Color（課別色彩）

四種 `courseType` 的語意色 token，定義於 `app/globals.css`（`--course-*`），映射與 class 集中於 `lib/course-type-style.ts`。見 ADR-0007。

| 術語 | 說明 |
|------|------|
| **Course Type Color（課別色彩）** | 依 `courseType` 值域著色；通識藍系、專業必修品牌青綠、專業選修琥珀 |
| **Course Type Badge（課別徽章）** | `CourseResultCard` 上以 shadcn Badge 顯示簡稱（如 `通識必修`） |
| **Course Type Chip Style（課別 Chip 樣式）** | `DraftScheduleChip` 一般狀態的 bg／border／text token class |
| **Course Type Accent Bar（課別色條）** | 衝堂 chip 左側 2px 課別色條（`accentBorderClassName`）；衝堂紅仍為主語意 |

## Filter Catalog（篩選目錄）

前端 bundle 的 Cold Dimension 靜態定義，路徑 `lib/filter-catalog.ts`。含課別、年級、星期、節次等固定值域；頁面載入時直接 import，不需額外 request。

| 維度                      | 值域                                                                 |
| ------------------------- | -------------------------------------------------------------------- |
| `courseType`              | `通識必修(通識)`、`通識選修(通識)`、`專業必修(系所)`、`專業選修(系所)` |
| `grade`                   | `"1"`–`"7"`                                                          |
| `dayNum`                  | `1`–`7`（週一–週日）                                                 |
| `periodFrom` / `periodTo` | `1`–`14`                                                             |

節次為查詢區間（overlap），非課程 `startPeriod`/`endPeriod` 欄位精確比對。見 ADR-0001 §5、`course-crawler` ADR-0005。

## Hot Dimension / Cold Dimension

與 `course-crawler/CONTEXT.md` 定義一致。本專案僅維護 Cold Dimension（Filter Catalog）；Hot Dimension（學期、系所）由 runtime fetch `GET /api/v1/facets` 取得。**不做 facets client cache**，每次 mount 直接 fetch，依 Worker CDN cache。

## Static Export（靜態匯出）

Next.js `output: 'export'` 建置產物，部署至 GitHub Pages。無 Node server、無 Next.js API Routes；所有動態資料均在 browser 以 CSR 向 course-crawler Worker 請求。

## Course Search Page（課程搜尋頁）

以 `"use client"` 實作的 CSR 頁面，路由為首頁 `app/page.tsx`。Filter Catalog 提供冷維度選項；Facets API 提供熱維度；Search API 提供結果。篩選狀態同步至 URL search params 以支援分享連結。

版面四區（見 ADR-0002）：

| 區塊 | 說明 |
|------|------|
| **Site Header** | Sticky；Logo（回首頁）+ 站名 + 全站導覽 + Theme Toggle |
| **Search Block** | 全部篩選；可摺疊，預設摺疊 |
| **Search Results** | 搜尋結果列表（desktop 左 30%） |
| **Draft Class Schedule** | 預排課表（desktop 右 70%） |

`< md` 時三區垂直堆疊。僅 header sticky；pane 間可拖曳調整寬度為後續功能，骨架用固定 30/70。

## Draft Class Schedule（預排課表）

使用者從 Search Results 加入課程的**選課規劃草稿**，以週課表格呈現時間格與衝突檢查。與 Search API 回傳的單次查詢結果不同：課表是跨多次搜尋累積的使用者工作區。

| 屬性 | 值 |
|------|-----|
| 節次 | **14** 節（與 Filter Catalog `periodFrom`/`periodTo` 一致） |
| 格子高度 | 約 **3 行**課名（`min-h-20`） |
| 捲動 | 課表本體**不捲動**；desktop 時 `SearchPage` 量測課表高度鎖定整列，Search Results 列表以 `absolute inset-0 overflow-y-auto` 獨立捲動（避免長列表撐高整頁） |

共用常數見 `lib/draft-schedule-layout.ts`。

持久化暫定 `localStorage`（依學期分 key）；帳號同步留待後續 ADR。骨架階段右欄為空白 grid placeholder。

## Draft Schedule Add（加入預排課表）

使用者從 **Course Result Card** 右側 Add 按鈕將課程加入當前學期的 draft；衝堂檢查與顯示見 ADR-0006。

| 術語 | 說明 |
|------|------|
| **Draft Entry（預排項目）** | draft 內一筆 `Course`（以 `course.id` 唯一） |
| **Schedule Conflict（衝堂）** | 同 `dayNum` 且節次區間 overlap 的兩門課 |
| **Conflict Set（衝堂集合）** | draft 內參與至少一對衝堂的所有 `course.id` |
| **Prospective Conflict（將衝堂）** | 尚未加入、但與現有 draft 衝堂的搜尋結果課程 |
| **Conflict Confirm Dialog（衝堂確認對話框）** | 將衝堂課程加入前，列出衝突課程並要求確認；主按鈕文案「仍要加入」 |
| **Draft Remove（預排移除）** | 於 grid 課程 chip 上 ✕ 從 draft 移除；結果卡 Add 維持 disabled + ✓，不在卡上移除 |

## Schedule Cell Search（格子查詢）

點擊預排課表格子開啟獨立查詢 Dialog，查詢該星期「第 N 節起」至第 14 節 overlap 的課程；與主搜尋 URL 篩選隔離。見 ADR-0009。

| 術語 | 說明 |
|------|------|
| **Schedule Cell（課表格子）** | `dayNum`（1–7）× `period`（1–14）的單一時間格；整格可點，chip／✕ 不冒泡 |
| **Schedule Cell Search（格子查詢）** | 依格子推導 `semester` + `dayNum` + `periodFrom={period}` + `periodTo=14` 的 API 查詢；可選 `courseName` |
| **Schedule Cell Search Dialog（格子查詢對話框）** | 標題 `{星期} · 第 {N} 節`；含課名 debounce 輸入與結果列表 |
| **Cell Search Params（格子查詢參數）** | 獨立 `ScheduleCellSearchParams` 與 React Query key；**不進 URL** |
| **Course Results List（課程結果列表）** | `SearchResultsPane` 與格子 Dialog 共用的卡片列表元件（含 Add、詳細資訊、載入更多） |

學期未就緒時格子不可點。Dialog 內加入成功（含衝堂確認後）自動關閉並清空課名草稿。

## Search Result Pagination（搜尋結果分頁）

Search API 以 **cursor**（課程 `id`）做 Seek Pagination；前端以 **「載入更多」** 累積各頁 `data`，cursor **不進 URL**。篩選變更時重置為第一頁。見 ADR-0004。

| 術語 | 說明 |
|------|------|
| **Search Page（搜尋頁）** | 單次 API 請求回傳的課程批次；預設 `limit=20` |
| **Accumulated Results（累積結果）** | 同一組篩選下，使用者透過「載入更多」合併的多個 Search Page |
| **Load More（載入更多）** | 以 `pagination.nextCursor` 請求下一 Search Page 的明確 UI 動作；按鈕文案「載入更多」，置於列表底部 |
| **Filter Scroll Reset（篩選捲動重置）** | 篩選條件變更、結果重置為第一頁時，結果列表 scroll 回頂部 |

## Course Detail（課程詳細資訊）

搜尋結果卡片可開啟 **Course Detail Dialog**，顯示 Search API 已回傳的長文字：`courseAbstract`、`courseEngAbstract`、`note`。無額外 fetch。見 ADR-0005。

| 術語 | 說明 |
|------|------|
| **Course Result Card（課程結果卡）** | `SearchResultsPane` 內單筆課程的摘要卡片 |
| **Course Detail Dialog（課程詳細資訊對話框）** | 點擊「詳細資訊」後顯示三欄長文的 modal |
| **Detail Content（詳細內容）** | `courseAbstract`／`courseEngAbstract`／`note` 三者之一；至少一項非空才顯示 trigger |

## Semester Resolution（學期解析）

決定搜尋頁初始學期的優先序：**URL param → localStorage → facets 最新學期**。使用者變更學期時同時更新 URL 與 localStorage。見 ADR-0001 §3。

## Site Navigation（全站導覽）

`SiteHeader` 內文字連結，定義於 `lib/site-nav.ts`。各頁各自 render Header（見 ADR-0008）。

| 術語 | 說明 |
|------|------|
| **Site Nav Item（導覽項目）** | `課程查詢`（`/`）與 `免責聲明`（`/privacy-policy`） |
| **Nav Active State（導覽作用中）** | 以 `usePathname()` 比對當前路由；active 項 `bg-accent` |
| **Privacy Policy Page（免責聲明頁）** | 靜態 Server Component；合併非官方聲明、資料準確性、使用風險、localStorage 隱私說明 |
