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

Vite bundles `src/main.js` (all game engines, chatbot client, and terminal UI) into `dist/assets/`, and copies everything in `public/` (favicons, images, `site.webmanifest`) to the root of `dist/`.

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
