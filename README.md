# BridgeLab

A local-first web app that teaches C++ and Rust to experienced C developers through **concept-first Q&A, code-reading/review labs, build-diagnosis labs, spaced review, timed mock interviews, and interview-readiness tracking**.

No backend, no accounts, no analytics. All progress stays in the browser's `localStorage` and can be exported or imported as JSON.

---

## Quick start

Requires Node.js 20+ and npm.

```bash
npm install      # install dependencies (already installed if node_modules exists)
npm run dev      # start Vite dev server at http://localhost:5173
npm run validate # validate the seed content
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

## What the curriculum covers

Nine phases, 55 seed concept cards, and 11 labs. C++ and Rust are taught in parallel (`cpp`, `rust`, and cross-language `shared` tracks), always tied back to a C mental model.

| Phase | Name | Weeks | Cards | Labs |
| --- | --- | --- | ---: | ---: |
| 0 | Orientation | 1–2 | 4 | 0 |
| 1 | Program model | 3–4 | 6 | 1 |
| 2 | Values & lifetimes | 4–5 | 8 | 2 |
| 3 | Abstraction & errors | 4–5 | 9 | 3 |
| 4 | Generics & compile time | 4–5 | 6 | 0 |
| 5 | Low-level & performance | 3–4 | 6 | 0 |
| 6 | Concurrency & async | 4–5 | 6 | 2 |
| 7 | Build, packages & FFI | 3–4 | 6 | 3 |
| 8 | Reading & interviews | 6–8 | 4 | 0 |
| **Total** | | | **55** | **11** |

Seed breakdown:

- **Cards by track:** 17 C++, 17 Rust, 21 shared.
- **Card types:** 38 concept, 7 contrast, 2 code reading, 5 review, 3 interview. (`predict` is supported but not yet authored.)
- **Labs:** 7 Code Labs (4 reading, 3 review) + 4 Build Labs.
- **Labs by track:** 6 C++, 4 Rust, 1 shared.
- **Role overlays:** `broad`, `systems` (backend/systems), `embedded` (embedded/low-level), `gamedev` (game/graphics/HPC).

Each card contains a conceptual question, a model answer, a C contrast, a review checklist, follow-up questions, tags, difficulty, and references. Labs add a realistic code or build snippet, a scenario, optional hints, a model analysis, and a review checklist.

Target pacing in the app is independent of real time: the copy is tuned for a 6–8 hour/week learner, while the Review queue enforces a configurable daily new-card limit (default 10).

---

## Features

### Dashboard (`/`)

- Hero progress ring for concepts solid (last grade Good/Easy).
- Stats: introduced, confident, reviews today vs. daily new-card goal, study streak.
- "Up next" card from the queue with an explanation of new vs. due counts and the next scheduled review.
- Phase-by-phase mastery bars and curriculum timeline.
- 14-day activity chart and study rhythm summary.
- Interview-readiness bars by competency: ownership/lifetimes, abstraction/generics, errors/safety, concurrency/async, build/ABI/FFI, performance/low-level.
- Quick links to Code Lab, Build Lab, Mock Interview, and current role overlays.

The readiness bars are explicitly a **study signal**, not a hiring prediction.

### Learn (`/learn`, `/learn/:cardId`)

- Search across titles, questions, answers, tags, phase names, and tracks.
- Filters for track, phase, question type, and study status (new, learning, confident, due now).
- Filter state lives in the URL query string, so views can be bookmarked/shared.
- Card detail flow: read the question and optional code sample, reveal the model answer (`Space`/`Enter`), then self-grade with `0`–`3` or buttons.
- Grade preview shows the next scheduled interval before/while saving.
- Follow-up questions and references encourage deeper reading.

### Review (`/review`)

- Builds a session queue: due reviews sorted by due time, then new cards up to the remaining daily allowance.
- Separate "Practice ahead · 5 cards" mode for extra reps without changing the schedule (until graded).
- Keyboard workflow: `Space`/`Enter` reveals, `0`–`3` grades and advances.
- Session summary with accuracy, grade distribution, and next due date.
- Shows an empty state with the next scheduled review when nothing is due.

### Code Lab (`/labs/code`, `/labs/code/:labId`)

Seven realistic C++/Rust scenarios: dangling views, `RefCell` borrow panics, slicing, exception-safety invariants, `Rc`/`Weak` cycles, data races, and holding a `MutexGuard` across `.await`.

- Read the scenario and code, optionally open hints.
- Write analysis notes locally before/while revealing (notes are saved on blur and reveal).
- Reveal model analysis, checklist, references, and self-grade each attempt.
- Retry attempts are tracked; re-attempting is encouraged.

### Build Lab (`/labs/build`, `/labs/build/:labId`)

Four build/contract diagnosis scenarios: missing target source/linker failure, CMake `PRIVATE` vs. `PUBLIC` usage requirements, Cargo feature gating, and FFI/ABI layout issues. Same notes → reveal → self-grade workflow as Code Lab.

### Mock Interview (`/mock`)

- Configure focus (Mixed, C++, Rust, Shared) and length (5, 8, or 12 prompts) from the combined pool of concept cards and labs.
- Timed session with a sticky timer/progress bar, per-question notes, reveal, self-grade, and optional early finish (only answered questions are saved).
- Quality score uses weights `Again=0`, `Hard=0.5`, `Good=0.85`, `Easy=1` so a confident "Good" answer reads as a passing signal rather than 67%.
- Debrief lists every answer with notes, grade pill, and model answer; low-confidence answers open by default.
- Recent mock history shows focus, question count, time, score, and relative date.

### Settings (`/settings`)

- Theme: System / Dark / Light (`data-theme` on `<html>`, with `color-scheme` set).
- Daily new-card limit: 5 / 10 / 15 / 20.
- Role-overlay checkboxes for interview emphasis.
- Local data summary, export JSON download, import JSON (version 1) with confirmation, and reset-all with confirmation.
- Privacy notes and danger zone.

### Local-first storage

- Storage key: `bridgelab.progress.v1` (`STORAGE_KEY` in `src/lib/progress.ts`).
- Export format: `{ "version": 1, "cards": {...}, "labs": {...}, "sessions": [...], "settings": {...} }`.
- Data is sanitized on load/import: invalid fields fall back to safe defaults and unknown IDs are ignored by the UI.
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

---

## Project structure

```text
.
├── content/
│   ├── curriculum.ts         # 9 phases, 4 role overlays, phasesById
│   ├── format.ts             # md() template joiner
│   ├── cards-foundations.ts  # 27 cards, phases 0–3
│   ├── cards-advanced.ts     # 12 cards, phases 4–5
│   ├── cards-systems.ts      # 16 cards, phases 6–8
│   ├── labs.ts               # 7 code reading/review labs
│   ├── buildLabs.ts          # 4 build/diagnostic labs
│   └── index.ts              # cards, labs, allCodeLabs, allBuildLabs, phases, roles
├── scripts/
│   └── validate-content.ts   # content integrity + coverage checks
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx              # React root
│   ├── App.tsx               # HashRouter route table
│   ├── styles.css            # tokens, components, responsive rules
│   ├── types.ts              # all content/progress types
│   ├── components/
│   │   ├── Layout.tsx        # sidebar, mobile drawer, topbar, theme toggle
│   │   ├── ui.tsx            # badges, progress bar, page header, self-grade, empty state
│   │   ├── Markdown.tsx      # Markdown + InlineMarkdown renderers
│   │   ├── CodeBlock.tsx     # code sample with copy button
│   │   └── CardContent.tsx   # CardPrompt, CardAnswer
│   ├── context/
│   │   └── ProgressContext.tsx
│   ├── lib/
│   │   ├── progress.ts       # persistence, scheduler, queue, stats, export
│   │   └── ui.ts             # labels, grades, shuffle, quality score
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
    type: 'concept',             // concept | contrast | predict | reading | review | interview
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
    difficulty: 2,               // 1 | 2 | 3 | 4
    minutes: 8,
  },
];
```

Guidelines:

- IDs must be unique, lowercase kebab-case.
- Use inline Markdown (backticks, emphasis, links) freely in titles, questions, answers, checklists, follow-ups, hints, and scenarios. The UI renders titles and list items with `InlineMarkdown` so literal backticks don't leak into the page.
- Keep answers conceptual: explain the rule, why it exists, failure modes, and the C contrast rather than listing syntax.
- Use triple-backtick fences for multi-line code blocks inside Markdown; the validator checks that fences are balanced.
- Reference URLs must be `http(s)`.

### Adding a lab

- **Code-reading/review lab:** append to `codeLabs` in `content/labs.ts`. Set `kind: 'reading'` or `kind: 'review'` and include a `code` sample. The lab is required to have a code sample.
- **Build lab:** append to `buildLabs` in `content/buildLabs.ts` with `kind: 'build'`. A code/build snippet is strongly recommended (validator warns if missing).

Core fields: `id`, `phase`, `track`, `kind`, `title`, `scenario`, `prompt` (Markdown), `modelAnswer` (Markdown), `tags`, `minutes`; optional `code`, `hints`, `checklist`, `references`.

### Adding a phase or role overlay

- Update `phases` in `content/curriculum.ts` (IDs must stay sequential starting at 0).
- Add phase color tokens `--ph-N` and a `.phase-N` class in `src/styles.css` if adding phases beyond 8.
- Role overlays are in `roles` in `content/curriculum.ts`; the union type lives in `src/types.ts`, and Settings renders all roles automatically. Keep `ROLE_IDS` in the validator and the sanitizer's allowed roles in `src/lib/progress.ts` in sync.

### Validation

Run `npm run validate` after any content change. It checks:

- unique kebab-case card/lab IDs, valid phase/track/type/kind/difficulty/language values;
- required fields, non-empty lists, unique list entries;
- valid `http(s)` reference URLs;
- balanced triple-backtick fences in Markdown fields;
- every phase has cards; every track is covered; reading/review labs contain code; lab list exports match `kind`;
- expected seed thresholds (warns when a phase has no labs or a card type is unused).

Current seed warnings are intentional signals for future content passes: phases 0, 4, 5, and 8 have no labs yet, and no `predict` card has been authored yet. Validation still exits 0 with warnings; errors exit non-zero.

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

## Roadmap: from pilot seed to full curriculum

The current 55 cards / 11 labs cover every phase and every core topic area (including ownership, generics, UB/unsafe, concurrency/async, CMake/Cargo, dependencies, cross-compilation tools, and FFI), but are a pilot seed rather than a complete interview-prep corpus.

**Target: 600–800 concept cards and 35–50 labs.**

1. **Expand each phase to 60–90 cards**, prioritising:
   - `predict` cards (predict output/UB/diagnostic from a snippet) and more `code reading` / `review` cards.
   - Realistic multi-file C++ and Rust snippets, not just single-function examples.
   - Interview-style "explain the trade-off" and "what would you check first?" cards.
   - More `shared` contrast cards tying C++ and Rust mechanisms together.
2. **Add labs for the uncovered phases** (0, 4, 5, 8) and at least 3–5 labs per phase for breadth:
   - CMake install/export and cross-compilation builds; Cargo workspaces, build scripts, feature unification; FFI and ABI boundaries.
   - Templates/concepts/lifetime error diagnosis, allocator/Pin/UB reviews, async cancellation and concurrency reviews.
   - Timed code-reading and live-coding labs for interviews.
3. **Deepen role overlays.** Overlays currently shape settings and dashboard emphasis; next steps are overlay-specific card/lab recommendations, mock weighting, and debrief prompts for systems/backend, embedded/low-level, and game/graphics/HPC. Keep the universal core shared.
4. **Content authoring ergonomics.** Consider splitting cards into smaller per-phase files, adding content lint tests to CI, and previewing authoring via a dev-only content browser.
5. **App hardening.** Add route-level code splitting to shrink the single JS chunk, expand keyboard shortcuts to labs and mocks, add PWA/offline caching, add scheduled review reminders (still local), and version export migrations if the progress schema changes.
6. **Accessibility and polish.** Continue responsive testing at narrow/wide viewports, keyboard-only flows, reduced-motion preferences, and contrast checks for both themes.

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
