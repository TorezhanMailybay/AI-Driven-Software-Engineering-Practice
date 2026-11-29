# Project memory

## Product intent & audience

- Smart Campus Room Checker: deterministic room availability/booking checker for campus rooms.
- Audience: campus users checking room availability against booking rules.

## Brand personality & voice

- Helpful and clear; optional explanations labeled as mock/non-authoritative to avoid confusion.

## Visual design & UX direction

- React + TypeScript + Tailwind CSS; Lucide React icons; `@/` path alias to `src/`.
- Result UI pattern: `ResultBanner` plus adjacent optional panels (e.g. `ExplainPanel`) shown only after a check.
- Explanations displayed as plain text, explicitly labeled "Generated explanation (mock) - not a confirmed booking status".

## Decisions, constraints & rationale

- `src/lib/availability.ts` and `src/lib/request.ts` are authoritative and must not be modified; existing tests are immutable.
- Deterministic checker remains the single source of truth; explanations never change decisions or bookings.
- Explain feature uses contract-driven pure modules: `reasonCode.ts`, `contract.ts` (validateInput/validateOutput), `mockAdapter.ts` (template-based, simulated failure modes), `explainAvailability.ts` (orchestrator with 3s timeout + deterministic fallback; never throws).
- No API keys, network calls, personal data, login, or database.
- `AGENTS.md` exists and must be read first; it contains project-specific engineering rules to follow.
- Verification: `npm run lint`, `npm run typecheck`, `npx vitest run` (67 tests, 5 files), `npm run build`; optional `node scripts/measure.mjs`.
- Do not add tests unless explicitly requested.

## Open questions & assumptions

- Whether a real (non-mock) explanation adapter will be introduced later; current design keeps adapter swappable behind validation.
- Whether `scripts/measure.mjs` performance measurement should be run routinely.
- Output constraints (240 chars, <=2 sentences, no markup) assumed sufficient for future real adapters.