# 0009 — 預排課表格子點擊查詢對話框

## Title

點擊 Draft Schedule 格子開啟獨立查詢 Dialog，顯示該時段起課程並可課名篩選

## Status

Accepted

## Context

ADR-0006 已定預排課表 grid、chip 顯示與加入／移除流程；ADR-0004 定搜尋結果分頁；左欄 **Search Results** 篩選狀態同步 URL（ADR-0001）。

使用者需從課表格子直接探索「該星期、該節次起」可選課程，而不改動主搜尋篩選或 URL。對話框內僅允許**課程名稱**進一步縮小結果；列表體驗與左欄一致（含 Add、衝堂確認、詳細資訊、載入更多）。

`/grill-with-docs` 對齊結論：Q1=C、Q2=A、Q3=節次下限語意、Q4=debounce + 關閉清空、Q5=抽出共用列表、Q6=沿用 ADR-0006 且加入成功關閉、Q7=學期未就緒禁用格子。

## Decision

### 1. 觸發與點擊範圍（Schedule Cell Click）

| 項目 | 決策 |
|------|------|
| 可點區域 | 課表 **格子**（`dayNum` × `period`）整格可點 |
| Chip 互斥 | `DraftScheduleChip` 與其 ✕ 移除按鈕 **`stopPropagation`**，不觸發格子查詢 |
| 學期未就緒 | `isSemesterReady === false` 或 facets 載入中時，格子 **不可點**（`pointer-events-none` 或等效 disabled 樣式） |
| 事件 payload | `{ dayNum: number; period: number }` — `period` 為 1–14 |

### 2. 查詢語意（Cell Search Query Semantics）

點擊「週二 · 第 3 節」格（`dayNum=2`, `period=3`）時，**初始** API 參數：

| 參數 | 值 |
|------|-----|
| `semester` | 當前搜尋頁學期（`filters.semester`） |
| `dayNum` | `2` |
| `periodFrom` | `3`（被點擊節次） |
| `periodTo` | `14`（`PERIOD_MAX`，Filter Catalog 上界） |

**語意**：該星期上，與節次區間 **[period, 14]** 有 overlap 的所有課程（「第 N 節起」），**非**僅單節 `periodFrom=periodTo=N`。

對齊 `course-crawler` ADR-0005 overlap；與 grid 顯示單格（`getCoursesForScheduleCell` 單節）語意**刻意不同** — 查詢範圍較寬，方便探索同日下午／晚間課程。

Dialog 內可選追加 `courseName`（見 §4）；其餘維度（系所、課別、年級等）**不提供**。

### 3. 與主搜尋隔離（Isolated Client API）

| 項目 | 決策 |
|------|------|
| HTTP | 沿用 `GET /api/v1/search`（**不新增** course-crawler 路由） |
| 前端契約 | 獨立 `ScheduleCellSearchParams` 型別與 `buildScheduleCellSearchParams(dayNum, period, semester, courseName?)` |
| React Query | 獨立 `courseQueryKeys.scheduleCellSearch(params)` + `useScheduleCellSearchInfiniteQuery` |
| URL | **不寫入** search params；不呼叫 `useSearchFilters` / `setFilters` |
| 左欄結果 | 開關 Dialog、格子查詢、課名篩選皆**不影響**主搜尋 infinite query |

`fetchCourses` 可共用；僅 query key 與 params 建構分離。

### 4. Dialog 內課名篩選

| 項目 | 決策 |
|------|------|
| UI | Dialog 頂部單一「課程名稱」輸入框 |
| 行為 | **debounce** 後重查（與 `SearchBlock` 課名欄相同 **400ms**） |
| 關閉重置 | Dialog `onOpenChange(false)` 時清空課名 **local draft**；下次開啟僅帶格子推導的時間參數 |
| 空字串 | trim 後空 → 不帶 `courseName` query param |

課名變更時 infinite query 重置為第一頁（同 ADR-0004 篩選變更語意）。

### 5. Dialog 版面

| 區塊 | 規格 |
|------|------|
| Title | `{weekdayLabel} · 第 {period} 節` — 例：`週二 · 第 3 節`（`DRAFT_SCHEDULE_WEEKDAY_LABELS`） |
| 副標 | 可選：沿用 `formatLoadedCountSubtitle` 顯示已載入筆數 |
| 課名輸入 | Title 下方 |
| 結果區 | 可捲動列表；最大高度約 `max-h-[70vh]` 或等效，避免全螢幕過長 |
| 分頁 | **載入更多** + cursor 累積（ADR-0004 同款） |

### 6. 結果列表複用（Course Results List）

自 `SearchResultsPane` 抽出 **`CourseResultsList`** 共用元件：

| 職責 | 內容 |
|------|------|
| 列表 | `CourseResultCard` 映射、初始 loading skeleton、空結果、錯誤態 |
| 分頁 | 「載入更多」、載入中、重試 |
| 互動 | Add 流程、`CourseDetailDialog`、`ConflictConfirmDialog`（props 注入 draft 相關 callback） |

`SearchResultsPane` 保留：**pane 外框**、標題列、desktop scroll 容器、`scrollToTop` imperative handle。

`ScheduleCellSearchDialog` 使用同一 `CourseResultsList`，不重複列表邏輯。

### 7. 加入預排課表（沿用 ADR-0006）

Dialog 內 Add **完全沿用** ADR-0006：

- `isInDraft` → Add disabled + ✓
- `hasProspectiveConflict` → 卡片紅框、destructive Add
- 衝堂 → `ConflictConfirmDialog` → 「仍要加入」

**加入成功後自動關閉 Dialog**：

| 路徑 | 行為 |
|------|------|
| 無衝堂，直接加入 | 關閉 |
| 衝堂確認後加入 | 關閉 |
| 取消衝堂確認 | **保持開啟** |
| 已在 draft（disabled） | no-op，保持開啟 |

關閉時一併執行 §4 課名草稿清空。

### 8. 狀態與資料流

```
SearchPage
  ├─ semester, isSemesterReady, draftSchedule callbacks
  ├─ ScheduleCellSearchDialog（open, selectedCell, courseNameDraft, query）
  └─ DraftSchedulePane
        onCellClick → 設定 selectedCell、開啟 Dialog
```

| 狀態 | 位置 |
|------|------|
| `selectedCell: { dayNum, period } \| null` | `SearchPage`（或 Dialog 受控 open + cell） |
| `courseNameDraft` | `ScheduleCellSearchDialog` 內部 local state |
| Infinite query | `useScheduleCellSearchInfiniteQuery`，`enabled: open && cell !== null && semester defined` |

學期切換時：若 Dialog 開啟中，**關閉** Dialog 並清空（避免跨學期殘留查詢）。

### 9. 模組切分

| 模組 | 職責 |
|------|------|
| `lib/schedule-cell-search.ts` | params 型別、`buildScheduleCellSearchParams`、單元測試（純函式） |
| `lib/course-queries.ts` | `useScheduleCellSearchInfiniteQuery` |
| `components/search/course-results-list.tsx` | 共用結果列表 + Add／Detail／Conflict |
| `components/search/schedule-cell-search-dialog.tsx` | Dialog shell、課名輸入、標題 |
| `components/search/search-results-pane.tsx` | 改為組裝 `CourseResultsList` |
| `components/search/draft-schedule-pane.tsx` | 格子 `onClick`、`stopPropagation`、disabled 態 |

### 10. 範圍外（本 ADR 不做）

- 後端新路由或不同排序／欄位
- Dialog 內系所、課別、年級等篩選
- 點擊格子寫入 URL
- 加入成功 toast
- 格子 hover 預覽課程數

## Consequences

### 正面

- 從課表探索選課路徑，不改主搜尋分享連結
- 列表與 Add 行為單一來源（`CourseResultsList`）
- 零後端變更；query key 隔離避免 cache 污染

### 負面 / 取捨

- 格子查詢範圍為「第 N 節起」至第 14 節，結果可能多於單格視覺範圍
- 加入成功即關閉，連續加同時段多門課需重複點格子
- `CourseResultsList` 抽出為一次 refactor，觸及 `SearchResultsPane`
- 學期未就緒時整表格子不可點，需視覺提示（muted／cursor）

### 實作待辦

- [x] `lib/schedule-cell-search.ts` + tests
- [x] `useScheduleCellSearchInfiniteQuery`
- [x] `CourseResultsList` 抽出
- [x] `ScheduleCellSearchDialog`
- [x] `DraftSchedulePane` 格子點擊 + chip `stopPropagation`
- [x] `SearchPage` 串接
- [x] `CONTEXT.md` 術語
