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
