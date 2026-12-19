# Contract: Product API

The web app calls this API from server functions. The browser does not call it directly. Base URL is the server-only `PRODUCT_API_URL`. The session token goes in `Authorization: Bearer`.

Until that URL is set, the same server functions read and update one dummy session in the shapes below. The session remembers the email, profile, sample or uploaded photos, confirmed items, occasion, saved and discarded looks, worn marks, and the week plan. Three looks for an occasion are prewritten from the dummy pieces. Setting the URL switches the transport. The request and response shapes stay. Production requires the URL. Open the email link and Use sample photos exist only while the URL is unset.

Press motion, the two tones, the Sounds on or off choice, and the logo stay in this app. This API has no field for them.

JSON bodies are parsed with the Zod schemas in the feature modules. The schema is the source of the TypeScript type. Unknown fields are ignored. The wrong shape is an error on screen, not a partial render.

## Errors

Every error body is:

```json
{ "error": { "code": "validation", "message": "human text for logs" } }
```

| HTTP | `code` | What the app does |
| --- | --- | --- |
| 400 | `validation` | Keep the person's answers. Show the screen's retry copy. |
| 401 | `link_expired` | Show "This link has expired. Send a new one." |
| 401 | `unauthorized` | Send the person to `/`. |
| 404 | `not_found` | Show not found. Do not reveal that another person's record exists. |
| 409 | `daily_limit` | Show "New looks tomorrow." Do not call generate again. |
| 409 | `insufficient_looks` | Show "Add 2–3 more pieces for better layering." |
| 408 or 504 | `timeout` | Show the screen's retry copy. Leave stored photos in place. |
| 500 or network | `unavailable` | Show the screen's retry copy. |

The app shows the copy from the spec, not `error.message`.

## Auth

### `POST /auth/magic-link`

Request:

```json
{
  "email": "ada@example.com",
  "campaign": { "source": "instagram", "medium": "social", "campaign": "spring" },
  "appOrigin": "https://app.example.com",
  "nextPath": "/plan"
}
```

`campaign` is omitted when the arrival link had no campaign parameters. `nextPath` is omitted except when a signed-out person opened the 72-hour email.

Response `202`:

```json
{ "status": "sent" }
```

The API emails one link to `{appOrigin}/auth/verify?token=...`, valid for 15 minutes. A newer request retires the older token. Invalid email is rejected in the app before this call. A failed send is `unavailable`, and the app keeps the typed address and shows "Couldn't send the link. Try again."

### `POST /auth/exchange`

Request: `{ "token": "one-time-token" }`

Response `200`: `{ "sessionToken": "opaque", "person": { "id": "p_1", "onboardingStep": "profile" } }`

`link_expired` and `unauthorized` do not return a token.

### `POST /auth/sign-out`

Response `204`. The app then clears `layering_session`.

## Person

### `GET /me`

Response `200`: the Person fields in [data-model.md](../data-model.md), plus `timeZone`.

### `PATCH /me`

Request: any of `dressStyle`, `fabricsToAvoid`, `otherText`, `timeZone`, `reminderTime`.

Response `200`: the updated person.

Saving dress style for the first time records `profile_done`. A failure leaves the previous person unchanged.

### `DELETE /me/photos`

Request is empty. Response `202`:

```json
{ "requestedAt": "2026-12-17T14:00:00Z", "purgesAt": "2026-12-18T14:00:00Z" }
```

The API removes photos, items, looks, and plans by `purgesAt`, then emails confirmation. Cancel is not a request.

## Photos

### `POST /photos`

Multipart field `file`. The app has already rejected a file that is over 10 MB, past the 15th photo, or not JPG, PNG, or HEIC.

Response `201`:

```json
{
  "id": "ph_1",
  "previewUrl": "https://assets.example/ph_1.jpg",
  "status": "stored",
  "countsTowardMinimum": true
}
```

The API stores HEIC as JPG and returns the JPG `previewUrl`. It records `photo_uploaded`. The fifth counted photo also records `upload_complete_5`.

### `DELETE /photos/{photoId}`

Response `204`. Another person's id is `not_found`.

## Analysis

### `POST /analysis`

Response `202`:

```json
{ "id": "job_1", "status": "running", "progress": 0, "startedAt": "2026-12-17T14:00:00Z" }
```

### `GET /analysis/{jobId}`

While running, `progress` advances from 0 to 100.

Succeeded:

```json
{
  "id": "job_1",
  "status": "succeeded",
  "progress": 100,
  "items": [],
  "photos": []
}
```

Each item matches Wardrobe item. Each photo status is `usable` or `no_clothing`. A photo that contains clothing produces at least one item. `failed` uses the error envelope. The app treats a job still `running` 60 seconds after `startedAt` as `timeout`.

## Inventory

### `PUT /inventory`

Request:

```json
{
  "items": [
    { "id": "it_1", "type": "shirt", "color": "sage", "texture": "linen" }
  ],
  "added": [
    { "type": "tie", "color": "camel", "fabric": "silk" }
  ],
  "deletedIds": ["it_9"]
}
```

Response `200`: the confirmed items. Records `inventory_confirmed`. Tag values must be members of the `tagChoices` last returned for that item. Added entries are type `tie` or `scarf` only.

## Occasions and looks

### `PUT /occasion`

Request: `{ "occasion": "dinner_or_date" }`

Response `200`: `{ "occasion": "dinner_or_date" }` and records `occasion_selected`. On failure the app still calls generate with the tapped occasion.

### `POST /look-batches`

Request: `{ "occasion": "dinner_or_date" }`

Response `202` while running, then a client poll of `GET /look-batches/{batchId}` returns:

```json
{
  "id": "batch_1",
  "status": "succeeded",
  "occasion": "dinner_or_date",
  "batchesUsedToday": 1,
  "resetsAt": "2026-12-18T05:00:00Z",
  "looks": []
}
```

A succeeded batch has three looks. Every piece except one optional `if_you_have_one` third piece references a confirmed item. No item uses a fabric on the person's avoid list, compared without case sensitivity. `work_office` keeps the usual base, changes one layer, and the note names that layer. `interview` with `menswear` or `both` nudges a tie as the third piece. The note is 25 words or fewer. `readyInFiveMinutes` follows the piece count in the data model.

Creating or reading a batch records `suggestion_shown` once per look id. The app does not send that event again.

`batchesUsedToday` of 5, or error `daily_limit`, means the app must not call this endpoint again before `resetsAt`. Requesting another batch after a shown batch records `more_looks` only when a new batch actually starts.

The app stops waiting 20 seconds after the request and shows the generation retry copy. A `failed` status counts toward consecutive failures.

### `POST /looks/{lookId}/decision`

Request: `{ "decision": "love" }` or `{ "decision": "pass", "reason": "too_formal" }`

`reason` is omitted when Pass had no chip. Response `200`: the look. Love records `swipe_right` and may set `firstSavedAt`. Pass records `swipe_left`.

### `POST /looks/{lookId}/worn`

Request: `{ "role": "unplanned" }`

Response `200`: the look with `worn`. Records `wore_it` and the role. `DELETE /looks/{lookId}/worn` clears it only when `wornAt` is less than 24 hours old. After that the API returns `validation` and the app hides undo.

### `DELETE /looks/{lookId}`

Response `204`. Plan slots using that look are cleared by the API.

### `GET /looks`

Response `200`: `{ "looks": [], "today": { "mainLookId": "lk_1", "swapLookId": null } }`

`today` follows the data-model rules and may have both ids null.

## Week plan

### `GET /plan`

Response `200`:

```json
{
  "weekOf": "2026-12-14",
  "reminderTime": "07:00",
  "days": [
    { "date": "2026-12-14", "mainLookId": null, "swapLookId": null, "swapState": "cleared" }
  ]
}
```

`weekOf` is the Monday of the week the data model selects. The response includes seven days. The app hides Saturday and Sunday until Add weekend.

### `PUT /plan/days/{date}`

Request: `{ "mainLookId": "lk_1" }` or `{ "mainLookId": "lk_1", "swapLookId": "lk_2" }` or `{ "mainLookId": "lk_1", "swapLookId": null }`

Response `200`: that day, with the API-chosen swap when the client sent only `mainLookId`. The first saved day records `week_plan_created`. Applying a swap as the worn look for that day is `POST /plan/days/{date}/swap-used` and records `swap_used`. A failure returns the previous day in a following `GET` and the app shows "Couldn't save your plan. Try again."

The API sends the reminder email at `reminderTime` on a planned local day and records `reminder_sent`. This app only saves `reminderTime`. The 72-hour email is the same: this app does not send it, and the signed-out link uses `nextPath` of `/plan`.

## Events

### `POST /events`

Used only for `book_click`.

Request: `{ "name": "book_click" }`

Response `202`. All other event names are rejected with `validation` so the app cannot double-record a domain write.

## Fixtures

Tests inject fetch and return the JSON in this contract.

| Fixture | Response |
| --- | --- |
| `magic-link-sent` | `202` `{ "status": "sent" }` |
| `magic-link-expired` | `401` `link_expired` |
| `person-new` | `onboardingStep` `profile`, no dress style |
| `person-ready` | `onboardingStep` `ready`, three saved looks |
| `photos-four` | Four stored photos |
| `analysis-succeeded` | One item for each photo that has clothing, one `no_clothing` photo |
| `analysis-running` | `progress` below 100 and `startedAt` older than 60 seconds when the timeout case is under test |
| `batch-dinner` | Three looks tagged `dinner_or_date`, items from the fixture inventory |
| `batch-wool` | Must not be built. The avoid-wool test asserts the app hides a look if a fixture violates the rule and shows retry. The happy fixture contains no wool. |
| `batch-limited` | `409` `daily_limit` |
| `batch-second-failure` | Two `failed` responses in a row |
| `plan-monday` | Monday filled with a main look and a different swap |
| `foreign-look` | `404` `not_found` |
| `deletion-accepted` | `202` with `purgesAt` 24 hours after `requestedAt` |
