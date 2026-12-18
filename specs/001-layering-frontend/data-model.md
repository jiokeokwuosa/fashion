# Data Model: Layering Web App

The product API is the system of record. This app keeps one cookie and the query cache. Shapes below are what the app parses with Zod before use. Field names are the contract names. Screen work keeps one in-memory dummy session in these shapes and updates it as the person moves through the screens. Connecting the product API does not add or rename a field.

## Person

The wearer. There is no partner account.

| Field | Rules |
| --- | --- |
| `id` | Opaque id. Never shown as proof that another person's record exists. |
| `email` | Mailbox form: local part, `@`, domain with a dot. |
| `dressStyle` | `menswear`, `womenswear`, or `both`. Required before Continue. |
| `fabricsToAvoid` | Zero or more of `wool`, `polyester`, `synthetics`, `silk`, plus optional `otherText`. `none` is a client state that clears the list; it is not stored. |
| `timeZone` | IANA name from the device. |
| `reminderTime` | Local time `HH:mm`. Default `07:00`. |
| `lastOccasion` | Last successfully saved occasion, or null. Highlighted, not selected. |
| `campaign` | `source`, `medium`, and `campaign` from the arrival link, or null. |
| `followUpEmailSent` | True after the one 72-hour email. This app only displays nothing about it; the API owns the flag. |
| `firstSavedAt` | When the first look was saved. Null until then. |
| `onboardingStep` | `profile`, `upload`, `inventory`, `occasion`, or `ready`. |

Relationships: a person has photos, wardrobe items, looks, and at most one current week plan.

### Profile transitions

- Empty profile, no dress style: Continue disabled.
- Dress style chosen: Continue enabled. Fabrics may stay empty.
- Save succeeds: step becomes `upload`.
- Save fails: answers stay on screen. Copy: "Couldn't save. Try again."

Choosing a fabric clears `none`. Choosing `none` clears the fabrics and `otherText`.

## Sounds choice

Stored on the device only, under `layering_sounds`. Values are on, the default, or `off`. It is not a Person field and it is not sent to the product API.

## Logo

Drawn in the interface. It is not a Person field and it is not sent to the product API. The working mark is the horizontal lockup. The visible word is the replaceable product name, defaulting to Layering.

## Session

Not a domain record. An opaque token in the `layering_session` cookie.

- Issued by exchanging a live magic-link token.
- A newer magic-link request retires the previous token.
- A token older than 15 minutes, or a retired token, does not sign anyone in.
- Missing or rejected session on a signed-in route redirects to `/`.

## Photo

| Field | Rules |
| --- | --- |
| `id` | Opaque id. |
| `personId` | Owner. A request by anyone else is not found. |
| `previewUrl` | JPG URL returned by the API, including when the upload was HEIC. |
| `status` | `uploading`, `stored`, `failed`, `no_clothing`, `usable`. |
| `countsTowardMinimum` | True only when `status` is `stored` or `usable`. |

Accepted uploads: JPG, PNG, HEIC, at most 10 MB, at most 15 photos. Anything else does not create a photo and does not advance the counter. Copy for a bad file: "Use a JPG or PNG under 10 MB". Copy for a 16th photo: "You can add up to 15 photos."

### Photo transitions

- Selected file passes type and size: `uploading` on that slot, with progress.
- API accepts it: `stored`. Counter includes it. HEIC is then shown as JPG.
- Network failure: `failed` on that slot only, with retry. Other slots stay.
- Removed before Generate looks: the photo is deleted and the counter drops.
- Analysis finds clothing: `usable`.
- Analysis finds no clothing: `no_clothing`. It is flagged and does not count toward the five. Copy: "We couldn't find clothes in this photo. Replace it?"
- Fewer than five `usable` photos after analysis: the person returns to Upload. Stored photos remain.
- Analysis failure or 60 seconds: photos stay `stored`. Copy: "Something went wrong. Try again."

The counter reads `N of 5` while fewer than five photos count. From five through 15 it reads `N photos`. Generate looks is enabled only at five or more counted photos.

## Analysis job

| Field | Rules |
| --- | --- |
| `id` | Opaque id. |
| `status` | `running`, `succeeded`, `failed`. |
| `progress` | Integer 0 through 100 while `running`. |
| `startedAt` | Used by the app to stop at 60 seconds. |

The screen shows "Reading your wardrobe…" and the progress bar as soon as the job starts. The app polls until success, failure, or 60 seconds.

## Wardrobe item

| Field | Rules |
| --- | --- |
| `id` | Opaque id. |
| `personId` | Owner. |
| `sourcePhotoId` | Present for a detected item. Absent for a tie or scarf the person typed in. |
| `thumbnailUrl` | Cropped JPG for a detected item. |
| `type` | Vocabulary value supplied with the item. |
| `color` | Vocabulary value supplied with the item. |
| `texture` | Present only when the reading could see it. The app does not invent one. |
| `fabric` | Present only when the reading could see it, or when the person typed an added piece. |
| `origin` | `detected` or `added`. Added items are a tie or a scarf. |
| `tagChoices` | The closed lists for editing this item's type, color, texture, and fabric. |

Confirmed inventory is the set of items that remain after edits, deletes, and additions. Looks right submits that set.

### Tie nudge

When `dressStyle` is `menswear` or `both` and no confirmed item has type tie, review shows the nudge. Skip hides it for that visit only. Womenswear never shows it. Add tie opens the add-item form with type set to tie.

## Occasion

One of: `work_office`, `interview`, `dinner_or_date`, `weekend_casual`, `event`, `travel`.

Labels:

| Value | Label |
| --- | --- |
| `work_office` | Work / office |
| `interview` | Interview or big meeting |
| `dinner_or_date` | Dinner or date |
| `weekend_casual` | Weekend / casual |
| `event` | Event (wedding, gala, holiday party, worship service) |
| `travel` | Travel |

None is pre-selected. The last saved value is highlighted. Tapping one starts generation even if saving it fails. No looks are generated before a tap.

## Look

| Field | Rules |
| --- | --- |
| `id` | Opaque id. |
| `personId` | Owner. |
| `occasion` | One occasion value. |
| `pieces` | Ordered `base`, then `mid`, then `outer`. Each piece references a confirmed wardrobe item. |
| `thirdPiece` | At most one tie or scarf. `ownership` is `closet` or `if_you_have_one`. A closet third piece references an item. An unowned one has a text name and no shop link. |
| `stylingNote` | 25 words or fewer. For `work_office`, the note names the one changed layer. |
| `readyInFiveMinutes` | True when the pieces to put on, including the third piece, are three or fewer. |
| `missingPieceNote` | Optional words for a missing piece. No URL. |
| `status` | `proposed`, `saved`, or `discarded`. |
| `passReason` | Optional: `not_my_style`, `too_formal`, `too_casual`, `dont_own_this`, `takes_too_long`. |
| `worn` | Null, or `{ wornAt, role }` where `role` is `planned`, `swap`, or `unplanned`. |

### Look transitions

- Batch returns three `proposed` looks, shown one at a time.
- Love or swipe right: `saved`. It appears in My Looks.
- Pass or swipe left: `discarded`. A reason may be attached. Later batches do not change because of that reason.
- Remove: the look leaves My Looks. Plan slots that used it as the main look or the swap are cleared.
- Wore it: `worn` is set and the badge shows. Undo is allowed while `wornAt` is less than 24 hours ago. A failed write shows "Couldn't save. Try again." and does not show the badge.
- Role is `planned` or `swap` only when the look is today's main look or today's swap. Otherwise `unplanned`.

## Generation batch

| Field | Rules |
| --- | --- |
| `id` | Opaque id. |
| `occasion` | The tapped occasion, even if it was not saved. |
| `status` | `running`, `succeeded`, `failed`, `insufficient`, `limited`. |
| `looks` | Three looks when `succeeded`. |
| `batchesUsedToday` | Count in the person's local day, including this request when it runs. |
| `consecutiveFailures` | Count maintained by the client for the current visit, from failed responses in a row. |

The skeleton card shows immediately. The app stops waiting at 20 seconds and shows "Couldn't create looks. Try again." A second failure in a row also shows Book a session. `insufficient` shows "Add 2–3 more pieces for better layering" and Add photos. `limited`, or `batchesUsedToday` already 5, shows "New looks tomorrow" and the app does not send another generate request. The local day resets on the API's `resetsAt`.

After the third card of a successful batch, the person sees 3 more looks, Change occasion, and Book a session.

## Week plan

One plan covers Monday through Sunday of a single week. At most seven days. No month view.

The week shown is the current week on Monday through Friday, and the next week on Saturday and Sunday, in the person's timezone.

| Day field | Rules |
| --- | --- |
| `date` | Local date. |
| `mainLookId` | One saved look, or empty. |
| `swapLookId` | A different saved look, or empty. |
| `swapState` | `filled`, `cleared`, or `needs_more_looks`. |

Weekend days stay hidden until the person chooses Add weekend.

### Plan transitions

- Fewer than three saved looks: Plan my week is disabled. Copy: "Save 3 looks to plan your week."
- Assigning a day asks the API for the main look and the swap. The swap avoids other main looks already chosen that week when it can.
- When the only swap would repeat the main look, `swapState` is `needs_more_looks`. Copy: "Save more looks to unlock a swap."
- The person may change or clear the swap. The main look stays.
- A failed save leaves the slot as it was. Copy: "Couldn't save your plan. Try again."
- `week_plan_created` happens when the first day is saved.
- `swap_used` happens when the person applies the swap as the look they will wear that day.

## Today's look

Derived, not stored.

- When the plan has an entry for today: that main look and its swap.
- When it does not, on Monday through Friday: the most recently saved `work_office` look.
- When it does not, on Saturday or Sunday: the most recently saved `weekend_casual` look.
- When that look does not exist: the top card is omitted.

## Recorded event

| Field | Rules |
| --- | --- |
| `name` | One of the names in the spec. |
| `personId` | The signed-in person, except `sign_up`, which is recorded as the account is created. |
| `occasion` | Present for `occasion_selected`. |
| `reason` | Present for `swipe_left` when a chip was chosen. |
| `wornRole` | Present for `wore_it`: `planned`, `swap`, or `unplanned`. |

## Deletion request

| Field | Rules |
| --- | --- |
| `requestedAt` | Set when the person confirms. |
| `purgesAt` | Within 24 hours of `requestedAt`. |

Confirmation names photos, inventory, looks, and plans. Cancel writes nothing. After the purge, those records are not retrievable and the confirmation email has been sent. This app shows the pending state and then an empty signed-out or empty-account result. It does not delete the files itself.
