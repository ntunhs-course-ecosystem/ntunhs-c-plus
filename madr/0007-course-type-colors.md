# 0007 — 課別色彩標示（Search Badge 與 Draft Chip）

## Title

四種 `courseType` 色彩映射，套用到搜尋結果 Badge 與預排課表 Chip

## Status

Accepted

## Context

ADR-0001 定義 `courseType` 四類冷維度值域（`lib/filter-catalog.ts`）；ADR-0003 定義品牌青綠語意 token；ADR-0006 定義 draft chip 樣式（一般 `primary/10`、衝堂 `destructive`）。

目前：

- `CourseResultCard` 以純文字 `<dd>{course.courseType}</dd>` 顯示完整 API 字串（如 `通識必修(通識)`）
- `DraftScheduleChip` 不分課別，一律 `bg-primary/10`
- 專案尚無 shadcn `Badge` 元件

需求：

1. 四種課別各有可辨識色彩
2. **Search Result Card** — 以 **Badge** 顯示課別
3. **Draft Schedule Chip** — 背景／邊框依課別著色

## Decision

### 1. 課別色彩語意（Course Type Color）

以 **通識／專業** 為主色相軸、**必修／選修** 為飽和度差異：

| `courseType`（API value） | 簡稱（Badge 文案） | 色相策略 | Token 前綴 |
|---------------------------|-------------------|----------|------------|
| `通識必修(通識)` | 通識必修 | 藍系、較飽和 | `course-ge-req` |
| `通識選修(通識)` | 通識選修 | 藍系、較淡 | `course-ge-ele` |
| `專業必修(系所)` | 專業必修 | 品牌青綠、較飽和 | `course-maj-req` |
| `專業選修(系所)` | 專業選修 | 琥珀系、與品牌區隔 | `course-maj-ele` |

**理由**：通識兩類共用藍系、必修較深；專業必修沿用品牌 hue；專業選修用琥珀避免與衝堂紅、通識藍混淆。

### 2. 色彩來源與集中管理

| 項目 | 決策 |
|------|------|
| 映射模組 | `lib/course-type-style.ts` |
| 輸入 | `course.courseType: string` |
| 輸出 | `{ label, styleKey, badgeClassName, chipClassName, accentBorderClassName }` |
| 型別 | 以 `CourseTypeValue` 為主；未知值 fallback |
| CSS token | **`app/globals.css` 語意變數**（`--course-*`），經 `@theme inline` 映射為 Tailwind color |

每種課別四個 token：`bg`、`fg`、`border`、`accent`（左色條）。

`label` 取自 `FILTER_CATALOG.courseTypes[].label`（簡稱），**不**顯示括號後綴 `(通識)`／`(系所)`。

**Fallback**（API 回傳未列舉值）：`label = 原字串`；樣式同 `muted`。

### 3. Search Result Card — Badge

- shadcn `components/ui/badge.tsx`（`variant="outline"`）
- Badge 與年級以 `gap-x-2` 橫排；移除 `·` 分隔符
- Badge 尺寸：`text-xs`（與卡片內文一致）

### 4. Draft Schedule Chip — 課別色 + 衝堂覆寫

**一般狀態**：使用 `chipClassName`（課別 token）。

**衝堂狀態**（`isConflict === true`）：維持 ADR-0006 全紅語意，**左側保留 2px 課別色條**：

```
border-l-2 border-destructive/40 bg-destructive/10 text-destructive
+ accentBorderClassName（border-l-course-*-accent）
```

### 5. 與其他 UI 的關係

| 區塊 | v1 |
|------|-----|
| Search Block 課別篩選 pill | **不改**（維持 neutral toggle） |
| Course Detail Dialog | **不改** |
| Prospective conflict 整卡紅框（ADR-0006） | **不改**；與課別 Badge 並存 |

### 6. Dark mode 與無障礙

- Light / dark 各自定義 `--course-*` token（`.dark` 區塊）
- `lib/color-contrast.ts` + `lib/course-type-colors-contrast.test.ts` 驗證四課別 fg/bg **WCAG AA（≥ 4.5:1）**

### 7. 模組切分

| 模組 | 職責 |
|------|------|
| `app/globals.css` | `--course-*` token + `@theme` 映射 |
| `lib/course-type-style.ts` | `getCourseTypeStyle(courseType)` |
| `lib/color-contrast.ts` | OKLCH → sRGB、對比比率 |
| `lib/course-type-style.test.ts` | 四類映射 + fallback |
| `lib/course-type-colors-contrast.test.ts` | WCAG AA 斷言 |
| `components/ui/badge.tsx` | shadcn Badge |
| `components/search/course-result-card.tsx` | 課別 Badge |
| `components/search/draft-schedule-pane.tsx` | Chip 課別色 + 衝堂左色條 |

### 8. 範圍外

- 課別色圖例（legend）元件
- 匯出課表 PDF／列印配色
- Search Block 篩選 pill 同色（v2）
- 自訂使用者色盲模式

## Consequences

### 正面

- 搜尋列表與課表一眼分辨通識／專業、必修／選修
- 映射集中一處，與 Filter Catalog 同源；色彩與 ADR-0003 token 風格一致
- 衝堂紅語意保留，左色條仍可辨識課別
- 對比以測試鎖定，避免日後 token 調整退化

### 負面 / 取捨

- 藍／琥珀／青綠並存，整體色面比純品牌色更雜
- 未知 `courseType` 無色彩提示，僅 muted fallback
- 衝堂 chip 左色條在極窄格子內辨識度有限

## Grilling 決策摘要

| 議題 | 決策 | 理由 |
|------|------|------|
| Q1 四色分配 | 採用建議（藍／青綠／琥珀） | 通識／專業、必修／選修可辨 |
| Q2 Token vs Tailwind | **CSS 語意變數** | 與 ADR-0003 一致、dark mode 集中管理 |
| Q3 Badge | 簡稱 + `text-xs` | 與卡片內文一致、省略括號後綴 |
| Q4 衝堂保留課別色 | **左側 2px 色條** | 紅色主語意 + 課別仍可辨 |
| Q5 篩選 pill 同色 | **v1 不改** | 縮小範圍 |
| Q6 對比 audit | **實作後 WCAG AA 測試** | `course-type-colors-contrast.test.ts` |

### 實作待辦

- [x] `app/globals.css` — `--course-*` token
- [x] `lib/course-type-style.ts` + tests
- [x] `lib/color-contrast.ts` + contrast tests
- [x] `components/ui/badge.tsx`
- [x] `CourseResultCard` Badge
- [x] `DraftScheduleChip` 課別色 + 衝堂左色條
- [x] `CONTEXT.md` 術語
