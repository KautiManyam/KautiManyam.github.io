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

- `app/profile.ts`: projects (domain tag, card impact line, modal bullets, SWE/ML tags), experience, skills, contact.
- `components/Portfolio.tsx`: page layout, project filter, experience timeline, stack, contact.
- `components/HeroType.tsx`: hero typewriter (name, role line, then the "Building …" loop).
- `components/SystemInspector.tsx`: on-page featured system inspector (animated data flow, before/after latency charts). Numbers come from the project write-ups.
- `components/StintTimeline.tsx`: stint chart at the top of Experience.
- `components/LightsOut.tsx`: F1 start-light intro (about 1.3 s, once per session, click or any key skips).
- `components/CircuitBackdrop.tsx`: shaded circuit background with the scroll-drawn racing line, turn markers and sector lights. `components/CircuitMinimap.tsx`: floating minimap + lap HUD. `components/track.ts`: circuit geometry, sector map and shared scroll progress.
- `components/Architecture.tsx`: interactive architecture diagrams inside the project modals.
- `components/CommandPalette.tsx`: ⌘K navigation.
- `app/globals.css`: theme, layout and responsive styling.
- `public/resume.pdf`: downloadable résumé.

Run `npm run build` and `npm run typecheck` before deploying.
