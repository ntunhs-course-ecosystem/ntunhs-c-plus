# NTUNHS C+

自行開發的國立臺北護理健康大學課程查詢前端。課程資料由 [course-crawler](https://github.com/ntunhs-course-ecosystem/course-crawler) Worker API 提供。

## 環境需求

- [Node.js](https://nodejs.org/) 20 以上（CI 使用 24）
- [pnpm](https://pnpm.io/) 10

## 安裝依賴

```bash
cd ntunhs-c-plus
pnpm install
```

## 環境變數

將 `.env.example` 複製為 `.env`，並依本機 API 位址調整。

| 變數 | 說明 |
|------|------|
| `NEXT_PUBLIC_COURSE_API_BASE` | course-crawler Worker 根 URL（不含尾端斜線），本機預設為 `http://localhost:8787` |

本機開發時需先啟動 course-crawler Worker：

```bash
cd ../course-crawler/browser-worker
pnpm install
pnpm dev
```

## 啟動方式

### 開發模式

```bash
pnpm dev
```

瀏覽器開啟 [http://localhost:3000/ntunhs-c-plus](http://localhost:3000/ntunhs-c-plus)（`basePath` 為 `/ntunhs-c-plus`）。

### 建置靜態匯出

```bash
pnpm build
```

產物輸出至 `out/`，可部署至 GitHub Pages 或以靜態檔案伺服器預覽。

### 其他指令

```bash
pnpm lint        # ESLint
pnpm typecheck   # TypeScript 型別檢查
pnpm test        # Vitest
```
