# Command Centre

Executive project and task tracker with a live web preview and a reusable offline desktop file.

Command Centre ships two deliverables from one codebase:

1. **Static web app** in `dist/` for Cloudflare Pages (`*.pages.dev`). No backend required.
2. **Standalone desktop app** as a single HTML file at `dist/command-centre-desktop.html` and `dist/downloads/command-centre-desktop.html`. Download it, double-click it, and run it offline via `file://` on Windows, macOS, or Linux.

The public demo workspace is **Launch Studio Command Centre**: ten sample projects across Product & Builds, Growth & Marketing, and Operations. Use **Start Blank** or **Reset Demo** at any time. Your data stays in the browser on your device.

## Features

- Four views: Command Deck, Kanban, Calendar, and Executive Table (`1`–`4`)
- Command palette (`Cmd/Ctrl + K`)
- Slide-over inspector, search, and area / priority / lane filters
- Customizable areas, local persistence, JSON import/export
- Optional File System Access save/open with download fallback
- Obsidian Glass Dark and Daylight Studio Light themes, plus four accent palettes
- Download a clean desktop template, or export your current workspace as a standalone HTML file

JSON import accepts both a bare `TrackerItem[]` array and a `{ workspaceName, updatedAt, areas, items }` envelope.

## Local development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

This writes:

- Cloudflare Pages assets to `dist/`
- The standalone desktop file to `dist/command-centre-desktop.html`
- A download copy to `dist/downloads/command-centre-desktop.html`

Preview the production build:

```bash
npm run preview
```

## Deploy to Cloudflare Pages

```bash
npm run build
npx wrangler pages deploy dist --project-name command-centre
```

In the Cloudflare dashboard, set the build command to `npm run build` and the output directory to `dist`.

## Desktop offline file

1. Download `command-centre-desktop.html`.
2. Double-click it to open in any browser.
3. Pin or bookmark the file. It works 100% offline, and your data stays on your device.

From the app header, use **Download Desktop App (.html)** to grab either the clean template or a copy that embeds your current workspace.
