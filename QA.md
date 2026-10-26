# Verification and acceptance

Checked on October 26, 2026. The application is static and the repository contains the complete source.

## Acceptance checklist

| Brief criterion | Status | Evidence / limits |
| --- | --- | --- |
| Name, pitch, Resume/GitHub/LinkedIn/Email visible immediately without waiting for 3D | PASS | All four links fit at 1440×900 and 390×844. The world is lazy-loaded separately. Browser assertions and screenshots verify this. |
| Classic view contains all portfolio content and is fast, printable, accessible | PASS | All nine semantic sections share `content.ts`; no canvas in classic mode. Print PDF generated. Lighthouse 95 Performance, 100 Accessibility, 100 SEO. |
| Nine biomes with original structures, animations, and scroll flythrough | PASS | Seeded instanced terrain; avatar and clock tower; glass lab with animated chart; village with call characters and progressive translation; engine conveyor/ring; ice vault with moving query scroll; lapping car and pit board; campus banners; crafting table; animated email portal. Desktop screenshots captured at every biome. |
| Break/place, command palette, day/night, hotbar, advancement notices, KAUTI easter egg | PASS | Chrome interaction tests exercise these controls, including actual terrain raycasts. Keyboard and navigation tests also pass in Firefox. Sound is synthesized and off by default. |
| Original artwork, no third-party game assets or game trademark names in the website | PASS | Procedural block textures and geometry, original SVG illustrations/favicon, original rendered sharing/fallback images. Google Fonts are open-licensed with license files included. Legitimate project/tool/organization names remain in portfolio copy. |
| No em dashes, no invented facts, exact supplied metrics and attached caveats | PASS | Content audit; latest tennis and Delta Theta Tau corrections applied. Missing repository URLs stay hidden. Research team attribution and small-test/latency/public-dataset qualifications are present. |
| Works on latest Chrome, Safari, Firefox, desktop and mobile | FAIL: full verification unavailable | Installed Chrome and Firefox checks pass at desktop and mobile viewport sizes. WebKit 26.0 compatibility smoke test passes with a working 3D canvas and no runtime errors. The latest Safari and physical iOS/Android devices were not available, so a universal latest-browser claim is not made. |

## Checks performed

- TypeScript production build and ESLint.
- Chrome and Firefox functional suite: recruiter essentials, resume response, DOM content, qualification notes, hidden TODO links, saved preferences, reduced motion, blocked localStorage, command filtering/Enter/Escape, keyboard navigation, mobile overflow, skill details, WebGL fallback.
- Chrome GPU/clipboard suite: break/place block raycasts, signature shortcut, traversal of all biomes, and email clipboard contents.
- WebKit 26.0 compatibility smoke check: classic view, world canvas, day/night, command navigation, nine sections, 390px mobile overflow, and runtime-error collection.
- Desktop 1440×900 and mobile 390×844 screenshots, day and night, plus classic screenshots and printable PDF.
- Public resume PDF inspected for a removed phone number. The original supplied PDF remains untouched.

The default current Playwright runner could not create a WebKit page on this Mac because its frozen macOS 14 WebKit build rejected `PushAPIEnabled`. That failure occurred before visiting the site. An isolated Playwright 1.56.1 runner with its matching WebKit 26.0 browser completed the smoke check successfully. The main test configuration keeps its WebKit project for supported hosts.

## Lighthouse

Production build, classic view, default Lighthouse mobile simulation:

| Category | Score |
| --- | --- |
| Performance | 95 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

The measured first contentful paint was 2.0 seconds and largest contentful paint was 2.7 seconds under mobile simulation. These are measurements for the classic view, not a promise about every connection or device. The brief’s under-two-second 3D first-content target on a mid-range laptop and sustained 60fps desktop / 30fps phone targets have **not** been certified on representative physical devices. Adaptive quality, capped DPR, instancing, adjacent-island mounting, mobile postprocessing removal, and static fallback are implemented.

The browser’s automatic accessibility checks are useful but do not replace manual assistive-technology testing. Native dialog focus containment, visible keyboard focus, skip navigation, accessible status announcements, and reduced-motion defaults are implemented.

Reports, screenshots, traces, and the print PDF are in the ignored local `artifacts/` directory. The captured SVG/PNG artwork under `public/` is included in deployment.

## Remaining input

- Optional public source URLs for the matching engine and HyTech work. Neither was found among the supplied GitHub account’s public repositories.
- Optional real project screenshots. The original voxel illustrations already fill these slots.
- Optional updated resume wording for Delta Theta Tau. The downloadable resume retains the supplied document’s wording apart from phone redaction; the site itself has the corrected status.
- Optional custom domain. The primary publishing target is now the public GitHub Pages site at https://kautimanyam.github.io/, using main /docs.
