# 0004 — 搜尋結果「載入更多」分頁

## Title

以 cursor 分頁 +「載入更多」按鈕累積搜尋結果

## Status

Accepted

## Context

`course-crawler` Search API（`GET /api/v1/search`）已支援 **Seek Pagination**：

- Query：`limit`（預設 20）、`cursor`（上一頁最後一筆 `id`）
- Response：`data[]`、`pagination.hasNextPage`、`pagination.nextCursor`

前端現況（ADR-0001、ADR-0002）：

- `useCourseSearchQuery` 以 `useQuery` 取**第一頁**；`apiParams` 不含 `limit`／`cursor`
- `SearchResultsPane` header 顯示「本頁 X 筆」，但 API **不回傳總筆數**
- Desktop 時結果列表在 pane 內 `overflow-y-auto` 獨立捲動；課表 pane 決定列高

需求：使用者可在同一組篩選下，逐步載入更多課程，而非只看前 20 筆。

## Decision

### 1. 互動模式：載入更多按鈕（非 infinite scroll、非頁碼）

採 **「點擊載入更多」** 按鈕（文案固定為「點擊載入更多」，非「載入更多課程」），置於結果列表底部。

| 方案 | 取捨 |
|------|------|
| **載入更多按鈕** ✓ | 意圖明確；nested scroll pane 內 infinite scroll 易與外層捲動衝突；a11y 較單純 |
| Infinite scroll | 需 `IntersectionObserver` + 處理 pane 內捲動邊界；誤觸發風險較高 |
| 頁碼 | API 無 `totalCount`，無法顯示「第 N / M 頁」 |

### 2. 資料層：`useInfiniteQuery`

以 TanStack Query `useInfiniteQuery` 取代單頁 `useCourseSearchQuery`：

```typescript
// queryKey 僅含篩選條件（不含 cursor）
queryKey: courseQueryKeys.search(apiParams)

// 第一頁 pageParam = undefined；後續 = pagination.nextCursor
getNextPageParam: (lastPage) =>
  lastPage.pagination.hasNextPage ? lastPage.pagination.nextCursor : undefined

// 合併各頁
courses = data?.pages.flatMap((p) => p.data) ?? []
```

篩選條件變更時 `queryKey` 改變 → **自動重置**為第一頁（cursor 不進 URL）。

### 3. 分頁狀態不進 URL

與 ADR-0001 篩選 URL 同步策略一致：

- **URL**：僅 Hot/Cold 篩選維度（可分享「篩選條件」）
- **cursor**：純 UI 狀態，不寫入 `searchParams`（分享連結一律從第一頁開始）

### 4. 每頁筆數

常數 `SEARCH_RESULT_PAGE_SIZE = 20`，每次請求帶 `limit=20`。

對齊 API 預設；首屏與後續「載入更多」一致。

### 5. 結果計數文案

| 狀態 | Header 副標 |
|------|-------------|
| 載入中（首屏） | `載入中…` |
| 有結果、尚有下一頁 | `已載入 {n} 筆` |
| 有結果、已全部載入 | `已載入 {n} 筆（已全部載入）` |
| 無結果 | `沒有符合條件的課程`（維持現有 empty state） |

不再使用「本頁 X 筆」（易與累積筆數混淆）。

### 6. 載入與錯誤 UI

| 情境 | 行為 |
|------|------|
| **首屏載入** | 維持現有 4 格 skeleton；隱藏列表與按鈕 |
| **載入更多** | 保留已顯示卡片；按鈕改為 `載入中…` 並 `disabled`（閒置文案 `點擊載入更多`） |
| **首屏錯誤** | 維持現有 pane 級錯誤訊息 |
| **載入更多錯誤** | 列表下方 inline 錯誤 +「重試」；**不清除**已載入結果 |
| **無下一頁** | 隱藏「點擊載入更多」按鈕 |

按鈕位於**可捲動列表內容底部**（非 pane footer sticky），避免與 ADR-0002 限高捲動模型衝突。

### 7. 後端與排序

- **不改** `course-crawler` API；沿用 `id ASC` + cursor seek
- 前端不實作 client-side 重排序

### 8. 模組邊界

| 模組 | 職責 |
|------|------|
| `lib/course-queries.ts` | 新增 `useCourseSearchInfiniteQuery`（或取代既有 hook） |
| `lib/course-api.ts` | 維持 `fetchCourses`；可匯出 `SEARCH_RESULT_PAGE_SIZE` |
| `components/search/search-page.tsx` | 串接 infinite query、合併 pages、傳入 pane |
| `components/search/search-results-pane.tsx` | 接收 `hasNextPage`、`onLoadMore`、`isFetchingNextPage`、`loadMoreError`；渲染按鈕與計數 |

`useSearchFilters` **不變**——仍只產出篩選用 `apiParams`。

### 9. 篩選變更時捲回列表頂部

`apiParams`（篩選條件）變更、`useInfiniteQuery` 重置為第一頁時，將 `SearchResultsPane` 內可捲動容器 **`scrollTop = 0`**。

避免使用者停留在舊 scroll position，卻看不到新篩選的第一批結果。

實作：`SearchResultsPane` 以 `ref` 指向 `overflow-y-auto` 容器；`SearchPage` 在 `apiParams` 變更時觸發 scroll reset（`useEffect` + dependency on serialized filter key）。

## Consequences

### 正面

- 複用既有 cursor API，零後端變更
- `useInfiniteQuery` 內建 cache／dedupe；篩選變更自動重置
- 與 ADR-0002 獨立捲動 pane 相容

### 負面 / 取捨

- 無總筆數，無法顯示「共 N 筆」或頁碼
- 排序固定 `id ASC`，非課名／系所相關性
- 累積多頁後 DOM 節點增多（選課工具可接受；虛擬化留待後續 ADR）
- 分享 URL 不含已載入深度；收件者一律從第一頁看起

### 實作待辦

- [x] `SEARCH_RESULT_PAGE_SIZE` 常數與 `useCourseSearchInfiniteQuery`
- [x] `SearchPage` 改接 infinite query
- [x] `SearchResultsPane`：載入更多按鈕、計數文案、load-more 錯誤
- [x] `CONTEXT.md` 補充 **Search Result Pagination** 術語
