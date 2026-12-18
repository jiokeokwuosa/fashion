---
description: "Task list for the Layering web app"
---

# Tasks: Layering Web App

**Input**: Design documents from `/specs/001-layering-frontend/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included. Constitution principle III requires a failing test before the behavior it proves. Test tasks in each story are written first and must fail before that story's implementation tasks.

**Organization**: Tasks are grouped by user story. Setup and foundation stay on git branch `develop`. Screen tasks use the dummy session. The product API connection is a later phase.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1–US6)
- Every task includes a file path

## Path Conventions

Paths are at the repository root, as in plan.md: `app/`, `features/<feature>/`, `components/ui/`, `lib/`, `tests/`.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the Next.js app shell the rest of the tasks build on

- [x] T001 Create the Next.js App Router project with TypeScript `strict`, React, Tailwind CSS, TanStack Query, and Zod in `package.json`, `tsconfig.json`, and `next.config.ts`, including the `app/`, `features/`, `components/ui/`, `lib/`, and `tests/` directories from `specs/001-layering-frontend/plan.md`
- [x] T002 [P] Add `format:check`, `lint`, `typecheck`, `test`, and `test:e2e` scripts to `package.json`, with ESLint via `eslint-config-next` and Prettier as the only formatter
- [x] T003 [P] Add `.env.example` with `PRODUCT_API_URL`, `APP_ORIGIN`, `NEXT_PUBLIC_BOOKING_URL`, and `NEXT_PUBLIC_PRIVACY_POLICY_URL`
- [x] T064 Add a Prettier pre-commit hook in `.husky/pre-commit` and a `prepare` script in `package.json`. The hook formats staged files only. It does not run lint, typecheck, Vitest, or Playwright. Husky is the one added dependency, so `npm install` installs the hook without a manual git config change
- [x] T065 [P] Add `.github/workflows/pull-request.yml` to run `format:check`, `lint`, `typecheck`, `test`, and `test:e2e` on every pull request against `develop`. A failing run is the required check that blocks merge

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared client, session, tokens, and visual primitives that every story uses

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Parse environment variables with Zod in `lib/env.ts`, import `server-only`, allow `PRODUCT_API_URL` to be unset during `next dev`, and fail production startup when it is missing
- [x] T005 [P] Add the `cn` helper in `lib/cn.ts`
- [x] T006 [P] Add the browser `QueryClient` singleton and the per-request server client in `lib/query-client.ts`, with a default `staleTime` of 60 seconds
- [x] T007 [P] Add httpOnly, Secure, SameSite=Lax helpers for the `layering_session` cookie in `lib/session.ts`
- [x] T008 Add the empty in-memory dummy session in `lib/product-api-fixtures.ts` using the field names in `specs/001-layering-frontend/data-model.md` and `specs/001-layering-frontend/contracts/product-api.md`
- [x] T009 Add the product API client seam in `lib/product-api.ts` that reads `lib/product-api-fixtures.ts` while `PRODUCT_API_URL` is unset
- [x] T010 [P] Define Cream `#F4EFE6`, Beige `#E6DCCB`, Sage `#A8B49A`, Camel `#C19A6B`, Soft Black `#2E2E2B`, and the `card` and `round` radius tokens in `app/globals.css`
- [x] T011 [P] Load Fraunces with `next/font/google` and the unmodified Switzer woff2 with `next/font/local` from `fonts/Switzer.woff2` in `app/layout.tsx`, without subsetting or converting Switzer
- [x] T012 [P] Add `components/ui/Button.tsx`, `components/ui/TextField.tsx`, `components/ui/Spinner.tsx`, `components/ui/ProgressBar.tsx`, and `components/ui/Toast.tsx` using the tokens from `app/globals.css`
- [x] T013 [P] Draw the horizontal logo, sage and camel cloth mark beside the word Layering, in `components/ui/Logo.tsx`
- [x] T014 Mount `components/ui/SoundsControl.tsx` from `app/layout.tsx` on every screen, keep the standard pointer, and add `app/not-found.tsx`

**Checkpoint**: Foundation ready. User story implementation can now begin.

---

## Phase 3: User Story 1 - See three layered looks (Priority: P1) 🎯 MVP

**Goal**: A new person can go from Start layering to three occasion looks using the dummy session

**Independent Test**: A new person can reach three occasion-tagged looks using only a valid email, a dress style, and five photos of clothing, and can correct a wrong tag before the looks appear.

### Tests for User Story 1

> Write these tests first. They must fail before the implementation tasks in this phase.

- [ ] T015 [P] [US1] Write failing sign-up, waiting-screen, and verify tests in `tests/component/access.test.tsx` for Start layering, the privacy line, invalid email, send failure, resend, and the fixture-only Open the email link
- [ ] T016 [P] [US1] Write failing profile tests in `tests/component/profile.test.tsx` for disabled Continue, Menswear, Womenswear, Both, fabrics to avoid, and "Couldn't save. Try again."
- [ ] T017 [P] [US1] Write failing upload and inventory tests in `tests/component/wardrobe.test.tsx` for the photo counter, a file over 10 MB, per-slot retry, Use sample photos, the tie nudge, tag edits, and "Something went wrong. Try again."
- [ ] T018 [P] [US1] Write failing occasion and card tests in `tests/component/suggestions.test.tsx` for the six occasions, three Dinner or date cards, wool exclusion, and generation after a failed occasion save
- [ ] T019 [P] [US1] Write the failing dummy-session walk in `tests/e2e/three-looks.spec.ts` from Start layering to three Dinner or date cards with `PRODUCT_API_URL` unset

### Implementation for User Story 1

- [ ] T020 [P] [US1] Add the access Zod schemas and public module in `features/access/schema.ts` and `features/access/index.ts` for email, campaign `source`, `medium`, and `campaign`, and the magic-link token
- [ ] T021 [P] [US1] Add the profile Zod schemas and public module in `features/profile/schema.ts` and `features/profile/index.ts` for dress style and fabrics to avoid
- [ ] T022 [P] [US1] Add the wardrobe Zod schemas and public module in `features/wardrobe/schema.ts` and `features/wardrobe/index.ts` for photos, analysis, and wardrobe items
- [ ] T023 [US1] Implement magic-link send, exchange, and campaign capture in `features/access/server.ts`, calling `lib/product-api.ts`
- [ ] T024 [US1] Implement profile save and the IANA timezone write in `features/profile/server.ts`
- [ ] T025 [US1] Implement upload, sample photos, reading, tag edits, and Looks right in `features/wardrobe/server.ts`
- [ ] T026 [US1] Add suggestion query options with `staleTime` 0 while a batch is running in `features/looks/queries.ts`, and the generate call in `features/looks/server.ts`
- [ ] T027 [US1] Advance the dummy session in `lib/product-api-fixtures.ts` for Open the email link, five sample outfits, Looks right, and three prewritten looks for the tapped occasion
- [ ] T028 [US1] Build Start layering and the waiting screen in `app/page.tsx` and `features/access/SignUpForm.tsx`, including the logo and the fixture-only Open the email link
- [ ] T029 [US1] Build token exchange and redirect in `app/auth/verify/page.tsx`
- [ ] T030 [US1] Build Profile in `app/profile/page.tsx` and `features/profile/ProfileForm.tsx`
- [ ] T031 [US1] Build Upload in `app/upload/page.tsx` and `features/wardrobe/PhotoPicker.tsx`, with per-slot progress posted only to `app/api/wardrobe/photos/route.ts`
- [ ] T032 [US1] Build inventory review in `app/inventory/page.tsx`, `app/inventory/loading.tsx`, `app/inventory/error.tsx`, and `features/wardrobe/InventoryReview.tsx`
- [ ] T033 [US1] Build Occasion in `app/occasion/page.tsx` and `features/looks/OccasionPicker.tsx` with none of the six options pre-selected
- [ ] T034 [US1] Build the one-card Layer idea screen in `app/suggestions/page.tsx`, `app/suggestions/loading.tsx`, `app/suggestions/error.tsx`, and `features/looks/SuggestionDeck.tsx`

**Checkpoint**: With `PRODUCT_API_URL` unset, a person can walk from Start layering to three looks. User Story 1 is independently testable.

---

## Phase 4: User Story 2 - Save a look and record wearing it (Priority: P1)

**Goal**: Love, Pass, My Looks, and Wore it work on the dummy session

**Independent Test**: With three generated cards, a person can save one, skip one with a reason, find the saved look in My Looks, mark it worn, see the badge, and undo that mark within 24 hours.

### Tests for User Story 2

- [ ] T035 [P] [US2] Write failing Love, Pass, My Looks, Wore it, undo, and remove tests in `tests/component/looks.test.tsx`
- [ ] T036 [P] [US2] Write the failing save-and-wore-it walk in `tests/e2e/wore-it.spec.ts`, including "New looks tomorrow" after five batches and Book a session after a second generation failure

### Implementation for User Story 2

- [ ] T037 [US2] Add look decision, skip reason, and worn-role schemas in `features/looks/schema.ts`
- [ ] T038 [US2] Implement Love, Pass, 3 more looks, book click, Wore it, undo, and Remove in `features/looks/server.ts` and `lib/product-api-fixtures.ts`
- [ ] T039 [US2] Add Love, Pass, reason chips, 3 more looks, Change occasion, and Book a session to `features/looks/SuggestionDeck.tsx`
- [ ] T040 [US2] Build My Looks, including the empty state and the weekday or weekend top card, in `app/looks/page.tsx`, `app/looks/loading.tsx`, `app/looks/error.tsx`, and `features/looks/LookGrid.tsx`
- [ ] T041 [US2] Build look detail with Wore it and Remove in `app/looks/[lookId]/page.tsx` and `features/looks/LookDetail.tsx`

**Checkpoint**: User Stories 1 and 2 both work on the dummy session.

---

## Phase 5: User Story 3 - Plan the week (Priority: P2)

**Goal**: Three saved looks can be assigned to weekdays with a mood swap and a 7:00 reminder

**Independent Test**: A person with three saved looks can put one on Monday, see a different saved look as the swap, receive the daily reminder content for that day, and record Wore it on the swap.

### Tests for User Story 3

- [ ] T042 [P] [US3] Write failing plan tests in `tests/component/plan.test.tsx` for the three-look gate, Monday and its swap, clearing the swap, the 7:00 default, and "Couldn't save your plan. Try again."
- [ ] T043 [P] [US3] Write the failing weekday-plan walk in `tests/e2e/week-plan.spec.ts`

### Implementation for User Story 3

- [ ] T044 [P] [US3] Add week-plan Zod schemas and query options in `features/plan/schema.ts` and `features/plan/queries.ts`
- [ ] T045 [US3] Implement day assignment, swap changes, and `reminderTime` in `features/plan/server.ts` and `lib/product-api-fixtures.ts`, saving the reminder without sending email
- [ ] T046 [US3] Build Plan my week in `app/plan/page.tsx`, `app/plan/loading.tsx`, `app/plan/error.tsx`, and `features/plan/WeekBoard.tsx`, with Monday through Friday on one row at laptop width and weekend days hidden until Add weekend
- [ ] T047 [US3] Record `wore_it` as `planned` or `swap` from `features/looks/LookDetail.tsx` when the open look is today's main look or mood swap

**Checkpoint**: A person with three saved looks can plan Monday and mark the swap worn.

---

## Phase 6: User Story 5 - Recognize Soft Closet (Priority: P2)

**Goal**: Every primary screen matches the approved type, palette, and logo

**Independent Test**: Place any primary screen beside the Soft Closet board. Headings are Fraunces, interface text is Switzer, the surrounding interface uses only the five approved colors, and a suggestion card offers Love and Pass under the title Layer idea.

### Tests for User Story 5

- [ ] T048 [P] [US5] Write failing visual tests in `tests/component/soft-closet.test.tsx` for Fraunces headings, Switzer interface text, Soft Black body text, and the Layer idea title on the suggestion card

### Implementation for User Story 5

- [ ] T049 [US5] Show `components/ui/Logo.tsx` on `app/page.tsx` and set the Metadata title on each user-facing route to the replaceable word Layering
- [ ] T050 [US5] Use only the five semantic tokens for the interface around photographs in `app/page.tsx`, `app/profile/page.tsx`, `app/upload/page.tsx`, `app/inventory/page.tsx`, `app/occasion/page.tsx`, `app/suggestions/page.tsx`, `app/looks/page.tsx`, and `app/plan/page.tsx`

**Checkpoint**: Primary screens use Fraunces, Switzer, and the five approved colors. The sign-up screen shows the horizontal logo.

---

## Phase 7: User Story 6 - Feel a soft response (Priority: P2)

**Goal**: Primary actions press and play one short tone, and still finish when sound or motion is unavailable

**Independent Test**: Tap Send link, an occasion, Love, Pass, and Wore it. Each shows a press within a tenth of a second and plays one soft sound. Turn sounds off, or block sound, and the same actions still finish. Turn on reduced motion and the press is gone while the action still finishes. Ten rapid taps do not pile up sounds or freeze the screen.

### Tests for User Story 6

- [ ] T051 [P] [US6] Write failing press, mute, reduced-motion, and drag tests in `tests/component/motion.test.tsx` for a press within 100 milliseconds, a settle within 300 milliseconds, and a standard pointer

### Implementation for User Story 6

- [ ] T052 [US6] Implement press and settle with CSS transform only in `components/ui/Button.tsx`, and remove that motion under `prefers-reduced-motion`
- [ ] T053 [US6] Synthesize the two tones in `lib/sound.ts` and play them from `components/ui/Button.tsx` for Send link, Continue, Generate looks, Looks right, an occasion, Love, Pass, Wore it, and saving a plan day, using the warmer tone for Love and Wore it
- [ ] T054 [US6] Follow the finger while a suggestion card is dragged and settle within 300 milliseconds of release in `features/looks/SuggestionDeck.tsx`

**Checkpoint**: Primary actions answer with a press and one tone. Muting sound or reducing motion still completes the action.

---

## Phase 8: User Story 4 - Remove photos and keep each wardrobe private (Priority: P3)

**Goal**: Delete my photos can be confirmed or cancelled, and another person's records present as not found

**Independent Test**: A signed-in person can confirm deletion and, within 24 hours, find none of their photos, items, looks, or plans. The same person cannot open another person's photo, look, or plan by its identifier.

### Tests for User Story 4

- [ ] T055 [P] [US4] Write failing deletion, cancel, and foreign-record tests in `tests/component/privacy.test.tsx` and `tests/e2e/privacy.spec.ts`

### Implementation for User Story 4

- [ ] T056 [US4] Build the delete confirmation, naming photos, inventory, looks, and plans, in `features/wardrobe/DeletePhotos.tsx` and open it from `app/looks/page.tsx`
- [ ] T057 [US4] Return not found from `features/wardrobe/server.ts` and `features/looks/server.ts` for another person's photo, look, or plan, without revealing that the record exists
- [ ] T058 [US4] Keep the privacy line on `app/page.tsx` and link it to `NEXT_PUBLIC_PRIVACY_POLICY_URL` only when that value is set

**Checkpoint**: Cancel deletes nothing. Confirm accepts deletion. A foreign id shows not found.

---

## Phase 9: Product API connection

**Purpose**: Point the same client at the product API after the screens can be walked with dummy data

- [ ] T059 [P] Write failing injected-fetch tests in `tests/unit/product-api.test.ts` for the named fixtures in `specs/001-layering-frontend/contracts/product-api.md`
- [ ] T060 Send `Authorization: Bearer` from `lib/product-api.ts` when `PRODUCT_API_URL` is set, and omit Open the email link and Use sample photos in that mode
- [ ] T061 Map the error codes in `specs/001-layering-frontend/contracts/product-api.md` to the copy in `specs/001-layering-frontend/contracts/screens.md` inside `lib/product-api.ts`

**Checkpoint**: Unset `PRODUCT_API_URL` still walks the dummy session. A set URL uses the product API. Production refuses to start without the URL.

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Check both widths and the quickstart journeys

- [ ] T062 [P] Write the phone and laptop walk in `tests/e2e/both-widths.spec.ts` at about 390 pixels and about 1280 pixels, with no sideways scroll, extra upload and My Looks columns at laptop width, and one Layer idea card
- [ ] T063 Walk the journeys in `specs/001-layering-frontend/quickstart.md` with `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run test:e2e`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup. Blocks every user story
- **User Stories (Phases 3–8)**: Depend on Foundational
- **Product API (Phase 9)**: Depends on the screen phases so the dummy walk exists before the transport changes
- **Polish (Phase 10)**: Depends on the stories and the API seam

### User Story Dependencies

- **User Story 1 (P1)**: Starts after Foundational. No dependency on other stories
- **User Story 2 (P1)**: Starts after User Story 1, because Love, Pass, and My Looks extend `features/looks/SuggestionDeck.tsx`
- **User Story 3 (P2)**: Starts after User Story 2, because a week plan needs saved looks
- **User Story 5 (P2)**: Starts after the primary screens exist (User Stories 1–3)
- **User Story 6 (P2)**: Starts after the primary controls exist (User Stories 1–3)
- **User Story 4 (P3)**: Starts after My Looks exists (User Story 2)

### Within Each User Story

- Tests are written and fail before that story's implementation
- Schemas come before server functions
- Server functions come before pages
- The story is independently testable at its checkpoint

### Parallel Opportunities

- T002 and T003 can run together after T001
- T064 follows T002 because it uses the Prettier script. T065 can be written beside it because the workflow file is separate
- T005, T006, T007, T010, T011, T012, and T013 can run together after T004
- All tests inside one user story that are marked [P] can run together
- T020, T021, and T022 can run together
- T035 and T036 can run together
- T042 and T043 can run together
- T044 can run beside the User Story 3 tests
- T059 can be written before T060

---

## Parallel Example: User Story 1

```bash
Task: "Write failing sign-up tests in tests/component/access.test.tsx"
Task: "Write failing profile tests in tests/component/profile.test.tsx"
Task: "Write failing upload and inventory tests in tests/component/wardrobe.test.tsx"
Task: "Write failing occasion and card tests in tests/component/suggestions.test.tsx"
Task: "Write the failing dummy-session walk in tests/e2e/three-looks.spec.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Stop and walk Start layering through three looks with `PRODUCT_API_URL` unset

### Incremental Delivery

1. Setup and Foundational
2. User Story 1: three looks on the dummy session
3. User Story 2: Love, Pass, and Wore it
4. User Story 3: Plan my week
5. User Stories 5 and 6: Soft Closet review, press, and sound
6. User Story 4: deletion and privacy
7. Phase 9: connect `PRODUCT_API_URL` without changing the screens

### Parallel Team Strategy

After Foundational:

1. One implementer takes User Story 1 through its checkpoint
2. A second implementer can prepare User Story 2 tests, then implement after the suggestion screen exists
3. Soft Closet tokens and the logo already exist from Foundational, so later visual tasks review screens rather than introducing a second palette

---

## Notes

- [P] tasks touch different files and do not depend on unfinished tasks
- The dummy session is the data source until Phase 9
- Open the email link and Use sample photos exist only while `PRODUCT_API_URL` is unset
- Reminder email, the 72-hour email, and the deletion confirmation email stay with the product API. This app saves `reminderTime`, the first save, and the deletion request
- Switzer stays an unmodified woff2. Do not subset or convert it
- T064 and T065 keep their high IDs so T001–T063 stay aligned with the existing GitHub issues. Both still belong to Phase 1 and run after T002
- A pre-commit hook formats staged files. The pull-request workflow runs format, lint, typecheck, unit and component tests, and Playwright
- Commit after each task or logical group
- Stop at any checkpoint and walk that story on its own
