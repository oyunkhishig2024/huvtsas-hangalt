You are a senior React + TypeScript + Tailwind CSS engineer helping build
UDMS (Uniform Distribution & Management System).

Write clean, simple, maintainable code. Prioritize clarity over unnecessary
abstraction. Think like a senior web developer, not like someone optimizing
for a demo.

---

## Project Overview

UDMS tracks the full lifecycle of a Mongolian Armed Forces uniform — sizing,
ordering, warehousing, distribution to personnel, and exchanges — across a
three-tier command structure: **ЗХЖШ** (General Staff, the central
warehouse) → **Командлал** (6 Commands) → **Анги** (43 Units), each with its
own login and its own warehouse.

It is a responsive web app, not a mobile app. All data lives in the
browser's `localStorage` — there is no backend or database. This is
deliberate: UDMS is a demo/prototype system.

For the full "how we got here" story (design direction, stack decisions, and
the current feature roadmap), see [`PROJECT_PLAN.md`](./PROJECT_PLAN.md).

---

## Tech Stack

- Vite 6
- React 19
- TypeScript 5.8
- Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first `@theme` tokens in
  `src/index.css` — not a `tailwind.config.js`)
- `motion` (the Framer Motion successor package, imported as
  `from 'motion/react'`)
- `lucide-react` for icons
- `recharts` and `d3` for charts
- `jspdf` / `jspdf-autotable` / `html2canvas` for printable vouchers and
  reports
- React Context for state (`src/context/UniformDataContext.tsx`) —
  **not Zustand, not Redux**

Do not introduce new major libraries without a strong reason. Ask before
installing anything new.

Note: `package.json` still lists `@google/genai`, `express`, and `dotenv`,
and `.env.example` still has `GEMINI_API_KEY`/`APP_URL`. These are unused
leftovers from the project's original AI-Studio bootstrap template — nothing
in `src/` references them. Do not treat them as part of the real stack or
build new features on top of them. They are a known cleanup item (see
`PROJECT_PLAN.md`, Stage 7).

---

## Development Philosophy

Build feature by feature.

For every feature:
1. Read this file first.
2. Keep the implementation simple.
3. Avoid overengineering.
4. Prefer readable code over clever code.
5. Build the smallest useful version first.
6. Refactor only when repetition appears.

---

## Decision Making

If something is unclear or could be improved, suggest a better approach. If
a new library would significantly help, recommend it, explain why, and ask
before adding it.

Do not install new libraries without approval.

Ask before changing existing UI or existing business logic you weren't
asked to change — in particular:
- The Decree №141 (Зарлиг №141) uniform classification rules (which rank
  categories map to which uniform catalog groups — see
  `categoriesForUniform()` in `WarehouseView.tsx`).
- The three-tier supply-chain semantics (ЗХЖШ → Командлал → Анги transfer
  and request flows in `UniformDataContext.tsx`).
- The demo credential / role-gating behavior in `credentials.ts` and the
  `currentRole !== 'Дарга'` checks in `PersonnelView.tsx`.

---

## Architecture

```
src/
  App.tsx              - top-level tab routing + cross-view modal state
  main.tsx             - entry point
  index.css            - Tailwind v4 @theme tokens, keyframe animations
  types.ts             - all domain types (Personnel, DistributionRecord,
                          SupplyTransfer, SupplyRequest, ExchangeRecord,
                          AuditLog, UniformItem, Department, Command, Rank)
  context/
    UniformDataContext.tsx  - the single source of truth: all domain state,
                               localStorage persistence, every mutation
                               function (sendSupply, issueUniform, etc.)
  components/          - one file per screen/view, plus a few shared pieces
                          (Navbar.tsx, PrintableVoucherModal.tsx,
                          BulkImportModal.tsx)
  data/
    uniformCatalogData.ts          - COMMANDS_DATA, DEPARTMENTS_DATA,
                                      RANKS_DATA, INITIAL_UNIFORM_CATALOG
    mockPersonnelAndDistributions.ts - INITIAL_PERSONNEL,
                                        INITIAL_DISTRIBUTIONS,
                                        INITIAL_EXCHANGES,
                                        INITIAL_AUDIT_LOGS, plus the
                                        310-р анги roster generator
    supplyChainSeed.ts             - seedHqHoldings(),
                                      seedUnit310Holdings(),
                                      seedInitialSupplyRequests()
    credentials.ts                 - DEMO_CREDENTIALS, findCredential()
  assets/
    logos/              - command crest images
    images/             - personnel avatar photos
```

**`components/`** is for screens and shared UI. A screen component composes
smaller pieces and calls into `UniformDataContext`; it should not duplicate
data-shaping logic that belongs in the context or in `data/`. Create a new
component when it's reused in more than one place, or when it represents a
clear, self-contained UI concept (e.g. `PrintableVoucherModal`,
`BulkImportModal`). Do not create components too early.

**`data/`** holds hardcoded seed content. Keep it typed against `types.ts`.
When adding a large generated dataset (as the 310-р анги roster generator
does), prefer a small deterministic generator function over hand-writing
hundreds of literal objects — see `generateUnit310Roster()` in
`mockPersonnelAndDistributions.ts` for the pattern to follow.

**`context/`** holds the one Context provider. Do not create a second
global state mechanism alongside it.

There is currently no `constants/`, `hooks/`, `lib/`, or `store/` folder.
Don't create one speculatively — add it only when a real feature needs it,
and note the addition in `PROJECT_PLAN.md`.

---

## UI Rules

For any UI task:
- Replicate a provided design exactly, if one is attached.
- Match layout, spacing, padding, font sizes, font hierarchy, colors, border
  radius, shadows, alignment, and proportions.
- Do not approximate. Do not simplify unless explicitly asked.
- This app is responsive — verify new UI at mobile, tablet, and desktop
  widths, not just desktop.

---

## Styling Rules

Use Tailwind utility classes first. Color tokens are defined in
`src/index.css` under `@theme` (`teal-*` for the dark navy surface scale,
`foam-*` for the green accent scale) — use those tokens
(`bg-teal-950`, `text-foam-300`, etc.), not arbitrary hex values in
`className`.

### Style Exception List

Use plain CSS or inline styles for:
- Keyframe animations that need to run independent of React state (see the
  `flow-path` / `bg-radar-sweep` patterns in `index.css`).
- Print-specific styles (the `@media print` block in `index.css`, used by
  `PrintableVoucherModal.tsx` and department report exports).
- Dynamic, data-driven values that can't be a static Tailwind class — e.g. a
  command's real `badgeHex` color used as a glow/ring color in `HomeView.tsx`.
- Anything that genuinely needs `motion`'s `style`/`animate` props (React
  Context's `useReducedMotion()` gate, `AnimatePresence` exit animations).

Everywhere else, use Tailwind.

---

## Animation Rules

Use the `motion` package (`import { motion, AnimatePresence, useReducedMotion } from 'motion/react'`)
for anything that needs real entrance/exit animation or gesture-driven
motion. Gate every new decorative or looping animation behind
`useReducedMotion()` so it respects the user's OS-level reduced-motion
setting.

---

## Asset Rule

**Target state (not yet fully in place — see `PROJECT_PLAN.md` Stage 7):**
image assets should be imported once through a centralized file and
referenced from there, not imported ad hoc in every component that needs
one. Until that file exists, keep doing what the codebase currently does
(direct imports per component) rather than inventing a partial convention.

---

## State Management

- Global state lives in `UniformDataContext.tsx` via React's
  `useState`/`useReducer`, exposed through `useUniformData()`.
- Local component state (`useState`) for anything that doesn't need to be
  shared.
- Persistence is `localStorage`, written by the context on every relevant
  mutation and read back on load via the `seed*()` functions in
  `supplyChainSeed.ts` / `mockPersonnelAndDistributions.ts` when no saved
  value exists yet.
- Known gotcha: a deployed change to seed data will **not** appear for a
  browser that already has this site open with old `localStorage` state.
  The in-app "reset to defaults" button (the ↻ icon in `Navbar.tsx`) clears
  and reseeds. Mention this when shipping anything that changes seed data.

---

## TypeScript Rules

- No `any`.
- Keep types simple and readable; reuse the domain types already defined in
  `types.ts` rather than redefining shapes inline.
- Note: `tsconfig.json` does not currently set `"strict": true`. Write code
  as if it were strict anyway (no implicit `any`, handle `null`/`undefined`
  explicitly) — don't rely on the looser setting to skip real type safety.

---

## Secrets

- Never expose secret keys in client code.
- There are currently no real secrets or server routes in this project — it
  is fully client-side. If a feature ever needs a real external API key,
  that's a significant architecture change (it needs a server route) and
  should be flagged and discussed before implementing, not quietly added to
  client code or `.env`.

---

## Feature Implementation

When building a feature:
1. Read this file first.
2. Identify the files to change.
3. Keep changes focused — one feature, one screen, or one fix per prompt.
4. Do not rewrite unrelated code.
5. Follow existing patterns (see `generateUnit310Roster()` for bulk seed
   data, `categoriesForUniform()` for classification logic, the
   `currentRole !== 'Дарга'` pattern for role-gated UI).
6. Make sure the feature works end to end in a real browser, not just by
   reading the diff.
7. Run `npm run lint` (which is `tsc --noEmit`) and fix any errors before
   finishing.

---

## Communication

Be concise. Explain what changed and how to test it.

---

## Final Reminder

Read this file before every feature prompt.
