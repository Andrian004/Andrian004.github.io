# stich-porto

Interactive terminal-style portfolio built with vanilla JS and bundled with Vite. Deployed to GitHub Pages (`https://andrian004.github.io/`).

## Development

```bash
bun install
bun run dev       # local dev server
bun run build     # production build into dist/
bun run preview   # preview dist/ locally
```

## Build output

Vite bundles `src/main.js` (all game engines, chatbot client, Live2D avatar controller, and terminal UI) into `dist/assets/`, and copies everything in `public/` (favicons, images, `site.webmanifest`, `live2d/`) to the root of `dist/`.

## Yuki Live2D avatar

The Yuki chat tab supports two views sharing the same API session and message history:

- **Text chat** (default, opened via `yuki` command or the header bot button): pure terminal-style text chat with a **meet yuki** button in its header bar.
- **Live view** (opened via that **meet yuki** button or the `meet yuki` terminal command): replaces the chat tab with a half-body Live2D stream stage (`LIVE` badge, viewer count, timer) alongside stream-style chat bubbles. Switch back via the `text mode` button.

Runtime files (Live2D Cubism 4, Hiyori Momose – FREE) are vendored in `public/live2d/` and **lazy-loaded** only when a Live2D view is active; toggling it off, switching tabs, or closing the chat tab unmounts the WebGL canvas. Editor-only sources (`hiyori/*.cmo3`, `*.can3`) are not part of the published build.

Credits and licenses: `public/live2d/LICENSE.live2d.txt` and `public/live2d/LICENSE.live2d-lib.txt`.

`vite.config.mjs` sets `base` automatically:

- `/` for user/organization Pages repos (`<owner>.github.io`)
- `/<repo>/` for project Pages repos (or override with `VITE_BASE`)

## Deploy to GitHub Pages

Repository: `Andrian004.github.io` (user Pages site, served from root).

`.github/workflows/deploy.yml` builds with Bun + Vite on every push to `master` and publishes `dist/` via the official Pages actions.

One-time setup in GitHub:

1. **Settings → Pages → Build and deployment**
2. Set **Source** to **GitHub Actions**
3. Push to `master` (or run the `Deploy to GitHub Pages` workflow manually)

After that, each push to `master` deploys automatically.
