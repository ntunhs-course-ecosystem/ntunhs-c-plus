# 0001 — CSR-first 靜態匯出部署至 GitHub Pages

## Title

以 Next.js static export + CSR 建置課程搜尋前端，部署至 GitHub Pages

## Status

Accepted

## Context

`ntunhs-c-plus` 為北護課程搜尋的使用者介面，資料來源為 `course-crawler` Worker 的 Public API（`/api/v1/search`、`/api/v1/facets`）。

需求與限制：

- 部署目標為 **GitHub Pages**（純靜態 hosting，無 Node runtime）
- 篩選維度分 Hot/Cold（見 `course-crawler` ADR-0004）
- 冷維度（課別、年級、星期、節次）bundle 於 `lib/filter-catalog.ts`
- 熱維度（學期、系所）runtime fetch Facets API
- 搜尋結果 runtime fetch Search API

Next.js App Router 預設為 RSC + SSR；GitHub Pages 不支援 server-side rendering 或 API Routes。

## Decision

### 1. Static export

`next.config.ts` 設定：

```typescript
const nextConfig = {
	output: 'export',
	// GitHub Pages project site 時需 basePath / assetPrefix（依 repo 名稱設定）
	images: { unoptimized: true },
};
```

建置產物為純靜態 HTML/JS/CSS，推送至 `gh-pages` branch 或 GitHub Actions artifact。

### 2. CSR-first 分層

| 層                | 策略                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------- |
| `app/layout.tsx`  | Server Component（僅 metadata、字體、全域 CSS）；build 時預渲染 shell                  |
| 搜尋頁 / 主要互動 | `"use client"` — 全部 client-side data fetching                                        |
| 資料取得          | browser `fetch` 至 course-crawler Worker URL（環境變數 `NEXT_PUBLIC_COURSE_API_BASE`） |
| URL 狀態          | `useSearchParams` 同步篩選條件                                                         |

**不做**：RSC 預取 search/facets 結果、Next.js API Routes、Server Actions 取課程資料。

### 3. 預設學期解析（Semester Resolution）

學期初始值依以下優先序（**C + B**）：

1. **URL search param** — `?semester=1142` 最高優先；支援分享連結
2. **localStorage** — key 如 `ntunhs-c-plus:semester`；記住使用者上次選擇
3. **Facets fallback** — `semesters[0]`（API 回傳之最新學期）

行為細節：

- 使用者變更學期時：同步寫入 URL **與** localStorage
- URL 中的 `semester` 不在 facets 列表內（過期連結）：忽略該值，降級至 localStorage → facets fallback
- 其他 Hot/Cold 維度可沿用同一 URL 同步模式；學期因有「預設值」需求而單獨定義解析規則

### 4. 篩選資料來源

- **Cold Dimension**：`import { FILTER_CATALOG } from '@/lib/filter-catalog'` — 零 network
- **Hot Dimension**：每次 mount `fetch(`${API_BASE}/api/v1/facets`)` — **不做 client cache**（見 §6）

### 5. Filter Catalog 值域

`lib/filter-catalog.ts` 冷維度固定值域（字串/數字型別對齊 search API）：

| 維度                      | 值域                                                                 | 備註                                      |
| ------------------------- | -------------------------------------------------------------------- | ----------------------------------------- |
| `courseType`              | `通識必修(通識)`、`通識選修(通識)`、`專業必修(系所)`、`專業選修(系所)` | 對齊 crawler `courses.courseType` 欄位    |
| `grade`                   | `"1"`–`"7"`                                                          | 含大學部與研究所／博班                    |
| `dayNum`                  | `1`–`7`                                                              | 對齊 crawler `dayNumMapping`（週一–週日） |
| `periodFrom` / `periodTo` | `1`–`14`                                                             | 節次查詢區間上下界；共用同一 period 列表  |

節次篩選語意見 `course-crawler` ADR-0005（**overlap**，非課程欄位精確比對）：

- UI 提供「開始節次」「結束節次」兩個選項，對應 query `periodFrom`、`periodTo`
- 僅選一邊時，缺省邊以 catalog 補齊（`1` 或 `14`）
- `periodFrom > periodTo` 時自動 swap
- 前端只傳參，不做 overlap 計算；與 `dayNum` 等維度 AND 組合

### 6. Facets fetch（無 client cache）

採 **策略 A — 不 cache**：

- 搜尋頁每次 mount 直接 `fetch /api/v1/facets`
- 不使用 sessionStorage / localStorage 快取 facets 回應
- 重複請求由 course-crawler Worker 的 `Cache-Control: public, max-age=3600` + CDN edge cache 吸收

取捨：實作最簡；爬蟲更新 D1 後，使用者重新進入頁面即可拿到最新學期／系所（最慢延遲一個 CDN TTL）。

### 7. GitHub Pages 設定

- 若為 `username.github.io/repo-name` 形式，設定 `basePath: '/repo-name'` 與對應 `assetPrefix`
- CI workflow：`pnpm build` → 上傳 `out/` 目錄

## Consequences

### 正面

- 零 hosting 成本、部署簡單
- 與 ADR-0004 Hot/Cold 分離一致：靜態站 + runtime API
- 爬蟲更新 D1 後，前端無需 redeploy 即可取得新學期／系所

### 負面 / 取捨

- **CORS**：course-crawler Worker 須允許 GitHub Pages origin（及 localhost dev）
- 無 SSR SEO 預渲染搜尋結果（課程搜尋工具可接受）
- `output: 'export'` 不支援 dynamic routes 的 server 功能、Image Optimization API、Middleware runtime
- 首次載入需 client fetch facets + search（可 skeleton / loading state）

### 實作待辦

- [x] `next.config.ts`：`output: 'export'`、`images.unoptimized`
- [x] `lib/filter-catalog.ts`（courseType 四類、grade 1–7、dayNum 1–7、period 1–14）
- [x] `lib/course-api.ts`（facets + search client）
- [x] `"use client"` 搜尋頁元件（含 Semester Resolution C+B）；版面見 ADR-0002
- [x] `NEXT_PUBLIC_COURSE_API_BASE` 環境變數（`lib/course-api.ts`、`/.env.example`）
- [x] GitHub Actions deploy workflow（`.github/workflows/deploy-github-pages.yml`）
- [x] course-crawler Worker CORS 設定（`course-crawler/browser-worker/src/lib/public-cors.ts`）
