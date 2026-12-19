# Website Content

## Current Surface

RangersJournal is an Astro site. Campaign content lives primarily in markdown and JSON:

- `content/session-recaps/*.md`
- `content/session-recaps/arcs.json`
- `content/world-lore/*.md`
- `content/world-lore/cities/<City>/*.md`
- `content/world-lore/meta.json`
- `content/character-profiles/**/profile.json`
- `content/books/books.json`
- `content/books/book*/manifest.json`
- `content/books/book*/synopsis.txt`

Route and parser behavior lives in:

- `src/lib/session-recaps.ts`
- `src/lib/world-lore.ts`
- `src/pages/session-recaps.astro`
- `src/pages/session-recaps/[arc].astro`
- `src/pages/WorldLore.astro`
- `src/pages/character-profiles.astro`
- `src/pages/data/books.json.ts`
- `src/pages/data/books/[bookId]/*.ts`

## Recap Publication Boundary

The repo can contain unpublished recap source files. Part I and Part II are currently public. Treat Part III and Part IV as source markdown unless the user explicitly asks to publish, route, or expose them. Public recap arc visibility is controlled by `content/session-recaps/arcs.json`.

When writing new Part III or Part IV recap text, update only the markdown source unless publication is part of the request.

When publishing a new recap part, inspect and update the route/parser surfaces intentionally, then build and smoke-check the relevant route.

## Redactions

`content/session-recaps/arcs.json` defines selected redactions that `src/lib/session-recaps.ts` applies to public Part I/II rendering. These are player-facing safety rails. Do not remove them casually.

When asked to audit public readiness, return concrete redaction candidates grouped by spoiler type with source file and section/phrase. Do not turn a redaction audit into a recap rewrite unless asked.

## World Lore Markdown

World-lore markdown is parsed by heading and attribute conventions. Preserve this shape:

```markdown
# Page Title

Intro paragraph.

## Section Title
Summary: short section summary

### Item Title
Role: short role
Image: /assets/WorldLoreArt/example.png

Body paragraphs...
```

The parser recognizes `Key: value` attributes before body text. Avoid complex markdown structures unless you verify `src/lib/world-lore.ts` supports them.

## Character Profiles

Character profile JSON feeds the website, but some values can be placeholders or stale. Do not treat all profile fields as authoritative campaign canon. For story continuity, confirm against recap markdown and direct user notes.

When editing JSON, keep valid JSON, avoid trailing comments, and preserve relative image filenames already used by the profile folder.

## Validation

For content or parser changes, run:

```powershell
npm run build
```

If a dev server or browser smoke check is needed, start the server only after implementation and give the user the local URL.
