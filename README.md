# BPM Tap

[Open BPM Tap](https://bpm-tap-0.netlify.app/) to measure a song’s tempo on a
phone or computer. Install it for quick access, or use it offline after the
first visit.

## How to use it

1. Tap anywhere, click, or press **Space** on each beat. The second tap gives
   you a BPM reading. Keep tapping to refine it.
2. Pause for a second or two. The result stays on screen until you tap again.
3. Choose **Lock tempo** to keep a reference while you measure another track.
   Tap the lock again to release it.

Readings last until you reload or close the app.

## Development

Use the Node.js version in `.node-version` (26.13 or newer).

```bash
npm ci
npm run dev
```

Run `npm run lint`, `npm test` and `npm run build` before committing.
The build includes type checking. Use `npm run preview` to test offline use.

Vite bundles the TypeScript, CSS and dial font into one HTML response so
the first tap needs no extra downloads. The service worker saves the page
and install manifest for offline use. Install icons load separately.

## License

[MIT](LICENSE). Bundled third-party assets retain their original licenses in
`public/licenses/`.
