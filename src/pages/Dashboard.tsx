import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarCheck,
  CheckCircle2,
  CodeXml,
  Cog,
  Dumbbell,
  Flame,
  Hammer,
  Layers,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { questions, drills, labs, roles, allBuildLabs, allCodeLabs, roadmapByTrack } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { InlineMarkdown } from '../components/Markdown';
import {
  activityByDay,
  buildDrillReviewQueue,
  buildLabReviewQueue,
  buildReviewQueue,
  computeStreak,
  formatDue,
  getNextDue,
  isConfident,
  isMastered,
  todayReviews,
} from '../lib/progress';
import {
  COMPETENCY_LABEL,
  COMPETENCY_ORDER,
  TRACK_META,
  itemCompetency,
  questionLevel,
  labLevel,
  percent,
  pluralize,
  qualityScore,
} from '../lib/ui';
import {
  filterByMode,
  LEARNING_MODES,
  MODE_META,
  sessionBelongsToMode,
} from '../lib/mode';
import { computeReadinessGates, gateStatusLabel } from '../lib/readiness';
import { selectedRoleBoost } from '../lib/roles';
import { ModeSwitch } from '../components/ModeSwitch';
import { QuestionBank } from '../components/QuestionBank';
import {
  DifficultyDots,
  LevelBadge,
  ProgressBar,
  TrackBadge,
} from '../components/ui';
import type { LearningMode } from '../types';

function toneForPercent(value: number): 'accent' | 'teal' | 'amber' | 'green' {
  if (value >= 70) return 'green';
  if (value >= 40) return 'teal';
  if (value > 0) return 'accent';
  return 'amber';
}

function ModeChooser() {
  const { updateSettings } = useProgress();
  const choices = LEARNING_MODES.map((mode) => {
    const Icon = mode === 'cpp' ? CodeXml : Cog;
    return {
      mode,
      Icon,
      questionCount: filterByMode(questions, mode).length,
      labCount: filterByMode(labs, mode).length,
      drillCount: filterByMode(drills, mode).length,
    };
  });

  return (
    <div className="mode-chooser">
      <section className="mode-chooser-hero">
        <p className="eyebrow">
          <Sparkles size={14} aria-hidden="true" /> Choose your learning mode
        </p>
        <h1>
          One bridge.
          <span> Two ways across.</span>
        </h1>
        <p>
          Pick the language you want to focus on. Your home page, question bank, review queue, drills,
          labs, and mocks will follow that mode. Cross-language bridge drills and labs stay visible in both.
        </p>
      </section>

      <div className="mode-choice-grid" role="group" aria-label="Choose a learning mode">
        {choices.map(({ mode, Icon, questionCount, labCount, drillCount }) => (
          <article key={mode} className={`mode-choice mode-choice-${mode}`}>
            <div className="mode-choice-top">
              <span className="mode-choice-icon" aria-hidden="true">
                <Icon size={25} />
              </span>
              <span className="mode-choice-tag">{MODE_META[mode].title}</span>
            </div>
            <h2>
              {mode === 'cpp' ? 'Read C++ with intent.' : 'Read Rust with confidence.'}
            </h2>
            <p>{MODE_META[mode].description}</p>
            <div className="mode-choice-stats" aria-label={`${MODE_META[mode].label} mode content`}>
              <span>
                <strong>{questionCount}</strong> roadmap questions
              </span>
              <span>
                <strong>{labCount}</strong> labs
              </span>
              <span>
                <strong>{drillCount}</strong> drills
              </span>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-large"
              onClick={() => updateSettings({ mode })}
            >
              Enter {MODE_META[mode].label} mode
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </article>
        ))}
      </div>

      <div className="mode-chooser-note panel">
        <Layers size={18} aria-hidden="true" />
        <p>
          <strong>Switch whenever you want.</strong> The mode toggle stays in the sidebar on desktop and
          in the top bar on mobile. Progress and schedules are shared across both modes, so
          nothing is lost when you change focus.
        </p>
      </div>
    </div>
  );
}

export function Dashboard() {
  const { store } = useProgress();
  const mode = store.settings.mode;
  if (!mode) return <ModeChooser />;
  return <DashboardForMode key={mode} mode={mode} />;
}

function DashboardForMode({ mode }: { mode: LearningMode }) {
  const { store } = useProgress();
  const now = useMemo(() => new Date(), []);
  const modeQuestions = useMemo(() => filterByMode(questions, mode), [mode]);
  const modeLabs = useMemo(() => filterByMode(labs, mode), [mode]);
  const modeCodeLabs = useMemo(() => filterByMode(allCodeLabs, mode), [mode]);
  const modeBuildLabs = useMemo(() => filterByMode(allBuildLabs, mode), [mode]);
  const modeDrills = useMemo(() => filterByMode(drills, mode), [mode]);

  const queue = useMemo(() => buildReviewQueue(modeQuestions, store, now), [modeQuestions, store, now]);
  const dueDrills = useMemo(
    () => buildDrillReviewQueue(modeDrills, store, now),
    [modeDrills, store, now],
  );
  const dueLabs = useMemo(() => buildLabReviewQueue(modeLabs, store, now), [modeLabs, store, now]);
  const gates = useMemo(
    () => computeReadinessGates(modeQuestions, modeLabs, store, mode),
    [modeQuestions, modeLabs, store, mode],
  );
  const activity = useMemo(() => activityByDay(store, 14, now, questions), [store, now]);
  const streak = useMemo(() => computeStreak(store, now, questions), [store, now]);

  const introducedQuestions = modeQuestions.filter((question) => store.cards[question.id]);
  const confidentQuestions = modeQuestions.filter((question) => isConfident(store.cards[question.id]));
  const masteredQuestions = modeQuestions.filter((question) => isMastered(store.cards[question.id]));
  const reviewsToday = todayReviews(store, now, modeQuestions);
  const nextDue = getNextDue(store, now, modeQuestions);
  const nextQuestion =
    queue.queue[0]?.question ??
    modeQuestions.find((question) => !store.cards[question.id]) ??
    modeQuestions.find((question) => !isConfident(store.cards[question.id])) ??
    modeQuestions[0];

  const moduleStats = roadmapByTrack[mode].map((module) => {
    const moduleQuestions = modeQuestions.filter((question) => question.moduleId === module.id);
    const solid = moduleQuestions.filter((question) => isConfident(store.cards[question.id])).length;
    const touched = moduleQuestions.filter((question) => store.cards[question.id]).length;
    return {
      module,
      total: moduleQuestions.length,
      solid,
      touched,
      pct: percent(solid, moduleQuestions.length),
    };
  });

  const competencyCoverage = COMPETENCY_ORDER.map((competency) => {
    const related = modeQuestions.filter((question) => itemCompetency(question) === competency);
    const touchedQuestions = related.filter((question) => store.cards[question.id]);
    const confident = related.filter((card) => isConfident(store.cards[card.id])).length;
    const score = touchedQuestions.length
      ? qualityScore(touchedQuestions.map((question) => store.cards[question.id].lastGrade))
      : 0;
    return {
      id: competency,
      label: COMPETENCY_LABEL[competency],
      score,
      total: related.length,
      touched: touchedQuestions.length,
      confident,
    };
  }).filter((item) => item.total > 0);

  const codeDone = modeCodeLabs.filter((lab) => (store.labs[lab.id]?.attempts ?? 0) > 0).length;
  const drillsDone = modeDrills.filter((drill) => (store.drills[drill.id]?.attempts ?? 0) > 0).length;
  const buildDone = modeBuildLabs.filter((lab) => (store.labs[lab.id]?.attempts ?? 0) > 0).length;
  const lastMock = [...store.sessions].reverse().find((session) => sessionBelongsToMode(session, mode));
  const lastMockAvg = lastMock ? qualityScore(lastMock.results.map((result) => result.grade)) : null;
  const maxActivity = Math.max(1, ...activity.map((day) => day.count));
  const selectedRoles = roles.filter((role) => store.settings.roles.includes(role.id));
  const selectedRoleStats = selectedRoles.map((role) => ({
    ...role,
    matches: [...modeQuestions, ...modeLabs].filter(
      (item) =>
        selectedRoleBoost(
          {
            tags: item.tags,
            title: item.title,
            competency: itemCompetency(item),
            track: item.track,
            type: 'questionKind' in item ? item.questionKind : item.kind,
          },
          role.id,
        ) > 0,
    ).length,
  }));
  const totalActivity = activity.reduce((sum, day) => sum + day.count, 0);
  const metGates = gates.filter((gate) => gate.status === 'met').length;

  return (
    <div className="dashboard">
      <section className="hero-panel">
        <div className="hero-copy">
          <div className="hero-mode-bar">
            <span className="hero-mode-label">
              <Layers size={14} aria-hidden="true" /> Learning in <strong>{MODE_META[mode].title}</strong>
            </span>
            <ModeSwitch variant="hero" />
          </div>
          <p className="eyebrow">
            <Sparkles size={14} aria-hidden="true" /> {MODE_META[mode].label} mode · roadmap-driven for C
            developers
          </p>
          <h1>
            Build the bridge from C.
            <span> Read code. Review it. Defend it.</span>
          </h1>
          <p className="hero-description">
            {modeQuestions.length} roadmap interview questions and exercises across{' '}
            {roadmapByTrack[mode].length} {MODE_META[mode].label} modules, with {modeLabs.length}{' '}
            diagnosis and review labs, reference-context comparison, and timed mock loops. No syntax
            trivia—build the mental models that let you read any {MODE_META[mode].label} snippet.
          </p>
          <div className="hero-actions">
            {queue.totalDue > 0 ? (
              <Link to="/review" className="btn btn-primary">
                <Play size={16} aria-hidden="true" />
                Start today’s review · {queue.totalDue}
              </Link>
            ) : (
              <Link to={`/questions/${nextQuestion.id}`} className="btn btn-primary">
                <Play size={16} aria-hidden="true" />
                Continue with next question
              </Link>
            )}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() =>
                document
                  .getElementById('question-bank')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            >
              Browse roadmap questions
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="hero-notes">
            <span>
              <CheckCircle2 size={14} aria-hidden="true" /> 100% local — progress never leaves this browser
            </span>
            <span>
              <Layers size={14} aria-hidden="true" /> {MODE_META[mode].title} includes shared C++ ↔ Rust
              bridge drills
            </span>
          </div>
        </div>
        <div className="hero-side">
          <div className="hero-ring" style={{ '--pct': `${percent(confidentQuestions.length, modeQuestions.length) * 3.6}deg` } as React.CSSProperties}>
            <div className="hero-ring-inner">
              <strong>{percent(confidentQuestions.length, modeQuestions.length)}%</strong>
              <span>questions solid</span>
            </div>
          </div>
          <div className="hero-side-meta">
            <div>
              <strong>{introducedQuestions.length}</strong>
              <span>introduced</span>
            </div>
            <div>
              <strong>{confidentQuestions.length}</strong>
              <span>confident</span>
            </div>
            <div>
              <strong>{masteredQuestions.length}</strong>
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
            <p className="stat-label">Questions introduced</p>
            <p className="stat-value">
              {introducedQuestions.length}
              <span> / {modeQuestions.length}</span>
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
              {confidentQuestions.length}
              <span> / {modeQuestions.length}</span>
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

      <QuestionBank mode={mode} />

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
                  <TrackBadge track={nextQuestion.track} />
                  <span className="badge badge-soft">Module {nextQuestion.phase}</span>
                  <DifficultyDots difficulty={nextQuestion.difficulty} />
                  <LevelBadge level={questionLevel(nextQuestion)} />
                  <span className="muted small">{nextQuestion.minutes} min</span>
                </div>
                <h3>
                  <InlineMarkdown>{nextQuestion.title}</InlineMarkdown>
                </h3>
                <p className="next-card-tags">
                  {nextQuestion.tags.slice(0, 4).map((tag) => (
                    <span key={tag} className="tag">#{tag}</span>
                  ))}
                </p>
              </div>
              <Link
                to={queue.totalDue > 0 ? '/review' : `/questions/${nextQuestion.id}`}
                className="btn btn-primary btn-small"
              >
                {queue.totalDue > 0 ? 'Start review' : 'Open question'}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="queue-breakdown">
              <span>
                <i className="dot-new" /> {pluralize(queue.newRemaining, 'new question')} available
              </span>
              <span>
                <RotateCcw size={13} aria-hidden="true" /> {pluralize(queue.dueReviews, 'review')} due
              </span>
              {dueDrills.length > 0 && (
                <span>
                  <Dumbbell size={13} aria-hidden="true" /> {pluralize(dueDrills.length, 'drill')} due for a rep
                </span>
              )}
              {dueLabs.length > 0 && (
                <span>
                  <Hammer size={13} aria-hidden="true" /> {pluralize(dueLabs.length, 'lab')} due for another pass
                </span>
              )}
              <span className="muted">
                {nextDue ? `Next scheduled review ${formatDue(nextDue, now)}` : 'No scheduled reviews yet'}
              </span>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Curriculum</p>
                <h2>{MODE_META[mode].label} roadmap modules</h2>
              </div>
              <span className="muted small">{confidentQuestions.length} of {modeQuestions.length} confident</span>
            </div>
            <div className="phase-list">
              {moduleStats.map(({ module, total, solid, touched, pct }) => (
                <Link
                  key={module.id}
                  to={`/?module=${module.id}`}
                  className="phase-row"
                >
                  <span className="phase-number">{module.number}</span>
                  <div className="phase-row-main">
                    <div className="phase-row-title">
                      <strong>{module.title}</strong>
                      <span className="muted small">
                        {touched ? `${solid} solid · ${total} questions` : `${total} questions`}
                      </span>
                    </div>
                    <ProgressBar value={pct} height={6} tone={toneForPercent(pct)} />
                    <p className="phase-focus">{module.topics.slice(0, 4).join(' · ')}</p>
                  </div>
                  <span className="phase-weeks">{total} Q</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Practice</p>
                <h2>Drills, labs & interview reps</h2>
              </div>
              <span className="muted small">{totalActivity} activities in 14 days · both modes</span>
            </div>
            <div className="practice-grid">
              {modeDrills.length > 0 && (
                <Link to="/drills" className="practice-card">
                  <span className="practice-icon tone-teal">
                    <Dumbbell size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <strong>Practice Drills</strong>
                    <p>{drillsDone} of {modeDrills.length} short drills attempted</p>
                  </div>
                  <ProgressBar value={percent(drillsDone, modeDrills.length)} height={5} tone="teal" />
                </Link>
              )}
              <Link to="/labs/code" className="practice-card">
                <span className="practice-icon tone-accent">
                  <CodeXml size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong>Code Lab</strong>
                  <p>{codeDone} of {modeCodeLabs.length} reading & review labs attempted</p>
                </div>
                <ProgressBar value={percent(codeDone, modeCodeLabs.length)} height={5} />
              </Link>
              <Link to="/labs/build" className="practice-card">
                <span className="practice-icon tone-amber">
                  <Hammer size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong>Build Lab</strong>
                  <p>{buildDone} of {modeBuildLabs.length} build diagnosis scenarios attempted</p>
                </div>
                <ProgressBar value={percent(buildDone, modeBuildLabs.length)} height={5} tone="amber" />
              </Link>
              <Link to="/mock" className="practice-card">
                <span className="practice-icon tone-violet">
                  <Mic size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong>Mock Interview</strong>
                  <p>
                    {lastMock
                      ? `Last ${lastMock.mode === 'staff-loop' ? 'staff loop' : 'quick drill'} ${lastMockAvg}% · ${lastMock.results.length} questions`
                      : 'No mock session yet. Try a quick drill or a stratified staff loop.'}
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
                <p className="eyebrow">Evidence gates</p>
                <h2>Where you stand</h2>
              </div>
              <Target size={18} className="muted" aria-hidden="true" />
            </div>
            <div className="gate-list">
              {gates.map((gate) => (
                <div className={`gate-row gate-${gate.status}`} key={gate.id}>
                  <div className="gate-top">
                    <span>{gate.label}</span>
                    <span className={`gate-status gate-status-${gate.status}`}>
                      {gateStatusLabel(gate.status)}
                    </span>
                  </div>
                  <ProgressBar
                    value={gate.pct}
                    height={6}
                    tone={gate.status === 'met' ? 'green' : gate.status === 'missing' ? 'amber' : 'teal'}
                  />
                  <div className="gate-foot">
                    <span className="gate-count">
                      {gate.current} / {gate.target}
                    </span>
                    <span className="muted small">{gate.description}</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="panel-note">
              {metGates} of {gates.length} evidence gates met. “Evidence missing” means you have not attempted
              that kind of work yet, not that you failed it. This is still a local study signal, not a hiring
              prediction.
            </p>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Competency breadth</p>
                <h2>Competency coverage</h2>
              </div>
              <Layers size={18} className="muted" aria-hidden="true" />
            </div>
            <div className="readiness-list">
              {competencyCoverage.map((item) => (
                <div className="readiness-row" key={item.id}>
                  <div className="readiness-top">
                    <span>{item.label}</span>
                    <strong>{item.touched === 0 ? '—' : `${item.score}%`}</strong>
                  </div>
                  <ProgressBar
                    value={item.touched === 0 ? 0 : item.score}
                    height={6}
                    tone={item.touched === 0 ? 'amber' : item.score >= 60 ? 'teal' : 'accent'}
                  />
                  <span className="muted small">
                    {item.touched === 0
                      ? `No evidence yet · ${item.total} questions available`
                      : `${item.touched} of ${item.total} touched · ${item.confident} confident`}
                  </span>
                </div>
              ))}
            </div>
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
                <span className="stat-mini-label">Question bank</span>
                <strong>{modeQuestions.length} roadmap Qs</strong>
              </div>
              <div>
                <span className="stat-mini-label">Drills</span>
                <strong>{modeDrills.length} reps</strong>
              </div>
              <div>
                <span className="stat-mini-label">Labs</span>
                <strong>{modeLabs.length} scenarios</strong>
              </div>
              <div>
                <span className="stat-mini-label">Mocks</span>
                <strong>{store.sessions.filter((session) => sessionBelongsToMode(session, mode)).length}</strong>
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
              {selectedRoleStats.length === 0 && <p className="muted small">No role overlays selected.</p>}
              {selectedRoleStats.map((role) => (
                <div key={role.id} className="role-chip-row">
                  <strong>{role.name}</strong>
                  <span>{role.id === 'broad' ? 'Universal core' : `${role.matches} weighted prompts`}</span>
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
