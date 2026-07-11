# 0003 — 品牌色彩主題與 Dark Mode

## Title

以 `#4a9f90` 為品牌主色，重設 shadcn OKLCH 語意 token（含 dark theme）並接上切換器

## Status

Accepted

## Context

- ADR-0001、0002 已定 CSR 搜尋頁版面；UI 仍使用 shadcn 預設 **neutral 灰階** token，`--primary` 為近黑／近白，與品牌無關。
- Logo（`ntunhs-c-plus-logo.webp`）主色約 `#51A695`，與本次指定品牌色 `#4a9f90` 同色相、略深；**以 `#4a9f90` 為 token 錨點**，logo 色差可於後續資產迭代對齊。
- `globals.css` 已備 `.dark` 變數與 `@custom-variant dark`，但無執行期切換；使用者需可切換 light / dark / system。

### Grilling 決策摘要

| 議題 | 決策 | 理由 |
|------|------|------|
| Light 背景 | **Subtle teal wash** | 背景微帶品牌色相，強化識別又不影響可讀性 |
| Dark primary | **Lighter teal（同 hue、提高 L/C）** | 深色底上需更高亮度 primary 才達按鈕／連結對比 |
| 切換器範圍 | **含 ThemeProvider + header toggle** | 靜態匯出仍可 client-side 切換；`next-themes` + `class` 策略 |
| 色空間 | **OKLCH** | 延續 shadcn v4 / Tailwind v4 慣例；主色 `#4a9f90` ≈ `oklch(0.623 0.086 174.7)` |
| Destructive | **維持標準紅** | 錯誤語意不與品牌色混淆 |
| 持久化 | **`localStorage`（next-themes 內建）** | 與學期 localStorage 模式一致；無 server |

## Decision

### 1. 品牌錨點

```
--brand: #4a9f90
--brand-oklch: oklch(0.623 0.086 174.7)
```

所有語意 token 的 hue 鎖定 **~175°**（青綠），chroma 隨用途遞減。

### 2. Light theme（`:root`）

| Token | 策略 |
|-------|------|
| `background` / `card` | 極低 chroma 青綠 wash（L ≥ 0.98） |
| `foreground` | 深青灰（L ≈ 0.22，帶 hue） |
| `primary` | 品牌色 `#4a9f90` |
| `primary-foreground` | 近白 |
| `secondary` / `muted` / `accent` | 遞增 chroma 的淺青綠面 |
| `border` / `input` | 淺青灰邊界 |
| `ring` | 同 `primary` |
| `sidebar-*` | 與主畫面同色調，primary 對齊品牌 |

### 3. Dark theme（`.dark`）

| Token | 策略 |
|-------|------|
| `background` | L ≈ 0.16，低 chroma 深青 |
| `card` / `popover` | 略亮於 background |
| `primary` | **Lighter teal** `oklch(0.75 0.10 175)` |
| `primary-foreground` | 深青（按鈕上文字） |
| `border` / `input` | 前景色 10–15% alpha |
| `sidebar-primary` | 對齊 dark `primary`（移除舊藍紫） |

### 4. Chart palette

五階青綠色相鄰變化，供日後圖表使用；骨架階段僅定義 token。

### 5. Theme 切換

- 套件：`next-themes`
- 策略：`attribute="class"`，`defaultTheme="system"`，`enableSystem`
- Provider：`components/providers/theme-provider.tsx`（client）
- Toggle：`components/layout/theme-toggle.tsx`，掛於 `SiteHeader` 右側
- `layout.tsx`：`<html suppressHydrationWarning>` 避免 hydration mismatch

### 6. 不在本次範圍

- Logo 重製對齊 `#4a9f90`
- `components.json` 的 `baseColor` 仍為 `neutral`（實際色由 CSS variables 覆寫）
- 高對比／無障礙專題 audit（後續若 AA 不足可微調 primary L）

## Consequences

### 正面

- UI 與 NTUNHS C+ 品牌一致
- Dark mode 可立即使用，跟隨系統或手動切換
- Token 集中於 `globals.css`，元件僅用語意 class

### 負面 / 取捨

- `#4a9f90` 按鈕上白字對比約邊界；若 audit 未過可略降 primary L
- Logo `#51A695` 與 token 仍有微小色差
- `next-themes` 增加 client bundle（極小）

### 實作清單

- [x] `app/globals.css` — 品牌 OKLCH token
- [x] `components/providers/theme-provider.tsx`
- [x] `components/layout/theme-toggle.tsx`
- [x] `app/layout.tsx` — ThemeProvider
- [x] `components/layout/site-header.tsx` — toggle
- [x] `CONTEXT.md` — Design Token 詞彙
