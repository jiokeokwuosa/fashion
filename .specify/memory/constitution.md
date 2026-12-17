<!--
Sync Impact Report
- Version change: 1.0.0 → 1.1.0
- Modified principles:
  - IV. Tests Match Risk: component tests and end-to-end tests are now explicit
  - Quality Constraints: names the application stack and its validation tools
  - Quality Gates: typecheck and end-to-end checks are required
  - Governance: scope now includes the stack and UI conventions
- Added principles:
  - VI. Strict Types at Every Boundary
  - VII. Server Components by Default
  - VIII. TanStack Query Owns Client Server-State
  - IX. Tailwind Tokens and Accessible UI
- Added sections:
  - Application Conventions
- Removed sections: none
- Follow-up TODOs: none
-->

# Fashion Constitution

## Core Principles

### I. Readable, Consistent Code

Production code MUST be readable without oral explanation and MUST follow the
repository's existing patterns.

- Identifiers MUST state intent in domain language. Single-letter names are
  limited to conventional local scopes such as indexes and coordinates.
- Each module, type, and function MUST have one responsibility a reviewer can
  name in one sentence.
- Formatter and linter rules MUST pass on every change. A suppression MUST
  name the rule and the reason in the same change.
- Unused code, unused dependencies, and commented-out implementations MUST be
  removed in the change that makes them unused.
- A change MUST reuse an existing project pattern when one already solves the
  problem.

Rationale: Inconsistent or leftover code hides defects and raises the cost of
every later change.

### II. Justified Complexity

The implementation MUST be the simplest design that meets the current spec.

- Extra abstraction, indirection, or configurability MUST cite the concrete
  second use it serves, in the spec, plan, or change description.
- A change MUST stay within the behavior it claims to deliver. Unrelated edits
  MUST be split out or justified in the change description.
- Duplication is acceptable until a third concrete use exists. At that point
  the shared code MUST be extracted and covered by tests.
- New dependencies MUST be limited to needs the standard library and current
  dependencies cannot meet, and MUST be justified in the change description.

Rationale: Unjustified structure becomes maintenance debt. Reviewers can judge
complexity only when the reason is written down.

### III. Test-First (NON-NEGOTIABLE)

Behavior changes MUST be proven by automated tests written against the
observable outcome.

- For each new behavior or bug fix, a test MUST demonstrate the missing or
  broken behavior before the implementation is accepted.
- The cycle MUST be red, then green, then refactor. Refactoring MUST keep the
  assertions' intent unchanged.
- Tests MUST assert public behavior and contracts. Tests MUST NOT lock private
  implementation details.
- A change that adds or alters behavior without a corresponding test MUST NOT
  be merged.

Rationale: Tests written after the fact confirm the implementation. Tests
written first record the required behavior.

### IV. Tests Match Risk

Test depth MUST follow the blast radius of the change.

- Unit tests MUST cover logic and edge cases at the module boundary.
- Integration tests MUST cover crossings between modules, persistence,
  external services, and shared schemas when the change touches those
  boundaries.
- Interactive UI MUST have component tests that render it and assert what a
  person can see and do.
- Every accepted defect MUST gain a regression test in the fixing change.
- User-facing flows named in the spec, data writes, and any auth or payment
  boundary MUST have at least one end-to-end test.
- The paths above MUST be tested even when a numeric coverage threshold is
  already met. A required test failure blocks merge.
- Flaky tests MUST be fixed or removed before merge. Quarantine requires an
  owner and an expiry date in the change description.

Rationale: Risk sits at boundaries, in the UI, and in previously broken
behavior. A coverage percentage can pass while those paths stay untested.

### V. Stable, Simple Structure

Structure MUST stay understandable and interfaces MUST stay predictable.

- Module boundaries MUST be explicit. Callers outside a module MUST use its
  public interface.
- A public interface MUST stay compatible within a version. Breaking it
  requires a version bump, a migration note, and updated callers in the same
  change, or a documented follow-up with an owner and a date.
- Comments MUST explain why, or record a non-obvious invariant, next to the
  code they constrain.
- Error handling MUST be explicit at boundaries. Invalid input MUST be
  rejected, failures MUST surface to the caller, and empty catch blocks are
  forbidden.

Rationale: Hidden coupling and silent failure make later changes unsafe even
when the code is locally tidy.

### VI. Strict Types at Every Boundary

TypeScript MUST be the language of the application, with `strict` enabled.
Types MUST describe the values the program actually accepts at runtime.

- `any` MUST NOT appear. A value of unknown shape MUST be typed as `unknown`
  and narrowed, or parsed by a Zod schema.
- Route params, search params, form input, cookies, headers, environment
  variables, and external API payloads MUST be parsed with a Zod schema
  before use. The schema MUST be the source of the exported type.
- Exported functions, component props, Server Actions, and Route Handlers
  MUST declare their input and result types when inference does not already
  state them.
- A type assertion MUST include a comment naming the invariant the compiler
  cannot see.
- Domain types MUST stay free of Next.js and React types. Framework types
  stay in route files and component props.

Rationale: TypeScript checks the code that was written. Runtime input arrives
untyped, and an `any` at that edge erases every later check.

### VII. Server Components by Default

The UI MUST use the Next.js App Router. Pages and layouts MUST be Server
Components. A Client Component exists only for browser state, effects, refs,
event handlers, or a library that requires the DOM.

- The `'use client'` directive MUST sit on the smallest module that needs
  the browser. A page or layout MUST stay a Server Component.
- Props passed into a Client Component MUST be serializable, MUST be the
  smallest set that component renders, and MUST NOT include secrets or
  server-only fields.
- A Server Component MUST read server data by calling a server function.
  It MUST NOT call this application's own Route Handlers to render a page.
- `params` and `searchParams` MUST be awaited, then parsed with their Zod
  schema, before they are used.
- A route segment that waits on data MUST provide `loading` and `error` UI.
  A missing resource the spec defines MUST use `not-found`.
- Metadata for each user-facing route MUST be set through the Metadata API.
- Images MUST use `next/image`. Fonts MUST use `next/font`. Internal links
  MUST use `next/link`.
- `useEffect` MUST NOT fetch data and MUST NOT copy props into state for
  rendering. Manual `useMemo`, `useCallback`, and `React.memo` MUST cite a
  measured cost in the change description.

Rationale: The server can read secrets and render the first view without
shipping that work to the browser. A client boundary placed too high sends
the whole route to the client and duplicates data fetching.

### VIII. TanStack Query Owns Client Server-State

Server state that the browser caches, refetches, or updates MUST live in
TanStack Query. A second copy of that state MUST NOT be stored in `useState`
or another client store.

- Each feature MUST expose its queries through shared `queryOptions`
  factories. The server prefetch and the client hook MUST use the same
  options object, and the query key MUST include every input that changes
  the result.
- The browser MUST keep a single `QueryClient` for the session. A server
  prefetch MUST create a new `QueryClient` for that request and pass the
  dehydrated state through `HydrationBoundary`.
- The shared client defaults MUST set `staleTime` above zero. A query that
  needs fresher data MUST set its own `staleTime` on its options.
- A query function MUST throw when the response is not usable, so the
  failure reaches the query error state. The UI MUST render that error
  state.
- A value rendered by a Server Component MUST NOT also be rendered from a
  client query of the same data. Client-owned data is prefetched, hydrated,
  and rendered by the client query.
- A mutation that changes client-owned data MUST invalidate or update every
  affected query key before the interaction is complete.
- A form submission that only needs a server round-trip MUST use a Server
  Action. A Server Action or Route Handler MUST validate input with Zod,
  enforce authorization, and return a typed result. Both MUST call the same
  server function the rest of the feature uses.

Rationale: Two owners of the same server data drift apart after the first
refetch. Shared query options keep the server prefetch and the browser cache
on one identity.

### IX. Tailwind Tokens and Accessible UI

Visual design MUST be expressed with Tailwind CSS utilities backed by theme
tokens. Interactive UI MUST be usable with the keyboard and understandable
to assistive technology.

- Color, spacing, type, radius, and shadow MUST be defined as semantic
  tokens in the Tailwind theme. Product UI MUST use those tokens.
- A token that changes between themes MUST be registered with `@theme inline`
  so the utility reads the active value.
- An arbitrary value MAY appear once. A second use of the same value MUST
  become a token in the same change.
- Conditional classes MUST go through the shared `cn` helper so Tailwind
  conflicts resolve in one place.
- A component with more than one visual treatment MUST define those
  treatments as named variants. Callers pass a variant. Layout adjustments
  MAY pass `className`.
- A second styling system MUST NOT be added. `@apply` is limited to global
  base rules in the stylesheet.
- Every interactive control MUST have an accessible name, be reachable and
  operable by keyboard, and show a visible focus style. Text and controls
  MUST meet WCAG 2.2 AA contrast against their surface.
- An image MUST have alt text that describes its content, or an empty alt
  when the image is decorative. Headings MUST follow the page outline.

Rationale: Untokenized utilities and unlabeled controls spread one decision
into every screen. Tokens and semantic HTML keep a change local and the UI
usable.

## Quality Constraints

- The application stack is Next.js App Router, React, TypeScript, Tailwind
  CSS, TanStack Query, and Zod. Routing MUST use the App Router.
- Runtime validation MUST use Zod. Component and unit tests MUST use Vitest
  and React Testing Library. End-to-end tests MUST use Playwright. Linting
  MUST use the Next.js ESLint configuration. The repository MUST have one
  formatter, and its check MUST pass.
- A replacement for any of the above requires an amendment to this
  constitution, or a plan section that records the reason, the migration,
  and how existing tests continue to run.
- A unit that has grown past one responsibility MUST be split before new
  behavior is added to it.
- Secrets, credentials, and environment-specific values MUST NOT be
  hardcoded or committed. Environment variables MUST be parsed by a Zod
  schema when the process starts. A `NEXT_PUBLIC_` variable MUST be
  non-secret. Modules that read secrets or server-only resources MUST
  import `server-only`.
- Generated code and hand-written code MUST meet the same principles.
  Generated output that is committed MUST be reproducible from a command
  documented beside it.

## Application Conventions

- `app/` contains routes: `page`, `layout`, `loading`, `error`, `not-found`,
  and Route Handlers. A route file MUST parse inputs, prefetch data, and
  compose feature UI. Business rules MUST live outside the route file.
- `features/<feature>/` contains that feature's components, query options,
  Zod schemas, and server functions. A feature MUST expose a public module.
  Other features MUST import that module and nothing deeper.
- `components/ui/` contains shared visual primitives. Primitives MUST NOT
  import from `features/`.
- `lib/` contains shared code that is not a feature and not a visual
  primitive.
- Exported component files MUST use PascalCase. Hooks MUST be named `useX`
  and live in a file of that name. Query factories MUST live in a
  `queries.ts` file beside the feature that owns them.
- One exported component MUST occupy one file. The file MUST be named after
  the component.

## Quality Gates

- Every change MUST be reviewed against these principles before merge. The
  reviewer MUST confirm tests exist for the behavior, client boundaries stay
  on the interactive leaves, and any extra complexity is justified.
- Required checks before merge: format, lint, typecheck, unit and component
  tests, the integration tests affected by the change, and the end-to-end
  tests for user-facing flows the change touches. A failing required check
  blocks merge.
- A waiver of any principle or gate MUST appear in the change description and
  MUST name the principle, the risk accepted, the owner, and the expiry date.
- Plans and task lists MUST NOT contradict this constitution. Where they
  conflict, this constitution wins until it is amended.

## Governance

This constitution is the source of truth for code quality, testing,
maintainability, the application stack, and UI conventions. Specs, plans,
tasks, and reviews MUST comply with it.

- Amendments MUST be made as an update to `.specify/memory/constitution.md`,
  with a Sync Impact Report, a version bump, and a short rationale.
- Versioning follows semantic versions:
  - MAJOR: a principle is removed or redefined in a way existing practice
    cannot satisfy unchanged.
  - MINOR: a principle or section is added, or guidance is materially
    expanded.
  - PATCH: wording, clarification, or other non-semantic refinement.
- Ratification date is the original adoption date and MUST NOT change. Last
  Amended MUST be updated on every amendment.
- Compliance is reviewed when a plan is written and again before merge.
  Violations are fixed before merge, or recorded as a waiver under Quality
  Gates.

**Version**: 1.1.0 | **Ratified**: 2026-12-17 | **Last Amended**: 2026-12-17
