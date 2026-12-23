# Repository guide

BPM Tap is a small TypeScript PWA for measuring tempo. Keep changes focused,
accessible, and dependency-light.

## Commands

- `npm ci` — install dependencies
- `npm run dev` — start Vite
- `npm test` — run the tempo tests
- `npm run type-check` — check TypeScript
- `npm run lint` — check lint rules
- `npm run lint:fix` — fix lint issues
- `npm run format` — format the app, tests and Vite configuration
- `npm run build` — type-check, build and verify the production HTML

## Code map

- `index.html` — dial, input controls and accessible labels
- `src/main.ts` — input events, pause timer and display updates
- `src/tempo.ts` — timing, BPM estimation, and saved readings
- `src/main.css` — styles, pulse animation and dial font
- `vite.config.ts` — single-page build and offline caching

## Conventions

- Keep the UI in plain HTML, CSS and TypeScript. Keep timing logic independent of the DOM.
- Follow Prettier's no-semicolon style.
- Preserve keyboard, touch, and screen-reader support.
- Use Conventional Commits.
- Before handoff, run `npm run lint`, `npm test` and `npm run build`.
