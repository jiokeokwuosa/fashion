# Contract: Screens

Routes are App Router pages. A page file parses params with Zod, prefetches through the feature server function, and renders feature UI. It does not call this app's route handlers. Each user-facing route sets its title through the Metadata API. The product name in that title is replaceable copy, defaulting to Layering. `/` shows the horizontal logo: a drawn sage and camel cloth mark beside the word Layering, inside the centered column at both widths. The word is real text in Fraunces and Soft Black. Signed-in screens do not repeat that lockup.

Phone width is the layout source, about 390 pixels. At about 1280 pixels the same route stays centered: text near 65 characters, photo grids and the week plan up to about 960 pixels, and the Layer idea card one card wide. Upload and My Looks gain columns. Monday through Friday sit on one row. Love and Pass stay on screen. No route exists only for the wide window.

Signed-in routes redirect to `/` when the session is missing. A signed-in person whose `onboardingStep` is earlier than the route is redirected to that step. A person who already finished a step can still open it from a later screen.

## Routes

| Path | Who | Waits on data | Required files besides `page` |
| --- | --- | --- | --- |
| `/` | Public | No | |
| `/auth/verify` | Public | Token exchange | |
| `/profile` | Signed in | Person | |
| `/upload` | Signed in | Photos | |
| `/inventory` | Signed in | Analysis job | `loading`, `error` |
| `/occasion` | Signed in | Person | |
| `/suggestions` | Signed in | Generation batch | `loading`, `error` |
| `/looks` | Signed in | Looks and today | `loading`, `error` |
| `/looks/[lookId]` | Signed in | One look | `not-found` |
| `/plan` | Signed in | Week plan | `loading`, `error` |

`/auth/verify` reads `token` and optional `next`. A live token sets the cookie and redirects to `next` when it is `/plan` or `/profile`, otherwise to the person's onboarding step. An expired token stays on the page with the resend offer.

While `PRODUCT_API_URL` is unset, the waiting screen offers Open the email link, and Upload offers Use sample photos. Both are absent when the URL is set. Open the email link continues a new person to Profile. Use sample photos fills five sample outfits so Generate looks can be reached without a camera roll.

Another person's look, photo, or plan id renders the root `not-found` result.

## Client leaves

These are the only modules that need the browser. Pages that compose them stay Server Components.

| Leaf | Why it is a client module |
| --- | --- |
| Email form pending state | Disables Send link and shows the spinner while the action runs. |
| Photo picker | Camera or library, per-slot progress, retry, remove. Posts to `POST /api/wardrobe/photos`. |
| Tag editor and add tie or scarf | Dropdowns and the text form for an added piece. |
| Tie nudge | Skip hides it for this visit. |
| Suggestion deck | One card, swipe, Love, Pass, reason chips. |
| Wore it and remove | Pending and toast on failure. |
| Week plan board | Slot picker, Add weekend, swap change and clear. |
| Delete confirmation | Confirm or cancel from My Looks. |
| Query provider | One browser `QueryClient` for the session. |
| Sounds control | On every screen. Remembers the choice on this device. |
| Shared button press | Press and settle on the control. Plays a tone only for a primary action. |

Love shows a check. Pass shows a cross. Both are named buttons as well as swipe targets. Swipe right is Love. Swipe left is Pass. The card follows the finger and settles within 300 milliseconds of release. Reduced motion removes that movement. The Sounds control is labeled Sounds. Sound and press are not product API fields.

## Copy the app must show

| Moment | Copy |
| --- | --- |
| Privacy line | photos are used only to generate your looks and can be deleted anytime. |
| Invalid email | Enter a valid email. |
| Send failed | Couldn't send the link. Try again. |
| Expired link | This link has expired. Send a new one. |
| Profile save failed | Couldn't save. Try again. |
| Upload guidance | Your most-worn or most-complimented outfits. Full outfit or single piece. Good light, plain background. |
| Bad file | Use a JPG or PNG under 10 MB |
| Too many photos | You can add up to 15 photos. |
| Reading | Reading your wardrobe… |
| No clothing | We couldn't find clothes in this photo. Replace it? |
| Analysis failed | Something went wrong. Try again. |
| Tie nudge | Own a tie? Ties are the fastest way to change an outfit. Add one. |
| Occasion prompt | What are you dressing for? |
| Generation failed | Couldn't create looks. Try again. |
| Not enough pieces | Add 2–3 more pieces for better layering |
| Daily limit | New looks tomorrow |
| Empty looks | No saved looks yet |
| Plan locked | Save 3 looks to plan your week. |
| Plan line | Decide once. Dress easily all week. |
| Swap locked | Save more looks to unlock a swap. |
| Plan save failed | Couldn't save your plan. Try again. |
| Wore it failed | Couldn't save. Try again. |
| Suggestions title | Layer idea |
| Third piece | from your closet, or if you have one |
| Ready tag | Ready in 5 min |

Buttons that start a job disable while that job is in flight. Generate looks stays disabled below five counted photos. Continue stays disabled until a dress style is chosen. Plan my week stays disabled below three saved looks.

## Visual rules

| Token | Value | Use |
| --- | --- | --- |
| `background` | `#F4EFE6` Cream | Page background |
| `surface` | `#E6DCCB` Beige | Cards and fields |
| `foreground` | `#2E2E2B` Soft Black | Text, icons, focus rings, control borders |
| `sage` | `#A8B49A` | Fills behind foreground labels, large areas |
| `camel` | `#C19A6B` | Fills behind foreground labels, large areas |
| `font-display` | Fraunces | Headings |
| `font-body` | Switzer | Labels, buttons, numerals, body |

Sage and camel are not used for small text or as the only edge of a control. In the logo they are fills of the cloth mark and the leaf, with the word in Soft Black. Clothing photographs keep their real colors. The logo is inline SVG in `components/ui/Logo.tsx`, a Server Component, not a client leaf and not an image file. Radius tokens are `card` for panels and `round` for Love and Pass. Conditional classes go through `cn`. A component with more than one visual treatment exposes named variants.

The booking control opens `NEXT_PUBLIC_BOOKING_URL` in a new tab and then records `book_click`. The privacy line links to `NEXT_PUBLIC_PRIVACY_POLICY_URL` only when that value is set.

## Environment

Parsed with Zod at startup.

| Name | Visible to the browser | Purpose |
| --- | --- | --- |
| `PRODUCT_API_URL` | No | Product API base URL. Unset during screen work. Required in production. |
| `APP_ORIGIN` | No | Origin written into the magic link |
| `NEXT_PUBLIC_BOOKING_URL` | Yes | Existing booking page |
| `NEXT_PUBLIC_PRIVACY_POLICY_URL` | Yes | Optional policy document |

`NEXT_PUBLIC_` values are not secrets. Modules that read `PRODUCT_API_URL`, `APP_ORIGIN`, or the session cookie import `server-only`.
