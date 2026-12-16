# lemmylin.github.io

Personal site for Lemmy Lin. Live at **https://lemmylin.github.io/**.

React 18 + Vite 5 + Tailwind CSS v4. Deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # outputs to dist/ (not committed)
```

## Pages

| URL | What it is |
|---|---|
| `/` | The 3D intro: a floating island at night, Lemmy on the couch petting both cats. A "Portfolio" button is visible from the first frame. |
| `/portfolio/` | The Swiss-style portfolio. Direct links and reloads work; this page never downloads three.js. |

Both are one React app (`src/Root.jsx`) built from two HTML entries (`index.html`, `portfolio/index.html`; see `vite.config.js`). `Root` switches between them with a wipe transition and `history.pushState`, so the browser's back button works. Old links like `/#projects` are redirected to `/portfolio/#projects`.

### The 3D intro (`src/landing/`)

- `Landing.jsx`: the text on top of the scene (headline, rotating "I build…" line, CTA, clock, pet counter, custom cursor). It lazy-loads `scene.js`, and falls back to a flat gradient if WebGL isn't available.
- `scene.js`: three.js. Everything is modeled from primitives in code: the couch, blankets, Lemmy (two-bone IK arms that stroke the cats), the gray cat (purring, eyes closed) and the tabby-and-white cat (canvas-painted stripes and face, slow blinks, head follows your cursor), the lamp, the Mac mini, a shader sky, a distant city with nods to Shanghai and Macau, bloom and film grain. The colors are in the `C` palette at the top.
- `landing.css`: styles for the intro only (code-split with it).
- The cats are Ash (gray, left) and Mia (tabby-and-white, right).
- Clickable: both cats (hearts and a line), Lemmy (waves), the lamp (on/off), the Mac mini. Lines are in `lines` in `scene.js`.
- `prefers-reduced-motion` skips the camera swoop and the wipe.

## Where things live

All the portfolio content is in `src/data/`. Components in `src/components/` just render it.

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
