# CLAUDE.md — MyFit

Guidance for Claude Code working in this repository. Keep it concise; depth
goes to `docs/` (link it only once the file exists) or to the project vault.

## What this is

MyFit is Gonza's personal nutrition tracker: a **PWA** (React 19 + Vite +
TypeScript, Firebase Auth + Firestore, free tier) installed on an iPhone from
Safari. Own private food database per user; no collaborative data. Solo
project, zero cost.

- `prds/MY_FIT.md` — the **why**. North star for every PRD and feature:
  own data, zero cost, runs on the iPhone. **Every feature, PRD or decision
  must state how it honours it** (or why it deviates, as a recorded decision).
- `prds/MPV.md` — the MVP scope (the user calls it "MVP.md"; do not rename).

## Project memory — the vault (mandatory)

Decisions (business / product / technical) and work done live in the Obsidian
vault `/Users/gonza56d/code/personal/myfit-obsidian` (own git repo). Its
`CLAUDE.md` holds the conventions; read it before writing there.

- **Consult** before touching settled work or re-deciding anything:
  `rg -il "<keywords>" /Users/gonza56d/code/personal/myfit-obsidian --glob '!.git' --glob '!.obsidian'`
  and read the notes **before** the code.
- **Write in the same turn**: a decision taken → `Decisions/` note; `git push`
  → `Deliveries/` note; then refresh `Home.md`; then
  `git -C /Users/gonza56d/code/personal/myfit-obsidian add -A && git -C /Users/gonza56d/code/personal/myfit-obsidian commit -m "vault: <what>"`.
  Push the vault only if it has a remote.
- Hooks in `.claude/hooks/` remind after `git push` and print the vault's
  "Now" at session start. Do what they say.

## Commands

```bash
pnpm install                 # deps (pnpm 12, Node >= 22.12)
pnpm dev                     # Vite dev server on the LAN (--host) — open it from the phone too
pnpm emulators               # Firebase Auth + Firestore emulators (JDK 25 via scripts/java-env.sh), data in .emulator-data/
pnpm test                    # Vitest unit tests (src/**/*.test.ts[x]) — domain logic + components
pnpm test:rules              # Firestore security-rules tests against the emulator (tests/rules/)
pnpm lint                    # oxlint + prettier --check
pnpm format                  # prettier --write
pnpm typecheck               # tsc -b
pnpm build                   # tsc -b && vite build → dist/ (PWA: manifest + service worker)
pnpm deploy                  # build + firebase deploy (hosting + rules) — needs a real project in .firebaserc
```

Local dev uses the emulators: `.env.local` (gitignored) has
`VITE_USE_EMULATORS=true` and the `demo-myfit` project id. The real Firebase
project is created by Gonza in the console; its web config goes in
`.env.local` per `.env.example`, and its id in `.firebaserc`.

## Architecture

```
src/
  main.tsx            bootstrap: Firebase init, providers, router
  app/                routes, layout, auth gate
  domain/             PURE TypeScript: types + logic (sections, totals, warnings, days, reports).
                      No React, no Firebase imports. Every rule from the PRD lives here, unit-tested.
  data/               Firebase wiring: firebase.ts (init + emulators), paths, converters,
                      repositories (foods, days, entries, profile) and hooks/ (onSnapshot → state)
  ui/                 theme.css (design tokens), strings.ts (all chrome text), components/
  pages/              one component per route: Login, Day, Foods, FoodEdit, Reports, Settings
firestore.rules       ownership: users/{uid}/** readable/writable only by uid
tests/rules/          rules tests (separate Vitest config, needs the emulator)
```

### Data model (Firestore)

All documents live under `users/{uid}`; **the path segment is the owner**.

| Path | Holds |
|---|---|
| `users/{uid}` | `objectives {kcal, protein}`, `openDayId`, timestamps |
| `users/{uid}/foods/{foodId}` | `kind`, `subkind`, `kindKey` (normalised), `per {amount, unit: g\|ml\|unit}`, `kcal protein fat carbs` for that `per`, `isAlcohol` |
| `users/{uid}/days/{dayId}` | `startedAt`, `endedAt\|null`, `objectives` snapshot, `totals {kcal, alcoholKcal, protein, fat, carbs}`, `entryCount`, `activities[]` |
| `users/{uid}/days/{dayId}/entries/{entryId}` | food snapshot (`foodId kind subkind isAlcohol`), `amount`, `unit`, computed `kcal protein fat carbs`, `eatenAt` |

Rules that are easy to get wrong (each has a decision note in the vault):

- **Entries snapshot the food's macros** at write time; editing a food never
  rewrites history.
- **Day totals are denormalised** on the day doc and maintained with a
  `writeBatch` + `increment(delta)` (atomic, works offline). Never recompute
  totals by hand in the UI; never write an entry outside the batch helper.
- **A day is user-controlled**: it does not end at midnight. At most one open
  day (`openDayId` on the profile). Logging with no open day auto-starts one.
- **Sections are computed on read** from `eatenAt`: a new section starts after
  a gap of ≥ 60 minutes since the *previous entry* (rolling chaining).
- **Alcohol kcal** are counted inside `kcal` *and* in `alcoholKcal`; the UI
  splits the kcal bar into food vs alcohol.
- **Warning**: a food `kind` above 33 % of the day's **kcal objective** gets a
  subtle marker. Nothing in the app alarms, nags or moralises.
- **Foods are unique by (kind, subkind)** per user, compared normalised
  (`normaliseKind` on both). The form refuses a duplicate and names the
  existing food; nothing is deduplicated silently.
- **No composite indexes**: at most one `orderBy` field per query (plus
  `limit`). Sort small per-user lists on the client in `src/domain/`. The
  emulator does not enforce indexes, so a two-field order only fails in prod.
- **Surface listener errors**: every `Loadable` consumer renders `error`
  (`S.common.error`) before treating `data` as empty.

## Conventions

- TypeScript strict; no `any`. Domain logic is pure and tested; UI components
  stay thin. Firebase calls only in `src/data/`.
- Styling: vanilla CSS with tokens in `src/ui/theme.css` (purple dark theme;
  green = good, red = bad, a fixed accent for alcohol). No UI framework, no
  Tailwind. CSS modules for component styles.
- All user-facing text goes through `src/ui/strings.ts` (English).
- Mobile first: design for a 390 px-wide phone in standalone mode; respect
  safe areas (`env(safe-area-inset-*)`); tap targets ≥ 44 px.
- Keep the bundle small and the Firestore reads cheap: a day view is one
  listener on the day doc + one on its entries; reports read day docs only.
- Git: work on `master`, Conventional Commits (`feat:`, `fix:`, `chore:`,
  `docs:`, `test:`), push when a slice works (tests green, app runs). Before
  pushing: `pnpm lint && pnpm test && pnpm build`.
- Never commit `.env.local`, emulator data, or Firebase config secrets.

## Working with Gonza

- Material decisions (data model, auth, UX rules, new dependencies) are
  discussed first with options + a recommendation, then recorded in the vault.
- Concise replies; lead with the result.
