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

- `app/profile.ts`: project descriptions, metrics, contact information, experience and skills.
- `app/page.tsx` and `components/Portfolio.tsx`: page layout, experience and technology connections.
- `components/Architecture.tsx`: interactive architecture and benchmark comparisons.
- `components/TypingIntro.tsx`: introductory typing animation.
- `components/CommandPalette.tsx`: searchable keyboard-driven navigation.
- `components/Telemetry.tsx`: scroll progress and interactive project telemetry.
- `app/globals.css`: visual theme, layout and responsive styling.
- `public/resume.pdf`: public, downloadable SWE résumé. Replace when updated.

Run `npm run build` and `npm run typecheck` before deploying.
