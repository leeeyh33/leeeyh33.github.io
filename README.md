# leeeyh33.github.io

Personal static site for `cat3lee`, hosted as a GitHub Pages style project.

## Structure

```text
.
├── index.html              # Home page
├── lab.html                # Lab collection page
├── notes.html              # Notes collection page
├── post.html               # Shared article/detail page
├── assets/
│   ├── fonts/              # Local web fonts
│   └── images/             # Site images and post covers
├── css/
│   ├── index.css           # Global layout, nav, collection cards
│   ├── home.css            # Home-only layout
│   ├── notes.css           # Lab/Notes collection overrides
│   ├── post.css            # Article page styles
│   └── dog-widget.css      # Hidden puppy widget styles
├── data/
│   ├── lab.json            # Lab collection metadata
│   └── notes.json          # Notes collection metadata
├── js/
│   ├── i18n.js             # Locale loading and translation helpers
│   ├── content-utils.js    # Shared content helpers
│   ├── main.js             # Shared UI behavior and home highlights
│   ├── timeline.js         # Home Timeline sticky-note renderer
│   ├── collection-page.js  # Shared Lab/Notes grid renderer
│   ├── lab.js              # Lab collection config
│   ├── notes.js            # Notes collection config
│   ├── post.js             # Shared post loader
│   └── dog-widget.js       # Hidden puppy widget behavior
├── locales/                # zh/en/ja UI text
└── posts/                  # Markdown content by slug and locale
```

## Content Flow

Lab and Notes are separate collections:

- `index.html` Timeline -> `js/timeline.js` -> `data/timeline.json`
- `lab.html` -> `js/lab.js` -> `data/lab.json`
- `notes.html` -> `js/notes.js` -> `data/notes.json`

Both collection pages use `js/collection-page.js` for the card grid. Cards link to `post.html` with both a `slug` and a `collection` query parameter, for example:

```text
post.html?slug=daikanyama-walk&collection=notes
```

`post.html` uses `js/post.js` to load metadata from the requested collection first. If it cannot find the slug there, it falls back to the other collection so old links still work.

Timeline is a separate home-page feed. Timeline items can be plain text or link to a note, lab item, or external URL by adding `href`.

```json
{
  "date": "2025-03-22",
  "text": {
    "zh": "Timeline 文字",
    "en": "Timeline text",
    "ja": "Timeline テキスト"
  },
  "href": "./post.html?slug=daikanyama-walk&collection=notes",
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

- Keep shared content logic in `js/content-utils.js`.
- Keep Timeline sticky-note content in `data/timeline.json`.
- Keep collection rendering logic in `js/collection-page.js`.
- Use `data/notes.json` for writing/thoughts and `data/lab.json` for project/lab entries.
- Bump query versions in HTML after changing CSS or JS, so browsers do not reuse stale cached files.
