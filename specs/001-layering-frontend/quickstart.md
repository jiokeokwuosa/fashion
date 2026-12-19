# Quickstart: Layering Web App

Validate the web app against [spec.md](./spec.md). Screen work uses the named fixtures in [contracts/product-api.md](./contracts/product-api.md). The product API is connected later through the same client. This guide does not implement the app. After implementation, the commands below are the checks that must pass.

## Prerequisites

- Node.js 22 or newer
- npm
- `APP_ORIGIN` set to the app origin
- `NEXT_PUBLIC_BOOKING_URL` set to a test booking page
- `PRODUCT_API_URL` left unset for the screen phase, and set to the product API for the API phase

Copy the environment example to `.env.local` and fill those values. Do not put secrets in `NEXT_PUBLIC_` variables.

## Setup

From the repository root:

```bash
npm install
npm run dev
```

The app serves the Start layering screen at `http://localhost:3000`.

## Screen phase

Leave `PRODUCT_API_URL` unset. Enter a valid email, choose Open the email link, save a dress style, choose Use sample photos, confirm the dummy wardrobe, pick an occasion, Love one look, mark it worn, and plan a weekday. Each step shows the next screen from that same dummy session. Repeat the walk at about 390 pixels wide and about 1280 pixels wide. This phase does not need the product API.

## API phase

Set `PRODUCT_API_URL` to the product API and restart the app. The same journeys read and write that API. A production start without `PRODUCT_API_URL` fails at startup.

## Automated checks

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run test:e2e
```

`npm run test` runs Vitest. Component tests use React Testing Library and the fixture transport. `npm run test:e2e` runs Playwright against the app with `PRODUCT_API_URL` unset.

A commit formats staged files through the Prettier pre-commit hook. A pull request against `develop` runs these same five commands in GitHub Actions. A failing run blocks merge.

## Fixture journeys

Each journey maps to a spec story. Use the named fixture from the product API contract.

1. **New person to three looks.** `magic-link-sent`, then exchange, `person-new`, five stored photos, `analysis-succeeded`, occasion `dinner_or_date`, `batch-dinner`. Profile loads after the link. Continue is disabled until a dress style is chosen. The inventory shows one item for every photo that contains clothing. Three cards appear one at a time, tagged Dinner or date.
2. **Love, Pass, and Wore it.** On `batch-dinner`, Love saves a look and Pass with "Too formal" discards one. My Looks shows the saved look. Wore it shows the badge. Undo removes it. A worn-write failure shows "Couldn't save. Try again." and no badge.
3. **Week plan.** `person-ready` and `plan-monday`. Monday shows the main look and a different swap. Fewer than three saved looks keeps Plan my week disabled with "Save 3 looks to plan your week."
4. **Privacy.** Confirming deletion returns `deletion-accepted`. A request for `foreign-look` shows not found.
5. **Soft Closet.** Headings on `/`, `/suggestions`, and `/looks` compute to Fraunces. Body text computes to Switzer. Page background is Cream and text is Soft Black. The suggestions screen title is Layer idea, with Love and Pass. On `/`, the horizontal logo shows the word Layering as text beside a drawn sage and camel mark.
6. **Both widths.** Repeat the path from Start layering through Wore it at about 390 pixels wide and about 1280 pixels wide. Neither width scrolls sideways. At 1280 pixels, upload and My Looks show more than one column, weekdays sit on one row, and the Layer idea card does not span the window.
7. **Press and sound.** Activate Send link, an occasion, Love, Pass, and Wore it. Each shows a press within 100 milliseconds. Turn Sounds off and repeat Love. The look still saves. Repeat with reduced motion. Love still saves, with no press animation. Ten rapid Pass taps leave the screen responsive.

## Failure journeys

- A file over 10 MB or a non-image does not advance the counter and shows "Use a JPG or PNG under 10 MB".
- `analysis-running` older than 60 seconds shows "Something went wrong. Try again." and the stored photos remain.
- Two generation failures in a row show Book a session.
- `batch-limited` shows "New looks tomorrow" and the network log has no further generate request.
- Menswear with no tie shows the nudge. Skip continues. Womenswear does not show the nudge.
- A wool avoid list plus a look tagged wool does not render that look.

## What this app does not demonstrate

Reminder email, the 72-hour email, and the deletion confirmation email are sent by the product API. This quickstart checks that the app saved `reminderTime`, the first save, and the deletion request. It does not open a mailbox.
