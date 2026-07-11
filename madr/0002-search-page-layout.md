# 0002 — 課程搜尋頁版面與預排課表區

## Title

CSR 搜尋頁三區版面：可摺疊 Search Block、搜尋結果、預排課表

## Status

Accepted

## Context

ADR-0001 已定 CSR-first、篩選資料來源與 Semester Resolution；尚未定義搜尋頁 **UI 區塊切分** 與 **預排課表** 語意。

使用者 wireframe：

```
┌────────────────────────────────────────────────┐
│                    header (sticky)             │
┼────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────┐ │
│  │           search block (collapsible)        │ │
│  └───────────────────────────────────────────┘ │
│  ┌──────────┐┌───────────────────────────────┐ │
│  │  search  ││                               │ │
│  │  results ││      draft class schedule     │ │
│  └──────────┘└───────────────────────────────┘ │
└────────────────────────────────────────────────┘
```

## Decision

### 1. 骨架階段範圍

**僅版面 shell**：sticky header、search block、search results、draft class schedule 四區 placeholder；**不接** facets / search query 資料流。Filter UI 與課表互動於後續迭代實作。

### 2. 區塊定義

| 區塊 | 職責 | 骨架行為 |
|------|------|----------|
| **Site Header** | Logo + 站名 | `position: sticky; top: 0`；篩選條件不在此 |
| **Search Block** | 全部 Hot/Cold 篩選與課名搜尋 | 可展開／摺疊；**預設摺疊**；摘要列骨架階段用 placeholder |
| **Search Results** | 搜尋結果列表 | 左欄 placeholder |
| **Draft Class Schedule** | 選課規劃草稿課表 | 右欄 placeholder |

### 3. 捲動與 sticky

- **僅 Site Header sticky**；Search Block 隨頁面捲動（可摺疊，非 sticky）
- **Desktop（`md+`）**：Draft Class Schedule 高度由 **14 節** grid 內容決定、**不獨立捲動**；Search Results 外框與課表 **stretch 同高**，僅結果列表區 `overflow-y-auto`
- **Mobile（`< md`）**：三區垂直堆疊，維持整頁垂直捲動

### 4. 寬度與 RWD

| 斷點 | 版面 |
|------|------|
| `md+`（desktop） | 左 Search Results **30%**、右 Draft Class Schedule **70%**（flex row） |
| `< md`（mobile） | 垂直堆疊：Search Block → Search Results → Draft Class Schedule |

**可拖曳調整寬度（resizable split）**：有意圖，**骨架不做**；預設 30/70 作為之後 resizable 的初始值。

### 5. Draft Class Schedule（預排課表）

- **語意**：選課規劃草稿 — 使用者從搜尋結果加入課程，以週課表格檢視時間安排與衝突
- **節次**：**14** 節（週一–週日 × 1–14），與 Filter Catalog 一致
- **格子**：每格 `min-h-12`，約容納 **2 行**課名
- **持久化（暫定）**：`localStorage`，依學期分 key；**之後可能改為帳號同步**，屬獨立決策，骨架不實作
- **骨架**：右欄標題 + 空白 grid placeholder；常數集中於 `lib/draft-schedule-layout.ts`

### 6. 路由

搜尋頁為 **`app/page.tsx`（首頁）**，直接取代 create-next-app 預設頁。

## Consequences

### 正面

- 版面職責清楚，可先 ship layout shell 再疊資料與互動
- 預排課表與搜尋結果並列，符合選課規劃工作流

### 負面 / 取捨

- 30/70 固定寬度在極窄 desktop 可能擠壓；resizable 延後實作
- localStorage 預排課表無跨裝置同步；待帳號系統再 ADR
- Search Block 預設摺疊：首次使用者需多一步展開才能篩選

### 實作待辦（骨架）

- [x] `SiteHeader` — sticky
- [x] `SearchBlock` — collapsible，預設摺疊
- [x] `SearchResultsPane` — 左 30% placeholder
- [x] `DraftSchedulePane` — 右 70% placeholder
- [x] `SearchPage` — 組裝 + mobile 垂直堆疊
- [x] `app/page.tsx` — 掛載 SearchPage
