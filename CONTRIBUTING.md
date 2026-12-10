# Contributing

Rules that every change must follow. Most are enforced automatically by `npm run check`.

## Before you start

- Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/CHARTE-GRAPHIQUE.md](docs/CHARTE-GRAPHIQUE.md).
- The project is under the [PolyForm Noncommercial 1.0.0](LICENSE) licence: contributions are accepted under the same terms.

## Code

| Rule                                                                                          | Enforced by                 |
| --------------------------------------------------------------------------------------------- | --------------------------- |
| Comments, variable and function names in English; text shown to users in French               | review                      |
| Every named function is preceded by a JSDoc block: what it does, `@param`, `@returns`         | `npm run lint:docs`, oxlint |
| No function longer than 40 lines (blank lines and comments excluded)                          | oxlint                      |
| No magic number: every value that carries meaning is a named constant or a design token       | review                      |
| No dead code: no unused file, export, dependency or variable                                  | knip, oxlint, TypeScript    |
| No over-commenting: explain _why_, not what the code already says                             | review                      |
| Business rules live in `src/lib/` as pure functions, with unit tests                          | review, Vitest              |
| Components never call `fetch`; remote data goes through `src/api/` and `src/hooks/queries.ts` | review                      |
| Readable code: no comma operators to chain calls, no nested ternaries                         | review                      |

## Styles

| Rule                                                                                   | Enforced by |
| -------------------------------------------------------------------------------------- | ----------- |
| One CSS Module per component, organised in sections separated by comments              | review      |
| No CSS in TypeScript files; only dynamic numbers through `cssVars()`                   | review      |
| No colour, size or duration outside `src/styles/tokens.css`                            | review      |
| Variants through data attributes (`data-level`, `data-mode`…), scoped to the component | review      |
| Every page works stacked (phone) and on the kiosk layout                               | review      |

## Legal and privacy

- Nothing is stored in the browser (no cookies, no `localStorage`); visitor input stays in memory and is erased when the kiosk becomes idle.
- Every new library must be added to `src/legal/credits.ts` and `CREDITS.md` (a test fails otherwise), and its licence must be compatible with a non-commercial distribution.
- Every new data source must be credited with its terms, and on screen next to its data when its licence requires it.
- Press content: headlines only, never summaries or photos.

## Checks

The same `npm run check` runs on GitHub for every push and pull request (`.github/workflows/ci.yml`); when `main` passes, the demo is published on GitHub Pages.

```bash
npm run check        # everything below, in order
npm run format       # Prettier (fixes)
npm run lint         # oxlint
npm run lint:docs    # JSDoc presence
npm run lint:unused  # knip (dead code)
npm test             # Vitest
npm run build        # notices + type check + production build
```
