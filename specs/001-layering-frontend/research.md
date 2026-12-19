# Research: Layering Web App

## This repository is the web app

- **Decision**: This repository builds the mobile web app and the integration with a product API. It does not build wardrobe reading, look generation, email delivery, the deletion job, photo storage, or an admin dashboard.
- **Rationale**: The spec limits the work to the app people use and the exchanges that keep those screens truthful. Those other systems are named dependencies, not screens.
- **Alternatives considered**: Putting vision and email inside this Next.js app would ship the MVP with fewer services, and it would also break the spec boundary and hide provider secrets in the UI project. A mock-only app with no contract would let the screens render and would leave the real integration unspecified.

## Session stays on this app

- **Decision**: The product API sends the magic-link email. The link opens this app at `/auth/verify`. The app exchanges the one-time token with the product API and stores the opaque session token in an httpOnly, Secure, SameSite=Lax cookie named `layering_session`. Server functions send that token as `Authorization: Bearer`. Browser JavaScript never reads it.
- **Rationale**: The email service stays outside this repo, while the app still owns the browser session. A cookie on the product API's domain would be invisible to this app if the hosts differ.
- **Alternatives considered**: A client-side token in local storage exposes the session to any script on the page. Sharing the product API cookie across sites depends on a host layout this plan does not control.

## Server functions for reads, one route for upload progress

- **Decision**: Pages are Server Components. They call server functions in the feature modules. Those functions call the product API. Browser reads and writes that do not need upload progress use Server Actions wrapping the same functions. Photo upload uses one route, `POST /api/wardrobe/photos`, because the browser needs per-file upload progress and Server Actions do not report it. The route calls the wardrobe server function and does not contain a second copy of the rules.
- **Rationale**: The constitution forbids a Server Component from calling this app's own route handlers, and it forbids `useEffect` for fetching. Upload progress is the one interaction that needs a browser request the page can observe while bytes are leaving.
- **Alternatives considered**: Routing every read through route handlers would make Server Components depend on their own HTTP layer. Doing the upload inside a Server Action would lose the per-slot progress the spec requires.

## One query identity, two readers

- **Decision**: Each feature exports TanStack `queryOptions` with the query key, `staleTime`, and the browser query function. A Server Component prefetches by spreading those options and replacing `queryFn` with the server function. The key and `staleTime` are not redefined. The browser `QueryClient` is a singleton. Server prefetch creates a new client per request and passes `dehydrate` through `HydrationBoundary`. Default `staleTime` is 60 seconds. Analysis and generation job queries set their own `staleTime` to 0 and poll while the job is running.
- **Rationale**: This is the App Router pattern documented by TanStack Query. The server must not call the relative URL the browser uses, and the cache key must still match or the hydrated data is ignored.
- **Alternatives considered**: A second key factory for the server would show a loading state for data the server already fetched. Rendering the server result and the query result on the same screen would let them drift after a refetch.

## The product API owns domain decisions

- **Decision**: The product API converts HEIC to JPG, reads the wardrobe, generates looks, chooses the mood swap, enforces the five-batch local-day limit, records domain events, sends the magic link, the 72-hour note, the daily reminder, and the deletion confirmation, and completes deletion within 24 hours. This app validates inputs, shows the spec's copy, and sends the person's IANA timezone.
- **Rationale**: Those behaviors depend on the vision model, the layering rules, and the email service. Reimplementing them here would duplicate the system of record.
- **Alternatives considered**: Converting HEIC in the browser with a decoder library adds a dependency for a job the API already has to do before storage. Computing the mood swap in the browser duplicates a rule the API must also enforce.

## Events ride on the write that caused them

- **Decision**: The product API records `sign_up`, `profile_done`, `photo_uploaded`, `upload_complete_5`, `inventory_confirmed`, `occasion_selected`, `suggestion_shown`, `swipe_right`, `swipe_left`, `more_looks`, `week_plan_created`, `swap_used`, and `wore_it` as part of the corresponding domain request. `reminder_sent` is recorded by the email job, not by this app. This app sends `book_click` on its own, because opening the booking page does not change a domain record.
- **Rationale**: A separate client event for every button can be skipped or double-fired on re-render. `suggestion_shown` is recorded when a batch is created or read, once per look.
- **Alternatives considered**: A third-party analytics SDK in the browser adds a dependency and a second pipeline. The spec already says event storage is provided to the app.

## Soft Closet type and contrast

- **Decision**: Fraunces is loaded with `next/font/google`. Switzer is loaded with `next/font/local` from the unmodified variable woff2 file obtained from Fontshare. The loader emits that file as-is; this plan does not subset or convert it. `adjustFontFallback` for Switzer is `'Arial'`, which creates a fallback face and does not rewrite Switzer.
- **Rationale**: The constitution requires `next/font`. Fraunces is available from Google Fonts under the OFL, which allows subsetting. Switzer is under the ITF Free Font License, which allows self-hosting on this app and forbids subsetting and format conversion. `next/font/local` serves the original file bytes.
- **Alternatives considered**: `next/font/google` cannot load Switzer. A hand-written `@font-face` would miss the constitution without need, because the local loader does not subset. Converting Switzer from a desktop file to woff2 would violate the license.

- **Decision**: Body text, icons, focus rings, and control borders use Soft Black `#2E2E2B` on Cream `#F4EFE6` or Beige `#E6DCCB`. Sage `#A8B49A` and Camel `#C19A6B` are fills behind Soft Black labels, or large color areas. They are not small text and not the only boundary of a control.
- **Rationale**: Measured contrast is 11.89 for Soft Black on Cream, 10.03 on Beige, 6.27 for Soft Black on Sage, and 5.25 for Soft Black on Camel. Those pass WCAG 2.2 AA for text. Cream or Beige text on Sage or Camel is about 1.6 to 2.3 and fails. Sage or Camel on Cream is about 1.9 to 2.3 and fails the 3:1 bar for a control boundary.
- **Alternatives considered**: Using the five colors interchangeably would match the board's swatches and fail the constitution's contrast rule. Adding a sixth color for borders would leave the approved palette.

## Screens first, then the same client calls the API

- **Decision**: Build and review the screens before the product API exists. `lib/product-api.ts` is the only caller. When `PRODUCT_API_URL` is unset, `lib/product-api-fixtures.ts` keeps one dummy session for the dev server. Each action updates that session, so a person can walk from Start layering through Wore it and Plan my week. The session starts empty. Send link accepts any valid email. The waiting screen shows a fixture-only control, Open the email link, which signs them in and opens Profile. Upload offers a fixture-only control, Use sample photos, which fills five sample outfits and their pieces. Looks right confirms that dummy wardrobe. An occasion returns three prewritten looks made from those pieces. Love, Pass, Wore it, and the week plan update the same session. Those two controls are absent when `PRODUCT_API_URL` is set. When the URL is set, the same functions `fetch` that origin and send `Authorization: Bearer`. Screens, Zod schemas, and query keys do not branch on the transport. `next dev` may omit the URL. A production start without it fails at startup. The dummy session does not reimplement wardrobe reading, look generation, email, or deletion. Sample pieces and looks are fixed records in the contract shapes.
- **Rationale**: A frozen payload per screen would show the layout and would stop the person at the first tap. A dummy session lets the same screens be walked in order while the backend is still being built. One client means the later connection changes the transport and leaves the interface in place.
- **Alternatives considered**: Waiting for the product API would hold the screens. A separate mock server or Mock Service Worker would add a process and a dependency that repeat the fixture transport. A second set of screen props for "demo data" would drift from the contract. Signing the person in without showing the waiting screen would skip a real step.

## Format on commit, and run every gate on the pull request

- **Decision**: `.husky/pre-commit` runs Prettier on staged files. `.github/workflows/pull-request.yml` runs `format:check`, `lint`, `typecheck`, `test`, and `test:e2e` for a pull request against `develop`. The hook does not run lint or tests. Husky is installed by the `prepare` script.
- **Rationale**: The constitution requires the formatter to pass on every change, and it requires the full set of checks before merge. A hook cleans the diff on one machine. The Action is the check the pull request cannot skip.
- **Alternatives considered**: Running Playwright in the hook makes every commit wait on a browser. A hook with no Action can be skipped, so a pull request could merge without the gates. Asking each person to set `core.hooksPath` by hand leaves a machine without the formatter.

## Tests use the contract, not a new mock framework

- **Decision**: Unit tests of the network transport inject a fetch implementation and answer with the fixtures in `contracts/product-api.md`. Screen tests and Playwright run the app with `PRODUCT_API_URL` unset, so the in-process fixture transport serves those journeys. The formatter is Prettier, beside the required Next.js ESLint configuration.
- **Rationale**: The constitution asks for one formatter and forbids an extra dependency without a second concrete need. The fixture transport already required for screen work is the data source for the screen tests.
- **Alternatives considered**: Mock Service Worker would add a dependency that repeats the fixture transport. Intercepting a live product API with `page.route` would make the screen tests wait on that API. Biome would replace or duplicate the required ESLint setup and needs a constitution amendment.

## Motion stays on the control

- **Decision**: Press and settle use a CSS transform on the shared `Button` and on the suggestion card. A press is visible within 100 milliseconds. A settle finishes within 300 milliseconds of release or arrival. A drag may last as long as the finger is down, and the card follows that finger. `prefers-reduced-motion: reduce` removes press, settle, and the drag animation. The action still runs. The pointer stays the browser pointer, with `cursor: pointer` on controls. There is no custom cursor image and no trail.
- **Rationale**: The spec asks for a soft response on phones first. Transform motion stays on the compositor and does not reflow the page. A custom cursor has no pointer on a phone and costs a listener on every move.
- **Alternatives considered**: A cursor library or a canvas trail was rejected. Animating width, height, or box position was rejected because it forces layout on every frame.

## Sound is two short tones, stored on the device

- **Decision**: `lib/sound.ts` synthesizes two tones with the Web Audio API. The ordinary tone is at most 300 milliseconds. Love and Wore it use a warmer tone of the same length. `Button` plays the ordinary tone for Send link, Continue, Generate looks, Looks right, an occasion, Pass, and saving a plan day. A new tap stops the tone already playing. Typing, scrolling, hovering, and reason chips play nothing. The Sounds control in the root layout writes `layering_sounds=off` in `localStorage`. The default is on. If the audio context cannot start, the click handler still completes the action. The first screen does not wait for a sound file.
- **Rationale**: Synthesized tones add no dependency and no download, so the first paint stays free of audio. The mute choice is per device, which is what the spec requires, so the product API does not grow a sound field.
- **Alternatives considered**: An MP3 or a sound library would be a download and a dependency for a tone the browser can generate. Saving mute on the person record would put a device preference in the wrong system.

## The logo is drawn, not downloaded

- **Decision**: `components/ui/Logo.tsx` is a Server Component. It draws the horizontal lockup as inline SVG: sage and camel folded cloth with a small leaf, beside the word Layering set in Fraunces and Soft Black. The mark is hidden from assistive tech. The word is the accessible name and the replaceable product name. The lockup appears on `/`, where the product introduces itself, and stays inside the centered column at phone and laptop width. Document titles use the word Layering. Signed-in screens do not add a second lockup or a desktop header.
- **Rationale**: The spec requires the mark to be drawn and the word to read Layering. Real text keeps the name replaceable and meets the contrast rule. An SVG adds no request before first paint and no product API field.
- **Alternatives considered**: Shipping the sample JPEG would be a photograph of the mark, which the spec rules out, and it would put the name in pixels. A logo field on the person record would store a brand decision in the wrong system. Repeating the lockup on every signed-in screen would add a header the screen contract does not have.

## Local day and resume

- **Decision**: The app reads the device IANA timezone once a session exists and sends it when it changes. The product API uses that zone for the batch day, the reminder clock, the plan week, and today's look. A new account lands on Profile. A returning person is redirected to the first unfinished step, or to My Looks when saved looks exist. An occasion that fails to save is still sent in the generate request.
- **Rationale**: The spec defines those time boundaries as the person's local time, and it requires generation to continue when the occasion write fails.
- **Alternatives considered**: Guessing the zone on the server from the request locale is wrong for travelers. Holding the failed occasion only in `sessionStorage` hides it from the server function that must still generate looks.
