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
import { allBuildLabs, allCodeLabs, cards, phases } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { formatDuration, formatRelative } from '../lib/progress';
import { qualityScore } from '../lib/ui';
import type { Card, Grade, Lab, MockQuestionResult, MockSession, Track } from '../types';
import { CardAnswer, CardPrompt } from '../components/CardContent';
import { CodeBlock } from '../components/CodeBlock';
import { InlineMarkdown, Markdown } from '../components/Markdown';
import {
  EmptyState,
  PageHeader,
  PhasePill,
  SelfGrade,
  TrackBadge,
} from '../components/ui';

type MockFocus = 'mixed' | Track;
type MockItem =
  | { key: string; kind: 'card'; card: Card }
  | { key: string; kind: 'lab'; lab: Lab };

const FOCUS_OPTIONS: { value: MockFocus; label: string; description: string }[] = [
  { value: 'mixed', label: 'Mixed', description: 'Both languages, concept cards and code/build labs.' },
  { value: 'cpp', label: 'C++', description: 'C++ semantics, build, ABI, and review.' },
  { value: 'rust', label: 'Rust', description: 'Ownership, traits, async, Cargo, and unsafe.' },
  { value: 'shared', label: 'Shared', description: 'Cross-language concepts, linking, concurrency, FFI.' },
];

const COUNT_OPTIONS = [5, 8, 12] as const;

function mockPool(focus: MockFocus): MockItem[] {
  const cardItems: MockItem[] = cards
    .filter((card) => focus === 'mixed' || card.track === focus)
    .map((card) => ({ key: `card:${card.id}`, kind: 'card', card }));
  const labItems: MockItem[] = [...allCodeLabs, ...allBuildLabs]
    .filter((lab) => focus === 'mixed' || lab.track === focus)
    .map((lab) => ({ key: `lab:${lab.id}`, kind: 'lab', lab }));
  return [...cardItems, ...labItems];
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
  return item.kind === 'card' ? item.card.track : item.lab.track;
}

function itemPhase(item: MockItem): number {
  return item.kind === 'card' ? item.card.phase : item.lab.phase;
}

function itemTitle(item: MockItem): string {
  return item.kind === 'card' ? item.card.title : item.lab.title;
}

function itemMinutes(item: MockItem): number {
  return item.kind === 'card' ? item.card.minutes : item.lab.minutes;
}

function itemKindLabel(item: MockItem): string {
  if (item.kind === 'card') return 'Concept';
  return item.lab.kind === 'build' ? 'Build lab' : 'Code lab';
}

function MockQuestion({ item }: { item: MockItem }) {
  if (item.kind === 'card') {
    return <CardPrompt card={item.card} showTitle={false} />;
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
  if (item.kind === 'card') {
    return <CardAnswer card={item.card} />;
  }
  return (
    <div className="answer-block">
      <section className="answer-section">
        <div className="section-label">Model analysis</div>
        <Markdown>{item.lab.modelAnswer}</Markdown>
      </section>
      {item.lab.checklist && item.lab.checklist.length > 0 && (
        <section className="answer-card">
          <div className="section-label">Review checklist</div>
          <ul className="check-list">
            {item.lab.checklist.map((entry) => (
              <li key={entry}>
                <InlineMarkdown>{entry}</InlineMarkdown>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function focusLabel(focus: MockFocus): string {
  return FOCUS_OPTIONS.find((option) => option.value === focus)?.label ?? focus;
}

export function MockInterview() {
  const { store, saveMock } = useProgress();
  const [focus, setFocus] = useState<MockFocus>('mixed');
  const [count, setCount] = useState<(typeof COUNT_OPTIONS)[number]>(8);
  const [stage, setStage] = useState<'setup' | 'active' | 'results'>('setup');
  const [questions, setQuestions] = useState<MockItem[]>([]);
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<'answer' | 'reveal'>('answer');
  const [notes, setNotes] = useState('');
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [results, setResults] = useState<MockQuestionResult[]>([]);
  const [activeFocus, setActiveFocus] = useState<MockFocus>('mixed');

  const pool = useMemo(() => mockPool(focus), [focus]);
  const current = questions[index];
  const recentSessions = [...store.sessions].reverse().slice(0, 4);

  useEffect(() => {
    if (stage !== 'active') return;
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [stage, startedAt]);

  const begin = (nextFocus: MockFocus = focus, nextCount: number = count) => {
    const available = mockPool(nextFocus);
    const selected = shuffled(available).slice(0, Math.min(nextCount, available.length));
    setQuestions(selected);
    setIndex(0);
    setStep('answer');
    setNotes('');
    setResults([]);
    setActiveFocus(nextFocus);
    setStartedAt(Date.now());
    setElapsed(0);
    setStage('active');
    window.scrollTo({ top: 0 });
  };

  const finish = (finalResults: MockQuestionResult[], finalStartedAt = startedAt, finalFocus: MockFocus = activeFocus) => {
    const finishedAt = new Date();
    const session: MockSession = {
      id: `mock-${finishedAt.getTime()}`,
      startedAt: new Date(finalStartedAt).toISOString(),
      finishedAt: finishedAt.toISOString(),
      seconds: Math.max(0, Math.floor((finishedAt.getTime() - finalStartedAt) / 1000)),
      focus: finalFocus,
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
        itemId: current.kind === 'card' ? current.card.id : current.lab.id,
        title: itemTitle(current),
        note: notes,
        grade: value,
      },
    ];
    setResults(nextResults);
    if (index + 1 >= questions.length) {
      finish(nextResults);
    } else {
      setIndex(index + 1);
      setStep('answer');
      setNotes('');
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
              <PhasePill phase={itemPhase(current)} name={phaseName} />
              <span className="badge badge-type">{itemKindLabel(current)}</span>
              <span className="badge badge-soft">{focusLabel(activeFocus)} mock</span>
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
              <>
                <section className="notes-section mock-notes">
                  <label htmlFor="mock-notes">
                    <span className="section-label">
                      <Mic size={15} aria-hidden="true" />
                      Your answer notes
                    </span>
                    <span className="muted small">Speak the answer aloud, then capture the key points here.</span>
                  </label>
                  <textarea
                    id="mock-notes"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Key points, trade-offs, a failure mode, and the fix you would propose…"
                    rows={5}
                    autoFocus
                  />
                </section>
                <div className="reveal-panel">
                  <p>The timer keeps running. Submit when you have committed to an answer.</p>
                  <button type="button" className="btn btn-primary btn-large" onClick={submitAnswer}>
                    <Eye size={17} aria-hidden="true" />
                    Submit & reveal model answer
                  </button>
                </div>
              </>
            ) : (
              <>
                {notes.trim() && (
                  <section className="mock-answer-notes">
                    <div className="section-label">Your answer</div>
                    <p>{notes}</p>
                  </section>
                )}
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
          description="Review the answers you found hardest first. Then revisit the concepts and labs you marked Again or Hard."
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
              <p className="eyebrow">{focusLabel(activeFocus)} loop · {total} of {answers} answered</p>
              <h2>
                {score >= 80
                  ? 'Interview-ready on this sample.'
                  : score >= 60
                    ? 'Solid foundation, a few gaps to close.'
                    : 'Useful diagnostic. Turn the misses into review cards.'}
              </h2>
              <p>
                {good} of {total} answers were Good or Easy. The score is a self-assessment signal, not a hiring prediction—your explanations and code-review accuracy matter more than the number.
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
                (question.kind === 'card' ? question.card.id : question.lab.id) === result.itemId,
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
                  {result.note.trim() ? (
                    <div className="debrief-note">
                      <span className="section-label">Your answer</span>
                      <p>{result.note}</p>
                    </div>
                  ) : (
                    <p className="muted small">No written notes for this answer.</p>
                  )}
                  {item && <MockAnswer item={item} />}
                </div>
              </details>
            );
          })}
        </div>

        <div className="mock-results-actions">
          <button type="button" className="btn btn-primary" onClick={() => begin(activeFocus, COUNT_OPTIONS.includes(count) ? count : 8)}>
            <RotateCcw size={16} aria-hidden="true" />
            New {focusLabel(activeFocus)} mock
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setStage('setup')}>
            Change setup
          </button>
          <Link to="/review" className="btn btn-ghost">
            Review weak cards
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mock-page">
      <PageHeader
        eyebrow="Mock interview"
        title="Practice thinking out loud"
        description="A timed, random sample of concept questions, code reviews, and build diagnosis. Write your answer, reveal the model, then grade yourself honestly."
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
            <span className="setup-label">Focus</span>
            <div className="focus-grid">
              {FOCUS_OPTIONS.map((option) => (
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

          <div className="setup-availability">
            <span>
              <strong>{pool.length}</strong> prompts available in {focusLabel(focus)}
            </span>
            <span className="muted small">
              {pool.filter((item) => item.kind === 'card').length} concepts · {pool.filter((item) => item.kind === 'lab').length} labs
            </span>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-large setup-start"
            onClick={() => begin()}
          >
            <Play size={17} aria-hidden="true" />
            Start {Math.min(count, pool.length)}-question mock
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
                <h2>Think, commit, compare</h2>
              </div>
              <Mic size={18} className="muted" aria-hidden="true" />
            </div>
            <ol className="how-list">
              <li>
                <span>1</span>
                <div>
                  <strong>Answer aloud first.</strong>
                  <p>Explain the mechanism, the C contrast, and one failure mode before writing notes.</p>
                </div>
              </li>
              <li>
                <span>2</span>
                <div>
                  <strong>Reveal and grade.</strong>
                  <p>Compare against the model answer. Mark Good only if your explanation was complete and accurate.</p>
                </div>
              </li>
              <li>
                <span>3</span>
                <div>
                  <strong>Debrief the misses.</strong>
                  <p>Re-read the weak concepts, then open them in Learn and Review to reschedule them.</p>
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
                        <strong>{focusLabel(session.focus)} · {session.results.length} questions</strong>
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
                  { id: 'embedded', name: 'Embedded / low-level' },
                  { id: 'gamedev', name: 'Game / graphics / HPC' },
                ].find((entry) => entry.id === roleId);
                return role ? <span key={roleId} className="role-mini">{role.name}</span> : null;
              })}
              {store.settings.roles.length === 0 && <span className="muted small">No overlays selected.</span>}
            </div>
            <p className="panel-note">
              Overlays shape how you should weight your debrief—embedded means spending extra debrief time on unsafe,
              ABI, and cross-compilation prompts; game/HPC means allocators, layout, and concurrency.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
