# BuildMyNest
Mobile-first Indian home concept planning, built as a lightweight, installable web application. No account, API key, runtime package dependencies or backend required.

## Run locally
Use Node.js 20 or newer:

```sh
npm ci
npm start
```

Open http://127.0.0.1:8000. The production site is the contents of `dist`; it can also be served by any static host. Keep the entry page, scripts, icons and service worker on the same origin. HTTPS is required for installation/offline support outside localhost. There is no build step.

## Customer journey
- Four guided steps: plot/location, family needs, Indian style/Vaastu preferences, budget/scope.
- Feet/metres with canonical internal measurements, 1–4 bedrooms, 1–3 common bathrooms, parking, pooja, utility, wider circulation, future stair and courtyard allowances.
- Up to three feasible concept zoning alternatives. Unavailable options and infeasible briefs are explained; selected room requirements are never silently discarded.
- Site/floor-plan SVGs, gross-zone schedules, cardinal orientation and limited, optional directional Vaastu checks.
- Transparent construction-category allowances, basic interiors, external works, fees, contingency and user-set tax allowances. Budget comparisons use the entire selected scope and its range, not only construction.
- Autosaved local drafts; explicit named saves, duplicate/remove, validated portable JSON backup/import, printable architect brief and user-controlled WhatsApp summary sharing.
- Self-reported professional-readiness checklist covering survey, soil, local rules, design, approvals, contracts, inspections and handover.
- Indian-inspired Kerala, courtyard, earth/jaali and contemporary style directions. Illustrations are not generated project renders.

## Test
```sh
npm run check
npm test
npm run test:legacy
npx playwright install chromium
npm run test:e2e
```

To use an installed Chrome executable instead of downloading Chromium, set `BROWSER_PATH`. On Windows PowerShell, for example:

```powershell
$env:BROWSER_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
npm run test:e2e
```

The browser suite covers mobile/desktop journeys, 320–768 px overflow checks, all guided steps and project views with axe WCAG A/AA rules, save/restore, backup roundtrips, PDF generation, invalid imports, text escaping, offline reload, storage failures and draft-replacement confirmation. Automated checks are not a substitute for manual assistive-technology or real-device testing.

The original Python/Playwright visual tests now target `reference-studio.html`; they require Python Playwright and their original Linux `/tmp` output paths. The legacy geometry suite remains `verify.cjs`. CI runs the new Node and Chromium suites.

## Architecture
- `dist/planner-core.js`: dependency-free domain model, validation, zoning, directional checks, estimating and project serialization. Works in the browser and Node.
- `dist/planner-app.js`: guided UI, application state, SVG illustrations/plans, local persistence, import/export and print handoff.
- `dist/planner.css`: responsive visual system, mobile navigation, focus/reduced-motion support and A4 print styles.
- `dist/sw.js`: versioned, cache-first planner shell. Updates wait until old controlled tabs close to avoid mixed versions. Bump its cache version for each app-shell release.
- `dist/reference-studio.html`: preserved original visual studio. It has separate inputs, browser saves and simpler estimates. Its images/tours do not reflect the new planner’s exact geometry, and are not cached offline.
- `scripts/icons.cjs`: reproducible PNG installation icons; run it when updating the icon artwork.

## Data and privacy
New saves use `buildmynest.projects.v2` and drafts use `buildmynest.draft.v2` in local storage. Original `nests` saves are untouched and accessible in the reference studio on the same origin. There is no cloud sync. Backups contain family notes and should be treated as personal documents. WhatsApp sharing sends only a summary when the user opens the external link and chooses to send it.

## Important scope limits
This is a **concept and professional-briefing tool**, not construction-ready architecture or engineering. Current layouts are rectangular, single-floor zoning families, not a general architectural optimiser. Zone dimensions include notional wall allowances; they are not carpet/clear dimensions. Attached bathrooms, irregular/corner/diagonal sites, additional floors and full service/structural design require custom professional work.

City rates, quality/style multipliers, category splits and the −15%/+25% range are explicit illustrative planning assumptions, not live prices, itemised quantities, contractor quotes or a validated confidence interval. A zero tax allowance means taxes are not assessed, not that no tax is due. Land, financing and listed exclusions remain outside the total.

Vaastu checks cover only common kitchen, primary-bedroom and requested pooja-zone directional preferences. They are cultural preferences, not scientific, health, safety or approval assessments.

Setbacks, land use, coverage, FAR/FSI, access, ventilation, structure and all local approvals are **not verified**. A checklist tick is user tracking, not certification. Engage qualified local architects, engineers and other professionals before construction.

The interface is currently English. This is a responsive PWA, not a native Android/iOS app-store binary.
