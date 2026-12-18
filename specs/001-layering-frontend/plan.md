# Implementation Plan: Layering Web App

**Branch**: `develop` | **Date**: 2026-12-17 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-layering-frontend/spec.md`

## Summary

People upload clothes they already own and get three layered looks for an occasion, then save one and mark it worn. The approved Soft Closet direction sets the type, palette, and the Layer idea card. The product introduces itself with the horizontal logo: a drawn sage and camel cloth mark beside the word Layering.

This repository is the Next.js App Router web app. Server functions call one product API client for the account, photos, wardrobe reading, looks, week plan, emails, and domain events. The app validates every response with Zod, keeps the session in an httpOnly cookie, and uses TanStack Query for client-owned server state. Phone width is the layout source, and the same screens stay complete at laptop width. A press and a short synthesized tone answer primary actions without a custom cursor or a sound library. Research for the session, the query split, fonts, contrast, motion, sound, and the screen-first delivery order is in [research.md](./research.md).

Screens are built and reviewed first. With `PRODUCT_API_URL` unset, one dummy session lets a person walk from Start layering through Wore it and Plan my week. Sample photos and prewritten looks fill the wardrobe. Setting that URL later sends the same calls to the product API. Screens, schemas, and query keys stay in place. Production refuses to start without the URL.

Planning stays on `develop`. The feature directory name is `001-layering-frontend`. A pull-request branch is created only when one is requested.

## Technical Context

**Language/Version**: TypeScript with `strict`, on Node.js 22 or newer

**Primary Dependencies**: Next.js App Router, React, Tailwind CSS, TanStack Query, Zod, `next/font`

**Storage**: None in this app for wardrobe data. During screen work, one in-memory dummy session stands in for the product API and updates as the person moves through the screens. The product API stores photos, items, looks, and plans once `PRODUCT_API_URL` is set. This app stores the `layering_session` cookie and the on-device Sounds choice.

**Testing**: Vitest, React Testing Library, Playwright. Prettier is the formatter. ESLint uses the Next.js configuration. A pre-commit hook formats staged files. A GitHub Action runs format, lint, typecheck, unit and component tests, and Playwright on every pull request against `develop`.

**Target Platform**: Mobile-first browsers. The same screens must be complete at about 390 pixels and about 1280 pixels, with no sideways scrolling and no second desktop navigation.

**Project Type**: Web application that integrates with an external product API

**Performance Goals**: The reading state and the suggestion skeleton appear immediately. Inventory is on screen within 60 seconds of Generate looks, or the retry copy is. The first look card is on screen within 20 seconds of an occasion tap, or the retry copy is. A press appears within 100 milliseconds and any settle finishes within 300 milliseconds. The first screen is usable before any sound is ready.

**Constraints**: Frontend and API integration only. Screens ship against the contract fixtures before the product API is connected. Soft Closet palette and fonts. The logo is drawn in the interface and can be replaced later without a behavior change. WCAG 2.2 AA with the contrast rules in research. Reduced motion removes press and settle. At most 15 photos and 5 look batches per local day. No passwords, payments, native apps, virtual try-on, or a custom cursor.

**Scale/Scope**: Validation MVP for one wearer at a time. Seven screens plus look detail, auth verify, and the delete confirmation on My Looks.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Result | Evidence |
| --- | --- | --- |
| I. Readable, consistent code | Pass | Feature modules use wardrobe, look, and plan names. One public module per feature. |
| II. Justified complexity | Pass | No second client store, no analytics SDK, no sound library, and no mock server. One product API client has a fixture transport and a network transport. The upload route is the one extra HTTP entry, justified by per-slot progress. Tones are synthesized in the browser. Husky is the one hook dependency, so the formatter installs with `npm install`. |
| III. Test-first | Pass | [quickstart.md](./quickstart.md) defines the journeys that must fail before the behavior exists. Implementation tasks have to land tests with the behavior. |
| IV. Tests match risk | Pass | Component tests cover the interactive screens, the press, reduced motion, and a muted action. Playwright covers the spec's user-facing flows at about 390 and 1280 pixels, including auth, upload, looks, wore it, and the plan. Contract fixtures cover the product API boundary. |
| V. Stable, simple structure | Pass | Callers use each feature's public module. Domain types stay free of React and Next types. |
| VI. Strict types at every boundary | Pass | Zod parses env, route params, form input, and every product API payload. The schema exports the type. |
| VII. Server Components by default | Pass | Pages stay Server Components. Client leaves are listed in [contracts/screens.md](./contracts/screens.md). Pages call server functions, not this app's route handlers. `loading`, `error`, and `not-found` sit on the routes that need them. Images use `next/image`. Fonts use `next/font`. Links use `next/link`. |
| VIII. TanStack Query owns client server-state | Pass | Shared `queryOptions` per feature. Server prefetch spreads them and replaces only `queryFn`. Default `staleTime` is 60 seconds. Job polls set their own `staleTime` to 0. Simple saves use Server Actions. Mutations invalidate the affected keys. |
| IX. Tailwind tokens and accessible UI | Pass | The five approved colors and two fonts are semantic tokens. Contrast limits are in research. Love and Pass have accessible names. Focus uses Soft Black. Press and settle use transform only and turn off under reduced motion. Sound is never the only confirmation. |
| Stack and quality gates | Pass | The stack matches the constitution. No replacement is proposed. Required checks are format, lint, typecheck, unit and component tests, and Playwright. |

No gate failed. Complexity tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-layering-frontend/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── product-api.md
│   └── screens.md
└── tasks.md              # created later by /speckit-tasks
```

### Source Code (repository root)

```text
app/
├── layout.tsx
├── page.tsx                         # Start layering and email
├── not-found.tsx
├── auth/verify/page.tsx
├── profile/page.tsx
├── upload/page.tsx
├── inventory/page.tsx
├── inventory/loading.tsx
├── inventory/error.tsx
├── occasion/page.tsx
├── suggestions/page.tsx
├── suggestions/loading.tsx
├── suggestions/error.tsx
├── looks/page.tsx
├── looks/loading.tsx
├── looks/error.tsx
├── looks/[lookId]/page.tsx
├── plan/page.tsx
├── plan/loading.tsx
├── plan/error.tsx
└── api/wardrobe/photos/route.ts     # upload progress only

components/ui/
├── Button.tsx
├── Logo.tsx
├── SoundsControl.tsx
├── TextField.tsx
├── Spinner.tsx
├── ProgressBar.tsx
└── Toast.tsx

features/
├── access/
├── profile/
├── wardrobe/
├── looks/
└── plan/

lib/
├── env.ts
├── cn.ts
├── product-api.ts
├── product-api-fixtures.ts
├── query-client.ts
├── session.ts
└── sound.ts

tests/
├── unit/
├── component/
└── e2e/
```

**Structure Decision**: One Next.js app at the repository root. The constitution's `app/`, `features/`, `components/ui/`, and `lib/` layout is the whole product surface. The product API stays outside this repository. Feature code is reached through each feature's public module. Shared primitives do not import from `features/`.

Each feature holds its components, `schema.ts`, `queries.ts`, and server functions. Exported components use PascalCase file names, one component per file. Hooks are `useX.ts`. Query factories stay in that feature's `queries.ts`.

## Delivery order

1. **Screens.** Build every route in [contracts/screens.md](./contracts/screens.md) at about 390 pixels and about 1280 pixels. Leave `PRODUCT_API_URL` unset. The dummy session advances with each tap, from Start layering through Wore it and Plan my week, using sample photos and prewritten looks. Review that walk, plus copy, empty states, errors, the logo, press, and sound, on the running app.
2. **API.** Set `PRODUCT_API_URL`. The same server functions call the product API. Schemas, screens, and query keys stay. A production start without that URL fails at startup.

## Post-Design Constitution Check

The data model, product API contract, and screen contract were checked against the same gates.

- Server pages prefetch with the shared query key and call server functions. The only route handler is the upload route, and pages do not call it to render.
- Domain rules that the spec assigns to generation, swaps, email, and deletion stay in the product API. This app does not grow a second implementation of them.
- Zod schemas for the contract shapes are the boundary types. UI copy stays in the screen contract so a log message from the API cannot replace it.
- Soft Closet tokens and the contrast limits are specific enough to test in the Soft Closet quickstart journey.
- Motion and the Sounds choice stay in the browser. They add no product API field. Reduced motion and a failed tone still leave the visible result the spec already requires.
- Laptop width reflows the same routes. It does not add a route, a navigation set, or an API field. The logo stays the same horizontal lockup inside the centered column at both widths.
- The logo is an inline mark plus the replaceable name. It adds no product API field and no image request. The word stays Soft Black.
- Screen work and the later API connection share one client. Pages still call server functions. Fixture mode does not add a route handler or a browser-visible data source.
- No new gate failed. No waiver is required.

## Complexity Tracking

No constitution violations need justification.
