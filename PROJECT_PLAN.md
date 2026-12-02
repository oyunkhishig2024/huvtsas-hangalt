# UDMS — Practical Vibe Coding Plan

This document applies the "Practical Vibe Coding" workflow (idea → design
research → generate visuals → pick stack → setup → AGENTS.md → build feature
by feature → test/polish/ship) to **UDMS**, the Uniform Distribution &
Management System for the Mongolian Armed Forces.

The source methodology ([Practical Vibe Coding With AI](https://jsmastery.pro),
JavaScript Mastery) is written for mobile apps built with Expo/React Native.
UDMS is a **responsive web app** (Vite + React + TypeScript + Tailwind CSS),
so every stage below is adapted for that reality rather than copied verbatim.

Stages 1–5 already happened organically while this project was built. This
document captures those decisions **as they actually are in the repo today**,
not as an idealized retrofit. Stage 6 produces the real, living
[`AGENTS.md`](./AGENTS.md) file. Stage 7 turns into a concrete roadmap of
what's genuinely still missing. Stage 8 is a checklist adapted for a web
deploy instead of an app-store submission.

---

## 1. Idea

**One sentence:** UDMS tracks the full lifecycle of a Mongolian Armed Forces
uniform — sizing, ordering, warehousing, and distribution to personnel —
across a three-tier command structure: **ЗХЖШ** (General Staff,
the central warehouse) → **Командлал** (6 Commands) → **Анги** (43 Units),
each with its own login and its own warehouse.

**Core screens that exist today** (all in `src/components/`):

| Screen | Component | Purpose |
|---|---|---|
| Home | `HomeView.tsx` | Org-chart entry point: ЗХЖШ crest fans out to 6 Командлал, each expandable to its Анги |
| Login | `LoginView.tsx` | Demo-credential login, scoped to hq / command / unit level |
| Шинээр бүртгэх | `InventoryView.tsx` (ЗХЖШ) / `RegisterCommandStockView.tsx` (Командлал/Анги) | Register new catalog items (ЗХЖШ) or locally-sourced stock (Командлал/Анги) |
| Агуулах | `WarehouseView.tsx` | Current stock, filtered by the four personnel categories, send/receive |
| Хуваарилалт | `DistributionView.tsx` (Анги) / `CommandDistributionSummary.tsx` (ЗХЖШ/Командлал) | What's been issued to personnel, or sent down the chain |
| Хангамжийн хүсэлт | `SupplyRequestsView.tsx` | Requests flowing up the chain, approve/reject |
| Алба хаагчийн профайл | `PersonnelView.tsx` | Personnel dossiers: measurements, issued uniforms, re-issue forecast (Анги only); embeds `D3PersonnelUniformDistributionChart.tsx` and `PersonnelRankUniformRatioChart.tsx` for rank-vs-uniform-type distribution |
| Audit Log | `AuditLogView.tsx` | Who did what, when |
| Printable vouchers | `PrintableVoucherModal.tsx` | PDF issuance slips via `jspdf` + `html2canvas` |
| Bulk import | `BulkImportModal.tsx` | CSV-style bulk import of **catalog items** (not personnel) |

---

## 2. Design research

Unlike the guide's "browse Pinterest/Dribbble/Mobbin before writing code"
step, UDMS's visual direction converged **while building**, not before. This
section documents that direction honestly, as a record of what was decided
and why — not a retrofit.

**Direction:** a dark "tactical ops / command-center" aesthetic — it fits a
military logistics tool far better than a generic light SaaS dashboard would.

- **Palette** (`src/index.css`, Tailwind v4 `@theme` tokens):
  - `teal-950` → `teal-400` (`#06091A` → `#3A5185`): the primary dark navy
    surface scale, from near-black background up to a lighter accent-adjacent
    tone. Named "Prompt Blue" in the source comment.
  - `foam-50` → `foam-600` (`#F0FFF7` → `#7ECDA0`), with `foam-300` (`#39FF88`,
    "AI Green") as the primary accent used for active states, glows, and CTAs.
- **Typography:** Poppins (`--font-sans`) for UI text, JetBrains Mono for
  codes/IDs/military IDs (gives the data-entry-heavy screens a "terminal"
  feel appropriate to the domain).
- **Signature motif:** a shared "pulsing radar ring" behind the ЗХЖШ crest on
  Home and the shield icon on Login — ties the two pre-login screens into one
  identity. Implemented with `motion` (Framer Motion successor), gated behind
  `useReducedMotion()`.
- **Imagery:** real command crest images (not generic icons) and real
  personnel photos for avatars — see Stage 3.

**What this is *not*:** there is no Figma file, no Pinterest board, no
Dribbble shot this was cloned from. If a future redesign pass wants that kind
of reference-driven process, do it for that specific pass and document it
here — don't retroactively invent a process that didn't happen.

---

## 3. Generate the visuals

**What's real:**

- `src/assets/logos/` — 6 real command crest images: `hq.jpeg`,
  `ground-forces.svg`, `special-forces.jpeg`, `air-force.webp`,
  `construction.jpeg`, `cyber-security.webp`. Mapped to command IDs in
  `HomeView.tsx`'s `COMMAND_LOGOS` table.
- `src/assets/images/` — 4 personnel avatar photos (`mongolian_officer_male`,
  `mongolian_officer_female`, `mongolian_captain_male`,
  `mongolian_soldier_male`), assigned by gender/rank in
  `mockPersonnelAndDistributions.ts`.

**A real gap, not a false claim:** the guide's asset rule says all images
should flow through one centralized `constants/images.ts` file. **UDMS does
not currently do this** — each component imports the images it needs
directly. This is listed as a roadmap item in Stage 7 rather than claimed as
already done.

**If more visuals are generated in the future** (e.g. empty-state
illustrations, a proper app icon/favicon): follow the guide's approach —
lock in one style with the first asset, generate everything else to match it,
save under `src/assets/` with descriptive names, and route them through the
centralized import file once it exists.

---

## 4. Pick your stack

UDMS's stack was inherited from an AI-Studio-generated starting point and
then built on directly — not selected via the guide's "ask the AI to compare
three options" exercise. Documented here as a decision record:

| Layer | Choice | Why |
|---|---|---|
| Framework | Vite 6 + React 19 | Fast dev server, no SSR needed for an internal tool, React's ecosystem fits the data-table/dashboard-heavy UI |
| Language | TypeScript 5.8 | Type safety for a complex domain model (`Personnel`, `DistributionRecord`, `SupplyTransfer`, etc. in `src/types.ts`) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first `@theme` tokens) | Utility-first, fast iteration, the project's color tokens live directly in `src/index.css` |
| Animation | `motion` (Framer Motion successor) | Declarative, has `useReducedMotion()` and `AnimatePresence` built in |
| Icons | `lucide-react` | Large, consistent icon set already used throughout |
| Charts | `recharts`, `d3` | `recharts` for the standard bar/radial charts, raw `d3` for the one bespoke rank-vs-uniform chart |
| PDF/export | `jspdf`, `jspdf-autotable`, `html2canvas` | Printable issuance vouchers and department reports |
| State | React Context (`UniformDataContext.tsx`) | The actual pattern used — a single provider holds all domain state and the mutation functions |
| Persistence | `localStorage` only | Deliberate: this is a demo/prototype system, no backend. Seed functions in `supplyChainSeed.ts` and `mockPersonnelAndDistributions.ts` populate it on first load |
| Hosting | Netlify, auto-deploy from `main` | Confirmed via the Netlify dashboard during this session |

**Confirmed NOT part of the real stack**, despite being present in
`package.json`/`.env.example`/`metadata.json` — leftover scaffolding from the
original AI-Studio bootstrap template, never wired up:

- `@google/genai`, `express`, `dotenv` dependencies
- `GEMINI_API_KEY`, `APP_URL` in `.env.example`
- `server.js` reference in the `clean` npm script
- `"majorCapabilities": ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]` in `metadata.json`

Verified by grepping `src/` for every one of these — zero references. See
Stage 7 for removing this dead weight.

**Note (removal, not part of the original stack writeup):** this project
briefly had a `DashboardView.tsx` + `PredictiveShortageForecast.tsx` pair —
a dashboard screen and a shortage-forecasting panel (plain client-side
heuristics + `recharts`, never an LLM call) — but neither was ever imported
by `App.tsx` or reachable from the running app. When the exchange feature
(see Stage 7) was removed, both files broke `tsc --noEmit` (they referenced
the `exchanges` context field and `ExchangeRecord` type directly — TypeScript
type-checks every file in the project regardless of whether anything
imports it). Since they were 100% dead code already, they were deleted
rather than patched to keep broken, unreachable code "alive." If a real
dashboard screen is wanted later, it should be built fresh against the
current data model rather than resurrected from these files.

**State was never Zustand.** If a future stack-advice prompt (per the guide's
template) suggests Zustand, Redux, or anything else for global state, that's
a genuine architectural change to be evaluated deliberately — not something
to silently introduce because a generic guide recommends it.

---

## 5. Setup

Already done:

- Vite project scaffolded, git initialized, pushed to
  `oyunkhishig2024/huvtsas-hangalt`.
- `.gitignore` covers `node_modules/`, `dist/`, `.env*`.
- `.env.example` exists (though its two keys are the dead Gemini scaffolding
  noted above — see Stage 7).
- Tailwind v4 configured via the Vite plugin, tokens defined directly in
  `src/index.css`.
- `npm run lint` is wired to `tsc --noEmit` (no separate ESLint config) —
  this is the project's actual lint/typecheck gate.
- `npm run dev` / `npm run build` / `npm run preview` all work via Vite.

Not yet done (see Stage 7 for the ones worth fixing):

- No `AGENTS.md` existed until this change.
- No centralized `constants/images.ts`.
- `tsconfig.json` does not set `"strict": true` — type-checking is looser
  than the guide recommends.

---

## 6. AGENTS.md

The real, operational file is [`AGENTS.md`](./AGENTS.md) at the repo root.
Per the guide's own advice: **read it before every feature prompt.** It is a
living document — update it as new conventions get established, rather than
treating it as fixed on day one.

---

## 7. Build feature by feature — what's next

These are **candidates for future one-feature-at-a-time prompts**, not
commitments bundled into this change. Each one should still go through its
own `AGENTS.md`-anchored prompt → diff review → test → commit loop,
individually:

1. **Generalize the Анги roster-seeding pattern.** During this session,
   dept-310 (310-р анги) was seeded with a full 200-person roster, a stocked
   warehouse, and realistic issued/cash-equivalent distribution
   records (`mockPersonnelAndDistributions.ts`, `supplyChainSeed.ts`). Every
   other Анги is still an empty shell — zero personnel, zero stock — unless
   someone manually enrolls personnel through the UI. Either generalize the
   procedural generator to run for every department, or build a proper
   bulk-import flow for personnel (there's already a bulk-import pattern for
   uniform catalog items in `BulkImportModal.tsx` to model it on).
2. **Officer-equivalent demo logins at every org level.** `credentials.ts`
   now has a `<code>-ХО` supply-officer login per Анги (added this session),
   which unlocks the `currentRole !== 'Дарга'`-gated actions (Enroll
   Personnel, per-card Edit, per-card Issue). ЗХЖШ and Командлал levels still
   only have their single oversight-role login, so the same actions are
   unreachable at those levels. Mirror the unit-level fix there.
3. **A real in-session role switcher.** Right now the only way to change
   role is to log out and pick a different demo credential. `setSession` is
   already exposed by `UniformDataContext`; a dropdown in `Navbar.tsx` could
   let a tester switch roles without re-authenticating — useful for demos,
   not necessarily for production.
4. **Centralize image imports** through `constants/images.ts`, per the
   guide's asset rule, replacing the current per-component imports.
5. **Remove the dead AI-Studio scaffolding**: `@google/genai`, `express`,
   `dotenv` from `package.json`; the `server.js` reference in the `clean`
   script; the Gemini-related keys in `.env.example`; the
   `SERVER_SIDE_GEMINI_API` capability in `metadata.json`. Confirmed unused —
   safe to remove in one focused cleanup prompt.
6. **Consider `"strict": true`** in `tsconfig.json` once the above are
   stable — will likely surface real (if minor) type gaps worth fixing
   individually rather than all at once.

---

## 8. Test, polish, ship

Adapted from the guide's mobile-specific checklist (TestFlight, Google Play,
EAS Build) to a responsive web deploy:

- [ ] Run the full primary flow in a real browser — not just the dev server
      tab you've had open the whole time. Chrome, Safari, and Firefox at
      minimum.
- [ ] Test responsive breakpoints: mobile width, tablet, and desktop — this
      is a *responsive* web app, so there's no separate "device" build to
      test, just viewport sizes.
- [ ] Test edge cases: empty states (a freshly-reset Анги with zero
      personnel), long Mongolian names overflowing cards, no network
      (this app works fully offline after first load — verify that's still
      true), `localStorage` cleared mid-session.
- [ ] `tsc --noEmit` (the project's `npm run lint`) clean, zero `any`.
- [ ] `npm run build` clean — check the console for new chunk-size warnings
      if dependencies were added.
- [ ] Verify no secrets in the client bundle. Relevant here specifically
      because of the dead `GEMINI_API_KEY` scaffolding — confirm it's either
      removed (Stage 7, item 5) or at minimum never actually read into any
      built bundle.
- [ ] Remove any development-only utilities before considering a batch of
      changes "done" (e.g. a stray test button, `console.log`, or
      debug-only UI left in from building a feature).
- [ ] Review the Netlify deploy preview for the branch/PR, not just
      `localhost`.
- [ ] **Known gotcha, hit during this session:** after a production deploy,
      a browser that already has this site open carries **stale
      `localStorage`** from before the deploy — new seed data (e.g. the
      310-р анги roster) won't appear until the in-app "reset to defaults"
      button is used, or the site is opened in a private/incognito window.
      Always verify a real deploy in an incognito window, not just the tab
      you've been testing in all along.
- [ ] Confirm the production bundle in an incognito window end to end
      before calling a change shipped.

---

## One-page cheat sheet

```
IDEA → DESIGN RESEARCH → VISUALS → STACK → SETUP → AGENTS.md → BUILD → SHIP
```

**Every prompt:**
1. "Read `AGENTS.md` first and follow it strictly."
2. ONE task — one feature, one screen, one fix. Not three.
3. Constraints — what not to break (existing UI, existing business logic,
   the Decree №141 classification rules, the three-tier supply-chain
   semantics).
4. Reference — a design image if the task is visual, or pasted docs if it
   touches an external library.

**Every feature loop:**
```
Prompt → Read diff → Run it in a browser → Verify old features still work
       → Commit on a branch → Push → Ask before merging to main
```

**If something breaks:** one targeted fix prompt. Don't ask the AI to
"improve" or "clean up" otherwise-working code.

**Avoid:**
- Bundling multiple features into one prompt.
- "Build the whole app" / "add the whole roster for every unit" in one shot.
- Repeating project context that belongs in `AGENTS.md`.
- Merging to `main` without the user explicitly confirming it.

**Always:**
- One sentence describing the feature before starting.
- Verify in an actual browser, not just by reading the diff.
- One commit per working feature/fix, with a clear message.
