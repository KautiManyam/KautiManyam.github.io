# Kauti’s World

An original voxel portfolio for Kautilya Manyam. Vite, React, TypeScript, React Three Fiber, drei, postprocessing, Framer Motion, and CSS Modules. Static output, no backend, accounts, tracking, or external audio.

## Run locally

Use Node 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open the printed local URL. For the production build:

```sh
npm run build
npm run preview
```

`?view=classic` opens the recruiter view directly; `?view=world` opens the world. With neither parameter, the saved preference wins, followed by the reduced-motion preference. The classic view never mounts or downloads the 3D module. Use the browser’s Print command for the printable portfolio.

## Edit content

Edit `src/content.ts`. It contains the typed biography, links, metrics, project descriptions, qualification notes, experiences, education, campus activities, skill explanations, section titles, scene signs, and metadata. Vite derives the HTML title, descriptions, social URL, and Person schema from this file.

Unknown source links use the literal `TODO` and are hidden. Replace those with real URLs when ready. The matching engine and HyTech repositories remain unconfirmed. Roots, Snowflake, and the dengue research already link to verified public repositories.

The current content incorporates varsity **tennis**, the junior-year state championship, the senior-year region win and state semifinal, and Delta Theta Tau’s current status as a forming group rather than a candidate chapter. HyTech uses the confirmed flowmeter driver description instead of the unconfirmed DriveBrain label.

Keep metric caveats with the claims. In particular, Roots’ approximately half-second timing excludes speech endpointing, its intent accuracy comes from project tests, and Snowflake’s 95% accuracy is based on 20 targeted queries over a public dataset.

## Resume and images

- `public/resume.pdf` is a copy of the supplied resume with its phone number actually redacted from the PDF content. The original in Downloads was not modified. Other resume wording is retained from the supplied file, including its older Theta Tau wording; the website uses the updated Delta Theta Tau description.
- Replace the public resume with a new phone-free PDF when desired. Links use relative paths so they also work under GitHub Pages project URLs.
- Replace `public/projects/roots.png`, `engine.png`, `data.png`, or `racing.png` with your project screenshots. Original generated voxel illustrations are currently supplied. If a PNG is absent, its matching `*-voxel.svg` is used.
- `public/world-fallback.png` is a real render of the original 3D scene. It appears before the lazy module loads and remains when WebGL is unsupported or the device advertises very limited hardware.
- `public/og.png` is the 1200×630 sharing image, and `public/favicon.svg` is the original K block mark.
- Google Fonts’ Inter and Silkscreen are self-hosted under `public/fonts/` to avoid a render-blocking external stylesheet. Their open licenses are included.

To regenerate the original SVG illustrations, run `node scripts/generate-assets.mjs`. `scripts/capture.mjs` captures desktop/mobile day and night views, the classic view, a print PDF, the scenic fallback, and PNG illustration copies using the installed Chrome browser. Start the dev server on port 5173 first. Its local Chrome executable path can be changed for another OS. Review generated screenshots before committing changed artwork.

## Navigation and interactions

| Control | Action |
| --- | --- |
| Scroll or bottom hotbar | Travel through the nine biomes |
| 1 through 9 | Jump to a section |
| S | Toggle classic/world view |
| B | Toggle the block-built KAUTI signature at spawn |
| `/` or Ctrl/Cmd+K | Open command palette |
| Escape | Close palette and restore focus |
| Sun/moon button | Change day/night |
| Pickaxe/plus button | Choose break/place mode, then click terrain |
| Speaker button | Enable synthesized interaction sounds; muted by default |
| Portal or email link | Open an email draft in the visitor’s mail app |
| Copy email | Copy the address, with an accessible status message |

Commands include `/tp projects`, `/tp contact`, `/resume`, `/time day`, `/time night`, `/classic`, and `/world`. Every content section is ordinary semantic HTML. No visitor needs to use the 3D interactions to access information.

## Scene architecture and theme

`App.tsx` owns shared HTML content, navigation, preferences, the dialog, sound, and the lazy 3D boundary. `World.tsx` builds seeded islands, batches blocks into instanced meshes by material, and animates the camera and structures. Only adjacent islands are mounted. Terrain edits are temporary and reset after an island unmounts. A placement cap limits extra blocks to 60 per material batch. `PerformanceMonitor` reduces pixel ratio and disables shadows/postprocessing when rendering slows.

The desktop camera alternates its framing so panels and landmarks remain visible. Phones use a wider camera position, fewer particles, and no postprocessing. The day scene includes a warm square sun and subtle translucent light shafts; night adds a crescent, stars, lights, and fireflies. The loading tip never blocks the recruiter essentials.

Change `--ink`, `--muted`, `--paper`, `--line`, `--accent`, and `--soft` at the top of `src/App.module.css`. Night overrides follow them. Terrain colors and procedural textures are defined at the top of `src/World.tsx`. Fonts and global focus/print behavior are in `src/global.css`.

## Deploy

The output is `dist/`. No runtime environment variables or server are required. All internal assets are relative, so no base-path change is needed for a GitHub project page. Change `content.seo.origin` to your final public URL and rebuild so social metadata points to the right host.

### Vercel

1. Push the project to a Git repository you own.
2. In Vercel, add a new project and import that repository.
3. Set the root directory to this folder if it is nested in a larger repository.
4. Vite is detected automatically. The build command is `npm run build` and output directory is `dist`.
5. Deploy. Add your custom domain in the project settings if desired.

No `vercel.json` is needed. See [Vercel’s Vite documentation](https://vercel.com/docs/frameworks/frontend/vite).

### Netlify

1. Add a project from your Git repository.
2. Select this folder as the base directory if needed.
3. Accept the Vite defaults: build `npm run build`, publish `dist`.
4. Deploy.

For a manual deploy, build locally and upload the **dist folder** to Netlify’s deployment interface. See [Netlify’s Vite documentation](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/).

### GitHub Pages (primary public host)

The public URL is **https://kautimanyam.github.io/**. No visitor account or login is required.

Repository: `KautiManyam/KautiManyam.github.io`. GitHub Pages publishes the `docs/` folder from `main`. The repository root holds the editable Vite source. The previous portfolio is preserved in Git history at commit `87f3a6a`.

To publish a change:

```sh
npm ci
npm run build:pages
git add src public scripts index.html package.json package-lock.json docs README.md QA.md
git commit -m "Update portfolio"
git push origin main
```

`build:pages` checks TypeScript, builds the static site, copies it to `docs/`, and adds `.nojekyll`. Commit both source changes and the generated `docs/` files. GitHub Pages republishes after the push.

In repository Settings → Pages, the publishing source must be **Deploy from a branch**, branch **main**, folder **/docs**. HTTPS stays enabled. The metadata origin in `src/content.ts` already points to the public GitHub Pages URL.

See [GitHub’s Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).

### Earlier Sites preview

The original Sites deployment is a separate private preview. This GitHub repository and public GitHub Pages URL are now the primary portfolio. No Sites plugin, login, credentials, or hosting manifest is required to run or deploy this repository.

## Verify

```sh
npm run build
npm run lint
npx playwright install firefox webkit
npm test
```

Chrome uses the installed macOS application by default. Update `playwright.config.ts` for another OS or choose Playwright’s bundled Chromium. The tests cover recruiter visibility, content qualifications, resume delivery, view preference, reduced motion, blocked storage, mobile overflow, command navigation, day/night, WebGL fallback, terrain editing, the signature, every biome, and clipboard behavior.

For a production Lighthouse check, start `npm run preview`, then:

```sh
npx lighthouse 'http://localhost:4173/?view=classic' \
  --chrome-flags='--headless' \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=html --output=json --output-path=artifacts/lighthouse-classic
```

See `QA.md` for measured results, acceptance status, and verification limitations. Artifacts and browser traces remain local and are excluded from source publication.
