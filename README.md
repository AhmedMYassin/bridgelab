# BridgeLab

A local-first web app that teaches C++ and Rust to experienced C developers through **roadmap-driven question practice, code-reading snippets, review/design/incident labs, spaced review, mock interviews, and evidence-based readiness gates**.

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

## Curriculum at a glance

The Learn question bank is **generated from the roadmap**, not authored as a separate set of concept cards. Every C++ and Rust roadmap module contributes all of its `interviewQuestions` and `exercises` prompts, plus the module summary, objectives, topics, and exit skills as reference context after reveal.

- **Roadmap modules:** 12 C++ + 11 Rust = **23 modules**.
- **Generated Learn questions:** **138** total: **69 interview questions** and **69 exercises**.
  - C++ mode: **72** questions across 12 modules.
  - Rust mode: **66** questions across 11 modules.
- **Structured lessons:** 1 lesson (C++ Module 1 Lesson 1: values, types, initialization, and integer representation), with six teaching-level sections and exercise groups.
- **Phases:** 9 curriculum phases used by labs and drills.
- **Labs:** **22** labs: 17 Code Labs (9 reading, 8 review) + 5 Build Labs.
- **Drills:** **5** short practice drills in the shared-graphs topic family (predict, trace, debug, choose, write).
- **Role overlays:** `broad`, `systems` (backend/systems), `embedded` (embedded/low-level), `gamedev` (game/graphics/HPC). Overlays weight mock selection and role-depth evidence gates.

Learning modes are a lens, not separate progress stores:

- **C++ mode** shows C++ roadmap questions plus C++ and shared labs/drills.
- **Rust mode** shows Rust roadmap questions plus Rust and shared labs/drills.
- C++ mode never shows Rust code or Rust-only material, and vice versa.
- Progress and schedules stay shared across modes; switching modes keeps valid filters and drops invalid module filters or detail routes.

The legacy 113-card concept bank has been removed. Legacy card progress keys from older exports are still parsed, sanitized, and preserved in the export shape, but they are ignored by every screen and statistic because current progress is keyed by the generated roadmap-question IDs.

Target pacing in the app is independent of real time: the copy is tuned for a 6–8 hour/week learner, while Review enforces a configurable daily new-question limit (default 10).

---

## Features

### Dashboard (`/`)

- First run (or any store without a saved mode) opens a **learning mode chooser**: C++ mode or Rust mode. The choice is saved locally, and other routes redirect to `/` until a mode is chosen.
- Mode switch in the dashboard hero, sidebar, and mobile top bar changes the lens at any time. Out-of-mode detail routes redirect or show a switch prompt; invalid Learn module filters are dropped.
- Hero progress ring for roadmap questions solid (last grade Good/Easy) within the active mode, plus introduced, confident, and mastered counts.
- Stats: questions introduced, confident (Good+), reviews today vs. daily new-question goal, study streak.
- "Up next" question from the queue with new/due counts, labs due for another pass, drills due for a rep, and next scheduled review.
- Module-by-module mastery bars for the active mode's roadmap modules, linking into filtered Learn views.
- **Evidence gates** replacing the old single readiness number: question knowledge, code reading & review, build/debug, L3/L4 scope, role overlay depth, and staff-loop simulations. A gate with zero attempts reads **Evidence missing**, not failed or 0%.
- Competency coverage showing "No evidence yet" separately from weak coverage, scored only over touched roadmap questions.
- 14-day activity chart and study rhythm summary (legacy removed question IDs are excluded).
- Quick links to Practice Drills, Code Lab, Build Lab, Mock Interview, the reading Playbook, and current role overlays with weighted-prompt counts.

The gates are an explicit local study signal, not a hiring prediction.

### Learn (`/learn`, `/learn/:questionId`)

- Questions are grouped by **roadmap module**, with module number, title, summary, and question count.
- Filters:
  - search across prompts, module titles/summaries/topics, reference context, and tags;
  - question kind: interview questions or exercises;
  - roadmap module;
  - study status: new, learning, confident, or due now.
- Filter state lives in the URL query string, so views can be bookmarked/shared (for example `/learn?module=<module-id>&kind=interview`). Switching modes keeps valid filters and drops a module that belongs to the other track.
- Question detail flow: read the module summary and prompt, **recall an answer before reveal**, reveal the **reference context** (module objectives, topics, and exit skills), then self-grade with **Hard**, **Good**, or **Easy**.
- Previous/next pager walks through all questions in the same module and stays visible before reveal.
- Opening an out-of-mode question shows which mode it belongs to and a one-click switch; progress and schedules remain intact.
- Level, competency, scope, question-type, difficulty, and time badges make each prompt's depth visible.

### Roadmap (`/roadmap`, `/roadmap/lessons/:lessonId`)

- Two complete engineering roadmaps: **C++ (12 modules)** and **Rust (11 modules)**, with prerequisites, objectives, topics, exercises, mini-projects, interview questions, and exit skills for every module.
- Explicit **six teaching levels** used by structured lessons: explain like I am 10, professional engineering, math and CS foundations, practical coding, interview preparation, and real-world engineering.
- Four-stage study path (C++ foundations → Rust depth → alternating advanced topics → proof of readiness) plus a C++/Rust comparison table.
- Manual module progress stored locally in `ProgressStore.roadmap`: `introduced`, `understood`, `needsRevision`, `exercisesDone`, `projectDone`, and `interviewReady`, with per-module evidence progress. These are study notes; mastery still requires evidence from roadmap questions, labs, and mocks.
- Structured lesson detail pages render Markdown sections with code blocks, exercises, and module navigation.
- Roadmap and lesson content is validated by `npm run validate` (module counts, unique IDs, references, six lesson sections, and required fields).

### Playbook (`/playbook`)

- A reusable **six-question reading pass** for unfamiliar snippets: contract, ownership/lifetime, copy/move/borrow/alias, failure paths, build/runtime context, and verification.
- The active language lens (C++ or Rust) plus the shared bridge lens and self-check list, with worked snippets and explicit callouts for release-only, CI-only, and FFI bugs. Switching mode swaps the language lens.
- Self-check list for what “understanding a snippet” means, plus direct links into roadmap interview questions, roadmap exercises, roadmap modules, Code Lab, Build Lab, and Mock loops.
- Frames the goal explicitly: concepts first, syntax second, and the ability to read any C++ or Rust code snippet, diagnostic, or build failure.

### Review (`/review`)

- Builds a session queue from the active mode's roadmap questions: due reviews sorted by due time, then new questions up to the remaining daily allowance. The daily allowance and next-due estimate are scoped to the mode; switching modes restarts the session cleanly.
- Separate "Practice ahead · 5 questions" mode for extra reps without changing the schedule (until graded).
- Recall-before-reveal: recall key points in your mind, reveal the module reference context, then grade.
- Session summary with accuracy, grade distribution, and next due date.
- Shows an empty state with the next scheduled review when nothing is due.

### Practice Drills (`/drills`, `/drills/:drillId`)

Short, focused reps that sit between roadmap questions and labs. Each drill isolates one failure mode: predict output, trace ownership, debug a panic or leak, choose a design, or rewrite a small module.

- List and counts are scoped to the active mode, grouped by topic family, with mode-valid track and drill-kind filters.
- Recall an answer in your mind before reveal, open hints if stuck, then reveal the answer.
- Reveal shows references and self-grade; drills no longer link to removed concept cards.
- Drill attempts use the same compact spaced-review schedule as labs; due drills show on the list, dashboard, and sidebar badge for the active mode.
- The current pack has five Rust-mode drills for shared ownership and graph-shaped data; C++ mode shows an empty state pointing to the Rust pack.

### Code Lab (`/labs/code`, `/labs/code/:labId`)

17 reading/review scenarios including dangling views, `RefCell` borrow panics, slicing and dispatch, exception-safety invariants, `Rc`/`Weak` cycles, data races, holding a `MutexGuard` across `.await`, ABI symbol reading, view-lifetime review, generic constraint diagnostics, an unsound safe iterator, C++/Rust diagnostic triage, closure `FnMut` bounds, module privacy, generic comparison bounds, strict-aliasing review, and the shared-task DAG that combines a re-entrant `RefCell` borrow with a strong `Rc` cycle.

- Read the scenario and code, optionally open hints. Lab lists, counts, and next-lab navigation are scoped to the active mode; out-of-mode links show the owning mode with a one-click switch.
- Recall your reasoning in your mind before revealing the model analysis.
- Reveal model analysis, references, and self-grade each attempt.
- Retry attempts are tracked; lab attempts are scheduled for another pass.

### Build Lab (`/labs/build`, `/labs/build/:labId`)

Five build/contract diagnosis scenarios: missing target source/linker failure, CMake `PRIVATE` vs. `PUBLIC` usage requirements, Cargo feature gating, FFI/ABI layout issues, and CI-only/release-only build triage. Same recall → reveal → self-grade workflow as Code Lab.

### Mock Interview (`/mock`)

- Two formats:
  - **Quick drill** — 5, 8, or 12 prompts stratified round-robin across levels and weighted toward selected role overlays.
  - **Staff loop** — 8 blueprinted prompts covering semantics/prediction, unfamiliar code reading, senior review, performance/low-level, concurrency/async, build/ABI/FFI, design/incident, and staff-scope/communication, preferring role-relevant prompts and never repeating one.
- Configure focus from options scoped to the active mode: `<Mode> mode`, `<Language> only`, or Shared bridge, drawing from the combined pool of that mode's roadmap questions and labs.
- Blueprint matching uses roadmap `questionKind`, competency, tags, and level plus lab kind/level/staff signals—there are no legacy card types.
- Sessions save `learningMode` and `focus`. Recent mock history and pool counts are filtered to the active mode; legacy sessions without `learningMode` are attributed only when their focus exactly matches the mode (or is Shared).
- Timed session with a sticky timer/progress bar, recall before reveal, reference-context/model-analysis comparison, self-grade, and optional early finish (only answered questions are saved).
- Quality score uses weights `Again=0`, `Hard=0.5`, `Good=0.85`, `Easy=1`. Results are labelled as a quick drill or staff-loop simulation, **not** "interview-ready".
- Debrief lists every answer with its grade pill and revealed context/analysis; low-confidence answers open by default.
- Recent mock history shows format, focus, question count, time, score, and relative date. Completed staff loops (6+ prompts, 70%+ quality) feed the staff-loop evidence gate.

### Settings (`/settings`)

- Learning mode: C++ mode or Rust mode, also available from the dashboard hero, sidebar, and mobile top bar.
- Theme: System / Dark / Light (`data-theme` on `<html>`, with `color-scheme` set).
- Daily new-question limit: 5 / 10 / 15 / 20.
- Role-overlay checkboxes for interview emphasis.
- Local data summary (active-mode roadmap questions introduced, question review events for current questions, labs attempted, mock sessions), export JSON download, import JSON (version 1) with confirmation, and reset-all with confirmation.
- Privacy notes and danger zone.

### Local-first storage

- Storage key: `bridgelab.progress.v1` (`STORAGE_KEY` in `src/lib/progress.ts`).
- Export format: `{ "version": 1, "cards": {...}, "cardAnswers": {...}, "drills": {...}, "labs": {...}, "roadmap": {...}, "sessions": [...], "settings": {...} }`.
- The `cards` map keeps its historical field name for export compatibility, but current entries are keyed by generated roadmap-question IDs. Older legacy card IDs may remain in that map after load/import; they are sanitized, preserved for lossless-compatible export, and ignored by Learn, Review, Dashboard, Settings, and readiness.
- Data is sanitized on load/import: invalid fields fall back to safe defaults and unknown IDs are ignored by the UI. Older stores without `roadmap` load with `roadmap: {}`; roadmap module progress is sanitized field by field. Legacy saved answer drafts in `cardAnswers` are still preserved and capped at 20,000 characters; `settings.mode` is optional and defaults to `null` (first-run chooser), and mock `mode`/`learningMode` are optional for older sessions. Existing progress is preserved when a mode is chosen or reset.
- Changes sync across tabs via the browser `storage` event (reloading the store).

---

## Scheduling, stats, and scoring

The scheduler is a compact SM-2-style algorithm in `src/lib/progress.ts`:

- Grades: `0 Again` (legacy data), `1 Hard`, `2 Good`, `3 Easy`; the UI offers **Hard**, **Good**, and **Easy**.
- **Again (0):** ~10 minute interval, repetitions reset to 0, ease −0.2, lapse count increases.
- **Hard (1):** 0.5 day for new/short intervals, otherwise previous interval × 1.2 (capped at 3650 days), ease −0.12.
- **Good (2):** 1 day for new questions, 3 days after the first repetition, otherwise previous interval × ease; ease unchanged.
- **Easy (3):** 3 days for new questions, 2 days after a short interval, otherwise previous interval × ease × 1.3; ease +0.15.
- Ease is clamped to `[1.3, 3.0]`, intervals to 3650 days. History keeps the most recent 100 review events per question.
- A "confident" question is one whose last grade was Good or Easy. "Mastered" requires confident plus at least 2 successful repetitions.
- Daily new-question allowance = `dailyNewLimit − current roadmap questions whose first review event is today` (minimum 0). Practice-ahead bypasses the limit and does not persist until graded.
- Streak counts consecutive local calendar days with any activity (current roadmap-question review, lab attempt, drill attempt, or mock session), allowing the streak to remain alive if today's activity hasn't happened yet but yesterday was active. Legacy removed card IDs do not count.
- Lab attempts are cumulative; the latest grade and any legacy saved notes are preserved.
- Labs use their own compact spaced schedule: Again ~10 minutes, Hard ~0.5–1.1× previous, Good 1 day then 3 days then ~2×, Easy 2 days then ~2.6× (capped at 365 days). Due labs surface on the dashboard and lab list; legacy `notes` are preserved. Drills use the same compact schedule and cap at 120 days.
- Legacy card answer drafts in `cardAnswers` are retained for backward-compatible storage but are no longer captured before reveal.
- Evidence gates (`src/lib/readiness.ts`) combine retained roadmap questions, solved labs, L3/L4 items, selected role overlays, and staff-loop sessions. A gate with no evidence is `missing`, not zero-quality.

---

## Project structure

```text
.
├── content/
│   ├── curriculum.ts          # 9 phases and 4 role overlays
│   ├── format.ts              # md() template joiner
│   ├── roadmap.ts             # C++/Rust roadmap modules, comparison rows, stages, teaching levels
│   ├── roadmap-questions.ts   # generates Learn questions from module interviewQuestions + exercises
│   ├── lessons.ts             # structured roadmap lessons
│   ├── drills-shared-graphs.ts # 5 short drills for the shared-graphs topic family
│   ├── labs-shared-graphs.ts  # synthesis review lab for the shared-graphs family
│   ├── families.ts            # topic family metadata used to group drills/labs
│   ├── lab-meta.ts            # explicit metadata/rubrics for original seed labs
│   ├── labs.ts                # original code reading/review labs
│   ├── buildLabs.ts           # original build/diagnostic labs
│   ├── labs-staff.ts          # additional leveled review/build/incident labs
│   ├── labs-gaps.ts           # reading/review labs closing phase 0/1/4/5 breadth gaps
│   └── index.ts               # merges lab metadata; exports questions, drills, labs, roadmap, lessons
├── scripts/
│   └── validate-content.ts    # integrity + metadata/rubric/coverage checks
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx               # React root
│   ├── App.tsx                # HashRouter route table
│   ├── styles.css             # tokens, components, responsive rules
│   ├── types.ts               # all content/progress types
│   ├── components/
│   │   ├── Layout.tsx         # sidebar, mobile drawer, topbar, theme/mode switches, first-run gate
│   │   ├── ModeSwitch.tsx     # persistent C++/Rust lens switch + route/filter cleanup
│   │   ├── ui.tsx             # badges (track/level/competency/scope), progress, self-grade, empty state
│   │   ├── Markdown.tsx       # Markdown + InlineMarkdown renderers
│   │   ├── CodeBlock.tsx      # code sample with copy button
│   │   └── QuestionContent.tsx # QuestionPrompt, QuestionContext
│   ├── context/
│   │   └── ProgressContext.tsx
│   ├── lib/
│   │   ├── progress.ts        # persistence, scheduler, lab/drill schedule, mode-aware queues, stats, export
│   │   ├── mode.ts            # learning modes, track membership, session attribution
│   │   ├── readiness.ts       # evidence gates
│   │   ├── roles.ts           # transparent role-overlay relevance
│   │   └── ui.ts              # labels, level/competency helpers, grades, shuffle, quality score
│   └── pages/
│       ├── Dashboard.tsx
│       ├── Learn.tsx
│       ├── QuestionDetail.tsx
│       ├── Playbook.tsx       # code-reading method, lenses, and practice routes
│       ├── Review.tsx
│       ├── Drills.tsx         # DrillListPage + DrillDetailPage
│       ├── Labs.tsx           # LabListPage + LabDetailPage (kind="code"|"build")
│       ├── Mock.tsx
│       ├── Roadmap.tsx        # Roadmap + LessonDetail
│       └── Settings.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Routes:

- `/` — first-run learning-mode chooser (`settings.mode === null`), then Dashboard for the active mode
- `/learn` — roadmap question bank grouped by module, with filters
- `/learn/:questionId` — roadmap question detail
- `/roadmap` and `/roadmap/lessons/:lessonId` — roadmap overview and structured lessons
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

### Adding or editing roadmap questions

There is no separate Learn card file. Edit `interviewQuestions` or `exercises` on a module in `content/roadmap.ts` (or add a module and update the expected module count in `scripts/validate-content.ts` if the curriculum expands).

`content/roadmap-questions.ts` generates one Learn question per prompt:

- stable ID: `<module-id>-interview-<n>` or `<module-id>-exercise-<n>`;
- `moduleId` and `questionKind` (`interview` | `exercise`) for grouping and filtering;
- module summary as the framing problem;
- module objectives, topics, and exit skills as revealed reference context;
- level, competency, scope, artifact, difficulty, time estimate, and tags derived deterministically from module position and topics.

The roadmap module is the single source of truth. To improve a question's context, improve the module's summary, objectives, topics, or exit skills.

### Adding a lab

- **Code-reading/review lab:** append to `codeLabs` in `content/labs.ts`, `content/labs-staff.ts`, or `content/labs-gaps.ts` and export it through `content/index.ts`. Set `kind: 'reading'` or `kind: 'review'` and include a `code` sample. The lab is required to have a code sample.
- **Build lab:** append to `buildLabs` in `content/buildLabs.ts` or `content/labs-staff.ts` with `kind: 'build'`. A code/build snippet is strongly recommended (validator warns if missing).

Core fields: `id`, `phase`, `track`, `kind`, `title`, `scenario`, `prompt` (Markdown), `modelAnswer` (Markdown), `tags`, `minutes`; plus `level`, `competency`, `scope`, `artifact`, `rubric`, `staffSignal`, `familyId`, and `standard` on every lab in the current bank. Original seed labs get explicit metadata backfilled from `content/lab-meta.ts`; new labs should declare these fields directly so they appear with level/competency badges and rubric self-checks.

### Adding a drill

Add a `Drill` object in a `content/drills-*.ts` module and export it from `content/index.ts`. Drills are shorter than labs (typically 5–12 minutes) and focus on one mechanism.

Required fields: `id`, `phase`, `track`, `kind` (`predict` | `debug` | `choose` | `trace` | `write`), `title`, `problem`, `prompt`, `answer`, `tags`, `minutes`, `difficulty`, `level`, `competency`, `scope`, `artifact`, `familyId`, `rubric`, `staffSignal`, and `standard`. Optional: `code`, `hints`, `checklist`, `references`. Drills use the same `id` namespace as labs, so IDs must not collide.

### Adding a phase or role overlay

- Update `phases` in `content/curriculum.ts` (IDs must stay sequential starting at 0).
- Add phase color tokens `--ph-N` and a `.phase-N` class in `src/styles.css` if adding phases beyond 8.
- Role overlays are in `roles` in `content/curriculum.ts`; the union type lives in `src/types.ts`, and Settings renders all roles automatically. Keep `ROLE_IDS` in the validator and the sanitizer's allowed roles in `src/lib/progress.ts` in sync.

### Validation

Run `npm run validate` after any content change. It checks:

- unique kebab-case lab, drill, roadmap module, lesson, and generated roadmap-question IDs;
- valid phase/track/kind/level/competency/scope/artifact/difficulty/language values;
- roadmap structure: 12 C++ modules and 11 Rust modules, sequential numbers, required fields, references, comparison rows, six teaching levels, lesson sections, and module prompt coverage;
- generated roadmap question integrity: every module contributes every interview question and exercise, with valid module/track/kind/level/competency/scope/artifact metadata;
- topic families: unique IDs, valid phase/track, non-empty title/problem/summary, and drills reference defined families;
- labs and drills: required fields, non-empty lists, unique list entries, balanced triple-backtick Markdown fences, valid `http(s)` reference URLs, reading/review labs containing code, and lab list exports matching `kind`;
- explicit lab metadata: level, competency, scope, artifact, and rubric on every lab (original seed labs merge metadata from `content/lab-meta.ts`);
- coverage summaries by level, type, competency, phase, and track, plus warnings for labs below the staff-ready target.

Validation exits 0 with warnings; content errors exit non-zero. The current scale warning is labs below the 55-lab target (22/55).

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
   Or, if you have the GitHub CLI installed: `gh repo create bridgelab --public --source=. --remote origin --push`.
3. **Enable Pages via Actions:** The workflow in `.github/workflows/deploy.yml` runs `npm ci`, `npm run validate`, `npm run build`, and deploys `dist/` using GitHub's official Pages actions. In the repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. **Wait for the workflow:** The `Deploy to GitHub Pages` action runs on pushes to `main`. The site URL appears in the workflow's deploy step and under **Settings → Pages**.
5. **Optional custom domain:** Add the domain under **Settings → Pages → Custom domain**, and place the same domain in `public/CNAME` (Vite copies it into `dist/`).

Notes:

- The repository must be public for free GitHub Pages, or you need a plan that includes Pages for private repositories.
- `npm run build && npm run preview` locally approximates the production site before pushing.
- JSON progress exports include only browser data; moving to another device/browser requires importing the exported file.
- If you switch away from `HashRouter` to `BrowserRouter`, you will need a GitHub Pages SPA fallback (for example, copying `index.html` to `404.html`); the current hash routes need no fallback.

---

## Next steps

1. **Deepen the roadmap question bank.** Add more interview questions and exercises to each module in `content/roadmap.ts`, and add richer module-specific reference notes (common pitfalls, follow-up probes, and runnable snippets) while keeping the roadmap as the single source of truth.
2. **Expand structured lessons.** Build out the six-level lesson format for every roadmap module, starting with C++ modules 2–4 and Rust module 1.
3. **Deepen lab coverage and make it executable.** The bank has 22 labs; target 35–55 across phases and C++/Rust/shared tracks:
   - CMake install/export and cross-compilation builds; Cargo workspaces, build scripts, feature unification; FFI and ABI boundaries.
   - Templates/concepts/lifetime error diagnosis, allocator/Pin/UB reviews, async cancellation and concurrency reviews.
   - Runnable lab tests and reference patches so learners can execute checks rather than only self-grade.
4. **Per-question answer guidance.** Generated questions currently reveal module-level objectives, topics, and exit skills. Add optional question-specific expected points and red flags per roadmap prompt without reintroducing a separate legacy bank.
5. **Deepen role overlays.** Add overlay-specific Learn recommendations, debrief prompts, and transparent explanations of why a prompt was selected.
6. **App hardening.** Add route-level code splitting to shrink the single JS chunk, expand keyboard shortcuts to labs and mocks, add PWA/offline caching, add scheduled review reminders (still local), and version export migrations if the progress schema changes.
7. **Accessibility and polish.** Continue responsive testing at narrow/wide viewports, keyboard-only flows, reduced-motion preferences, and contrast checks for both themes.
8. **Content quality research.** Expert calibration of reference context, compiling/running every snippet under pinned toolchains, expected-failure diagnostic matching, and item analytics.

---

## Design and technical notes

- **Stack:** Vite 6, React 19, TypeScript 5.7, React Router 7 (`HashRouter`), `react-markdown` + `remark-gfm`, `lucide-react`.
- **Styling:** one `styles.css` with CSS custom properties for dark/light themes (`:root` / `:root[data-theme="light"]`), phase accent colors, reusable panel/badge/button/progress/markdown/code-block classes, and responsive breakpoints at 1160px, 980px, 760px, and 520px.
- **Theme:** stored in settings; `ProgressContext` applies `data-theme` (resolving `system` via `prefers-color-scheme`) and `color-scheme`.
- **Compatibility:** modern evergreen browsers; uses `color-mix()` and CSS custom properties.
- **No network calls** are made by the app; reference links open externally in a new tab.

### Manual verification checklist

- Dashboard renders mode chooser on first run, then module bars, evidence gates, and stats after activity.
- Learn lists only roadmap questions for the active language track, grouped by module; kind/module/status/search filters and URL state work.
- Question detail reveal resets across navigation/reload, reference context shows objectives/topics/exit skills, self-grade persists, and mode switch handles out-of-mode questions.
- Review keyboard reveal/grade flow and queue advancement work; legacy card IDs do not appear or count.
- Code Lab recall + reveal + grade, Build Lab reveal + grade, and drill recall/reveal/grade flows work in both modes.
- Mock quick drill and 8-slot staff-loop simulation work end-to-end, save sessions, and show debrief context.
- Settings theme switch, daily limit, reset, export download, and import restore work; legacy exports import safely with old card progress ignored.
- Mobile drawer open/close and route scroll reset; fresh-tab console has no runtime errors.
- `npx tsc --noEmit`, `npm run validate`, `npm run build`, and `git diff --check` pass.
