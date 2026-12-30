# Layering

Mobile-first web app for layered looks from clothes a person already owns. Screens are built against a dummy session until `PRODUCT_API_URL` points at the product API.

## Run

Node.js 22 or newer.

```bash
cp .env.example .env.local
npm install
npm run dev
```

The app is at `http://localhost:3000`. Leave `PRODUCT_API_URL` unset to walk the screens with the dummy session. Set it to the Laya API to use live sign-in, photos, and looks.

## Checks

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run test:e2e
```

A commit formats the staged files. A pull request against `develop` runs these checks.

Screen journeys and the API phase are in [specs/001-layering-frontend/quickstart.md](specs/001-layering-frontend/quickstart.md).
