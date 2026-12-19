# BridgeLab

A local-first web app that teaches C++ and Rust to experienced C developers through **concept-first Q&A, code-reading snippets, review/design/incident labs, rubric-based self-checks, spaced review, stratified mock loops, and evidence-based readiness gates**.

No backend, no accounts, no analytics. All progress stays in the browser's `localStorage` and can be exported or imported as JSON.

---

## Quick start

Requires Node.js 20+ and npm.

```bash
npm install      # install dependencies (already installed if node_modules exists)
npm run dev      # start Vite dev server at http://localhost:5173
npm run validate # validate content integrity, metadata, and coverage
npm run build    # typecheck (tsc --noEmit) and build production assets into dist/
npm run preview  # serve the production build locally
```

The app uses `HashRouter`, so the production build works on any static host without URL-rewrite rules.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR on port 5173 |
| `npm run build` | `tsc --noEmit` followed by `vite build` |
| `npm run preview` | Preview the built `dist/` |
| `npm run validate` | Runs `scripts/validate-content.ts` with `tsx` |

---

The curriculum covers

Nine phases, **87 cards**, and **16 labs**. Earlier seed cards are concept-first; newer staff-track cards add code reading, prediction, design, incident, and behavioral work. Every card ties back to a C mental model, and the emphasis is on **understanding the concept and reading any code snippet**, not memorizing syntax.

| Phase | Name | Weeks | Cards | Labs |
| --- | --- | --- | ---: | ---: |
| 0 | Orientation | 1–2 | 7 | 1 |
| 1 | Program model | 3–4 | 9 | 1 |
| 2 | Values & lifetimes | 4–5 | 12 | 2 |
| 3 | Abstraction & errors | 4–5 | 13 | 3 |
| 4 | Generics & compile time | 4–5 | 9 | 1 |
| 5 | Low-level & performance | 3–4 | 9 | 1 |
| 6 | Concurrency & async | 4–5 | 9 | 2 |
| 7 | Build, packages & FFI | 3–4 | 9 | 3 |
| 8 | Reading & interviews | 6–8 | 10 | 2 |
| **Total** | | | **87** | **16** |

Current breakdown:

- **Cards by track:** 28 C++, 27 Rust, 32 shared.
- **Card types:** 38 concept, 7 contrast, 5 predict, 12 code reading, 12 review, 3 interview, 8 design, 1 incident, 1 behavioral. (`debug` is supported and currently absorbed into review/design cards and labs.)
- **Levels (inferred for 55 legacy cards, explicit for 32 staff cards):** L1 3, L2 16, L3 46, L4 22.
- **Labs:** 11 Code Labs (5 reading, 6 review) + 5 Build Labs; by track 8 C++, 5 Rust, 3 shared.
- **Explicit metadata:** 32 new cards carry `level`, `competency`, `scope`, `artifact`, `rubric`, `staffSignal`, `familyId`, and `standard`; the 55 legacy cards still use inferred levels/competencies.
- **Role overlays:** `broad`, `systems` (backend/systems), `embedded` (embedded/low-level), `gamedev` (game/graphics/HPC). Overlays now weight mock selection and role-depth evidence.

A staff-ready card contains a conceptual question, an optional code snippet, a model answer, a C contrast, a rubric split into **must-hit points** and **red flags**, a review checklist, follow-up questions, version/standard metadata when relevant, and references. Labs add a realistic code or build snippet, a scenario, optional hints, a model analysis, a rubric, and a review checklist.

Target pacing in the app is independent of real time: the copy is tuned for a 6–8 hour/week learner, while the Review queue enforces a configurable daily new-card limit (default 10).

---

## Features

### Dashboard (`/`)

- Hero progress ring for concepts solid (last grade Good/Easy).
- Stats: introduced, confident, reviews today vs. daily new-card goal, study streak.
- "Up next" card from the queue with new/due counts, labs due for another pass, and next scheduled review.
- Phase-by-phase mastery bars and curriculum timeline.
- **Evidence gates** replacing the old single readiness number: concept knowledge, code reading & review, build/debug, L3/L4 scope, role overlay depth, and staff-loop simulations. A gate with zero attempts reads **Evidence missing**, not failed or 0% weak.
- Competency coverage showing "No evidence yet" separately from weak coverage, scored only over touched concepts.
- 14-day activity chart and study rhythm summary.
- Quick links to Code Lab, Build Lab, Mock Interview, and current role overlays with weighted-prompt counts.

The gates are an explicit local study signal, not a hiring prediction.

### Learn (`/learn`, `/learn/:cardId`)

- Search across titles, questions, answers, tags, phase names, tracks, levels, competencies, and code snippets.
- Filters for track, phase, question type, level (L1–L4), and study status (new, learning, confident, due now).
- Filter state lives in the URL query string, so views can be bookmarked/shared.
- Card detail flow: read the question and optional code sample, **write or say an answer before reveal** (saved locally as a draft), reveal the model answer, self-check rubric must-hits/red flags, then self-grade with `0`–`3` or buttons.
- Grade preview shows the next scheduled interval before/while saving.
- Level, competency, scope, type, and standard badges make the depth of each question visible.
- Follow-up questions and references encourage deeper reading.

### Review (`/review`)

- Builds a session queue: due reviews sorted by due time, then new cards up to the remaining daily allowance.
- Separate "Practice ahead · 5 cards" mode for extra reps without changing the schedule (until graded).
- Recall-before-reveal capture: write key points from memory, save a draft, reveal the model answer and rubric, then grade.
- Keyboard workflow: `Space`/`Enter` reveals, `0`–`3` grades and advances.
- Session summary with accuracy, grade distribution, and next due date.
- Shows an empty state with the next scheduled review when nothing is due.

### Code Lab (`/labs/code`, `/labs/code/:labId`)

11 review-oriented scenarios including dangling views, `RefCell` borrow panics, slicing and dispatch, exception-safety invariants, `Rc`/`Weak` cycles, data races, holding a `MutexGuard` across `.await`, ABI symbol reading, view-lifetime review, generic constraint diagnostics, and an unsound safe iterator.

- Read the scenario and code, optionally open hints.
- Write analysis notes locally before/while revealing (saved on blur and reveal).
- Reveal model analysis, rubric must-hits/red flags, checklist, references, and self-grade each attempt.
- Retry attempts are tracked; lab attempts are scheduled for another pass. Re-attempting is encouraged.

### Build Lab (`/labs/build`, `/labs/build/:labId`)

Five build/contract diagnosis scenarios: missing target source/linker failure, CMake `PRIVATE` vs. `PUBLIC` usage requirements, Cargo feature gating, FFI/ABI layout issues, and CI-only build triage. Same notes → reveal → rubric → self-grade workflow as Code Lab.

### Mock Interview (`/mock`)

- Two formats:
  - **Quick drill** — 5, 8, or 12 prompts stratified round-robin across levels and weighted toward selected role overlays.
  - **Staff loop** — 8 blueprinted prompts covering semantics/prediction, unfamiliar code reading, senior review, performance/low-level, concurrency/async, build/ABI/FFI, design/incident, and staff-scope/communication, preferring role-relevant prompts and never repeating one.
- Configure focus (Mixed, C++, Rust, Shared) from the combined pool of concept cards and labs.
- Timed session with a sticky timer/progress bar, per-question notes, reveal, rubric self-check, self-grade, and optional early finish (only answered questions are saved).
- Quality score uses weights `Again=0`, `Hard=0.5`, `Good=0.85`, `Easy=1`. Results are labelled as a quick drill or staff-loop simulation, **not** "interview-ready".
- Debrief lists every answer with notes, grade pill, and model answer; low-confidence answers open by default.
- Recent mock history shows format, focus, question count, time, score, and relative date. Completed staff loops (6+ prompts, 70%+ quality) feed the staff-loop evidence gate.

### Settings (`/settings`)

- Theme: System / Dark / Light (`data-theme` on `<html>`, with `color-scheme` set).
- Daily new-card limit: 5 / 10 / 15 / 20.
- Role-overlay checkboxes for interview emphasis.
- Local data summary, export JSON download, import JSON (version 1) with confirmation, and reset-all with confirmation.
- Privacy notes and danger zone.

### Local-first storage

- Storage key: `bridgelab.progress.v1` (`STORAGE_KEY` in `src/lib/progress.ts`).
- Export format: `{ "version": 1, "cards": {...}, "cardAnswers": {...}, "labs": {...}, "sessions": [...], "settings": {...} }`.
- Data is sanitized on load/import: invalid fields fall back to safe defaults and unknown IDs are ignored by the UI. Saved answer drafts are capped at 20,000 characters; mock `mode` is optional for older sessions.
- Changes sync across tabs via the browser `storage` event (reloading the store).

---

## Scheduling, stats, and scoring

The scheduler is a compact SM-2-style algorithm in `src/lib/progress.ts`:

- Grades: `0 Again`, `1 Hard`, `2 Good`, `3 Easy`.
- **Again (0):** ~10 minute interval, repetitions reset to 0, ease −0.2, lapse count increases.
- **Hard (1):** 0.5 day for new/short intervals, otherwise previous interval × 1.2 (capped at 3650 days), ease −0.12.
- **Good (2):** 1 day for new cards, 3 days after the first repetition, otherwise previous interval × ease; ease unchanged.
- **Easy (3):** 3 days for new cards, 2 days after a short interval, otherwise previous interval × ease × 1.3; ease +0.15.
- Ease is clamped to `[1.3, 3.0]`, intervals to 3650 days. History keeps the most recent 100 review events per card.
- A "confident" card is one whose last grade was Good or Easy. "Mastered" requires confident plus at least 2 successful repetitions.
- Daily new-card allowance = `dailyNewLimit − cards whose first review event is today` (minimum 0). Practice-ahead bypasses the limit and does not persist until graded.
- Streak counts consecutive local calendar days with any activity (card review, lab attempt, or mock session), allowing the streak to remain alive if today's activity hasn't happened yet but yesterday was active.
- Lab attempts are cumulative; the latest grade and notes are shown. Lab notes can be saved before any attempt (`attempts: 0`).
- Labs use their own compact spaced schedule: Again ~10 minutes, Hard ~0.5–1.1× previous, Good 1 day then 3 days then ~2×, Easy 2 days then ~2.6× (capped at 365 days). Due labs surface on the dashboard and lab list; same-lab `notes` are preserved.
- Card answer drafts are stored per card in `cardAnswers` and restored when reopening Learn or Review.
- Evidence gates (`src/lib/readiness.ts`) combine retained cards, solved labs, L3/L4 items, selected role overlays, and staff-loop sessions. A gate with no evidence is `missing`, not zero-quality.

---

## Project structure

```text
.
├── content/
│   ├── curriculum.ts         # 9 phases, 4 role overlays, phasesById
│   ├── format.ts             # md() template joiner
│   ├── cards-foundations.ts  # 27 cards, phases 0–3 (legacy metadata inferred)
│   ├── cards-advanced.ts     # 12 cards, phases 4–5 (legacy metadata inferred)
│   ├── cards-systems.ts      # 16 cards, phases 6–8 (legacy metadata inferred)
│   ├── cards-staff.ts        # 32 leveled code-reading/review/design/incident/staff cards
│   ├── labs.ts               # 7 original code reading/review labs
│   ├── buildLabs.ts          # 4 original build/diagnostic labs
│   ├── labs-staff.ts         # 5 additional leveled review/build/incident labs
│   └── index.ts              # cards, labs, allCodeLabs, allBuildLabs, phases, roles
├── scripts/
│   └── validate-content.ts   # integrity + metadata/rubric/coverage checks
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx              # React root
│   ├── App.tsx               # HashRouter route table
│   ├── styles.css            # tokens, components, responsive rules
│   ├── types.ts              # all content/progress types
│   ├── components/
│   │   ├── Layout.tsx        # sidebar, mobile drawer, topbar, theme toggle
│   │   ├── ui.tsx            # badges (track/type/level/competency/scope), progress, self-grade, empty state
│   │   ├── Markdown.tsx      # Markdown + InlineMarkdown renderers
│   │   ├── CodeBlock.tsx     # code sample with copy button
│   │   ├── CardContent.tsx   # CardPrompt, CardAnswer
│   │   └── AnswerCapture.tsx # draft answer capture + rubric self-check/staff signal
│   ├── context/
│   │   └── ProgressContext.tsx
│   ├── lib/
│   │   ├── progress.ts       # persistence, scheduler, lab schedule, queues, stats, export
│   │   ├── readiness.ts      # evidence gates
│   │   ├── roles.ts          # transparent role-overlay relevance
│   │   └── ui.ts             # labels, inferred level/competency, grades, shuffle, quality score
│   └── pages/
│       ├── Dashboard.tsx
│       ├── Learn.tsx
│       ├── CardDetail.tsx
│       ├── Review.tsx
│       ├── Labs.tsx          # LabListPage + LabDetailPage (kind="code"|"build")
│       ├── Mock.tsx
│       └── Settings.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Routes:

- `/` — Dashboard
- `/learn` — concept bank with filters
- `/learn/:cardId` — card detail
- `/review` — spaced review session
- `/labs/code` and `/labs/code/:labId` — Code Lab
- `/labs/build` and `/labs/build/:labId` — Build Lab
- `/mock` — Mock Interview setup/session/debrief
- `/settings` — Settings
- `*` — in-app not-found state

---

## Adding content

Content is plain typed TypeScript data. Markdown strings are rendered with `react-markdown` + `remark-gfm`; raw HTML is not enabled.

### Adding a concept card

Add a `Card` object to the relevant file under `content/` (or create a new module and export it from `content/index.ts`):

```ts
import type { Card } from '../src/types';
import { md } from './format';

export const myCards: Card[] = [
  {
    id: 'unique-kebab-case-id',
    phase: 2,                    // 0–8, must exist in curriculum.ts
    track: 'cpp',                // 'cpp' | 'rust' | 'shared'
    type: 'concept',             // concept | contrast | predict | reading | review | interview | debug | design | incident | behavioral
    title: 'A question-shaped title',
    question: 'The conceptual question, in Markdown.',
    code: {                      // optional
      language: 'cpp',           // cpp | rust | c | cmake | toml | bash | text
      content: `int main() {}`,
      caption: 'Optional caption',
    },
    answer: md('Model answer in **Markdown**.', '', 'More detail…'),
    cContrast: 'How this maps back to C.',
    checklist: ['What to check in review'],
    followUps: ['How does this fail at the boundary?'],
    references: [{ label: 'cppreference: …', url: 'https://en.cppreference.com/…' }],
    tags: ['lifetimes', 'review'],
    difficulty: 2,               // 1 | 2 | 3 | 4 (legacy display fallback)
    minutes: 8,
    // Staff-ready metadata (required for debug/design/incident/behavioral and L3/L4 items):
    level: 3,                    // 1 Foundation | 2 Working | 3 Senior | 4 Staff
    competency: 'ownership-lifetimes',
    scope: 'module',             // snippet | module | service | org
    artifact: 'diff',            // answer | code | diff | command | design | story | trace
    familyId: 'unified-concept-family',
    standard: 'C++17/20',        // version/toolchain context
    rubric: {
      mustHit: ['Names the rule', 'Explains why it exists', 'Gives a failure mode or fix'],
      redFlags: ['Recites syntax without the lifetime contract'],
    },
    staffSignal: ['Reasons about invariants beyond the compiler rule'],
  },
];
```

Guidelines:

- IDs must be unique, lowercase kebab-case.
- Use inline Markdown (backticks, emphasis, links) freely in titles, questions, answers, checklists, follow-ups, hints, and scenarios. The UI renders titles and list items with `InlineMarkdown` so literal backticks don't leak into the page.
- Keep answers conceptual: explain the rule, why it exists, failure modes, and the C contrast rather than listing syntax.
- Use triple-backtick fences for multi-line code blocks inside Markdown; the validator checks that fences are balanced.
- Reference URLs must be `http(s)`.
- Give new cards explicit `level`, `competency`, `scope`, `artifact`, `rubric`, `staffSignal`, `familyId`, and `standard`. Keep one family across levels where possible (L1 recall → L2 trace/read → L3 diagnose/review/design → L4 ambiguity/migration/incident).

### Adding a lab

- **Code-reading/review lab:** append to `codeLabs` in `content/labs.ts` or `content/labs-staff.ts` and export it through `content/index.ts`. Set `kind: 'reading'` or `kind: 'review'` and include a `code` sample. The lab is required to have a code sample.
- **Build lab:** append to `buildLabs` in `content/buildLabs.ts` or `content/labs-staff.ts` with `kind: 'build'`. A code/build snippet is strongly recommended (validator warns if missing).

Core fields: `id`, `phase`, `track`, `kind`, `title`, `scenario`, `prompt` (Markdown), `modelAnswer` (Markdown), `tags`, `minutes`; optional `code`, `hints`, `checklist`, `references`, plus optional `level`, `competency`, `scope`, `artifact`, `rubric`, `staffSignal`, `familyId`, and `standard` for staff-ready labs. Staff labs in `content/labs-staff.ts` include these metadata fields so labs appear with level/competency badges and rubric self-checks.

### Adding a phase or role overlay

- Update `phases` in `content/curriculum.ts` (IDs must stay sequential starting at 0).
- Add phase color tokens `--ph-N` and a `.phase-N` class in `src/styles.css` if adding phases beyond 8.
- Role overlays are in `roles` in `content/curriculum.ts`; the union type lives in `src/types.ts`, and Settings renders all roles automatically. Keep `ROLE_IDS` in the validator and the sanitizer's allowed roles in `src/lib/progress.ts` in sync.

### Validation

Run `npm run validate` after any content change. It checks:

- unique kebab-case card/lab IDs, valid phase/track/type/kind/level/competency/scope/artifact/difficulty/language values;
- required fields, non-empty lists, unique list entries;
- valid `http(s)` reference URLs;
- balanced triple-backtick fences in Markdown fields;
- every phase has cards; every track is covered; reading/review labs contain code; lab list exports match `kind`;
- staff-type cards (`debug`, `design`, `incident`, `behavioral`) and L3/L4 items define a rubric, staff signal, and standard;
- coverage summaries by level, type, and competency, plus warnings for phases with too few labs or missing L3/L4 C++/Rust coverage.

Current warnings are intentional authoring signals, not failures: four phases have only one lab, `debug` cards are not yet separated, phase 0 has no L3/L4 C++/Rust item, 55 legacy cards still use inferred metadata, and the bank is still 87/600 cards and 16/55 labs toward the staff-ready target. Validation exits 0 with warnings; errors exit non-zero.

Not yet automated: compiling/running every snippet under pinned toolchains, expected-failure diagnostic matching, runnable lab tests/reference patches, expert calibration, and item analytics. Those remain roadmap items below.

---

## Deploying to GitHub Pages

The app is a static Vite build using `HashRouter`, so it works on GitHub Pages without server-side routing rewrites.

1. **Relative asset base:** `vite.config.ts` sets `base: './'`. Assets and the favicon resolve correctly whether the site is served from `https://<user>.github.io/<repo>/` or a custom domain. If you prefer an explicit base, use `base: '/<repo-name>/'` instead.
2. **Push to GitHub:**
   ```bash
   git init -b main
   git add .
   git commit -m "Initial BridgeLab implementation"
   # Create an empty public repo named bridgelab on github.com first, then:
   git remote add origin https://github.com/<user>/bridgelab.git
   git push -u origin main
   ```
   Or, if you have the GitHub CLI installed: `gh repo create bridgelab --public --source=. --remote=origin --push`.
3. **Enable Pages via Actions:** The workflow in `.github/workflows/deploy.yml` runs `npm ci`, `npm run validate`, `npm run build`, and deploys `dist/` using GitHub's official Pages actions. In the repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. **Wait for the workflow:** The `Deploy to GitHub Pages` action runs on pushes to `main`. The site URL appears in the workflow's deploy step and under **Settings → Pages**.
5. **Optional custom domain:** Add the domain under **Settings → Pages → Custom domain**, and place the same domain in `public/CNAME` (Vite copies it into `dist/`).

Notes:

- The repository must be public for free GitHub Pages, or you need a plan that includes Pages for private repositories.
- `npm run build && npm run preview` locally approximates the production site before pushing.
- JSON progress exports include only browser data; moving to another device/browser requires importing the exported file.
- If you switch away from `HashRouter` to `BrowserRouter`, you will need a GitHub Pages SPA fallback (for example, copying `index.html` to `404.html`); the current hash routes need no fallback.

---

## Roadmap: from pilot bank to full curriculum

The current 87 cards / 16 labs cover every phase and every core topic area (including ownership, generics, UB/unsafe, concurrency/async, CMake/Cargo, dependencies, cross-compilation tools, FFI, plus staff-level review, design, incident, and behavioral prompts). That is a meaningful expansion of the original pilot, but still far short of a complete interview-prep corpus.

**Target: 600–800 cards and 35–50 labs.**

1. **Expand the bank to 600–800 cards**, prioritising:
   - `predict` and `debug` cards (the `debug` type is supported by the schema/UI but has no dedicated cards yet; diagnostics currently sit under `review`/`design` and build labs).
   - More code-reading and review cards at L2–L3, plus per-level families that climb from recall to diagnosis to staff design.
   - Realistic multi-file C++ and Rust snippets, not just single-function examples.
   - Interview-style "explain the trade-off" and "what would you check first?" cards.
   - More `shared` contrast cards tying C++ and Rust mechanisms together.
   - Explicit `level`, `competency`, `scope`, `artifact`, `rubric`, `staffSignal`, `familyId`, and `standard` on the 55 legacy cards, which still rely on inferred metadata.
2. **Fill remaining lab coverage and depth**: phases 0, 1, 4, and 5 currently have only one lab each; phase 0 has no L3/L4 C++/Rust item. Add at least 2–5 labs per phase (target 35–50 overall):
   - CMake install/export and cross-compilation builds; Cargo workspaces, build scripts, feature unification; FFI and ABI boundaries.
   - Templates/concepts/lifetime error diagnosis, allocator/Pin/UB reviews, async cancellation and concurrency reviews.
   - Runnable lab tests and reference patches so learners can execute checks rather than only self-grade.
3. **Deepen role overlays.** Overlays now weight mock selection and role-depth evidence gates for systems/backend, embedded/low-level, and game/graphics/HPC while keeping the universal core. Next steps: overlay-specific Learn recommendations, debrief prompts, and transparent explanations of why a prompt was selected.
4. **Content authoring ergonomics.** Consider splitting cards into smaller per-phase files, adding content lint tests to CI, and previewing authoring via a dev-only content browser.
5. **App hardening.** Add route-level code splitting to shrink the single JS chunk, expand keyboard shortcuts to labs and mocks, add PWA/offline caching, add scheduled review reminders (still local), and version export migrations if the progress schema changes.
6. **Accessibility and polish.** Continue responsive testing at narrow/wide viewports, keyboard-only flows, reduced-motion preferences, and contrast checks for both themes.
7. **Content quality research.** Expert calibration of rubric must-hits/red flags, compiling/running every snippet under pinned toolchains, expected-failure diagnostic matching, and item analytics.

---

## Design and technical notes

- **Stack:** Vite 6, React 19, TypeScript 5.7, React Router 7 (`HashRouter`), `react-markdown` + `remark-gfm`, `lucide-react`.
- **Styling:** one `styles.css` with CSS custom properties for dark/light themes (`:root` / `:root[data-theme="light"]`), phase accent colors, reusable panel/badge/button/progress/markdown/code-block classes, and responsive breakpoints at 1160px, 980px, 760px, and 520px.
- **Theme:** stored in settings; `ProgressContext` applies `data-theme` (resolving `system` via `prefers-color-scheme`) and `color-scheme`.
- **Compatibility:** modern evergreen browsers; uses `color-mix()` and CSS custom properties.
- **No network calls** are made by the app; reference links open externally in a new tab.

### Manual verification checklist

The app was smoke-tested in a Chromium browser across:

- Dashboard rendering and progress stats after seeding activity.
- Learn filters/search, card reveal + grade persistence in `localStorage`.
- Review keyboard reveal/grade flow and queue advancement.
- Code Lab notes save + reveal + grade, Build Lab reveal + grade.
- 5-question Mock Interview end-to-end with debrief and saved session history.
- Settings theme switch (dark/light), daily limit change, reset, export download, and import restore.
- Mobile drawer open/close and route scroll reset.
- Fresh-tab console check with no runtime errors; `npm run validate` and `npm run build` both pass.

Additional checks for the leveled/staff pass (to run in a browser):

- New answer drafts persist across card/review navigation and reload, without overwriting active typing.
- Rubric checklists reset when moving to a different card or lab and show hit counts and staff signals.
- Learn level filter works with existing track/phase/type/status/search filters.
- Dashboard evidence gates show “Evidence missing” for zero-evidence gates and update after solving a lab or completing a staff loop.
- Mock setup switches between quick drill and the 8-slot staff loop, saves `mode`, and shows blueprint slot labels in session and history.
- Lab review scheduling surfaces due labs on the dashboard and lab list.
