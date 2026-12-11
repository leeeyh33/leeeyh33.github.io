# leeeyh33.github.io

Personal static site for `cat3lee`, hosted as a GitHub Pages style project.

## Structure

```text
.
├── index.html / lab.html / notes.html / post.html   # Only each page's own <main>
├── assets/
│   ├── fonts/              # Subset WOFF2 fonts (generated) + licenses/
│   └── images/             # Site images and post covers
├── css/
│   ├── main.css            # Shared bundle: imports tokens, base, layout
│   ├── fonts*.css          # Generated @font-face (fonts.css always; fonts-zh/ja/ko per locale)
│   ├── tokens.css          # Design tokens (:root variables, font stacks)
│   ├── base.css            # Reset, element defaults, .sr-only, back button
│   ├── layout.css          # Navbar, side drawer, footer
│   ├── home.css            # Home page only
│   ├── collection.css      # Lab/Notes card grid
│   └── post.css            # Article page
├── js/                     # ES modules (need an http server, not file://)
│   ├── pages/              # One entry point per page: home, lab, notes, post
│   ├── core/
│   │   ├── boot.js         # What every page needs (layout, i18n, nav)
│   │   ├── i18n.js         # Locale loading and t()
│   │   ├── content.js      # The only place that fetches JSON / Markdown
│   │   └── format.js       # Localized titles, dates, asset paths
│   ├── components/         # layout, navigation, language, read-in, timeline,
│   │                       # home-highlights, collection-page
│   └── vendor/marked.esm.js  # Markdown parser (marked, vendored)
├── data/                   # lab.json, notes.json, timeline.json
├── locales/                # zh/en/ja UI text
└── posts/                  # Markdown content by slug and locale
```

Run it locally with any static server, for example `python3 -m http.server 8000`
(ES modules do not load from `file://`).

## Content Flow

Lab and Notes are separate collections:

- `index.html` Timeline -> `js/components/timeline.js` -> `data/timeline.json`
- `lab.html` -> `js/pages/lab.js` -> `data/lab.json`
- `notes.html` -> `js/pages/notes.js` -> `data/notes.json`

Both collection pages use `js/components/collection-page.js` for the card grid. Cards link to `post.html` with both a `slug` and a `collection` query parameter, for example:

```text
post.html?slug=example-slug&collection=notes
```

`post.html` uses `js/pages/post.js` (via `core/content.js`) to load metadata from the requested collection first. If it cannot find the slug there, it falls back to the other collection so old links still work.

Timeline is a separate home-page feed. Timeline items can be plain text or link to a note, lab item, or external URL by adding `href`.

```json
{
  "date": "2025-03-22",
  "text": {
    "zh": "Timeline 文字",
    "en": "Timeline text",
    "ja": "Timeline テキスト"
  },
  "href": "./post.html?slug=example-slug&collection=notes",
  "label": {
    "zh": "打開文章",
    "en": "Open post",
    "ja": "記事を開く"
  }
}
```

## Adding A Note

1. Add metadata to `data/notes.json`.
2. Add Markdown files under `posts/` using the same slug:
   - `posts/example.zh.md`
   - `posts/example.en.md`
   - `posts/example.ja.md`
3. Put images under `assets/images/`.
4. Use `highlight: true` in `data/notes.json` if it should appear on the home page.

## Adding A Lab Item

1. Add metadata to `data/lab.json`.
2. Add matching Markdown files under `posts/`.
3. Use the same image path rules as Notes.

## Metadata Shape

```json
{
  "slug": "example-slug",
  "title": {
    "zh": "中文標題",
    "en": "English Title",
    "ja": "日本語タイトル"
  },
  "date": "2026-05-24",
  "author": "cat3lee",
  "avatar": "🐱",
  "originalLocale": "zh",
  "category": "diary",
  "cover": "./assets/images/example/cover.jpg"
}
```

## Maintenance Notes

- Navbar, drawer and footer live only in `js/components/layout.js`; pages do not repeat them.
- All fetching of JSON/Markdown goes through `js/core/content.js`.
- Shared display logic (titles, dates, asset paths) goes in `js/core/format.js`.
- Add a page: create its HTML (with `<main>`), a `js/pages/<name>.js` that calls `bootPage()`, and link `css/main.css` plus its own CSS.
- There are no `?v=` cache-busting query strings any more. Locale files are fetched with revalidation; after a deploy, JS/CSS may take a few minutes to refresh because of GitHub Pages caching.

## Fonts

- English: Lora. Traditional Chinese: GenRyuMin2 TC. Japanese: GenRyuMin2 PJP. Korean: MaruBuri. Chiron GoRound TC is used only for cute elements and micro-copy (selector list at the bottom of `css/base.css`, font variable `--font-cute` in `css/tokens.css`).
- Only the active language's CJK stylesheet loads (`js/core/fonts.js`, mirrored by the inline script in each HTML `<head>`). Files are split by `unicode-range`: a page downloads the small "core" file and only fetches larger chunks when it uses characters from them.
- Fonts are generated, not hand-edited. After adding content with new characters, or changing fonts, run:

```bash
pip install fonttools brotli
python3 scripts/build-fonts.py --src "/path/to/字體"
```

Source fonts stay outside the repo. License texts are in `assets/fonts/licenses/`.
