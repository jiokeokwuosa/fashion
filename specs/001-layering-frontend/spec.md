# Feature Specification: Layering Web App

**Feature Branch**: `001-layering-frontend`

**Created**: 2026-12-17

**Status**: Draft

**Input**: User description: "Build only the frontend and API integration of the app in the file, please read it carefully, so we don't miss anything, this is your source of truth" The approved moodboard is Direction 02, Soft Closet.

Behavior and copy below are taken from the Layering App 0-to-1 MVP PRD (8 December 2026). That PRD is the source of truth for what the product does. The approved Soft Closet moodboard is the source of truth for how it looks. Motion and sound stay in that same calm direction and must not slow a tap. This specification covers the mobile-first web app a person uses, and every exchange that app must make so those screens stay truthful: account, photos, wardrobe items, looks, week plans, emails the person receives, and the recorded events. It does not cover building the vision model, writing the layering rules, operating email delivery, running the deletion job, choosing photo storage, or an admin dashboard.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See three layered looks from clothes they own (Priority: P1)

A person arrives from the website, Instagram, or TikTok, taps Start layering, confirms their email, answers two profile questions, uploads at least five photos of outfits they already wear, corrects the detected items, and picks an occasion. They then see three layered looks built from those items.

**Why this priority**: The hypothesis is that looks built from clothes they already own can replace buying something new. None of the later signals exist until these looks are on screen.

**Independent Test**: A new person can reach three occasion-tagged looks using only a valid email, a dress style, and five photos of clothing, and can correct a wrong tag before the looks appear.

**Acceptance Scenarios**:

1. **Given** a new visitor, **When** they enter a valid email and open the magic link within 15 minutes, **Then** an account is created and Profile loads.
2. **Given** Profile is open, **When** no dress style is selected, **Then** Continue stays disabled.
3. **Given** a dress style is selected, **When** the person continues, **Then** the answers are kept and Upload opens. **When** saving fails, **Then** "Couldn't save. Try again." appears and the answers remain.
4. **Given** Upload is empty, **When** the person views it, **Then** they see five empty slots, the counter "0 of 5", the guidance "Your most-worn or most-complimented outfits. Full outfit or single piece. Good light, plain background.", and Generate looks is disabled.
5. **Given** 4 photos are uploaded, **When** the person views Upload, **Then** Generate looks is disabled and the counter reads "4 of 5".
6. **Given** a file over 10 MB or a file that is not a JPG, PNG, or HEIC image, **When** it is added, **Then** that slot shows "Use a JPG or PNG under 10 MB" and the counter does not increase.
7. **Given** a valid photo fails to upload, **When** the failure shows, **Then** only that slot offers retry, and photos that already uploaded stay in place.
8. **Given** 5 valid photos, **When** the person taps Generate looks, **Then** "Reading your wardrobe…" appears with a progress bar, and the inventory appears within 60 seconds with at least one item for every photo that contains clothing.
9. **Given** a photo contains no clothing, **When** analysis completes, **Then** it is flagged "We couldn't find clothes in this photo. Replace it?", it does not count toward the five, and if fewer than five usable photos remain the person returns to Upload.
10. **Given** analysis runs over 60 seconds or fails, **When** it times out or errors, **Then** "Something went wrong. Try again." appears with retry, and every uploaded photo remains.
11. **Given** dress style is Menswear or Both and no tie is in the inventory, **When** inventory review loads, **Then** a card shows "Own a tie? Ties are the fastest way to change an outfit. Add one." with Add tie and Skip, and Skip lets the person continue.
12. **Given** dress style is Womenswear, **When** inventory review loads with no tie, **Then** the tie card does not appear.
13. **Given** a detected item, **When** the person edits a tag, deletes the item, or adds a tie or scarf they own, **Then** the confirmed inventory includes that correction.
14. **Given** a confirmed inventory and no occasion yet, **When** the person finishes review, **Then** no looks generate and the Occasion screen shows "What are you dressing for?" with none of the six options selected.
15. **Given** the person picks Dinner or date, **When** looks generate, **Then** three cards appear one at a time, each tagged "Dinner or date", and every item on a card except one optional "if you have one" third piece exists in that person's confirmed inventory.
16. **Given** the person listed Wool under fabrics to avoid, **When** looks generate, **Then** no card contains an item tagged wool.
17. **Given** the occasion is Work / office, **When** looks generate, **Then** each card keeps the person's usual base, changes one layer, and the styling note names that layer.
18. **Given** the occasion is Interview or big meeting and dress style is Menswear or Both, **When** looks generate, **Then** each card nudges a tie as the third piece.
19. **Given** the chosen occasion fails to save, **When** generation starts, **Then** looks still generate for the occasion the person just tapped.

---

### User Story 2 - Save a look and record wearing it (Priority: P1)

The person moves through the three cards, keeps the ones they would wear, and later marks a kept look as worn. Wore it is the moment the hypothesis is either supported or not.

**Why this priority**: The kill metric is the share of people who finish the five-photo upload and tap Wore it within 7 days. Saving is what makes that tap possible.

**Independent Test**: With three generated cards, a person can save one, skip one with a reason, find the saved look in My Looks, mark it worn, see the badge, and undo that mark within 24 hours.

**Acceptance Scenarios**:

1. **Given** a suggestion card, **When** the person swipes right or taps Love, **Then** the look appears in My Looks and a swipe-right event is recorded.
2. **Given** a suggestion card, **When** the person swipes left or taps Pass, **Then** the look is discarded and they may choose one reason: Not my style, Too formal, Too casual, Don't own this, or Takes too long. The pass is recorded, including the reason when one was chosen.
3. **Given** the third card is swiped, **When** the end screen shows, **Then** 3 more looks, Change occasion, and Book a session are visible, and Book a session opens the existing booking page in a new tab and records that click.
4. **Given** generation fails, **When** the error shows, **Then** the person sees "Couldn't create looks. Try again." **When** a second failure happens in a row, **Then** Book a session appears as well.
5. **Given** the person has generated 5 batches today, **When** they tap 3 more looks, **Then** "New looks tomorrow" shows and no further looks are requested.
6. **Given** the inventory cannot produce 2 valid looks for the occasion, **When** generation finishes, **Then** the person sees "Add 2–3 more pieces for better layering" and Add photos.
7. **Given** My Looks has no saved looks, **When** the person opens it, **Then** they see "No saved looks yet" and See suggestions.
8. **Given** a saved look and no week plan, **When** the person opens My Looks on a weekday, **Then** the top card is the most recently saved Work / office look. **When** they open it on a weekend, **Then** the top card is the most recently saved Weekend / casual look.
9. **Given** a saved look, **When** the person opens it and taps Wore it, **Then** the worn badge appears and the worn date is recorded as unplanned. **When** they undo within 24 hours, **Then** the badge and the worn record are removed.
10. **Given** Wore it fails to save, **When** the error returns, **Then** the toast "Couldn't save. Try again." shows and the badge does not appear.
11. **Given** a saved look, **When** the person removes it, **Then** it leaves My Looks and any week-plan slot that used it is cleared.

---

### User Story 3 - Plan the week and wear today's look (Priority: P2)

Once three looks are saved, the person assigns them to weekdays, gets a different mood swap for each planned day, and can wear either the main look or the swap.

**Why this priority**: Week plans are a supporting signal, not the kill metric. They matter after the person has shown they will keep looks.

**Independent Test**: A person with three saved looks can put one on Monday, see a different saved look as the swap, receive the daily reminder content for that day, and record Wore it on the swap.

**Acceptance Scenarios**:

1. **Given** fewer than 3 saved looks, **When** the person views My Looks, **Then** Plan my week is disabled and reads "Save 3 looks to plan your week."
2. **Given** 3 or more saved looks, **When** the person opens Plan my week, **Then** Monday to Friday of the relevant week are empty, weekend days are hidden, and the line "Decide once. Dress easily all week." is shown.
3. **Given** 3 or more saved looks, **When** the person assigns a look to Monday, **Then** Monday shows that look plus a mood swap that is a different saved look, avoiding the other main looks already chosen that week where possible.
4. **Given** only 3 saved looks and the only possible swap would repeat Monday's main look, **When** Monday is planned, **Then** the swap slot shows "Save more looks to unlock a swap."
5. **Given** a planned day, **When** the person changes or clears the mood swap, **Then** the day keeps the main look and shows the new swap or no swap.
6. **Given** a week plan, **When** the reminder time arrives on a planned day, **Then** one email is sent naming the main look and the swap, in the form "Today: [look]. Or swap to [alternative]."
7. **Given** a planned day, **When** the person taps Wore it on the swap, **Then** the worn badge shows on the swap and the worn record says swap. **When** they tap Wore it on the main look, **Then** the record says planned.
8. **Given** a plan save fails, **When** the error returns, **Then** the slot stays as it was and "Couldn't save your plan. Try again." appears.
9. **Given** the first save was 72 hours ago, nothing is marked worn, and no week plan exists, **When** that moment arrives, **Then** one email is sent: "Plan your week in two minutes?" linking to Plan my week. No second email of this kind is sent.

---

### User Story 4 - Remove photos and keep each wardrobe private (Priority: P3)

The person can take back every photo and everything built from them, and can never open another person's wardrobe.

**Why this priority**: The sign-up promise says photos are used only to generate looks and can be deleted anytime. Trust is required for upload, and it does not change the hypothesis itself.

**Independent Test**: A signed-in person can confirm deletion and, within 24 hours, find none of their photos, items, looks, or plans. The same person cannot open another person's photo, look, or plan by its identifier.

**Acceptance Scenarios**:

1. **Given** Sign-up is open, **When** the person reads the privacy line, **Then** it says photos are used only to generate their looks and can be deleted anytime.
2. **Given** a signed-in person, **When** they tap Delete my photos and confirm, **Then** the app accepts the request. **When** 24 hours pass, **Then** their photos, inventory, looks, and plans are no longer retrievable and a confirmation email has been sent.
3. **Given** the person opens the delete confirmation, **When** they cancel, **Then** nothing is deleted.
4. **Given** person A is signed in, **When** they request any photo, look, or plan belonging to person B, **Then** the app shows not found and does not reveal that the record exists.

---

### User Story 5 - Recognize Soft Closet on every screen (Priority: P2)

The product owner approved Direction 02, Soft Closet. The wardrobe feels warm, calm, and personal: soft daylight, pale sand, gentle texture, and layering that looks intentional rather than styled for a campaign.

**Why this priority**: People decide whether to trust the app with photos of their clothes in the first minute. The approved direction is how that trust is supposed to feel. It does not change the upload, look, or wore-it path.

**Independent Test**: Place any primary screen beside the Soft Closet board. Headings are Fraunces, interface text is Switzer, the surrounding interface uses only the five approved colors, and a suggestion card offers Love and Pass under the title Layer idea.

**Acceptance Scenarios**:

1. **Given** any primary screen, **When** a person reads a heading, **Then** it is set in Fraunces, and buttons, labels, and numbers are set in Switzer.
2. **Given** any primary screen, **When** the interface around the photographs is reviewed, **Then** its colors are only Cream `#F4EFE6`, Beige `#E6DCCB`, Sage `#A8B49A`, Camel `#C19A6B`, and Soft Black `#2E2E2B`.
3. **Given** body text, **When** it is shown on a page, **Then** it is Soft Black on Cream or Beige. Sage and Camel are used for surfaces and emphasis, not for small text.
4. **Given** a suggestion card, **When** it is shown, **Then** the screen is titled Layer idea, the person's garment photos lead, the pieces are named, and the actions are Love and Pass.
5. **Given** clothing photographs, **When** they appear, **Then** they keep the garments' real colors and show soft daylight, gentle texture, and an uncluttered setting.

---

### User Story 6 - Feel a soft response (Priority: P2)

A tap, click, or key press answers at once. The control presses in, a short quiet sound plays for a primary action, and the task itself is never waiting on the animation.

**Why this priority**: Soft Closet feels calm in the hand, especially on a phone. The response does not change whether a suggested look gets worn.

**Independent Test**: Tap Send link, an occasion, Love, Pass, and Wore it. Each shows a press within a tenth of a second and plays one soft sound. Turn sounds off, or block sound, and the same actions still finish. Turn on reduced motion and the press is gone while the action still finishes. Ten rapid taps do not pile up sounds or freeze the screen.

**Acceptance Scenarios**:

1. **Given** a primary control, **When** a person taps, clicks, or activates it from the keyboard, **Then** it shows a pressed state within 100 milliseconds and any following settle finishes within 300 milliseconds.
2. **Given** Send link, Continue, Generate looks, Looks right, an occasion, Love, Pass, Wore it, or a saved plan day, **When** the person activates it, **Then** one soft sound of at most 300 milliseconds plays.
3. **Given** sound is muted, blocked by the device, or fails to play, **When** the person activates a control, **Then** the action still completes and its visible result still appears.
4. **Given** the device asks for reduced motion, **When** the person activates a control, **Then** there is no press or settle animation and the action completes immediately.
5. **Given** a person drags a suggestion card, **When** their finger is down, **Then** the card follows the finger. **When** they release, **Then** the card settles within 300 milliseconds.
6. **Given** a device with a pointer, **When** the pointer is over a control, **Then** it is the standard pointer. The app does not replace it with a custom graphic or a trail.

---

### Edge Cases

- An email without a valid mailbox and domain shows "Enter a valid email." and does not send a link. Send link disables and shows a spinner while the send is in progress. A failed send shows "Couldn't send the link. Try again." and keeps the address.
- A magic link opened after 15 minutes does not create or enter an account. The person can request a new link. Requesting a new link retires the previous one.
- The person can resend the link from the waiting screen. There is no password, no social sign-in, and no other recovery.
- A campaign arrival keeps its source with the sign-up record.
- A returning person with a finished profile continues at the first unfinished step, or at My Looks when they already have saved looks.
- JPG, PNG, and HEIC photos up to 10 MB are accepted, from the camera or the photo library. HEIC is shown and stored as JPG. Each slot shows its own upload progress. A photo can be removed before Generate looks, and the counter drops with it.
- The counter reads "N of 5" below five photos and "N photos" from five through 15. Generate looks enables at five. A 16th photo is refused with "You can add up to 15 photos."
- Fabrics to avoid may be any combination of Wool, Polyester, Synthetics, Silk, and Other with free text. None means no fabric restriction. Choosing None clears the other fabric choices, and choosing a fabric clears None. Other text is also excluded from looks.
- Tag edits use the vocabulary already attached to detected items. A tag the analysis could not see is omitted rather than filled with a guess. An added tie or scarf has type, colour, and fabric, and has no source photo.
- Skip on the tie card dismisses it for that review only. It returns on the next review if there is still no tie.
- The last occasion used is highlighted the next time Occasion opens, and it is not selected until the person taps it.
- A look shows the person's own photo thumbnails in order: base, then mid, then outer, plus at most one tie or scarf marked "from your closet" or "if you have one". No generated outfit image is shown. A missing piece may be named in words only, with no shop link.
- Ready in 5 min appears only when the card asks the person to put on 3 or fewer pieces, counting the optional third piece. The styling note is 25 words or fewer.
- While looks are generating, a skeleton card is shown. The target is under 20 seconds.
- After five batches in the person's local day, further requests wait until the next local day.
- Weekend days stay hidden until the person chooses to add them. A plan never covers more than seven days and never offers a month view.
- The daily reminder defaults to 7:00 a.m. in the person's local time. They can change that time. On a planned day the email names the main look and the swap.
- When no saved Work / office look exists on a weekday, or no saved Weekend / casual look exists on a weekend, and there is no week plan, the top card is omitted and the saved-look grid or the empty state remains.
- Undo of Wore it is available for 24 hours and unavailable after that.
- Fabrics to avoid are presented as a preference. The app makes no health or allergy claim about them.
- A pass does not by itself change how later looks are chosen. Reasons are recorded for later manual review of the rules.
- Names and outfits printed on the moodboard, including "Emma" and the sample linen, cashmere, and cotton combinations, are specimens. They are not required copy and they are not a person's real closet.
- The sample phone frames show a bottom navigation of Home, Closet, Layers, and Profile, plus a greeting and a refresh control. Those frames show tone. They do not add screens or replace the seven product screens.
- A heart drawn on the sample card is not a second way to keep a look. Love is the only keep action.
- Typing, scrolling, and hovering stay silent. Reason chips stay silent. A new tap replaces any sound still playing, so sounds never queue.
- Love and Wore it may use a warmer tone of the same soft sound. Pass uses the ordinary tap.
- The Sounds control is on every screen, including Sign-up, and the choice stays on that device.
- A loading spinner or progress bar is the only motion that continues, and only while a send, upload, reading, or generation is in progress.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The product MUST be a mobile-first web app whose primary user is the person who wears the clothes. Most people will open it on a phone. The same screens, copy, and actions MUST remain complete on a laptop-width window. A partner building looks for someone else MUST NOT have an account type or a flow in this release.
- **FR-035**: Layout MUST be designed at phone width first. On a wider window the page MUST stay centered, MUST NOT scroll sideways, and MUST NOT stretch text or the Layer idea card to the window edges. Upload slots and saved looks MUST use more than one column. Weekday plan slots MUST sit on one row. Love and Pass MUST stay visible without a swipe. The wider window MUST NOT add a second set of screens or navigation.
- **FR-036**: Every button and tappable control MUST show a pressed state within 100 milliseconds of a tap, click, or keyboard activation. The next tap MUST be accepted while that motion finishes. On a pointer device the pointer MUST stay the standard pointer. A custom cursor graphic or a trailing cursor MUST NOT be used.
- **FR-037**: Motion MUST be a small press, a card following the finger, or a settle when a card or screen arrives. A settle MUST finish within 300 milliseconds of release or arrival. A drag MAY last as long as the finger is down. Idle screens MUST NOT keep moving. The spinner and progress bar are the only ongoing motion, and only during a send, upload, reading, or generation.
- **FR-038**: Send link, Continue, Generate looks, Looks right, an occasion choice, Love, Pass, Wore it, and saving a plan day MUST each play one soft sound of at most 300 milliseconds. Love and Wore it MAY use a warmer tone of that sound. Typing, scrolling, hovering, and reason chips MUST stay silent. If sound is muted, blocked, or fails, the action MUST still complete. A new tap MUST replace any sound still playing. The first screen MUST become usable without waiting for sound.
- **FR-039**: A Sounds control MUST be available on every screen, and the choice MUST persist on that device. When the device asks for reduced motion, press and settle motion MUST be removed and the action MUST complete immediately. Sound and motion MUST NOT be the only confirmation that an action worked.
- **FR-002**: The first screen MUST offer Start layering and then collect an email address. Visitors MAY arrive from the website, Instagram, or TikTok. A campaign source on arrival MUST stay attached to that person's sign-up.
- **FR-003**: The app MUST send a one-time magic link to a valid email. The link MUST expire after 15 minutes. Opening a live link MUST create the account when it is new, sign the person in, and route a new account to Profile. An expired or retired link MUST offer a resend and MUST NOT sign anyone in.
- **FR-004**: Sign-up MUST show the privacy line "photos are used only to generate your looks and can be deleted anytime." Send link MUST disable and show a spinner while sending. An invalid email MUST show "Enter a valid email." A failed send MUST show "Couldn't send the link. Try again." and keep the typed address. The person MUST be able to resend the link. Passwords and social sign-in MUST NOT be offered.
- **FR-005**: Profile MUST ask dress style as a required single choice of Menswear, Womenswear, or Both, and fabrics to avoid as an optional multi-select of Wool, Polyester, Synthetics, Silk, Other with free text, or None. Continue MUST stay disabled until a dress style is chosen.
- **FR-006**: Profile answers MUST be saved on the person and treated as hard constraints on every later look. A save failure MUST show "Couldn't save. Try again." and keep the answers on screen.
- **FR-007**: Upload MUST accept JPG, PNG, and HEIC images up to 10 MB each, from the camera or the photo library, to a maximum of 15 photos. HEIC MUST be kept as JPG. Each photo MUST show its own progress and MUST be removable before Generate looks. Generate looks MUST stay disabled below 5 successfully uploaded photos and MUST enable at 5 or more.
- **FR-008**: A file over 10 MB or of the wrong type MUST show "Use a JPG or PNG under 10 MB" on that slot and MUST NOT increase the counter. A failed upload MUST offer retry on that slot only. The 16th photo MUST be refused.
- **FR-009**: Generate looks MUST start wardrobe reading, show "Reading your wardrobe…" with a progress bar, and present detected items within 60 seconds when reading succeeds. Each detected item MUST show a cropped thumbnail, its source photo, and the tags that were visible: type, colour, and texture or fabric.
- **FR-010**: The person MUST be able to change any detected tag from the vocabulary supplied with that item, delete an item, and add a tie or scarf they own by entering type, colour, and fabric. Looks right MUST submit the confirmed inventory and, when no occasion has been chosen, MUST open Occasion without generating looks.
- **FR-011**: When dress style is Menswear or Both and the inventory has no tie, review MUST show "Own a tie? Ties are the fastest way to change an outfit. Add one." with Add tie and Skip. The card MUST NOT block continuation. Womenswear MUST NOT show this card.
- **FR-012**: A photo with no detected clothing MUST be flagged "We couldn't find clothes in this photo. Replace it?" and MUST NOT count toward the five usable photos. If fewer than five usable photos remain, the person MUST return to Upload. A failure or a wait past 60 seconds MUST show "Something went wrong. Try again." with retry, and the uploaded photos MUST remain.
- **FR-013**: Occasion MUST ask "What are you dressing for?" and offer exactly these options, with none pre-selected: Work / office, Interview or big meeting, Dinner or date, Weekend / casual, Event (wedding, gala, holiday party, worship service), and Travel. The last occasion used MUST be highlighted on later visits and MUST NOT generate looks until it is tapped. Tapping an option MUST start generation. If the occasion fails to save, generation MUST still run for the tapped choice.
- **FR-014**: Work / office looks MUST keep the person's usual base and change one layer, and the styling note MUST name that layer. Interview or big meeting MUST nudge a tie when dress style is Menswear or Both. Fabrics the person avoids MUST NOT appear on any look.
- **FR-015**: Suggestions MUST show one card at a time, three cards per batch. Each card MUST show the person's own thumbnails in layering order (base, mid, outer), at most one tie or scarf marked "from your closet" or "if you have one", the occasion tag, a styling note of 25 words or fewer, and Ready in 5 min when the look asks them to put on 3 or fewer pieces. A missing piece MAY be named in words only and MUST NOT include a shop link.
- **FR-016**: Every item on a card, except that one optional third piece, MUST belong to the person's confirmed inventory. Looks MUST follow the occasion's formality and the published layering rules supplied to generation. The app MUST NOT generate outfit images or a virtual try-on.
- **FR-017**: Swipe right, or Love, MUST store the look in My Looks. Swipe left, or Pass, MUST discard it and MAY record one reason: Not my style, Too formal, Too casual, Don't own this, or Takes too long. Love and Pass MUST be labeled controls, with Love shown as a check and Pass shown as a cross. A skeleton card MUST show while a batch is generating.
- **FR-018**: After the third card, the person MUST see 3 more looks, Change occasion, and Book a session. Book a session MUST open the existing booking page in a new tab. A person MUST NOT receive more than 5 batches on the same local day. The next attempt MUST show "New looks tomorrow" and MUST NOT request more looks.
- **FR-019**: A failed batch MUST show "Couldn't create looks. Try again." A second failure in a row MUST also show Book a session. When fewer than two valid looks can be made, the person MUST see "Add 2–3 more pieces for better layering" and a way back to Upload.
- **FR-020**: My Looks MUST show a grid of saved looks with occasion tags. The empty state MUST read "No saved looks yet" and offer See suggestions. With a week plan, the top card MUST be today's planned look and its mood swap. With no plan, the top card MUST be the most recently saved Work / office look on Monday through Friday and the most recently saved Weekend / casual look on Saturday and Sunday, and MUST be omitted when that look does not exist.
- **FR-021**: A look detail MUST offer Wore it and Remove. Wore it MUST record the date and whether the look was planned, the swap, or unplanned, and MUST show a worn badge. The person MUST be able to undo Wore it for 24 hours. A failed Wore it MUST show "Couldn't save. Try again." and MUST NOT show the badge. Remove MUST take the look out of My Looks and clear it from any plan slot.
- **FR-022**: Plan my week MUST stay disabled below 3 saved looks, with the text "Save 3 looks to plan your week." At 3 or more, it MUST show Monday through Friday for the current week when today is a weekday and for the next week when today is Saturday or Sunday, plus the line "Decide once. Dress easily all week." Weekend slots MUST stay hidden until the person adds them. A plan MUST cover at most 7 days.
- **FR-023**: The person MUST assign one saved look to a day by tapping the slot and picking from saved looks. The app MUST then fill a mood swap with a different saved look, avoiding that week's other main looks where possible. The person MUST be able to change or clear the swap. When the only candidate would repeat the main look, the slot MUST show "Save more looks to unlock a swap." A failed plan save MUST leave the slot unchanged and show "Couldn't save your plan. Try again."
- **FR-024**: The person MUST be able to set a daily reminder time, defaulting to 7:00 a.m. local time. On a planned day at that time, one email MUST be sent naming the main look and the swap. Creating a plan with at least one day MUST be recorded. Using the swap in place of the main look MUST be recorded.
- **FR-025**: Seventy-two hours after the first save, if nothing is marked worn and no week plan exists, one email MUST be sent with the text "Plan your week in two minutes?" linking to Plan my week. The email MUST NOT be sent again for that person.
- **FR-026**: The person MUST be able to request Delete my photos from the signed-in app, after a confirmation that names photos, inventory, looks, and plans. Cancel MUST delete nothing. Within 24 hours of confirmation, those records MUST be unretrievable and a confirmation email MUST have been sent.
- **FR-027**: A signed-in person MUST be able to open only their own photos, items, looks, and plans. A request for another person's record MUST present not found.
- **FR-028**: The product MUST record these events at the stated moments: sign_up when an account is created, profile_done when Profile is saved, photo_uploaded for each successful photo, upload_complete_5 when the fifth photo succeeds, inventory_confirmed when Looks right succeeds, occasion_selected with the chosen occasion, suggestion_shown for each card shown, swipe_right when a look is saved, swipe_left with the reason when one was chosen, more_looks when another batch is requested, book_click when the booking page is opened, week_plan_created when a plan with at least one day is saved, swap_used when the person applies the mood swap for a day, reminder_sent when the daily email goes out, and wore_it with planned, swap, or unplanned.
- **FR-029**: The on-screen product name MUST be replaceable copy. Until a final name is chosen, the app MUST show Layering. Soft Closet is the name of the visual direction, not the product name.
- **FR-040**: Where the product introduces itself, the app MUST show the working horizontal logo: sage and camel folded cloth with a small leaf, beside the word Layering, on cream. The word MUST read Layering. The mark MUST be drawn in the interface. Replacing this logo later MUST NOT change behavior.
- **FR-030**: Every screen MUST follow the approved Soft Closet direction: warm, calm, and personal, with soft daylight, pale sand and soft stone surroundings, and an uncluttered layout.
- **FR-031**: Display headings MUST use Fraunces. Interface text, labels, buttons, and numerals MUST use Switzer.
- **FR-032**: Interface color MUST be limited to Cream `#F4EFE6`, Beige `#E6DCCB`, Sage `#A8B49A`, Camel `#C19A6B`, and Soft Black `#2E2E2B`. Body text MUST be Soft Black on Cream or Beige. Sage and Camel MUST be used for surfaces and emphasis. Photographs of clothing MAY show the garments' real colors.
- **FR-033**: The suggestions screen MUST be titled Layer idea. Each card MUST lead with the person's own garment photos, name the pieces, and offer Love and Pass. Texture and styling language MUST stay calm and concrete, in the spirit of breathable, natural, lived-in, soft everyday, and warm quiet luxury.
- **FR-034**: Clothing photography MUST show real garments in soft daylight, with gentle texture and uncluttered surroundings. The app MUST NOT replace those photos with illustrated outfits or a virtual try-on.

### Key Entities

- **Person**: The wearer who holds the account. Attributes include email, dress style, fabrics to avoid, local reminder time, last occasion, campaign source, and whether the 72-hour note has been sent.
- **Photo**: One uploaded image, tied to one person. Attributes include preview, upload state, whether clothing was found, and whether it still counts toward the five usable photos.
- **Wardrobe item**: A garment confirmed by the person. Attributes include type, colour, texture or fabric when visible, source photo when it was detected, cropped thumbnail, and whether the person added it as a tie or scarf.
- **Look**: A layered outfit for one occasion. Attributes include occasion, ordered pieces (base, mid, outer), one optional third piece and whether it is owned, styling note, Ready in 5 min, saved or discarded state, skip reason, and worn date with planned, swap, or unplanned.
- **Week plan**: Up to seven days, each with one main look and one mood swap. The plan belongs to one person and one week.
- **Recorded event**: One of the named moments in FR-028, tied to the person and, where stated, to an occasion, a reason, or a worn role.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 90% of new people who have a valid email and five usable clothing photos can reach three occasion looks in a single sitting without help.
- **SC-002**: After the person submits at least five photos, the inventory is on screen within 60 seconds, or a retry message is on screen by 60 seconds. The reading state is shown immediately.
- **SC-003**: After the person taps an occasion, the first look card is on screen within 20 seconds, or a retry message is on screen by 20 seconds.
- **SC-004**: In a review of generated cards, 100% of items other than the single optional third piece belong to that person's confirmed inventory, and 0% of cards contain a fabric that person asked to avoid.
- **SC-005**: A person with a saved look can record Wore it in one action, see the worn badge immediately after a successful save, and undo it for 24 hours.
- **SC-006**: At least 25% of people who complete the five-photo upload tap Wore it on at least one suggested look within 7 days. A result below 10% after 100 completed uploads is the pivot signal. Upload completion, share of suggestions saved, share of people with three or more saved looks who create a week plan, and share who tap Book a session are tracked and are not gates.
- **SC-007**: In access checks, 100% of attempts by one signed-in person to open another person's photo, look, or plan end in not found.
- **SC-008**: Within 24 hours of a confirmed deletion, 100% of that person's photos, items, looks, and plans are no longer retrievable, and the confirmation email has been received.
- **SC-009**: A person with three saved looks can assign Monday and see a different saved look as the swap, or the explicit message that a swap is not yet available, without leaving Plan my week.
- **SC-010**: In a side-by-side review with the approved Soft Closet board, 100% of primary screens use Fraunces for headings, Switzer for interface text, and only the five named colors for the interface around the photographs. The suggestion card is titled Layer idea and offers Love and Pass.
- **SC-011**: On a phone-width window and on a laptop-width window, a person can finish the same path from Start layering through Wore it. At both widths, 100% of primary screens show the same copy, keep Love and Pass visible, and do not scroll sideways. At laptop width, upload and My Looks use more than one column, weekdays sit on one row, and the Layer idea card stays a single card.
- **SC-012**: In a check of Send link, Continue, Generate looks, Looks right, an occasion, Love, Pass, Wore it, and saving a plan day, 100% show a press within 100 milliseconds and finish any settle within 300 milliseconds. A second tap during that motion is accepted. With sound unavailable, 100% of those actions still complete. With reduced motion, 100% complete with no press animation. Ten rapid taps produce no frozen screen and no stacked sounds.

## Assumptions

- The working product name shown in the interface is Layering. Knot & Layer, Third Piece, or another name can replace that copy without a behavior change.
- The working logo, chosen 17 December 2026, is the horizontal lockup: the folded-cloth mark beside the word Layering. The word-only, stacked, and symbol-only samples are not used. A later logo can replace it without a behavior change.
- The same email flow creates a new account or signs in an existing person. A new account opens Profile. A returning person resumes at the first unfinished step, or at My Looks when saved looks already exist.
- A valid email has a local part, an @ sign, and a domain that contains a dot.
- A newer magic link retires the older one. Session stays on the browser the person used to open the link, so they are not asked for a new link on every visit during the validation period.
- The person's local timezone decides "today" for the batch limit, the weekday versus weekend top card, the plan week, and the default 7:00 a.m. reminder.
- Below five photos the counter is "N of 5". From five to 15 it is "N photos". The refusal copy for a 16th photo is "You can add up to 15 photos." The expired-link copy offers "This link has expired. Send a new one." The control that reveals Saturday and Sunday is "Add weekend."
- Tag choices shown in review are the same vocabulary the wardrobe reading already uses. The app does not invent a second list.
- "Usual base" for Work / office is inferred from the person's uploaded outfits by look generation. The app shows the result and the note that names the changed layer.
- Pieces counted for Ready in 5 min include the optional third piece.
- Removing a saved look clears every plan slot that used it as the main look or the swap.
- Skip dismisses the tie card for the current review only.
- Choosing None clears other fabric choices, and choosing any fabric clears None.
- Delete my photos is reachable from the signed-in app, from My Looks, because it is not one of the seven primary screens and the sign-up promise must be keepable.
- The booking destination is the existing Cal.com page, supplied to the app before launch. No calendar is embedded.
- Wardrobe reading, look generation, the layering rules, and the sampled quality review are provided to the app. The app sends photos and the confirmed inventory, and shows what comes back. Irede's 25–40 handwritten rules and 30–50 reference outfits are inputs to that generation, not screens in this feature.
- Email delivery is provided to the app. The app supplies the moments and the copy for the magic link, the 72-hour note, the daily reminder, and the deletion confirmation. Deletion itself completes within 24 hours through the existing deletion process, not instantly inside the page.
- Event storage is provided to the app. The app reports the events in FR-028. No admin dashboard is part of this feature.
- A full privacy-policy document and the photo-retention terms are supplied before launch. This feature shows the one-line promise in the PRD and links to that document when the address is supplied.
- Love and Pass sit beside the swipe so the same actions work with a keyboard and on a laptop. Swipe right is Love. Swipe left is Pass. A phone-width window is about 390 pixels wide. A laptop-width window is about 1280 pixels wide. The readable text column stays near 65 characters. Photo grids and the week plan may use a wider centered column, up to about 960 pixels.
- Direction 02, Soft Closet, approved by the product owner, supplies the type, palette, tone, and card presentation. Sample phone screens on that board are specimens of the feeling. They do not replace the seven screens, the occasion flow, or My Looks. The words Home, Closet, Layers, Profile, "Good morning", and Refresh are not requirements.
- Linen, cotton, and cashmere on the board are examples of the fabric voice: breathable, natural, lived-in, a soft everyday essential, and warm quiet luxury. They do not replace the fabric list on Profile.
- The 72-hour email link opens Plan my week for a signed-in person. A signed-out person confirms their email and then continues to Plan my week.

## Out of Scope

- Building or training a vision model, fine-tuning, in-app moderation, an admin dashboard, and the weekly spreadsheet review of suggestions.
- Payments, subscriptions, and free-trial limits. The app is free during validation.
- Where-to-buy links, prices, stock, affiliate disclosure, and retailer data. A missing piece is named in words only.
- Uploading more than 15 photos, a full closet catalog, AI outfit images, and virtual try-on.
- Partner mode, tourist mode, trip packing, and seasonal occasion packs.
- Native iOS and Android apps, social sharing, public profiles, likes, and a community feed.
- Weather, climate, and push notifications. Reminders are email only.
- Medical or allergy guidance for fabrics.
- In-app stylist chat and calendar-integrated booking.
- Influencer referral codes and any attribution other than the campaign source on the arrival link.
- Learning from swipes to change future looks. Reasons are recorded only.
- Planning past seven days.
- Passwords, social login, and account recovery other than resending the magic link.
