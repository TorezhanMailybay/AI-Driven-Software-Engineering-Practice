# AGENTS.md

## Project
Smart Campus room availability checker; fictional rooms and bookings; each check targets one selected room. A student checks whether a room is free for a requested time slot.

## Structure
- src/lib/availability.ts: pure booking-rule function checkAvailability (AC1-AC5)
- src/lib/availability.test.ts: Vitest tests T01-T18
- src/lib/bookingsForRoom.test.ts: unit tests for the bookingsForRoom filter helper
- src/lib/request.ts: request-level helpers (toInterval, previewInterval, checkRequest)
- src/lib/request.test.ts: unit and integration tests for request helpers
- src/lib/roomFilter.ts: room filtering by capacity/equipment (filterRooms, parseAttendees, resolveSelectedRoom)
- src/lib/roomFilter.test.ts: unit tests for filtering and selection helpers
- src/lib/time.ts: pure time helpers
- src/lib/time.test.ts: unit tests for the time utilities
- src/data/sampleData.ts: fictional rooms and bookings (fixtures)
- src/App.tsx and src/components/: UI (CheckForm, ResultBanner, RoomTimeline, RequirementsFilter, RoomGrid, EmptyState)
- src/lib/explain/: optional explanation feature (reasonCode, contract, mockAdapter, explainAvailability) and tests
- src/components/ExplainPanel.tsx: UI for the explanation feature (no business rules)

## Constraints
Preserve AC1-AC6; no backend, login or booking creation; no secrets or credentials in code or env; no external deployments.
AC1: reject start >= end and past requests.
AC2: reject durations over 120 minutes.
AC3: reject a blocked room.
AC4: reject overlaps; touching endpoints are allowed.
AC5: do not mutate booking data.
AC6: keep clear desktop/mobile feedback (UI requirement).

## Engineering rules
Prefer pure functions and minimal changes; use at most 2 justified patterns.
Do not mutate booking fixtures; keep responsive UI feedback.
Do not weaken or delete existing test assertions.
Forbidden: adding login, database, booking creation, secrets, or deployment config.

## Setup
npm install  # install dependencies
npm run dev  # start the dev server (runs automatically in Bolt)

## Safe commands
Only these commands may be run without explicit approval:
- npm run lint
- npm run typecheck
- npx vitest run
- npm run build

## Forbidden actions
Never:
- Adding secrets or credentials to code, env, or config. Secrets must never be allowed, even with approval.
- Production deployment or publishing (e.g. Publish).
- Destructive commands: rm -rf, deleting files, deleting tests, or force-overwriting existing work.

Only with explicit human approval:
- Adding, removing, or upgrading dependencies (no npm install <pkg>, npm uninstall, or version bumps without sign-off).

## Coding conventions
Business rules live in src/lib as pure functions; UI lives only in src/components.
Components must not contain business rules — call into src/lib helpers instead.
Prefer pure functions and minimal changes; use at most 2 justified patterns.

## Test expectations
Every logic change needs a focused regression test in the matching *.test.ts file.
Never weaken or delete existing test assertions.
When running tests, report the pass/fail totals (files and tests) honestly.

## Verification
Run `npm run lint`, `npm run typecheck`, `npx vitest run`, and `npm run build` before proposing acceptance; add focused regression tests for any logic change.
Report changed files, rationale and test evidence.
A human review gate is required: do not mark work accepted until a human reviewer confirms the change.
