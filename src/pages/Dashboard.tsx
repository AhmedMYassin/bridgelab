import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarCheck,
  CheckCircle2,
  CodeXml,
  Flame,
  Hammer,
  Layers,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { cards, labs, phases, roles, allBuildLabs, allCodeLabs } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { InlineMarkdown } from '../components/Markdown';
import {
  activityByDay,
  buildReviewQueue,
  computeStreak,
  formatDue,
  getNextDue,
  isConfident,
  isMastered,
  todayReviews,
} from '../lib/progress';
import { TRACK_META, percent, pluralize, qualityScore } from '../lib/ui';
import {
  DifficultyDots,
  PhasePill,
  ProgressBar,
  TrackBadge,
} from '../components/ui';

const COMPETENCIES: { label: string; tags: string[] }[] = [
  {
    label: 'Ownership & lifetimes',
    tags: ['ownership', 'lifetimes', 'borrowing', 'raii', 'move', 'copy', 'views', 'pin'],
  },
  {
    label: 'Abstraction & generics',
    tags: ['traits', 'generics', 'templates', 'inheritance', 'dispatch', 'enums', 'operator-overloading', 'concepts', 'monomorphization'],
  },
  {
    label: 'Errors & safety',
    tags: ['errors', 'exceptions', 'unsafe', 'ub', 'soundness', 'panic', 'review'],
  },
  {
    label: 'Concurrency & async',
    tags: ['concurrency', 'async', 'atomics', 'send-sync', 'coroutines', 'data-races'],
  },
  {
    label: 'Build, ABI & FFI',
    tags: ['build', 'cargo', 'cmake', 'abi', 'ffi', 'linking', 'dependencies', 'layout', 'tooling', 'packaging', 'reproducibility', 'cross-compilation', 'features'],
  },
  {
    label: 'Performance & low-level',
    tags: ['performance', 'allocators', 'optimization', 'memory', 'compile-time', 'macros', 'constexpr'],
  },
];

function toneForPercent(value: number): 'accent' | 'teal' | 'amber' | 'green' {
  if (value >= 70) return 'green';
  if (value >= 40) return 'teal';
  if (value > 0) return 'accent';
  return 'amber';
}

export function Dashboard() {
  const { store } = useProgress();
  const now = useMemo(() => new Date(), []);
  const queue = useMemo(() => buildReviewQueue(cards, store, now), [store, now]);
  const activity = useMemo(() => activityByDay(store, 14, now), [store, now]);
  const streak = useMemo(() => computeStreak(store, now), [store, now]);

  const introducedCards = cards.filter((card) => store.cards[card.id]);
  const confidentCards = cards.filter((card) => isConfident(store.cards[card.id]));
  const masteredCards = cards.filter((card) => isMastered(store.cards[card.id]));
  const reviewsToday = todayReviews(store, now);
  const nextDue = getNextDue(store, now);
  const nextCard =
    queue.queue[0]?.card ??
    cards.find((card) => !store.cards[card.id]) ??
    cards.find((card) => !isConfident(store.cards[card.id])) ??
    cards[0];

  const phaseStats = phases.map((phase) => {
    const phaseCards = cards.filter((card) => card.phase === phase.id);
    const solid = phaseCards.filter((card) => isConfident(store.cards[card.id])).length;
    const touched = phaseCards.filter((card) => store.cards[card.id]).length;
    return {
      phase,
      total: phaseCards.length,
      solid,
      touched,
      pct: percent(solid, phaseCards.length),
    };
  });

  const readiness = COMPETENCIES.map((competency) => {
    const related = cards.filter((card) =>
      card.tags.some((tag) => competency.tags.includes(tag)),
    );
    const touched = related.filter((card) => store.cards[card.id]).length;
    const score = qualityScore(related.map((card) => store.cards[card.id]?.lastGrade ?? 0));
    return { ...competency, score, total: related.length, touched };
  });

  const codeDone = allCodeLabs.filter((lab) => (store.labs[lab.id]?.attempts ?? 0) > 0).length;
  const buildDone = allBuildLabs.filter((lab) => (store.labs[lab.id]?.attempts ?? 0) > 0).length;
  const lastMock = store.sessions[store.sessions.length - 1];
  const lastMockAvg = lastMock ? qualityScore(lastMock.results.map((result) => result.grade)) : null;
  const maxActivity = Math.max(1, ...activity.map((day) => day.count));
  const selectedRoles = roles.filter((role) => store.settings.roles.includes(role.id));
  const totalActivity = activity.reduce((sum, day) => sum + day.count, 0);

  return (
    <div className="dashboard">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">
            <Sparkles size={14} aria-hidden="true" /> Concept-first C++ & Rust for C developers
          </p>
          <h1>
            Build the bridge from C.
            <span> Read code. Review it. Defend it.</span>
          </h1>
          <p className="hero-description">
            Fifty-five concept cards across nine phases, with code-reading labs, build diagnosis, and
            timed mock interviews. No syntax trivia—just the mental models behind the code.
          </p>
          <div className="hero-actions">
            {queue.totalDue > 0 ? (
              <Link to="/review" className="btn btn-primary">
                <Play size={16} aria-hidden="true" />
                Start today’s review · {queue.totalDue}
              </Link>
            ) : (
              <Link to={`/learn/${nextCard.id}`} className="btn btn-primary">
                <Play size={16} aria-hidden="true" />
                Continue with next concept
              </Link>
            )}
            <Link to="/learn" className="btn btn-ghost">
              Browse the concept bank
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="hero-notes">
            <span>
              <CheckCircle2 size={14} aria-hidden="true" /> 100% local — progress never leaves this browser
            </span>
            <span>
              <Layers size={14} aria-hidden="true" /> C++ and Rust learned side by side
            </span>
          </div>
        </div>
        <div className="hero-side">
          <div className="hero-ring" style={{ '--pct': `${percent(confidentCards.length, cards.length) * 3.6}deg` } as React.CSSProperties}>
            <div className="hero-ring-inner">
              <strong>{percent(confidentCards.length, cards.length)}%</strong>
              <span>concepts solid</span>
            </div>
          </div>
          <div className="hero-side-meta">
            <div>
              <strong>{introducedCards.length}</strong>
              <span>introduced</span>
            </div>
            <div>
              <strong>{confidentCards.length}</strong>
              <span>confident</span>
            </div>
            <div>
              <strong>{masteredCards.length}</strong>
              <span>mastered</span>
            </div>
          </div>
        </div>
      </section>

      <section className="stat-grid" aria-label="Progress summary">
        <div className="stat-card">
          <span className="stat-icon tone-accent">
            <Brain size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Concepts introduced</p>
            <p className="stat-value">
              {introducedCards.length}
              <span> / {cards.length}</span>
            </p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon tone-teal">
            <CheckCircle2 size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Confident (Good+)</p>
            <p className="stat-value">
              {confidentCards.length}
              <span> / {cards.length}</span>
            </p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon tone-violet">
            <CalendarCheck size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Reviews today</p>
            <p className="stat-value">
              {reviewsToday}
              <span> / goal {store.settings.dailyNewLimit} new</span>
            </p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon tone-amber">
            <Flame size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Study streak</p>
            <p className="stat-value">
              {streak}
              <span> {streak === 1 ? 'day' : 'days'}</span>
            </p>
          </div>
        </div>
      </section>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <section className="panel next-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Up next</p>
                <h2>{queue.totalDue > 0 ? 'Your next review is ready' : 'Continue the curriculum'}</h2>
              </div>
              <Link to="/review" className="text-link">
                Review queue <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <div className="next-card">
              <div className="next-card-main">
                <div className="card-meta-row">
                  <TrackBadge track={nextCard.track} />
                  <PhasePill phase={nextCard.phase} name={phases.find((p) => p.id === nextCard.phase)?.name} />
                  <DifficultyDots difficulty={nextCard.difficulty} />
                  <span className="muted small">{nextCard.minutes} min</span>
                </div>
                <h3>
                  <InlineMarkdown>{nextCard.title}</InlineMarkdown>
                </h3>
                <p className="next-card-tags">
                  {nextCard.tags.slice(0, 4).map((tag) => (
                    <span key={tag} className="tag">#{tag}</span>
                  ))}
                </p>
              </div>
              <Link
                to={queue.totalDue > 0 ? '/review' : `/learn/${nextCard.id}`}
                className="btn btn-primary btn-small"
              >
                {queue.totalDue > 0 ? 'Start review' : 'Open concept'}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="queue-breakdown">
              <span>
                <i className="dot-new" /> {pluralize(queue.newRemaining, 'new card')} available
              </span>
              <span>
                <RotateCcw size={13} aria-hidden="true" /> {pluralize(queue.dueReviews, 'review')} due
              </span>
              <span className="muted">
                {nextDue ? `Next scheduled review ${formatDue(nextDue, now)}` : 'No scheduled reviews yet'}
              </span>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Curriculum</p>
                <h2>Nine phases, one bridge</h2>
              </div>
              <span className="muted small">{confidentCards.length} of {cards.length} confident</span>
            </div>
            <div className="phase-list">
              {phaseStats.map(({ phase, total, solid, touched, pct }) => (
                <Link
                  key={phase.id}
                  to={`/learn?phase=${phase.id}`}
                  className="phase-row"
                >
                  <span className={`phase-number phase-${phase.id}`}>{phase.id}</span>
                  <div className="phase-row-main">
                    <div className="phase-row-title">
                      <strong>{phase.name}</strong>
                      <span className="muted small">
                        {touched ? `${solid} solid · ${total} cards` : `${total} cards`}
                      </span>
                    </div>
                    <ProgressBar value={pct} height={6} tone={toneForPercent(pct)} />
                    <p className="phase-focus">{phase.focus.join(' · ')}</p>
                  </div>
                  <span className="phase-weeks">{phase.weeks}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Practice</p>
                <h2>Labs & interview reps</h2>
              </div>
              <span className="muted small">{totalActivity} activities in 14 days</span>
            </div>
            <div className="practice-grid">
              <Link to="/labs/code" className="practice-card">
                <span className="practice-icon tone-accent">
                  <CodeXml size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong>Code Lab</strong>
                  <p>{codeDone} of {allCodeLabs.length} reading & review labs attempted</p>
                </div>
                <ProgressBar value={percent(codeDone, allCodeLabs.length)} height={5} />
              </Link>
              <Link to="/labs/build" className="practice-card">
                <span className="practice-icon tone-amber">
                  <Hammer size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong>Build Lab</strong>
                  <p>{buildDone} of {allBuildLabs.length} build diagnosis scenarios attempted</p>
                </div>
                <ProgressBar value={percent(buildDone, allBuildLabs.length)} height={5} tone="amber" />
              </Link>
              <Link to="/mock" className="practice-card">
                <span className="practice-icon tone-violet">
                  <Mic size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong>Mock Interview</strong>
                  <p>
                    {lastMock
                      ? `Last session ${lastMockAvg}% · ${lastMock.results.length} questions`
                      : 'No mock session yet. Start with five questions.'}
                  </p>
                </div>
                <ProgressBar value={lastMockAvg ?? 0} height={5} tone="violet" />
              </Link>
            </div>
          </section>
        </div>

        <aside className="dashboard-side">
          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Readiness signal</p>
                <h2>Where you stand</h2>
              </div>
              <Target size={18} className="muted" aria-hidden="true" />
            </div>
            <div className="readiness-list">
              {readiness.map((item) => (
                <div className="readiness-row" key={item.label}>
                  <div className="readiness-top">
                    <span>{item.label}</span>
                    <strong>{item.score}%</strong>
                  </div>
                  <ProgressBar value={item.score} height={6} tone={item.score >= 60 ? 'teal' : 'accent'} />
                  <span className="muted small">{item.touched} of {item.total} concepts touched</span>
                </div>
              ))}
            </div>
            <p className="panel-note">
              This is a study signal, not a pass prediction. Mock interviews and code-review accuracy are
              the real readiness checks.
            </p>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Last 14 days</p>
                <h2>Study rhythm</h2>
              </div>
              <span className="muted small">streak {streak}</span>
            </div>
            <div className="activity-chart" role="img" aria-label="Study activity over the last 14 days">
              {activity.map((day, index) => (
                <div className="activity-col" key={day.date} title={`${day.date}: ${day.count} activities`}>
                  <div className="activity-bar-wrap">
                    <div
                      className={`activity-bar${day.count === 0 ? ' empty' : ''}`}
                      style={{ height: `${day.count === 0 ? 4 : 12 + (day.count / maxActivity) * 88}%` }}
                    />
                  </div>
                  <span>{index === activity.length - 1 ? 'Today' : index % 3 === 0 ? day.date.slice(8) : ''}</span>
                </div>
              ))}
            </div>
            <div className="practice-mini">
              <div>
                <span className="stat-mini-label">Concept bank</span>
                <strong>{cards.length} Q&As</strong>
              </div>
              <div>
                <span className="stat-mini-label">Labs</span>
                <strong>{labs.length} scenarios</strong>
              </div>
              <div>
                <span className="stat-mini-label">Mocks</span>
                <strong>{store.sessions.length}</strong>
              </div>
            </div>
          </section>

          <section className="panel role-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Interview focus</p>
                <h2>Your overlays</h2>
              </div>
              <Link to="/settings" className="text-link">Edit</Link>
            </div>
            <div className="role-list">
              {selectedRoles.length === 0 && <p className="muted small">No role overlays selected.</p>}
              {selectedRoles.map((role) => (
                <div key={role.id} className="role-chip-row">
                  <strong>{role.name}</strong>
                  <span>{role.topics.join(' · ')}</span>
                </div>
              ))}
            </div>
            <div className="grade-legend">
              <span><i className="legend-dot" /> 0–1 learning</span>
              <span><i className="legend-dot good" /> 2–3 confident</span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
