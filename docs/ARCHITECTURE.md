# Architecture

Technical handover document: how the application is built, how data flows, and how to extend it. For the visual rules see [CHARTE-GRAPHIQUE.md](CHARTE-GRAPHIQUE.md) (French); for code conventions see [CONTRIBUTING.md](../CONTRIBUTING.md).

## Overview

A static single-page application (no backend, no database). The browser calls public APIs directly; everything specific to a company lives in `public/kiosk.config.json`.

| Concern         | Choice                                                                             |
| --------------- | ---------------------------------------------------------------------------------- |
| UI              | React 19 + TypeScript (strict)                                                     |
| Build and dev   | Vite; pages and heavy libraries are lazy-loaded                                    |
| Remote data     | TanStack Query: cache, retries, cancellation, periodic refresh, stale-data display |
| Styles          | CSS Modules, one file per component; design tokens in `src/styles/tokens.css`      |
| Charts, map, QR | Recharts, Leaflet, uqr                                                             |
| Quality         | Vitest + Testing Library, oxlint, Prettier, knip, `scripts/check-docs.mjs`         |

## Folder structure

```
public/
  kiosk.config.json         Company configuration (validated at runtime)
  THIRD_PARTY_NOTICES.txt   Licences of shipped libraries (generated at build)
scripts/
  build-france-map.mjs      Generates src/data/franceRegions.ts (npm run build:map)
  generate-notices.mjs      Generates THIRD_PARTY_NOTICES.txt (run by npm run build)
  check-docs.mjs            Fails if a named function has no JSDoc (npm run lint:docs)
src/
  main.tsx                  Entry point: query client, layout watcher, global styles
  App.tsx                   Shell: top bar, current page, bottom navigation, dialogs
  api/                      One module per remote service + http.ts (timeout, errors, demo mode)
  lib/                      Pure business logic, no React: travel, eco, clothing, energy, calendar…
  hooks/                    React hooks: queries, session, rotation, kiosk inputs, night mode…
  pages/                    The eight pages, each with its CSS module and named grid areas
  components/               Reusable UI components, each with its CSS module
  styles/                   tokens.css (design tokens), base.css, leaflet.css, shared.module.css
  legal/                    Credits shown in the app (checked against package.json by a test)
  demo/                     Demo-mode store (simulated slowness, errors, disconnection)
  data/                     Generated region contours
  assets/icons/             Custom SVG icons
docs/                       User, operator, legal and technical documentation
```

## Layers

Dependencies only go downwards: a lower layer never imports a higher one.

```mermaid
flowchart TD
  App[App.tsx] --> Pages[pages/]
  Pages --> Components[components/]
  Pages --> Hooks[hooks/]
  Components --> Hooks
  Hooks --> Api[api/]
  Hooks --> Lib[lib/]
  Api --> Lib
  Components --> Lib
```

- **`lib/`** holds every rule of the product (travel scoring, CO₂, clothing, pollen, energy advice, calendar, configuration parsing). Pure functions, fully unit-tested, no React, no network.
- **`api/`** turns raw API responses into application types (`temperature_2m` → `temperature`, French RTE fields → English keys). Components never call `fetch`.
- **`hooks/queries.ts`** declares every query once (`forecastQuery`, `airQualityQuery`…). Two components asking for the same data share one request and one cache entry.

## Runtime behaviour

```mermaid
sequenceDiagram
  participant V as Visitor
  participant K as useKiosk
  participant R as useRotation
  participant S as useSession
  V->>K: touches the screen
  K->>R: notifyInteraction()
  R-->>K: paused
  V->>S: changes city, types an address
  Note over R: 30 s without interaction
  R->>K: onIdle()
  K->>S: reset()
  Note over S: back to kiosk.config.json defaults
```

- **Rotation** (`hooks/useRotation.ts`): pages change every `?duration=` seconds (20 by default). Any interaction pauses the cycle; it resumes after 30 s of inactivity, then `onIdle` erases the visitor session.
- **Session** (`hooks/useSession.ts`): visitor changes (city, compared cities, units, trip, priority) are kept in memory on top of the configured defaults. Nothing is ever stored in the browser (GDPR by design).
- **Configuration** (`lib/kioskConfig.ts`): `kiosk.config.json` is fetched and reread every 10 minutes, then validated field by field; invalid values fall back to defaults.
- **Stale data**: `components/QueryContent.tsx` always prefers data, even old, over an error; `components/Freshness.tsx` shows its age or "Non actualisé".
- **Layout**: `lib/layout.ts` sets `html[data-layout="kiosk"]` on wide landscape screens. CSS then scales the root font with the viewport and switches pages to their named grid areas; otherwise sections stack.
- **Night mode**: between sunset and sunrise of the displayed city (`lib/night.ts`), a veil dims the screen and rotation slows down.
- **Demo mode** (`demo/demoStore.ts`): every request goes through `api/http.ts`, which can add delay, fail or simulate a disconnection.

## Data sources

| Module              | Service                                                          | Refresh              |
| ------------------- | ---------------------------------------------------------------- | -------------------- |
| `api/forecast.ts`   | Open-Meteo forecast (incl. 15-minute rain)                       | 15 min               |
| `api/airQuality.ts` | Open-Meteo air quality and pollen                                | 30 min               |
| `api/geocoding.ts`  | Open-Meteo geocoding                                             | on search            |
| `api/addresses.ts`  | API Adresse (France)                                             | on search            |
| `api/routing.ts`    | OSRM, FOSSGIS servers                                            | on trip change       |
| `api/citybikes.ts`  | CityBikes                                                        | stations every 2 min |
| `api/energy.ts`     | RTE éCO2mix (ODRÉ)                                               | 15 min               |
| `api/news.ts`       | franceinfo RSS (titles only)                                     | 10 min               |
| `api/markets.ts`    | Frankfurter (ECB), CoinGecko                                     | 1 h, 5 min           |
| `api/agenda.ts`     | kiosk.config.json, calendrier.api.gouv.fr, Ministry of Education | 10 min, daily        |

All are free and keyless. Their terms are listed in [CREDITS.md](../CREDITS.md) and [LEGAL.md](LEGAL.md).

## Styling

- Design tokens live in `src/styles/tokens.css`; nothing else contains a colour.
- Each component has `Component.module.css`, organised in commented sections, building on `styles/shared.module.css` through `composes`.
- Variants are expressed with data attributes (`data-level="good"`, `data-mode="bike"`) mapped to tokens in CSS.
- The only bridge from TypeScript to CSS is `cssVars()` (`lib/style.ts`), for dynamic numbers such as a bar width.
- Charts and the map need plain colour strings: they read tokens with `readToken()` (`lib/theme.ts`).

## How to…

**Add a page**

1. Create `src/pages/MyPage.tsx` and `MyPage.module.css` (stacked `grid-template-areas`, and kiosk areas under `:global([data-layout='kiosk'])`).
2. Add its id to `DEFAULT_PAGE_ORDER` in `lib/kioskConfig.ts`.
3. Register it in `pages/registry.ts` (label, icon, lazy import) and in `PAGE_RENDERERS` in `App.tsx`.
4. Add a glow colour token and its `data-page` rule in `App.module.css`.

**Add a data source**

1. Write `src/api/mySource.ts`: raw response type, conversion to an application type, `fetchJson` with the `signal`.
2. Declare a hook in `hooks/queries.ts` with a refresh interval in `REFRESH_MS`.
3. Credit it in `legal/credits.ts`, `CREDITS.md` and next to its data on screen if its licence requires it.

## Quality gate

Every npm script is listed in the README (« Commandes disponibles »). `npm run check` runs, in order: Prettier, oxlint (including at most 40 lines per function and JSDoc consistency), the JSDoc presence check, knip (dead code), Vitest, and the production build. It must pass before any change is merged. GitHub Actions runs it on every push and pull request (`.github/workflows/ci.yml`) and, when `main` passes, publishes `dist/` on GitHub Pages.

| Area           | What the tests cover                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------ |
| Business rules | Travel scoring and priorities, bike-share planning, CO₂, clothing, pollen, energy, calendar            |
| Robustness     | HTTP errors and retries, demo mode, RSS parsing (unsafe links, no summaries), configuration validation |
| Behaviour      | Page rotation and idle reset (simulated time), session reset (GDPR), city search with keyboard         |
| Compliance     | Every dependency is credited; licence declared in `package.json`                                       |

## Known limitations

- No public transport (no free, keyless, nationwide API).
- Address search covers France only; the France map covers mainland regions only.
- Driving times ignore traffic.
- No stock index: no free, keyless source may legally be called from a browser.
- Commercial deployment requires paid plans for some services (see [LEGAL.md](LEGAL.md#usage-commercial)).
