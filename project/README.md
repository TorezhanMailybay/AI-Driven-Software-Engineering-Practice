# Smart Campus Room Availability Checker

A web app that helps campus staff check whether a meeting room is free for a requested time slot. Users filter rooms by capacity and equipment, pick a room and start/end time, and the app reports whether the slot is available — rejecting overlapping bookings, blocked rooms, slots in the past, and bookings longer than two hours. A per-room timeline shows today's existing bookings alongside the requested interval, so the decision is easy to verify visually.

## Module layout

### `src/lib`
- `availability.ts` — core acceptance-criteria engine: `checkAvailability` (validates bounds, duration, blocked status, overlap) plus `bookingsForRoom` helper.
- `availability.test.ts` — unit tests for `checkAvailability` and `bookingsForRoom`.
- `bookingsForRoom.test.ts` — unit tests for the `bookingsForRoom` filter helper.
- `request.ts` — request-level helpers: `toInterval`, `previewInterval` (live preview guard), and `checkRequest` (wraps `checkAvailability` for the chosen room).
- `request.test.ts` — unit and integration tests for request helpers.
- `roomFilter.ts` — room filtering by capacity/equipment (`filterRooms`, `parseAttendees`) and `resolveSelectedRoom` (keeps or falls back to a visible selection).
- `roomFilter.test.ts` — unit tests for filtering and selection helpers.
- `time.ts` — time utilities: string/minute conversion, labels, durations, and the live "now" value.
- `time.test.ts` — unit tests for the time utilities.

### `src/components`
- `CheckForm.tsx` — room picker, start/end time inputs, Check and Reset buttons.
- `RequirementsFilter.tsx` — attendees input and equipment checkboxes for narrowing the room list.
- `ResultBanner.tsx` — renders the availability decision (available / unavailable with reason).
- `RoomTimeline.tsx` — visual timeline of one room's bookings with the request preview and "now" marker.
- `RoomGrid.tsx` — grid of `RoomTimeline` cards for all matching rooms.
- `EmptyState.tsx` — shown when no rooms match the current filters, with a clear-filters action.

### `src/data`
- `sampleData.ts` — fictional sample rooms and bookings used throughout the app.

## Commands

```bash
npm install            # install dependencies
npm run dev            # start the dev server
npx vitest run         # run the test suite
node scripts/measure.mjs src   # print reproducible duplication/loc measures
```
