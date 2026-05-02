# ysaito06 — portfolio hub

Single-file portfolio site, terminal/CLI aesthetic. Drop on GitHub Pages and go.

## How to deploy on GitHub Pages

1. Create a public repo named **`<your-username>.github.io`** (or any repo if you want a project page).
2. Commit `index.html` to the root.
3. In the repo's **Settings → Pages**, set Source to `main` branch, `/ (root)`. Save.
4. Visit `https://<your-username>.github.io/`.

That's the whole deploy. No build step.

## How to add / edit projects

There are two paths.

### A. In-browser (quickest)

Open the site, click **`+ new`** in the control bar. Fill the form, save. Edit existing entries with the **edit** button on each card. Drag cards by the `⋮⋮` grip to reorder.

These edits are saved in your browser's **localStorage** — they don't change the file. To make them permanent:

1. Click **`[↓ EXPORT JSON]`** in the top-right. It downloads `portfolio-data.json`.
2. Open `index.html` in a text editor.
3. Find the block:

   ```html
   <script type="application/json" id="portfolio-data">
     { ... }
   </script>
   ```

4. Replace the JSON inside that block with the contents of the file you just downloaded.
5. Commit & push.

### B. Direct edit

Open `index.html`, find the `id="portfolio-data"` script tag, edit the JSON directly. Commit.

Each project supports:

| field         | required | notes                                                |
|---------------|----------|------------------------------------------------------|
| `id`          | yes      | unique string                                        |
| `title`       | yes      | shown as the card heading                            |
| `description` | no       | 1–3 sentences                                        |
| `url`         | no       | live demo / production URL                           |
| `repo`        | no       | GitHub repo URL                                      |
| `thumbnail`   | no       | reserved for future use                              |
| `tags`        | no       | array of lowercase strings — shown as `#tag` chips   |
| `createdAt`   | no       | `YYYY-MM-DD` — drives "newest" sort and `Nd ago`     |

### Supported tag icons

These tag names auto-render with a small icon: `rust`, `go`, `typescript`, `javascript`, `react`, `python`, `zig`, `wasm`, `tauri`, `webgl`, `lua`, `cli`, `database`, `ai`, `ui`, `a11y`, `devtools`, `audio`, `creative`, `markdown`, `learning`. Other tags work fine — they just render as plain `#tag`.

## Local edit your "About" block

Edit the `about` object at the top of the embedded JSON: `name`, `tagline`, `bio`, `email`, `github`.

## What's in the file

- React 18 + Babel (loaded from unpkg) — runs in-browser, no build.
- All styles, data, and code in **one file**, so the whole site is `index.html` + nothing.
- Theme toggle (dark / light), grid/list view, search, tag filter, sort (newest / name / manual), drag-to-reorder, add / edit / delete.
- Boot screen typing animation, hero typewriter, staggered card reveal.

## Reset local edits

Click **`[↺ RESET]`** in the top-right. Wipes `localStorage` and reloads from the embedded JSON.

---

## kintai.html — 勤怠ログ集計ページ

Slack などの勤怠ログをペーストすると、日付ごとの出退勤・休憩・実労働を自動集計してテーブル表示します。

- 認識する日付表記: `今日 / 昨日 / 一昨日 / N月M日 / YYYY-MM-DD / M/D`
- 認識するキーワード: `はじめます / 開始 / 始業 / 出勤 / 稼働開始` ↔ `退勤 / 終了 / おわります` ・ `離席 / 中抜け` ↔ `戻り / 再開`
- 24時超え記法 (`24:04` など) もそのまま入力可
- 解析後は各セルクリックで直接編集可能、CSV / JSON エクスポート対応
- データはブラウザの localStorage に保存

`https://<your-username>.github.io/kintai.html` でアクセスできます。
# kintai
