# Kautilya Manyam | Portfolio

A responsive obsidian glass portfolio with five horizontal slides, a filterable eight-card deck, an interactive telemetry simulation, a timeline and expandable details built with Next.js App Router, TypeScript, Tailwind CSS, Lucide and self-hosted fonts.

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

- `app/profile.ts`: project descriptions, metrics, contact information, experience and skills.
- `app/page.tsx` and `components/Deck.tsx`: page layout and interactions.
- `components/battle-data.ts`: card categories, editorial elixir ratings, rarity and architectural notes.
- `components/Arena.tsx`: browser simulation referenced to reported benchmark results.
- `app/globals.css`: visual theme, layout and responsive styling.
- `public/resume.pdf`: public, downloadable SWE résumé. Replace when updated.

Run `npm run build` and `npm run typecheck` before deploying.
