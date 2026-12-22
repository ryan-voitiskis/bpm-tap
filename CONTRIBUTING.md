# Contributing

Use the Node.js version in `.node-version` (26.13 or newer).

```bash
npm ci
npm run dev
```

Keep changes small, accessible, and dependency-light. Check changes before
opening a pull request.

```bash
npm run lint
npm test
npm run build
```

Run `npm run preview` to test the production build. Check touch, Space, the
tempo lock and an offline reload after the service worker activates. Use a
[Conventional Commit](https://www.conventionalcommits.org/) message.

## Dial font

Vite embeds the Barlow Condensed Bold subset in the CSS. To regenerate it,
use `files/barlow-condensed-latin-700-normal.woff2` from
[`@fontsource/barlow-condensed@5.3.1`](https://www.npmjs.com/package/@fontsource/barlow-condensed/v/5.3.1)
with FontTools and Brotli. Keep `tnum` so changing digits stay the same width.

```bash
pyftsubset barlow-condensed-latin-700-normal.woff2 --text='0123456789.TAP' \
  --no-hinting --layout-features=tnum --flavor=woff2 \
  --output-file=src/BarlowCondensed-Bold.woff2
```

## Dependency updates

Vue stays on the 3.6 release candidate for Vapor. The npm override limits the
prerelease exception to `@vue/tsconfig`. Remove it when the preset accepts the
installed Vue version. Workbox uses a newer `glob` until its own range catches
up. Check the offline cache after changing either the PWA plugin or Workbox.

CI uses semantic-release to update the changelog and version on pushes to
`main`. It publishes a GitHub release and leaves deployment to Netlify.
