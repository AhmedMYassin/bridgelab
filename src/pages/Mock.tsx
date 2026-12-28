import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Eye,
  FileCode2,
  Hammer,
  Mic,
  Play,
  RotateCcw,
  Square,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { allBuildLabs, allCodeLabs, questions, phases } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode, MODE_META, sessionBelongsToMode } from '../lib/mode';
import { formatDuration, formatRelative } from '../lib/progress';
import {
  itemCompetency as competencyOf,
  questionLevel,
  labLevel,
  qualityScore,
} from '../lib/ui';
import { selectedRoleBoost } from '../lib/roles';
import type {
  Competency,
  Grade,
  Lab,
  LearningMode,
  Level,
  MockQuestionResult,
  MockSession,
  RoadmapQuestion,
  RoleOverlay,
  Track,
} from '../types';
import { QuestionContext, QuestionPrompt } from '../components/QuestionContent';
import { CodeBlock } from '../components/CodeBlock';
import { InlineMarkdown, Markdown } from '../components/Markdown';
import {
  CompetencyBadge,
  EmptyState,
  LevelBadge,
  PageHeader,
  PhasePill,
  SelfGrade,
  TrackBadge,
} from '../components/ui';

type MockFocus = 'mixed' | Track;
type MockMode = 'quick' | 'staff-loop';
type MockItem =
  | { key: string; kind: 'question'; question: RoadmapQuestion }
  | { key: string; kind: 'lab'; lab: Lab };

function focusOptionsFor(mode: LearningMode): { value: MockFocus; label: string; description: string }[] {
  const label = MODE_META[mode].label;
  return [
    {
      value: 'mixed',
      label: `${label} mode`,
      description: `All ${label} and shared bridge prompts, roadmap questions, and labs.`,
    },
    {
      value: mode,
      label: `${label} only`,
      description:
        mode === 'cpp'
          ? 'C++ semantics, ownership, templates, build, ABI, and review.'
          : 'Rust ownership, traits, async, Cargo, unsafe, and system boundaries.',
    },
    {
      value: 'shared',
      label: 'Shared bridge',
      description: 'Cross-language questions, linking, concurrency, and FFI.',
    },
  ];
}

const MODE_OPTIONS: { value: MockMode; label: string; description: string }[] = [
  {
    value: 'quick',
    label: 'Quick drill',
    description: '5, 8, or 12 stratified prompts for a focused warm-up.',
  },
  {
    value: 'staff-loop',
    label: 'Staff loop',
    description: '8 blueprinted prompts: semantics, reading, review, performance, concurrency, build, design/incident, and staff scope.',
  },
];

const COUNT_OPTIONS = [5, 8, 12] as const;

interface BlueprintSlot {
  label: string;
  description: string;
  match: (item: MockItem) => boolean;
}

const STAFF_BLUEPRINT: BlueprintSlot[] = [
  {
    label: 'Semantics & prediction',
    description: 'Explain a rule and trace what the code does.',
    match: (item) =>
      (item.kind === 'question' &&
        itemLevel(item) <= 2 &&
        (item.question.competency === 'language-semantics' ||
          item.question.tags.some((tag) => /semantic|predict|type|value|initial/.test(tag)))) ||
      (item.kind === 'lab' && itemLevel(item) <= 2),
  },
  {
    label: 'Read unfamiliar code',
    description: 'Read a snippet or diagnostic without running it.',
    match: (item) => item.kind === 'lab' && item.lab.code !== undefined,
  },
  {
    label: 'Senior review',
    description: 'Find correctness, lifetime, or concurrency issues in a diff.',
    match: (item) =>
      itemLevel(item) >= 3 &&
      (item.kind === 'question'
        ? item.question.questionKind === 'interview' ||
          item.question.competency === 'errors-safety' ||
          item.question.competency === 'ownership-lifetimes' ||
          item.question.tags.some((tag) => /review|debug|audit/.test(tag))
        : item.lab.kind === 'review'),
  },
  {
    label: 'Performance & low-level',
    description: 'Reason about layout, allocation, UB, profiling, or measurement.',
    match: (item) =>
      ['performance-low-level', 'errors-safety'].includes(itemCompetency(item) ?? '') ||
      itemTags(item).some((tag) => ['performance', 'ub', 'unsafe', 'allocators', 'layout', 'measurement'].includes(tag)),
  },
  {
    label: 'Concurrency & async',
    description: 'Reason about sharing, ordering, cancellation, or backpressure.',
    match: (item) =>
      itemCompetency(item) === 'concurrency-async' ||
      itemTags(item).some((tag) => ['concurrency', 'async', 'atomics', 'cancellation', 'backpressure'].includes(tag)),
  },
  {
    label: 'Build, ABI & FFI',
    description: 'Diagnose linking, packaging, ABI, features, or language boundaries.',
    match: (item) =>
      itemCompetency(item) === 'build-tooling-abi' ||
      itemTags(item).some((tag) => ['build', 'abi', 'ffi', 'cargo', 'cmake', 'linking'].includes(tag)),
  },
  {
    label: 'Design or incident',
    description: 'Design trade-offs, failure behavior, and rollout under ambiguity.',
    match: (item) =>
      itemLevel(item) >= 3 &&
      (item.kind === 'question'
        ? item.question.questionKind === 'interview'
        : item.lab.level === 4),
  },
  {
    label: 'Staff scope & communication',
    description: 'Show cross-team judgment, migration planning, or leadership.',
    match: (item) =>
      itemLevel(item) === 4 &&
      (item.kind === 'question'
        ? item.question.questionKind === 'interview'
        : (item.lab.staffSignal?.length ?? 0) > 0),
  },
];

function mockPool(focus: MockFocus, mode: LearningMode): MockItem[] {
  const matchesFocus = (track: Track) => focus === 'mixed' || track === focus;
  const questionItems: MockItem[] = filterByMode(questions, mode)
    .filter((question) => matchesFocus(question.track))
    .map((question) => ({ key: `question:${question.id}`, kind: 'question', question }));
  const labItems: MockItem[] = filterByMode([...allCodeLabs, ...allBuildLabs], mode)
    .filter((lab) => matchesFocus(lab.track))
    .map((lab) => ({ key: `lab:${lab.id}`, kind: 'lab', lab }));
  return [...questionItems, ...labItems];
}

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function itemTrack(item: MockItem): Track {
  return item.kind === 'question' ? item.question.track : item.lab.track;
}

function itemPhase(item: MockItem): number {
  return item.kind === 'question' ? item.question.phase : item.lab.phase;
}

function itemTitle(item: MockItem): string {
  return item.kind === 'question' ? item.question.title : item.lab.title;
}

function itemMinutes(item: MockItem): number {
  return item.kind === 'question' ? item.question.minutes : item.lab.minutes;
}

function itemLevel(item: MockItem): Level {
  return item.kind === 'question' ? questionLevel(item.question) : labLevel(item.lab);
}

function itemCompetency(item: MockItem): Competency | undefined {
  return item.kind === 'question' ? competencyOf(item.question) : competencyOf(item.lab);
}

function itemTags(item: MockItem): string[] {
  return item.kind === 'question' ? item.question.tags : item.lab.tags;
}

function itemRoleBoost(item: MockItem, roles: RoleOverlay['id'][]): number {
  return selectedRoleBoost(
    {
      tags: itemTags(item),
      title: itemTitle(item),
      type: item.kind === 'question' ? item.question.questionKind : item.lab.kind,
      competency: itemCompetency(item),
      track: itemTrack(item),
    },
    roles,
  );
}

function weightedOrder(items: MockItem[], roles: RoleOverlay['id'][]): MockItem[] {
  return shuffled(items).sort((a, b) => itemRoleBoost(b, roles) - itemRoleBoost(a, roles));
}

function buildQuickDrill(pool: MockItem[], count: number, roles: RoleOverlay['id'][]): MockItem[] {
  const buckets: MockItem[][] = ([1, 2, 3, 4] as Level[]).map((level) =>
    weightedOrder(pool.filter((item) => itemLevel(item) === level), roles),
  );
  const selected: MockItem[] = [];
  const used = new Set<string>();
  let added = true;
  while (selected.length < count && added) {
    added = false;
    for (const bucket of buckets) {
      if (selected.length >= count) break;
      while (bucket.length > 0) {
        const next = bucket.shift()!;
        if (used.has(next.key)) continue;
        used.add(next.key);
        selected.push(next);
        added = true;
        break;
      }
    }
  }
  for (const fallback of weightedOrder(pool, roles)) {
    if (selected.length >= count) break;
    if (used.has(fallback.key)) continue;
    used.add(fallback.key);
    selected.push(fallback);
  }
  return shuffled(selected);
}

function buildStaffLoop(pool: MockItem[], roles: RoleOverlay['id'][]): { items: MockItem[]; slots: BlueprintSlot[] } {
  const selected: MockItem[] = [];
  const used = new Set<string>();
  const slots: BlueprintSlot[] = [];
  for (const slot of STAFF_BLUEPRINT) {
    const remaining = pool.filter((item) => !used.has(item.key));
    if (remaining.length === 0) break;
    const matching = remaining.filter(slot.match);
    const candidates = matching.length > 0 ? matching : remaining;
    const next = weightedOrder(candidates, roles)[0];
    if (!next) continue;
    used.add(next.key);
    selected.push(next);
    slots.push(slot);
  }
  return { items: selected, slots };
}

function itemKindLabel(item: MockItem): string {
  if (item.kind === 'question') {
    return item.question.questionKind === 'exercise' ? 'Exercise' : 'Interview question';
  }
  return item.lab.kind === 'build' ? 'Build lab' : 'Code lab';
}

function MockQuestion({ item }: { item: MockItem }) {
  if (item.kind === 'question') {
    return <QuestionPrompt question={item.question} showTitle={false} />;
  }
  return (
    <div className="prompt-block">
      <p className="lab-detail-scenario">
        <InlineMarkdown>{item.lab.scenario}</InlineMarkdown>
      </p>
      {item.lab.code && <CodeBlock code={item.lab.code} />}
      <Markdown>{item.lab.prompt}</Markdown>
    </div>
  );
}

function MockAnswer({ item }: { item: MockItem }) {
  if (item.kind === 'question') {
    return <QuestionContext question={item.question} />;
  }
  return (
    <div className="answer-block">
      <section className="answer-section">
        <div className="section-label">Model analysis</div>
        <Markdown>{item.lab.modelAnswer}</Markdown>
      </section>
    </div>
  );
}

function focusLabel(focus: MockFocus, mode: LearningMode): string {
  const label = MODE_META[mode].label;
  if (focus === 'mixed') return `${label} mode`;
  if (focus === 'shared') return 'Shared';
  return focus === 'cpp' ? 'C++ only' : 'Rust only';
}

export function MockInterview() {
  const { store } = useProgress();
  const mode = store.settings.mode;
  if (!mode) return null;
  // A mode switch starts a clean setup so prompts and saved focus cannot mix modes.
  return <MockInterviewSession key={mode} mode={mode} />;
}

function MockInterviewSession({ mode }: { mode: LearningMode }) {
  const { store, saveMock } = useProgress();
  const [focus, setFocus] = useState<MockFocus>('mixed');
  const [mockMode, setMockMode] = useState<MockMode>('quick');
  const [count, setCount] = useState<(typeof COUNT_OPTIONS)[number]>(8);
  const [stage, setStage] = useState<'setup' | 'active' | 'results'>('setup');
  const [questions, setQuestions] = useState<MockItem[]>([]);
  const [slotLabels, setSlotLabels] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<'answer' | 'reveal'>('answer');
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [results, setResults] = useState<MockQuestionResult[]>([]);
  const [activeFocus, setActiveFocus] = useState<MockFocus>('mixed');
  const [activeMode, setActiveMode] = useState<MockMode>('quick');

  const focusOptions = useMemo(() => focusOptionsFor(mode), [mode]);
  const pool = useMemo(() => mockPool(focus, mode), [focus, mode]);
  const current = questions[index];
  const recentSessions = [...store.sessions]
    .reverse()
    .filter((session) => sessionBelongsToMode(session, mode))
    .slice(0, 4);

  useEffect(() => {
    if (stage !== 'active') return;
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [stage, startedAt]);

  const begin = (
    nextFocus: MockFocus = focus,
    nextCount: number = count,
    nextMode: MockMode = mockMode,
  ) => {
    const available = mockPool(nextFocus, mode);
    const roles: RoleOverlay['id'][] =
      store.settings.roles.length > 0 ? store.settings.roles : ['broad'];
    let selected: MockItem[];
    let slots: BlueprintSlot[] = [];
    if (nextMode === 'staff-loop') {
      const built = buildStaffLoop(available, roles);
      selected = built.items;
      slots = built.slots;
    } else {
      selected = buildQuickDrill(available, Math.min(nextCount, available.length), roles);
    }
    setQuestions(selected);
    setSlotLabels(slots.map((slot) => slot.label));
    setIndex(0);
    setStep('answer');
    setResults([]);
    setActiveFocus(nextFocus);
    setActiveMode(nextMode);
    setStartedAt(Date.now());
    setElapsed(0);
    setStage('active');
    window.scrollTo({ top: 0 });
  };

  const finish = (
    finalResults: MockQuestionResult[],
    finalStartedAt = startedAt,
    finalFocus: MockFocus = activeFocus,
    finalMode: MockMode = activeMode,
  ) => {
    const finishedAt = new Date();
    const session: MockSession = {
      id: `mock-${finishedAt.getTime()}`,
      startedAt: new Date(finalStartedAt).toISOString(),
      finishedAt: finishedAt.toISOString(),
      seconds: Math.max(0, Math.floor((finishedAt.getTime() - finalStartedAt) / 1000)),
      focus: finalFocus,
      mode: finalMode,
      learningMode: mode,
      results: finalResults,
    };
    saveMock(session);
    setElapsed(session.seconds);
    setStage('results');
    window.scrollTo({ top: 0 });
  };

  const submitAnswer = () => {
    setStep('reveal');
  };

  const handleGrade = (value: Grade) => {
    if (!current) return;
    const nextResults: MockQuestionResult[] = [
      ...results,
      {
        itemId: current.kind === 'question' ? current.question.id : current.lab.id,
        title: itemTitle(current),
        note: '',
        grade: value,
      },
    ];
    setResults(nextResults);
    if (index + 1 >= questions.length) {
      finish(nextResults);
    } else {
      setIndex(index + 1);
      setStep('answer');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const endEarly = () => {
    if (results.length === 0) {
      if (window.confirm('End this mock without answering any questions?')) {
        setStage('setup');
      }
      return;
    }
    if (window.confirm(`End the mock now? ${results.length} answered question${results.length === 1 ? '' : 's'} will be scored.`)) {
      finish(results);
    }
  };

  if (stage === 'active' && current) {
    const phaseName = phases.find((phase) => phase.id === itemPhase(current))?.name;
    const progressPct = Math.round((index / questions.length) * 100);

    return (
      <div className="mock-page">
        <div className="mock-topbar">
          <div className="mock-timer" aria-live="off">
            <Timer size={17} aria-hidden="true" />
            <strong>{formatDuration(elapsed)}</strong>
            <span className="muted small">elapsed</span>
          </div>
          <div className="mock-topbar-center">
            <span>
              Question <strong>{index + 1}</strong> of {questions.length}
            </span>
            <div className="mock-topbar-bar">
              <div className="mock-topbar-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-small" onClick={endEarly}>
            <Square size={13} aria-hidden="true" />
            End mock
          </button>
        </div>

        <article className="study-card mock-card">
          <header className="study-head">
            <div className="card-meta-row">
              <TrackBadge track={itemTrack(current)} />
              {current.kind === 'question' ? (
                <span className="badge badge-soft">Module {current.question.phase}</span>
              ) : (
                <PhasePill phase={itemPhase(current)} name={phaseName} />
              )}
              <span className="badge badge-type">{itemKindLabel(current)}</span>
              <LevelBadge level={itemLevel(current)} />
              <CompetencyBadge competency={itemCompetency(current)} />
              <span className="badge badge-soft">
                {activeMode === 'staff-loop' ? slotLabels[index] ?? 'Staff loop' : 'Quick drill'}
              </span>
              <span className="badge badge-soft">{focusLabel(activeFocus, mode)} mock</span>
              <span className="meta-time">
                <Clock3 size={13} aria-hidden="true" /> target {itemMinutes(current)} min
              </span>
            </div>
            <h1>
              <InlineMarkdown>{itemTitle(current)}</InlineMarkdown>
            </h1>
          </header>

          <div className="study-body">
            <MockQuestion item={current} />

            {step === 'answer' ? (
              <div className="reveal-panel">
                <p>The timer keeps running. Submit when you have your answer in mind.</p>
                <button type="button" className="btn btn-primary btn-large" onClick={submitAnswer}>
                  <Eye size={17} aria-hidden="true" />
                  Submit & reveal answer
                </button>
              </div>
            ) : (
              <>
                <MockAnswer item={current} />
                <SelfGrade
                  onGrade={handleGrade}
                  label={index + 1 >= questions.length ? 'Grade your answer — this finishes the mock' : 'Grade your answer'}
                />
              </>
            )}
          </div>
        </article>
      </div>
    );
  }

  if (stage === 'results') {
    const total = results.length;
    const good = results.filter((result) => result.grade >= 2).length;
    const score = qualityScore(results.map((result) => result.grade));
    const answers = questions.length;
    const sessionSeconds = elapsed;
    const avgSeconds = total ? Math.round(sessionSeconds / total) : 0;

    return (
      <div className="mock-page">
        <PageHeader
          eyebrow="Mock interview"
          title="Debrief"
          description="Review the answers you found hardest first. Then revisit the questions and labs you marked Hard."
          actions={
            <button type="button" className="btn btn-ghost" onClick={() => setStage('setup')}>
              <ArrowLeft size={16} aria-hidden="true" />
              Mock setup
            </button>
          }
        />

        <section className="panel mock-results-summary">
          <div className="results-score">
            <div className="results-ring" style={{ '--pct': `${score * 3.6}deg` } as React.CSSProperties}>
              <div>
                <strong>{score}%</strong>
                <span>quality score</span>
              </div>
            </div>
            <div className="results-summary-copy">
              <p className="eyebrow">
                {focusLabel(activeFocus, mode)} {activeMode === 'staff-loop' ? 'staff loop' : 'quick drill'} · {total} of {answers} answered
              </p>
              <h2>
                {activeMode === 'staff-loop'
                  ? score >= 70
                    ? 'Staff-loop simulation complete. Review the gaps before calling it evidence.'
                    : 'Staff-loop debrief: name the missing evidence and close it.'
                  : score >= 80
                    ? 'Quick drill complete. Keep the recall warm.'
                    : score >= 60
                      ? 'Useful quick drill — a few questions need another pass.'
                      : 'Useful diagnostic. Turn the misses into review questions.'}
              </h2>
              <p>
                {good} of {total} answers were Good or Easy. The score is a self-assessment signal, not a hiring
                verdict. Staff-loop gates require repeated, varied evidence across questions, labs, and full loops.
              </p>
            </div>
          </div>
          <div className="summary-stats mock-summary-stats">
            <div>
              <strong>{formatDuration(sessionSeconds)}</strong>
              <span>Total time</span>
            </div>
            <div>
              <strong>{formatDuration(avgSeconds)}</strong>
              <span>Avg / question</span>
            </div>
            <div>
              <strong>{good}</strong>
              <span>Good or Easy</span>
            </div>
            <div>
              <strong>{total - good}</strong>
              <span>To revisit</span>
            </div>
          </div>
        </section>

        <div className="mock-debrief-list">
          {results.map((result, resultIndex) => {
            const item = questions.find(
              (question) =>
                (question.kind === 'question' ? question.question.id : question.lab.id) === result.itemId,
            );
            return (
              <details key={`${result.itemId}-${resultIndex}`} className="debrief-item" open={result.grade < 2}>
                <summary>
                  <span className={`grade-pill grade-${['again', 'hard', 'good', 'easy'][result.grade]}`}>
                    {['Again', 'Hard', 'Good', 'Easy'][result.grade]}
                  </span>
                  <span className="debrief-title">
                    <strong>
                      <InlineMarkdown>{result.title}</InlineMarkdown>
                    </strong>
                    <small>Question {resultIndex + 1}</small>
                  </span>
                  <ChevronDown size={18} className="debrief-chevron" aria-hidden="true" />
                </summary>
                <div className="debrief-body">
                  {result.note.trim() && (
                    <div className="debrief-note">
                      <span className="section-label">Your answer</span>
                      <p>{result.note}</p>
                    </div>
                  )}
                  {item && <MockAnswer item={item} />}
                </div>
              </details>
            );
          })}
        </div>

        <div className="mock-results-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => begin(activeFocus, COUNT_OPTIONS.includes(count) ? count : 8, activeMode)}
          >
            <RotateCcw size={16} aria-hidden="true" />
            New {focusLabel(activeFocus, mode)} {activeMode === 'staff-loop' ? 'staff loop' : 'quick drill'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setStage('setup')}>
            Change setup
          </button>
          <Link to="/review" className="btn btn-ghost">
            Review weak questions
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mock-page">
      <PageHeader
        eyebrow={`Mock interview · ${MODE_META[mode].label} mode`}
        title="Practice thinking out loud"
        description={`A timed practice loop with quick drills or a blueprinted staff loop. Prompts come from ${MODE_META[mode].label} and shared bridge material. Recall an answer, reveal the answer, then grade yourself honestly.`}
      />

      <div className="mock-layout">
        <section className="panel mock-setup">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Configure</p>
              <h2>Build your loop</h2>
            </div>
            <Target size={19} className="muted" aria-hidden="true" />
          </div>

          <div className="setup-group">
            <span className="setup-label">Format</span>
            <div className="focus-grid">
              {MODE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`focus-option${mockMode === option.value ? ' selected' : ''}`}
                  onClick={() => setMockMode(option.value)}
                  aria-pressed={mockMode === option.value}
                >
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="setup-group">
            <span className="setup-label">Focus</span>
            <div className="focus-grid">
              {focusOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`focus-option${focus === option.value ? ' selected' : ''}`}
                  onClick={() => setFocus(option.value)}
                  aria-pressed={focus === option.value}
                >
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </button>
              ))}
            </div>
          </div>

          {mockMode === 'quick' ? (
            <div className="setup-group">
              <span className="setup-label">Questions</span>
              <div className="count-options">
                {COUNT_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`count-option${count === option ? ' selected' : ''}`}
                    onClick={() => setCount(option)}
                    aria-pressed={count === option}
                  >
                    <strong>{option}</strong>
                    <small>{option === 5 ? '~10–15 min' : option === 8 ? '~20 min' : '~30 min'}</small>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="setup-group">
              <span className="setup-label">Staff-loop blueprint</span>
              <ol className="blueprint-list">
                {STAFF_BLUEPRINT.map((slot) => (
                  <li key={slot.label}>
                    <strong>{slot.label}</strong>
                    <span>{slot.description}</span>
                  </li>
                ))}
              </ol>
              <p className="muted small">
                Draws one prompt per round where available, prefers prompts relevant to your role overlays,
                and never repeats a prompt.
              </p>
            </div>
          )}

          <div className="setup-availability">
            <span>
              <strong>{pool.length}</strong> prompts available in {focusLabel(focus, mode)}
            </span>
            <span className="muted small">
              {pool.filter((item) => item.kind === 'question').length} roadmap questions · {pool.filter((item) => item.kind === 'lab').length} labs
            </span>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-large setup-start"
            onClick={() => begin()}
          >
            <Play size={17} aria-hidden="true" />
            {mockMode === 'staff-loop'
              ? 'Start staff-loop simulation · 8 prompts'
              : `Start ${Math.min(count, pool.length)}-question quick drill`}
          </button>
          <p className="panel-note">
            The timer is for pressure, not a hard cutoff. If you need to stop, use “End mock” and only answered
            questions are scored.
          </p>
        </section>

        <aside className="mock-side">
          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">How it works</p>
                <h2>Think, recall, compare</h2>
              </div>
              <Mic size={18} className="muted" aria-hidden="true" />
            </div>
            <ol className="how-list">
              <li>
                <span>1</span>
                <div>
                  <strong>Answer aloud first.</strong>
                  <p>Explain the mechanism, the C contrast, and one failure mode in your mind or aloud.</p>
                </div>
              </li>
              <li>
                <span>2</span>
                <div>
                  <strong>Reveal and compare the answer.</strong>
                  <p>Mark Good only if your explanation was complete and accurate.</p>
                </div>
              </li>
              <li>
                <span>3</span>
                <div>
                  <strong>Debrief the misses.</strong>
                  <p>Re-read the weak questions, then open them in the Dashboard question bank and Review to reschedule them. Staff-loop results feed the evidence gates.</p>
                </div>
              </li>
            </ol>
            <div className="mock-tip">
              <BarChart3 size={16} aria-hidden="true" />
              <p>
                Aim for <strong>2–3 minutes per question</strong>. A strong answer names the rule, explains why it
                exists, and gives a concrete failure case.
              </p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">History</p>
                <h2>Recent mocks</h2>
              </div>
              <Trophy size={18} className="muted" aria-hidden="true" />
            </div>
            {recentSessions.length === 0 ? (
              <EmptyState
                icon={<Mic size={24} />}
                title="No mocks yet"
                action={
                  <button type="button" className="btn btn-secondary" onClick={() => begin()}>
                    Start a short mock
                  </button>
                }
              >
                Your first timed session will appear here with its score and timing.
              </EmptyState>
            ) : (
              <div className="session-list">
                {recentSessions.map((session) => {
                  const sessionScore = qualityScore(session.results.map((result) => result.grade));
                  return (
                    <div className="session-row" key={session.id}>
                      <div>
                        <strong>
                          {session.mode === 'staff-loop' ? 'Staff loop' : 'Quick drill'} ·{' '}
                          {focusLabel(session.focus, session.learningMode ?? mode)} ·{' '}
                          {session.results.length} questions
                        </strong>
                        <span className="muted small">{formatRelative(session.finishedAt)} · {formatDuration(session.seconds)}</span>
                      </div>
                      <span className={`session-score${sessionScore >= 70 ? ' good' : ''}`}>{sessionScore}%</span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="panel mock-role-hint">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Overlays</p>
                <h2>Target roles</h2>
              </div>
              <Link to="/settings" className="text-link">Edit</Link>
            </div>
            <div className="role-mini-list">
              {store.settings.roles.map((roleId) => {
                const role = [
                  { id: 'broad', name: 'Broad coverage' },
                  { id: 'systems', name: 'Systems / backend' },
                  { id: 'embedded', name: 'Embedded / real-time' },
                  { id: 'robotics', name: 'Robotics / autonomy' },
                  { id: 'hpc', name: 'High-performance computing' },
                  { id: 'gamedev', name: 'Game / graphics' },
                ].find((entry) => entry.id === roleId);
                return role ? <span key={roleId} className="role-mini">{role.name}</span> : null;
              })}
              {store.settings.roles.length === 0 && <span className="muted small">No overlays selected.</span>}
            </div>
            <p className="panel-note">
              Overlays weight prompt selection in quick drills and staff loops—embedded prioritizes `no_std`,
              MMIO, ABI, and deterministic memory; robotics prioritizes real-time loops, zero-copy IPC, and
              fault tolerance; HPC prioritizes cache/NUMA, SIMD, lock-free reclamation, and profiling. The
              universal core stays included.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
