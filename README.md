# BridgeLab

A local-first web app that teaches C++ and Rust to experienced C developers through **concept-first Q&A, code-reading snippets, review/design/incident labs, model-answer comparison, spaced review, stratified mock loops, and evidence-based readiness gates**.

No backend, no accounts, no analytics. All progress stays in the browser's `localStorage` and can be exported or imported as JSON.

---

## Quick start

Requires Node.js 22+ and npm. CI builds with Node 24.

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

Nine phases, **113 cards** in **31 concept families**, **5 short practice drills**, and **22 labs**, plus a dedicated **Code-reading Playbook**. Every card starts with the **problem** it addresses, asks **one focused question in a senior-engineer voice**, and sits at an ordered **step** in a category that builds toward a solution. The RAII family is the reference ladder: it starts with the C memory bug, asks how C++ and Rust solve it, then takes one simple step at a time through the mechanisms. Major concepts list **alternative implementations** with the case where each fits and its trade-off. Earlier seed cards are concept-first; newer staff-track cards add code reading, diagnostics (`debug`), prediction, design, incident, and behavioral work. Every card ties back to a C mental model and carries a short, focused code example. Code needed to pose the question (code reading, diagnostics, prediction) appears in the prompt; illustrative examples appear with the revealed answer, in the active C++ or Rust language.

| Phase | Name | Weeks | Cards | Drills | Labs |
| --- | --- | --- | ---: | ---: | ---: |
| 0 | Orientation | 1–2 | 8 | 0 | 3 |
| 1 | Program model | 3–4 | 9 | 0 | 2 |
| 2 | Values & lifetimes | 4–5 | 29 | 5 | 3 |
| 3 | Abstraction & errors | 4–5 | 14 | 0 | 3 |
| 4 | Generics & compile time | 4–5 | 9 | 0 | 2 |
| 5 | Low-level & performance | 3–4 | 11 | 0 | 2 |
| 6 | Concurrency & async | 4–5 | 11 | 0 | 2 |
| 7 | Build, packages & FFI | 3–4 | 10 | 0 | 3 |
| 8 | Reading & interviews | 6–8 | 12 | 0 | 2 |
| **Total** | | | **113** | **5** | **22** |

Current breakdown:

- **Concept families:** 31 categories, each with a shared `problem` statement. The **RAII** family is the full build-up exemplar: 15 ordered cards that start with the risk of manual allocation in C, ask how C++ and Rust remove that risk, then step through RAII, early returns and exceptions, destruction order, Rule of Five/Zero, ownership APIs, shared cycles, fallible cleanup, Rust ownership and `Drop`, drop order, panics, and the double-free debug case. The **Shared ownership and graph-shaped data** family is the first complete family pack: 4 ordered cards on ownership edges, `Rc<RefCell<T>>`, re-entrant borrow panics, and arena graphs, plus 5 short drills and a synthesis lab.
- **Cards by track:** 39 C++, 39 Rust, 35 shared.
- **Card types:** 50 concept, 7 contrast, 5 predict, 12 code reading, 12 review, 3 interview, 13 debug, 9 design, 1 incident, 1 behavioral.
- **Levels (explicit on every card):** L1 6, L2 24, L3 57, L4 26.
- **Drills:** 5 short practice items in the shared-graphs family, one each of trace, predict, debug, choose, and write. Drills are smaller than labs and link back to the concept card they practice.
- **Labs:** 17 Code Labs (9 reading, 8 review) + 5 Build Labs; by track 10 C++, 9 Rust, 3 shared. Every phase has at least 2 labs.
- **Explicit metadata:** all 113 cards, 5 drills, and 22 labs expose `level`, `competency`, `scope`, `artifact`, `rubric`, and `staffSignal`; 33 cards also list alternative `solutions`. The 55 legacy cards and 11 legacy labs are backfilled in `content/legacy-meta.ts`, and all original card prompts are reframed in `content/reframe.ts`.
- **Role overlays:** `broad`, `systems` (backend/systems), `embedded` (embedded/low-level), `gamedev` (game/graphics/HPC). Overlays now weight mock selection and role-depth evidence.

A staff-ready card starts with a **problem clarification** (the situation or failure that motivates the concept), asks **one focused question**, and may include a code snippet. The model answer explains the concept and why it solves the problem; where a concept has several reasonable implementations, `solutions` lists each approach, when to use it, and its trade-off. Cards also carry a C contrast, a rubric split into **must-hit points** and **red flags**, a review checklist, follow-up questions (the sub-questions that are deliberately not bundled into the prompt), version/standard metadata when relevant, and references. Labs add a realistic code or build snippet, a scenario, optional hints, a model analysis, a rubric, and a review checklist.

Target pacing in the app is independent of real time: the copy is tuned for a 6–8 hour/week learner, while the Review queue enforces a configurable daily new-card limit (default 10).

---

## Features

### Dashboard (`/`)

- First run (or any store without a saved mode) opens a **learning mode chooser**: C++ mode or Rust mode. The choice is saved locally, and other routes redirect to `/` until a mode is chosen.
- A mode is a view lens, not a separate progress store: C++ mode shows C++ plus shared bridge material; Rust mode shows Rust plus shared bridge material. Progress and schedules stay shared across both modes.
- **Mode switch** in the dashboard hero, sidebar, and mobile top bar changes the lens at any time. Out-of-mode detail routes redirect or show a switch prompt, and invalid Learn filters are dropped.
- Hero progress ring for concepts solid (last grade Good/Easy) within the active mode's concept bank.
- Stats: introduced, confident, reviews today vs. daily new-card goal, study streak.
- "Up next" card from the queue with new/due counts, labs due for another pass, and next scheduled review.
- Phase-by-phase mastery bars and curriculum timeline.
- **Evidence gates** replacing the old single readiness number: concept knowledge, code reading & review, build/debug, L3/L4 scope, role overlay depth, and staff-loop simulations. A gate with zero attempts reads **Evidence missing**, not failed or 0% weak.
- Competency coverage showing "No evidence yet" separately from weak coverage, scored only over touched concepts.
- 14-day activity chart and study rhythm summary.
- Quick links to Practice Drills, Code Lab, Build Lab, Mock Interview, the reading Playbook, and current role overlays with weighted-prompt counts.

The gates are an explicit local study signal, not a hiring prediction.

### Learn (`/learn`, `/learn/:cardId`)

- Concepts are grouped by phase and then by **concept family**, with each family's shared problem shown above its cards. Cards within a family appear in build-up order (`Step 1`, `Step 2`, …).
- Search across titles, problems, questions, answers, tags, phase names, family titles, tracks, levels, competencies, and code snippets.
- Track chips offer only the active language and Shared (never the other language); phase, **concept family**, question type, level (L1–L4), and study status filters operate on the mode-filtered bank.
- Filter state lives in the URL query string, so views can be bookmarked/shared (including `/learn?family=raii`). Switching mode keeps valid filters and drops tracks or families that are no longer in the lens.
- Card detail flow: read the merged **problem and question** brief with an optional code sample, **recall an answer in your mind before reveal**, reveal the model answer, compare alternative implementations, then self-grade with **Hard**, **Good**, or **Easy** buttons. A previous/next question pager and study footer stay visible before reveal; opening an out-of-mode card shows which mode it belongs to and a one-click switch.
- A **build-up path** shows every sibling question in the family that belongs to the active mode, in order, marks the current step, and the Next action follows the family sequence before moving on.
- Grade preview shows the next scheduled interval before/while saving.
- Level, competency, scope, type, and standard badges make the depth of each question visible.
- Follow-up questions and references encourage deeper reading.

### Roadmap (`/roadmap`, `/roadmap/lessons/:lessonId`)

- Two complete engineering roadmaps: **C++ (12 modules)** and **Rust (11 modules)**, with prerequisites, objectives, topics, exercises, mini-projects, interview questions, and exit skills for every module. The current mode lens shows its track; comparison rows stay available in both modes.
- Explicit **six teaching levels** used by structured lessons: explain like I am 10, professional engineering, math and CS foundations, practical coding, interview preparation, and real-world engineering.
- Four-stage study path (C++ foundations → Rust depth → alternating advanced topics → proof of readiness) plus a C++/Rust comparison table.
- Manual module progress stored locally in `ProgressStore.roadmap`: `introduced`, `understood`, `needsRevision`, `exercisesDone`, `projectDone`, and `interviewReady`, with per-module evidence progress. These are study notes; mastery still requires evidence from cards, labs, and mocks.
- Structured lesson detail pages render Markdown sections with code blocks, exercises, and module navigation. The first lesson is C++ Module 1 Lesson 1: values, types, initialization, and integer representation, including Rust comparisons and exercises.
- Roadmap and lesson content is validated by `npm run validate` (module counts, unique IDs, references, six lesson sections, and required fields).

### Playbook (`/playbook`)

- A reusable **six-question reading pass** for unfamiliar snippets: contract, ownership/lifetime, copy/move/borrow/alias, failure paths, build/runtime context, and verification.
- The active language lens (C++ or Rust) plus the shared bridge lens and the self-check list, with worked snippets and explicit callouts for release-only, CI-only, and FFI bugs. Switching mode swaps the language lens.
- Self-check list for what “understanding a snippet” means, plus direct links into reading cards, debug cards, predict cards, Code Lab, Build Lab, and Mock loops.
- Frames the goal explicitly: concepts first, syntax second, and the ability to read any C++ or Rust code snippet, diagnostic, or build failure.

### Review (`/review`)

- Builds a session queue from the active mode's concept bank: due reviews sorted by due time, then new cards up to the remaining daily allowance. The daily new-card allowance and next-due estimate are scoped to the mode; switching modes restarts the session cleanly.
- Separate "Practice ahead · 5 cards" mode for extra reps without changing the schedule (until graded).
- Recall-before-reveal: recall key points in your mind, reveal the model answer, then grade.
- Session summary with accuracy, grade distribution, and next due date.
- Shows an empty state with the next scheduled review when nothing is due.

### Practice Drills (`/drills`, `/drills/:drillId`)

Short, focused reps that sit between concept cards and labs. Each drill isolates one failure mode: predict output, trace ownership, debug a panic or leak, choose a design, or rewrite a small module.

- List and counts are scoped to the active mode, grouped by concept family, with mode-valid track and drill-kind filters.
- Recall an answer in your mind before reveal, open hints if stuck, then reveal the model answer.
- Reveal links back to the related concept card, references, and self-grade.
- Drill attempts use the same compact spaced-review schedule as labs; due drills show on the list, dashboard, and sidebar badge for the active mode.
- The first pack includes five Rust-mode drills for shared ownership and graph-shaped data; C++ mode shows an empty state pointing to the Rust pack.

### Code Lab (`/labs/code`, `/labs/code/:labId`)

17 reading/review scenarios including dangling views, `RefCell` borrow panics, slicing and dispatch, exception-safety invariants, `Rc`/`Weak` cycles, data races, holding a `MutexGuard` across `.await`, ABI symbol reading, view-lifetime review, generic constraint diagnostics, an unsound safe iterator, C++/Rust diagnostic triage, closure `FnMut` bounds, module privacy, generic comparison bounds, strict-aliasing review, and the shared-task DAG that combines a re-entrant `RefCell` borrow with a strong `Rc` cycle.

- Read the scenario and code, optionally open hints. Lab lists, counts, and next-lab navigation are scoped to the active mode; out-of-mode links show the owning mode with a one-click switch.
- Recall your reasoning in your mind before revealing the model analysis.
- Reveal model analysis, references, and self-grade each attempt.
- Retry attempts are tracked; lab attempts are scheduled for another pass. Re-attempting is encouraged.

### Build Lab (`/labs/build`, `/labs/build/:labId`)

Five build/contract diagnosis scenarios: missing target source/linker failure, CMake `PRIVATE` vs. `PUBLIC` usage requirements, Cargo feature gating, FFI/ABI layout issues, and CI-only/release-only build triage. Same recall → reveal → self-grade workflow as Code Lab.

### Mock Interview (`/mock`)

- Two formats:
  - **Quick drill** — 5, 8, or 12 prompts stratified round-robin across levels and weighted toward selected role overlays.
  - **Staff loop** — 8 blueprinted prompts covering semantics/prediction, unfamiliar code reading, senior review, performance/low-level, concurrency/async, build/ABI/FFI, design/incident, and staff-scope/communication, preferring role-relevant prompts and never repeating one.
- Configure focus from options scoped to the active mode: `<Mode> mode`, `<Language> only`, or Shared bridge, drawing from the combined pool of that mode's concept cards and labs.
- Sessions save `learningMode` and `focus`. Recent mock history and pool counts are filtered to the active mode; legacy sessions without `learningMode` are attributed only when their focus exactly matches the mode (or is Shared).
- Timed session with a sticky timer/progress bar, recall before reveal, model-answer comparison, self-grade, and optional early finish (only answered questions are saved).
- Quality score uses weights `Again=0`, `Hard=0.5`, `Good=0.85`, `Easy=1`. Results are labelled as a quick drill or staff-loop simulation, **not** "interview-ready".
- Debrief lists every answer with its grade pill and model answer; low-confidence answers open by default.
- Recent mock history shows format, focus, question count, time, score, and relative date. Completed staff loops (6+ prompts, 70%+ quality) feed the staff-loop evidence gate.

### Settings (`/settings`)

- Learning mode: C++ mode / Rust mode, also available from the dashboard hero, sidebar, and mobile top bar.
- Theme: System / Dark / Light (`data-theme` on `<html>`, with `color-scheme` set).
- Daily new-card limit: 5 / 10 / 15 / 20.
- Role-overlay checkboxes for interview emphasis.
- Local data summary, export JSON download, import JSON (version 1) with confirmation, and reset-all with confirmation.
- Privacy notes and danger zone.

### Local-first storage

- Storage key: `bridgelab.progress.v1` (`STORAGE_KEY` in `src/lib/progress.ts`).
- Export format: `{ "version": 1, "cards": {...}, "cardAnswers": {...}, "drills": {...}, "labs": {...}, "roadmap": {...}, "sessions": [...], "settings": {...} }`.
- Data is sanitized on load/import: invalid fields fall back to safe defaults and unknown IDs are ignored by the UI. Older stores without `roadmap` load with `roadmap: {}`; roadmap module progress is sanitized field by field. Legacy saved answer drafts are still preserved and capped at 20,000 characters; `settings.mode` is optional and defaults to `null` (first-run chooser), and mock `mode`/`learningMode` are optional for older sessions. Existing progress is preserved when a mode is chosen or reset.
- Changes sync across tabs via the browser `storage` event (reloading the store).

---

## Scheduling, stats, and scoring

The scheduler is a compact SM-2-style algorithm in `src/lib/progress.ts`:

- Grades: `0 Again` (legacy data), `1 Hard`, `2 Good`, `3 Easy`; the UI offers **Hard**, **Good**, and **Easy**.
- **Again (0):** ~10 minute interval, repetitions reset to 0, ease −0.2, lapse count increases.
- **Hard (1):** 0.5 day for new/short intervals, otherwise previous interval × 1.2 (capped at 3650 days), ease −0.12.
- **Good (2):** 1 day for new cards, 3 days after the first repetition, otherwise previous interval × ease; ease unchanged.
- **Easy (3):** 3 days for new cards, 2 days after a short interval, otherwise previous interval × ease × 1.3; ease +0.15.
- Ease is clamped to `[1.3, 3.0]`, intervals to 3650 days. History keeps the most recent 100 review events per card.
- A "confident" card is one whose last grade was Good or Easy. "Mastered" requires confident plus at least 2 successful repetitions.
- Daily new-card allowance = `dailyNewLimit − cards whose first review event is today` (minimum 0). Practice-ahead bypasses the limit and does not persist until graded.
- Streak counts consecutive local calendar days with any activity (card review, lab attempt, or mock session), allowing the streak to remain alive if today's activity hasn't happened yet but yesterday was active.
- Lab attempts are cumulative; the latest grade and any legacy saved notes are preserved.
- Labs use their own compact spaced schedule: Again ~10 minutes, Hard ~0.5–1.1× previous, Good 1 day then 3 days then ~2×, Easy 2 days then ~2.6× (capped at 365 days). Due labs surface on the dashboard and lab list; legacy `notes` are preserved. Drills use the same compact schedule and cap at 120 days.
- Legacy card answer drafts in `cardAnswers` are retained for backward-compatible storage but are no longer captured before reveal.
- Evidence gates (`src/lib/readiness.ts`) combine retained cards, solved labs, L3/L4 items, selected role overlays, and staff-loop sessions. A gate with no evidence is `missing`, not zero-quality.

---

## Project structure

```text
.
├── content/
│   ├── curriculum.ts         # 9 phases, 4 role overlays, phasesById
│   ├── format.ts             # md() template joiner
│   ├── cards-foundations.ts  # 27 cards, phases 0–3 (legacy seed; metadata backfilled)
│   ├── cards-advanced.ts     # 12 cards, phases 4–5 (legacy seed; metadata backfilled)
│   ├── cards-systems.ts      # 16 cards, phases 6–8 (legacy seed; metadata backfilled)
│   ├── cards-staff.ts        # 32 leveled code-reading/review/design/incident/staff cards
│   ├── cards-debug.ts        # 12 diagnostic/debug cards across C++, Rust, and shared
│   ├── cards-raii.ts         # 10 RAII ladder cards, including the new C-risk and Rust-ownership gates
│   ├── cards-shared-graphs.ts # 4-card shared ownership / graph pack
│   ├── drills-shared-graphs.ts # 5 short drills for the shared-graphs family
│   ├── labs-shared-graphs.ts # synthesis review lab for the shared-graphs family
│   ├── families.ts           # 31 concept families: shared problem + summary per category
│   ├── reframe.ts            # reviewed problem/single-question pass for original cards
│   ├── card-code-examples.ts # short answer code for track-specific cards
│   ├── shared-code-examples.ts # mode-specific C++/Rust answer code for shared cards
│   ├── legacy-meta.ts        # explicit metadata/rubrics for 55 legacy cards + 11 legacy labs
│   ├── labs.ts               # 7 original code reading/review labs
│   ├── buildLabs.ts          # 4 original build/diagnostic labs
│   ├── labs-staff.ts         # 5 additional leveled review/build/incident labs
│   ├── labs-gaps.ts          # 5 reading/review labs closing phase 0/1/4/5 breadth gaps
│   └── index.ts              # merges legacy metadata + reframes; cards, drills, labs, phases, roles, families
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
│   │   ├── Layout.tsx        # sidebar, mobile drawer, topbar, theme/mode switches, first-run gate
│   │   ├── ModeSwitch.tsx    # persistent C++/Rust lens switch + route/filter cleanup
│   │   ├── ui.tsx            # badges (track/type/level/competency/scope), progress, self-grade, empty state
│   │   ├── Markdown.tsx      # Markdown + InlineMarkdown renderers
│   │   ├── CodeBlock.tsx     # code sample with copy button
│   │   └── CardContent.tsx   # CardPrompt, CardAnswer
│   ├── context/
│   │   └── ProgressContext.tsx
│   ├── lib/
│   │   ├── progress.ts       # persistence, scheduler, lab/drill schedule, mode-aware queues, stats, export
│   │   ├── mode.ts           # learning modes, track membership, session attribution
│   │   ├── readiness.ts      # evidence gates
│   │   ├── roles.ts          # transparent role-overlay relevance
│   │   └── ui.ts             # labels, inferred level/competency, grades, shuffle, quality score
│   └── pages/
│       ├── Dashboard.tsx
│       ├── Learn.tsx
│       ├── CardDetail.tsx
│       ├── Playbook.tsx      # code-reading method, lenses, and practice routes
│       ├── Review.tsx
│       ├── Drills.tsx        # DrillListPage + DrillDetailPage
│       ├── Labs.tsx          # LabListPage + LabDetailPage (kind="code"|"build")
│       ├── Mock.tsx
│       └── Settings.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Routes:

- `/` — first-run learning-mode chooser (`settings.mode === null`), then Dashboard for the active mode
- `/learn` — mode-filtered concept bank with filters
- `/learn/:cardId` — card detail
- `/playbook` — code-reading method and practice routes
- `/review` — spaced review session
- `/drills` and `/drills/:drillId` — Practice Drills
- `/labs/code` and `/labs/code/:labId` — Code Lab
- `/labs/build` and `/labs/build/:labId` — Build Lab
- `/mock` — Mock Interview setup/session/debrief
- `/settings` — Settings
- `*` — in-app not-found state

Until a learning mode is chosen, non-home routes redirect to `/`. Detail routes for items outside the active mode stay reachable with an explanation and a switch button.

---

## Adding content

Content is plain typed TypeScript data. Markdown strings are rendered with `react-markdown` + `remark-gfm`; raw HTML is not enabled.

Learning modes are derived from each item's `track`: `track: 'cpp'` appears only in C++ mode, `track: 'rust'` only in Rust mode, and `track: 'shared'` in both. Family and lab lists derive their visible contents from item tracks, not from a family's `track` field, so mixed families still show only in-mode cards.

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
    problem: 'The concrete situation or failure that makes the question worth asking.',
    question: 'Exactly one focused question, in Markdown.',
    code: {                      // optional
      language: 'cpp',           // cpp | rust | c | cmake | toml | bash | text
      content: `int main() {}`,
      caption: 'Optional caption',
    },
    answer: md('Model answer in **Markdown**.', '', 'More detail…'),
    solutions: [                 // optional: alternative designs for the same problem
      { approach: 'Compose standard owning members', useWhen: 'Members already own the resources', tradeoff: 'Adds indirection' },
      { approach: 'Hand-written wrapper', useWhen: 'The type is the resource boundary', tradeoff: 'Every special member must be implemented and tested' },
    ],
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
    familyId: 'raii',            // must exist in content/families.ts
    step: 3,                     // positive, unique build-up position within the family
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
- **One question per card.** State the problem in `problem`, then ask a single question in `question`. If you have a second question, either add a sibling card at the next `step` in the same family or put it in `followUps`; do not join questions with “and what/why/how” (the validator warns on bundled prompts).
- **Write like a senior engineer talking to a teammate.** Open with a concrete situation, then ask one short conversational question. Prefer “Why does this C++ copy suddenly double-free?” over exam wording such as “What are the implications of user-declared destructors for implicit special-member generation?”
- **Ask about language features and usage, not design philosophy.** Name the specific features and subfeatures a learner must understand—for example `std::move` and value categories, `allocator` strategies, `memory_order` values, Cargo feature unification, or `Pin`/`Unpin`—and ask how they behave, interact, or are used. Avoid abstract prompts such as “What does an abstraction really mean?”
- **Build up within a family, one simple step at a time.** A family carries one shared `problem`; its cards start from a simple concrete failure, then each card answers one question and makes the next question obvious. The RAII family is the reference ladder: C allocation risk → how C++/Rust remove it → RAII → early return/exception cleanup → destruction order → copying → Rule of Zero → ownership APIs → shared cycles → fallible cleanup → Rust ownership → `Drop` → drop order → panic → double-free debug. Add a new family to `content/families.ts` when the category has a distinct problem, and split a family when it stops reading as one ladder.
- **Show the alternatives.** When a concept has several legitimate implementations, use `solutions` to name each approach, the situation where it fits, and its trade-off rather than presenting one design as universal.
- Use triple-backtick fences for multi-line code blocks inside Markdown; the validator checks that fences are balanced.
- Reference URLs must be `http(s)`.
- Give new cards explicit `level`, `competency`, `scope`, `artifact`, `rubric`, `staffSignal`, `familyId`, `step`, and `standard`. `problem` and `question` are required on every card, and every card should include a short code example: use `code` only when the snippet is needed to ask the question, otherwise put the illustrative snippet in `answerCode`. Shared cards must supply both `cpp` and `rust` variants. The legacy seed gets its reviewed problem/single-question framing from `content/reframe.ts` and answer examples from `content/card-code-examples.ts`; new content should declare these fields directly.

### Adding a lab

- **Code-reading/review lab:** append to `codeLabs` in `content/labs.ts`, `content/labs-staff.ts`, or `content/labs-gaps.ts` and export it through `content/index.ts`. Set `kind: 'reading'` or `kind: 'review'` and include a `code` sample. The lab is required to have a code sample.
- **Build lab:** append to `buildLabs` in `content/buildLabs.ts` or `content/labs-staff.ts` with `kind: 'build'`. A code/build snippet is strongly recommended (validator warns if missing).

Core fields: `id`, `phase`, `track`, `kind`, `title`, `scenario`, `prompt` (Markdown), `modelAnswer` (Markdown), `tags`, `minutes`; plus `level`, `competency`, `scope`, `artifact`, `rubric`, `staffSignal`, `familyId`, and `standard` on every lab in the current bank. Legacy seed labs get their explicit metadata backfilled from `content/legacy-meta.ts`; new labs should declare these fields directly so they appear with level/competency badges and rubric self-checks.

### Adding a drill

Add a `Drill` object in a `content/drills-*.ts` module and export it from `content/index.ts`. Drills are shorter than labs (typically 5–12 minutes) and focus on one mechanism.

Required fields: `id`, `phase`, `track`, `kind` (`predict` | `debug` | `choose` | `trace` | `write`), `title`, `problem`, `prompt`, `answer`, `tags`, `minutes`, `difficulty`, `level`, `competency`, `scope`, `artifact`, `familyId`, `rubric`, `staffSignal`, and `standard`. Optional: `code`, `hints`, `checklist`, `references`, `cardId` (links back to a concept card in the same family). Drills use the same `id` namespace as cards and labs, so IDs must not collide.

### Adding a phase or role overlay

- Update `phases` in `content/curriculum.ts` (IDs must stay sequential starting at 0).
- Add phase color tokens `--ph-N` and a `.phase-N` class in `src/styles.css` if adding phases beyond 8.
- Role overlays are in `roles` in `content/curriculum.ts`; the union type lives in `src/types.ts`, and Settings renders all roles automatically. Keep `ROLE_IDS` in the validator and the sanitizer's allowed roles in `src/lib/progress.ts` in sync.

### Validation

Run `npm run validate` after any content change. It checks:

- unique kebab-case card/lab IDs, valid phase/track/type/kind/level/competency/scope/artifact/difficulty/language values;
- required card fields, including a non-empty `problem`, one focused `question`, a `familyId`, and a positive integer `step`;
- concept families: unique IDs, valid phase/track, non-empty title/problem/summary, every family used by at least one card, and no duplicate `step` within a family;
- warnings when a `question` looks bundled (multiple question marks, a second question sentence, or a coordinated “, and what/why/how…” clause);
- `solutions` shape (`approach`, `useWhen`, `tradeoff`), with a warning for fewer than two entries;
- required fields, non-empty lists, unique list entries;
- valid `http(s)` reference URLs;
- balanced triple-backtick fences in Markdown fields;
- every phase has cards and at least 2 labs; every track is covered; reading/review labs contain code; lab list exports match `kind`;
- staff-type cards (`debug`, `design`, `incident`, `behavioral`) and L3/L4 items define a rubric, staff signal, and standard;
- every card and lab exposes explicit `level`, `competency`, `scope`, `artifact`, and `rubric` (legacy seed items merge their metadata from `content/legacy-meta.ts`);
- coverage summaries by level, type, competency, phase, and track, plus warnings for phases with too few labs or missing L3/L4 C++/Rust coverage.

Current warnings are only scale signals: the bank is 109/600 cards and 21/55 labs toward the staff-ready target. All phase lab-coverage, `debug`-type, phase-0 L3/L4, explicit-metadata, family/step, and bundled-question warnings are resolved. Validation exits 0 with warnings; errors exit non-zero.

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

The current 109 cards / 21 labs cover every phase, both language tracks, `debug` cards, explicit metadata/rubrics across the whole bank, and 30 concept families. Every prompt has been rewritten in a direct senior-engineer voice with one focused question. The RAII family now demonstrates the target build-up shape end to end: C manual-allocation risk → how C++/Rust remove it → RAII → early returns and exceptions → destruction order → Rule of Five/Zero → ownership APIs → shared cycles → fallible cleanup → Rust ownership → `Drop` → drop order → panics → double-free debug. Many other families still have one or two cards with follow-ups rather than a fully split sequence, so the next content pass should apply the RAII ladder pattern to the remaining major concepts. It is still far short of a complete interview-prep corpus.

**Target: 600–800 cards and 35–55 labs.**

1. **Expand the bank to 600–800 cards**, prioritising:
   - Splitting the remaining multi-concept questions into build-up families (the RAII family in `content/cards-raii.ts` is the reference pattern), especially move semantics, borrowing/lifetimes, error models, dynamic dispatch, memory model, and build systems.
   - More L1–L2 `predict` and diagnostic-reading families that climb toward senior-level diagnosis and staff design.
   - Realistic multi-file C++ and Rust snippets, build transcripts, and sanitizer/Miri reports rather than only single-function examples.
   - Interview-style "explain the trade-off" and "what would you check first?" cards, and more shared C++ ↔ Rust contrast cards.
   - Additional code-reading and debug cards tied to real compiler/tooling versions as language rules evolve.
2. **Deepen lab coverage and make it executable**: every phase now has at least 2 labs, but the bank needs more reading/review/build scenarios across phases and C++/Rust/shared tracks (target 35–55 overall):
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
- Code Lab recall + reveal + grade, Build Lab reveal + grade.
- 5-question Mock Interview end-to-end with debrief and saved session history.
- Settings theme switch (dark/light), daily limit change, reset, export download, and import restore.
- Mobile drawer open/close and route scroll reset.
- Fresh-tab console check with no runtime errors; `npm run validate` and `npm run build` both pass.

Additional checks for the leveled/staff pass (to run in a browser):

- Reveal flow resets cleanly across card/review navigation and reload, with no pre-reveal text capture.
- Learn level filter works with existing track/phase/type/status/search filters.
- Dashboard evidence gates show “Evidence missing” for zero-evidence gates and update after solving a lab or completing a staff loop.
- Mock setup switches between quick drill and the 8-slot staff loop, saves `mode`, and shows blueprint slot labels in session and history.
- Lab review scheduling surfaces due labs on the dashboard and lab list.
- Playbook route, sidebar entry, practice-route links, and responsive layout at narrow/wide viewports.
- New debug cards and gap labs render level/competency badges, rubrics, and references correctly.
- Learn groups cards by phase and concept family, shows the family problem, orders cards by step, and filters by family (`/learn?family=raii`).
- Card detail shows the merged problem/question brief, alternative implementations when present, family context, previous/next question pager, and study footer visible before reveal; the redundant Next concept button is removed.
- RAII family renders all 15 steps in order across phases 2, 3, and 8 with no duplicate or missing step, starting from the C manual-allocation risk.
