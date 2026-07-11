# 0005 — 搜尋結果課程卡「詳細資訊」Dialog

## Title

搜尋結果卡片以 Dialog 顯示課程摘要與備註

## Status

Accepted

## Context

ADR-0002、ADR-0004 已定 Search Results 列表與分頁；目前 `SearchResultsPane` 課程卡僅顯示課名、系所、課別、年級、時間、教師。

Search API 回傳的 `Course` 已含下列可為 `null` 的長文字欄位（**無需額外 API**）：

| 欄位 | 語意 |
|------|------|
| `courseAbstract` | 中文課程摘要 |
| `courseEngAbstract` | 英文課程摘要 |
| `note` | 課表備註（常含 `\n` 換行，如修課限制） |

專案尚無 Dialog UI 元件（`components/ui/` 僅 button、input、label）；使用 shadcn `base-maia` + `@base-ui/react`。

需求：每張課程卡底部加入「詳細資訊」，點擊以 Dialog 顯示上述三欄。

## Decision

### 1. 互動：卡片內 trigger + 單一 Dialog

- 每張 **Course Result Card** 底部左對齊放 `variant="link"`、`size="sm"` 的「詳細資訊」按鈕
- `SearchResultsPane` 層級維持 **單一** `CourseDetailDialog`，以 `selectedCourse: Course | null` 控制開關
- 避免每張卡各掛一個 Dialog instance（DOM／focus 管理較簡）

### 2. 顯示條件：有內容才顯示 trigger

僅當 `courseAbstract`、`courseEngAbstract`、`note` **至少一項**為非空字串（trim 後）時，才渲染「詳細資訊」按鈕。

三欄皆空則不顯示 trigger（非 disabled 灰字）。

判斷邏輯集中於 `lib/course-detail.ts` 的 `hasCourseDetailContent(course)`。

### 3. Dialog 內容區塊

| 區塊標題 | 資料來源 | 空值處理 |
|----------|----------|----------|
| 中文課程摘要 | `courseAbstract` | **略過**該區塊（不顯示標題與「無」） |
| 英文課程摘要 | `courseEngAbstract` | 同上 |
| 課表備註 | `note` | 同上 |

長文字以 `whitespace-pre-wrap` 保留 `\n`；**不做** HTML 渲染或 markdown。

Dialog **title** 為 `course.courseName`；**subtitle**（description）為 `{department} · {day} 第 {start}–{end} 節`，與卡片摘要一致。

內容區 `max-h-[70vh] overflow-y-auto`，適應窄欄（desktop 30%）與 mobile 長文。

### 4. 元件切分

| 模組 | 職責 |
|------|------|
| `components/ui/dialog.tsx` | shadcn Dialog primitive（新增） |
| `lib/course-detail.ts` | `hasCourseDetailContent`、區塊資料組裝 |
| `components/search/course-result-card.tsx` | 單卡 UI + trigger |
| `components/search/course-detail-dialog.tsx` | Dialog shell + 三區塊渲染 |
| `components/search/search-results-pane.tsx` | 列表、selected state、掛載單一 Dialog |

`SearchPage` **不變**——詳細資訊為純展示，不影響篩選或分頁。

### 5. 無障礙與關閉

- Dialog 使用 `@base-ui/react` focus trap（shadcn Dialog 預設）
- `aria-labelledby` 指向課名 title
- 關閉：右上角關閉鈕、Esc、點擊 backdrop（shadcn 預設）
- 開啟 Dialog **不**改變結果列表 scroll position

### 6. 範圍外（本 ADR 不做）

- 不顯示其他 `Course` 欄位（學分、地點、英文名等）——留待後續 ADR
- 不從卡片直接「加入預排課表」
- 不新增 Search API 欄位或 endpoint

## Consequences

### 正面

- 零後端變更；資料已在 search 回應中
- 單一 Dialog 降低列表 DOM 成本
- 空欄略過，避免大量「無」佔版

### 負面 / 取捨

- 需新增 shadcn Dialog 依賴與樣式
- 三欄皆空時使用者無法從 UI 得知「官方未填」與「載入失敗」之差（可接受；實務上 `note` 多數有值）
- Dialog 在極窄 pane 內仍全螢幕寬度 overlay，長文需捲動

### 實作待辦

- [x] `npx shadcn@latest add dialog`（或手動對齊 `base-maia`）
- [x] `lib/course-detail.ts` + 單元測試
- [x] `CourseResultCard`、`CourseDetailDialog`
- [x] `SearchResultsPane` 重構掛載
- [x] `CONTEXT.md` 補充 **Course Detail Dialog** 術語
