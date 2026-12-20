# Kautilya Manyam | Portfolio

A responsive engineering portfolio with scroll-driven circuit progress, interactive benchmark visuals, architecture inspectors, expandable experience and a linked technical stack built with Next.js App Router, TypeScript, Tailwind CSS, Lucide and self-hosted fonts.

## Local preview

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

## Deployment

### Vercel

1. Sign in at https://vercel.com/new with GitHub.
2. Import the `KautiManyam/KautiManyam.github.io` repository. Choose the `main` production branch.
3. Keep the root directory at the repository root, framework preset as Next.js and the default build command. No environment variables are required.
4. Deploy. Open the production URL from the deployment dashboard in a private browser window to verify public access. If authentication is required, check project Settings > Deployment Protection.
5. To connect a custom domain, open the project Settings > Domains, add your purchased domain, and apply the DNS records Vercel displays at your registrar.

See https://vercel.com/docs/deployments and https://vercel.com/docs/domains for official deployment guidance.

### GitHub Pages

The repository also publishes the generated static export from `main /docs`. To refresh that fallback, run `npm run build:pages`, commit the source and updated `docs/` files, and push main.

## Editing

- `app/profile.ts`: experience, projects (card impact line, detail bullets, metric), stack, contact.
- `components/Portfolio.tsx`: page layout and section order; which projects are featured and each one's architecture steps.
- `components/LightsOut.tsx`: F1 start-light intro (under 1 s, once per session, click or any key skips; "00 Start" replays it).
- `components/TypingLine.tsx`: the "Building …" typewriter line. `components/CursorAura.tsx`: soft glow that trails the mouse.
- `components/CircuitBackdrop.tsx`: circuit map behind the page (F1 car driving the lap on scroll, grid, pit lane, DRS zone, sectors) and the speed-trace panel. `components/track.ts`: geometry and scroll progress.
- `components/Architecture.tsx`: static architecture flow in project detail views. `components/CommandPalette.tsx`: ⌘K navigation.
- `app/globals.css`: theme (colour variables at the top of `:root`: graphite, signal red, purple for headline metrics, green for current roles), broadcast-style section headings, timing tower, layout and responsive styling.
- `public/resume.pdf`: downloadable résumé.

Run `npm run build` and `npm run typecheck` before deploying.
