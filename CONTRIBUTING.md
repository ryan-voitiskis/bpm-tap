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

## Production build

`vite-plugin-singlefile` embeds the app in `dist/index.html`. The build checks
that the script, styles and font stay inline and the page stays under 8 KiB
gzipped. At 128 kbps, that leaves roughly half a second for network latency
and rendering on a one-second startup target.

Workbox caches the page and manifest. Install icons can load on demand, so
a failed icon download won't prevent offline use. Verify an offline reload
after updating either Vite plugin or Workbox. The npm override keeps Workbox
on a newer `glob` until its dependency range catches up.

CI uses semantic-release to update the changelog and version on pushes to
`main`. It publishes a GitHub release and leaves deployment to Netlify.
