# lemmylin.github.io

Personal site for Lemmy Lin. Live at **https://lemmylin.github.io/**.

React 18 + Vite 5 + Tailwind CSS v4. Deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # outputs to dist/ (not committed)
```

## Where things live

All the content is in `src/data/`. Components in `src/components/` just render it.

| File | What it holds |
|---|---|
| `profile.js` | Name, title, status line, hero blurb, hero stats, the Studying/Working/Before card, links, photo caption |
| `about.js` | About section paragraphs and interests |
| `education.js` | School and degrees |
| `experience.js` | Jobs, newest first |
| `projects.js` | `work` and `personal` project lists (rendered as separate groups) |
| `skills.js` | Skill rows, in display order |

`public/Resume.pdf` is the résumé linked from the header, hero and contact section. Replace the file to update it.

The photo is `public/profile-{640,1200}.{jpg,webp}`: square, sRGB, metadata stripped. To change it, export the same four files.

The footer's "Updated" month comes from the build date (`__BUILD_DATE__` in `vite.config.js`), so it moves with every deploy.

## Style

Swiss / International style: white, black, and `#ff3000` red, Inter, square corners, 2px rules. Dark mode follows the device (`prefers-color-scheme`) and swaps the palette, not the layout.

- `src/index.css`: the palette as CSS variables (`paper`, `ink`, `surface`, `sub`, `faint`, `rule`, `accent`, `accent-ink`, and `block`/`on-block` for inverted panels), used as Tailwind utilities (`bg-paper`, `text-ink`, `border-ink`…). The dark values sit in the same file. Also the `.swiss-grid` texture, `.swiss-label`, `.swiss-wrap`, and the `.tag` / `.btn` / `.ulink` component classes.
- `src/components/Section.jsx`: `Section` with the numbered header bar, and `Reveal`, which fades content up once as it scrolls into view (CSS + IntersectionObserver, off with reduced motion).
- `accent` is for red fills; `accent-ink` is a slightly deeper red for small text, so it stays readable.
