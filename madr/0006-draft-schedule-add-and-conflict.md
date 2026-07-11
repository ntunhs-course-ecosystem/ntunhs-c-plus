# 0006 — 預排課表加入課程與衝堂處理

## Title

從搜尋結果加入 Draft Schedule，含衝堂標示與確認對話框

## Status

Accepted

## Context

ADR-0002 已定 **Draft Class Schedule** 語意與 7×14 grid 骨架；ADR-0005 已定課程結果卡。目前：

- `DraftSchedulePane` 為空白 placeholder grid
- `CourseResultCard` 僅有「詳細資訊」，無加入課表動作
- 無 draft 狀態、localStorage 持久化、衝堂邏輯

`Course` 已含排課欄位：`dayNum`（1–7）、`startPeriod`／`endPeriod`（1–14）、`id`（唯一）、`semester`。

需求：

1. 結果卡**右側**垂直水平置中 **Add** 按鈕
2. 與現有 draft **衝堂**的課程以**紅色**標示
3. 使用者**仍可加入**衝堂課程，但須經 **Confirm Dialog**
4. 定義 draft schedule 上衝堂課程的顯示方式

## Decision

### 1. 衝堂定義（Schedule Conflict）

兩門課 A、B **衝堂** ⟺ 同時滿足：

- `A.dayNum === B.dayNum`
- 節次區間 **overlap**：`A.startPeriod <= B.endPeriod && A.endPeriod >= B.startPeriod`

對齊 `course-crawler` ADR-0005 節次 overlap 語意（與篩選 API 一致）。

**v1 不納入**：`weekNumber` 週次交集（字串格式不一、解析成本高）；以全天／全週期重疊近似。列為已知限制。

**不視為衝堂**：不同 `dayNum`；同系所不同班別但時間不重疊。

### 2. 衝堂集合（Conflict Set）

每次 draft 變更後，以 `course.id` 為單位計算 **Conflict Set**：

- 對 draft 內所有課程兩兩比對
- 參與任一衝堂對的 `id` 皆列入 Conflict Set
- UI 標紅條件：`course.id ∈ Conflict Set`

加入第 N 門課前的 **prospective conflict**：新課與 draft 中任一課衝堂即視為「將衝堂」。

### 3. 結果卡版面與 Add 按鈕

`CourseResultCard` 改為 **橫向 flex**：

```
┌──────────────────────────────┬────┐
│ 課名、系所、摘要、詳細資訊      │ +  │  ← 右欄 flex 置中
└──────────────────────────────┴────┘
```

| 元素 | 規格 |
|------|------|
| 左欄 | `min-w-0 flex-1` — 既有文字內容 |
| 右欄 | `shrink-0` — `Button` `variant="outline"` `size="icon-sm"`，`aria-label="加入預排課表"` |
| 圖示 | `+`（SVG，與 `ThemeToggle` 同模式，不強制 hugeicons） |

**已加入**（`course.id` 已在當前學期 draft）：按鈕 `disabled`，圖示改 **✓**（或 check），`aria-label="已加入預排課表"`。

**將衝堂**（尚未加入、但與 draft 衝堂）：整卡 `border-destructive/50`；Add 按鈕 `variant` 改 `destructive` outline。

### 4. 加入流程

```
點擊 Add
  ├─ 已在 draft → no-op（disabled）
  ├─ 無衝堂 → 直接加入
  └─ 有衝堂 → Conflict Confirm Dialog
         ├─ 取消 → 關閉
         └─ 確認加入 → 加入 draft、關閉
```

**Conflict Confirm Dialog**（獨立於 ADR-0005 Course Detail Dialog）：

| 區塊 | 內容 |
|------|------|
| Title | `此課程與預排課表衝堂` |
| 內文 | 列出衝突課程：`{courseName}` · `{day} 第 {start}–{end} 節`（每門一行） |
| 按鈕 | `取消`（outline）／`仍要加入`（destructive） |

無衝堂時**不**彈確認框。確認按鈕文案固定為 **「仍要加入」**。

### 5. Draft 狀態與持久化

| 項目 | 決策 |
|------|------|
| 儲存單位 | `Course[]`（完整物件，避免再 fetch） |
| 唯一鍵 | `course.id` — 同一 id 不可重複加入 |
| 學期 scope | 僅顯示／編輯**當前篩選學期**的 draft |
| localStorage key | `ntunhs-c-plus:draft-schedule:{semester}` |
| 學期切換 | 載入對應 key；無資料則空陣列 |
| 狀態位置 | `useDraftSchedule(semester)` hook；`SearchPage` 持有並下傳 |

`SearchPage` 為 draft 與 `SearchResultsPane`、`DraftSchedulePane` 的 **共同父層**（lift state）。

### 6. Draft Schedule Grid 顯示

每門課依 `dayNum` + `startPeriod..endPeriod` **逐節次填入對應格子**（每節一格，非跨列合併 cell）。

同一格子可有多門課（stack 垂直排列）；格子採 `min-h-20` **底線**，內容多時**隨 stack 撐高**（不 `overflow-hidden` 截斷）。

| 狀態 | 樣式 |
|------|------|
| 無衝堂 | `bg-primary/10 text-foreground border-border` |
| 在 Conflict Set | `bg-destructive/10 text-destructive border-destructive/40` |

格子內文字：`courseName` 截斷（`line-clamp-2` 或 `truncate`）；`title` 屬性顯示完整課名 + 節次。

**衝堂視覺**：同一時段兩門課並列時**兩者皆紅**（因皆在 Conflict Set），使用者可一眼看出重疊時段。

Header 副標（可選）：`{n} 門課`；若 Conflict Set 非空追加 `· {k} 門衝堂`（紅色 muted 文案）。

### 7. 模組切分

| 模組 | 職責 |
|------|------|
| `lib/schedule-conflict.ts` | `periodsOverlap`、`findConflictsWith`、`computeConflictIds` |
| `lib/draft-schedule-storage.ts` | read/write localStorage |
| `hooks/use-draft-schedule.ts` | state + persist + `addCourse` / `removeCourse` |
| `components/search/course-result-card.tsx` | 右側 Add、衝堂／已加入樣式 |
| `components/search/conflict-confirm-dialog.tsx` | 衝堂確認 |
| `components/search/draft-schedule-pane.tsx` | 渲染 grid + 課程 chips |
| `components/search/search-page.tsx` | 串接 semester、draft、callbacks |

`lib/schedule-conflict.ts` 與 `lib/draft-schedule-storage.ts` 需單元測試（純函式 seam）。

### 8. 從 draft 移除

本迭代**含移除**；與 Q1（結果卡 Add `disabled` + ✓）分工如下：

| 位置 | 行為 |
|------|------|
| **Course Result Card** | 已加入 → Add `disabled` + ✓；**不在卡上 toggle 移除** |
| **Draft Schedule Grid chip** | 每個課程 chip 右側 **✕** 按鈕；點擊 `removeCourse(course.id)` |

chip 上 `aria-label="從預排課表移除 {courseName}"`；移除後 Conflict Set 重算、結果卡 Add 恢復可點。

### 9. 範圍外（本 ADR 不做）

- 拖曳刪除、批次清空
- `weekNumber` 週次衝堂
- 跨學期課表合併顯示
- 帳號同步
- 加入成功 toast

## Consequences

### 正面

- 零後端變更；衝堂邏輯可測、可重用
- 與 ADR-0002 grid、ADR-0001 學期解析一致
- 允許強制加入衝堂課，符合選課試排真實行為

### 負面 / 取捨

- 忽略 `weekNumber` 可能誤判（如單週課 vs 全學期課）
- 每節一格重複顯示課名，多節課佔多格（可讀性換實作簡單）
- 同格多課 stack 後格子撐高，極端情況下課表縱向變長（可接受；ADR-0002 課表本體不獨立捲動）
- 結果卡變寬右欄，窄 30% pane 內左欄文字更擠

### 實作待辦

- [x] `lib/schedule-conflict.ts` + tests
- [x] `lib/draft-schedule-storage.ts` + tests
- [x] `hooks/use-draft-schedule.ts`
- [x] `CourseResultCard` 右側 Add
- [x] `ConflictConfirmDialog`
- [x] `DraftSchedulePane` 填入課程 chips + 移除 ✕
- [x] `SearchPage` lift state
- [x] `CONTEXT.md` 術語
