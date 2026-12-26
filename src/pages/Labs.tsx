import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Eye,
  FileCode2,
  Hammer,
  Lightbulb,
  ListChecks,
  PenLine,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import { allBuildLabs, allCodeLabs, phases } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode, MODE_META, modeIncludesTrack, tracksForMode } from '../lib/mode';
import { formatRelative } from '../lib/progress';
import { cardCompetency, labLevel } from '../lib/ui';
import type { Lab, LearningMode, Track } from '../types';
import { CodeBlock } from '../components/CodeBlock';
import { RubricChecklist } from '../components/AnswerCapture';
import { InlineMarkdown, Markdown } from '../components/Markdown';
import {
  CompetencyBadge,
  EmptyState,
  LevelBadge,
  PageHeader,
  PhasePill,
  ProgressBar,
  ScopeBadge,
  SelfGrade,
  TrackBadge,
} from '../components/ui';

type LabKindParam = 'code' | 'build';

const LAB_CONFIG = {
  code: {
    eyebrow: 'Code Lab',
    title: 'Read code like a reviewer',
    description:
      'Realistic snippets with subtle lifetime, exception-safety, ownership, and concurrency problems. Diagnose before revealing the model analysis.',
    icon: FileCode2,
    accent: 'accent' as const,
    items: allCodeLabs,
    emptyTitle: 'No code labs yet',
  },
  build: {
    eyebrow: 'Build Lab',
    title: 'Diagnose the build, not just the code',
    description:
      'Linking, CMake usage requirements, Cargo features, and ABI failures. Identify which tool and contract broke, then explain the fix.',
    icon: Hammer,
    accent: 'amber' as const,
    items: allBuildLabs,
    emptyTitle: 'No build labs yet',
  },
};

function statusLabel(lab: Lab, store: ReturnType<typeof useProgress>['store']): { text: string; tone: string } {
  const progress = store.labs[lab.id];
  if (!progress || progress.attempts === 0) return { text: 'Not attempted', tone: 'muted' };
  if (progress.due && new Date(progress.due).getTime() <= Date.now()) {
    return { text: 'Review due', tone: 'warn' };
  }
  if (progress.lastGrade >= 2) return { text: `Solved · ${['Again', 'Hard', 'Good', 'Easy'][progress.lastGrade]}`, tone: 'good' };
  return { text: `Needs another pass · ${['Again', 'Hard', 'Good', 'Easy'][progress.lastGrade]}`, tone: 'warn' };
}

export function LabListPage({ kind }: { kind: LabKindParam }) {
  const config = LAB_CONFIG[kind];
  const { store } = useProgress();
  const [trackFilter, setTrackFilter] = useState<'all' | Track>('all');
  const mode = store.settings.mode ?? 'cpp';
  const Icon = config.icon;
  const allowedTracks = tracksForMode(mode);
  const items = useMemo(() => filterByMode(config.items, mode), [config.items, mode]);
  const activeTrackFilter =
    trackFilter === 'all' || allowedTracks.includes(trackFilter) ? trackFilter : 'all';

  const filtered = items.filter((lab) => activeTrackFilter === 'all' || lab.track === activeTrackFilter);
  const attempted = items.filter((lab) => (store.labs[lab.id]?.attempts ?? 0) > 0).length;
  const solid = items.filter((lab) => {
    const progress = store.labs[lab.id];
    return progress && progress.attempts > 0 && progress.lastGrade >= 2;
  }).length;
  const tracksInUse = allowedTracks.filter((track) => items.some((lab) => lab.track === track));

  const grouped = phases
    .map((phase) => ({ phase, labs: filtered.filter((lab) => lab.phase === phase.id) }))
    .filter((group) => group.labs.length > 0);

  return (
    <div className="labs-page">
      <PageHeader
        eyebrow={`${config.eyebrow} · ${MODE_META[mode].label} mode`}
        title={config.title}
        description={`${config.description} This list contains ${MODE_META[mode].label} and shared bridge labs; switch modes to change focus.`}
      />

      <section className="lab-summary panel">
        <div className="lab-summary-main">
          <span className={`stat-icon tone-${config.accent === 'accent' ? 'teal' : 'amber'}`}>
            <Icon size={22} aria-hidden="true" />
          </span>
          <div>
            <strong>{attempted} of {items.length} labs attempted</strong>
            <p className="muted small">{solid} solved at Good or above. Re-attempting a lab is encouraged.</p>
          </div>
        </div>
        <div className="lab-summary-progress">
          <ProgressBar
            value={(solid / Math.max(1, items.length)) * 100}
            tone={config.accent === 'accent' ? 'teal' : 'amber'}
            height={7}
          />
        </div>
        <div className="track-filter" role="group" aria-label="Filter labs by track">
          <button
            type="button"
            className={`chip${activeTrackFilter === 'all' ? ' active' : ''}`}
            onClick={() => setTrackFilter('all')}
          >
            All in {MODE_META[mode].label} mode
          </button>
          {tracksInUse.map((track) => (
            <button
              key={track}
              type="button"
              className={`chip chip-${track}${activeTrackFilter === track ? ' active' : ''}`}
              onClick={() => setTrackFilter(track)}
            >
              {track === 'shared' ? 'Shared' : track === 'cpp' ? 'C++' : 'Rust'}
            </button>
          ))}
        </div>
      </section>

      {grouped.length === 0 ? (
        <EmptyState
          icon={<Icon size={28} />}
          title={config.emptyTitle}
          action={
            <Link to="/learn" className="btn btn-primary">
              Browse concepts
            </Link>
          }
        >
          No labs match this filter yet.
        </EmptyState>
      ) : (
        <div className="lab-groups">
          {grouped.map(({ phase, labs }) => (
            <section key={phase.id} className="lab-group">
              <div className="lab-group-head">
                <span className={`phase-number phase-${phase.id}`}>{phase.id}</span>
                <div>
                  <h2>{phase.name}</h2>
                  <p>{phase.weeks}</p>
                </div>
              </div>
              <div className="lab-grid">
                {labs.map((lab) => {
                  const status = statusLabel(lab, store);
                  return (
                    <Link key={lab.id} to={`/labs/${kind}/${lab.id}`} className="lab-card">
                      <div className="lab-card-top">
                        <TrackBadge track={lab.track} />
                        <PhasePill phase={lab.phase} />
                        <LevelBadge level={labLevel(lab)} />
                        <span className={`lab-status tone-${status.tone}`}>{status.text}</span>
                      </div>
                      <h3>
                        <InlineMarkdown>{lab.title}</InlineMarkdown>
                      </h3>
                      <p className="lab-scenario">
                        <InlineMarkdown>{lab.scenario}</InlineMarkdown>
                      </p>
                      <div className="concept-card-tags">
                        {lab.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="tag">#{tag}</span>
                        ))}
                      </div>
                      <div className="concept-card-foot">
                        <span className="meta-time">
                          <Clock3 size={13} aria-hidden="true" /> {lab.minutes} min
                        </span>
                        <span className="muted small">Diagnose → reveal → self-grade</span>
                        <ArrowRight size={16} className="concept-card-arrow" aria-hidden="true" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export function LabDetailPage({ kind }: { kind: LabKindParam }) {
  const { labId } = useParams<{ labId: string }>();
  const { store, gradeLabAttempt, setLabNotes, updateSettings } = useProgress();
  const config = LAB_CONFIG[kind];
  const Icon = config.icon;
  const items = config.items;
  const mode = store.settings.mode ?? 'cpp';
  const modeItems = useMemo(() => filterByMode(items, mode), [items, mode]);

  const lab = modeItems.find((item) => item.id === labId);
  const labInOtherMode = lab ? undefined : items.find((item) => item.id === labId);
  const progress = lab ? store.labs[lab.id] : undefined;

  const [notes, setNotes] = useState(progress?.notes ?? '');
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<number | null>(null);

  useEffect(() => {
    setNotes(store.labs[labId ?? '']?.notes ?? '');
    setRevealed(false);
    setResult(null);
    // Only reset when navigating to another lab; notes are saved on blur/grade.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [labId]);

  const nextLab = useMemo(() => {
    if (!lab) return undefined;
    const index = modeItems.findIndex((item) => item.id === lab.id);
    return modeItems[(index + 1) % modeItems.length];
  }, [modeItems, lab]);

  if (!lab) {
    if (labInOtherMode && !modeIncludesTrack(mode, labInOtherMode.track)) {
      const neededMode: LearningMode = labInOtherMode.track === 'rust' ? 'rust' : 'cpp';
      return (
        <EmptyState
          icon={<Icon size={28} />}
          title={`This lab is in ${MODE_META[neededMode].label} mode`}
          action={
            <div className="empty-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => updateSettings({ mode: neededMode })}
              >
                Switch to {MODE_META[neededMode].label} mode
              </button>
              <Link to={`/labs/${kind}`} className="btn btn-secondary">
                Back to {MODE_META[mode].label} mode labs
              </Link>
            </div>
          }
        >
          Your current mode is {MODE_META[mode].label}. Switch modes to open this lab; your progress stays
          intact.
        </EmptyState>
      );
    }
    return (
      <EmptyState
        icon={<Icon size={28} />}
        title="That lab does not exist"
        action={
          <Link to={`/labs/${kind}`} className="btn btn-primary">
            Back to {config.eyebrow}
          </Link>
        }
      >
        The lab link may be outdated.
      </EmptyState>
    );
  }

  const phase = phases.find((item) => item.id === lab.phase);
  const listPath = `/labs/${kind}`;
  const previousNoteSaved = progress?.notes === notes;

  const handleReveal = () => {
    if (notes.trim()) setLabNotes(lab.id, notes);
    setRevealed(true);
  };

  const handleGrade = (value: 0 | 1 | 2 | 3) => {
    gradeLabAttempt(lab.id, value, notes);
    setResult(value);
  };

  return (
    <div className="study-page">
      <div className="study-nav">
        <Link to={listPath} className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          {config.eyebrow}
        </Link>
        {progress && progress.attempts > 0 && (
          <span className="study-nav-progress">
            {progress.attempts} {progress.attempts === 1 ? 'attempt' : 'attempts'} · last {formatRelative(progress.lastAttemptAt)}
          </span>
        )}
      </div>

      <article className="study-card lab-detail-card">
        <header className="study-head">
          <div className="card-meta-row">
            <TrackBadge track={lab.track} />
            <PhasePill phase={lab.phase} name={phase?.name} />
            <span className="badge badge-type">{config.eyebrow}</span>
            <LevelBadge level={labLevel(lab)} />
            <CompetencyBadge competency={cardCompetency(lab)} />
            <ScopeBadge scope={lab.scope} />
            <span className="meta-time">
              <Clock3 size={13} aria-hidden="true" /> {lab.minutes} min
            </span>
          </div>
          <h1>
            <InlineMarkdown>{lab.title}</InlineMarkdown>
          </h1>
          <p className="lab-detail-scenario">
            <InlineMarkdown>{lab.scenario}</InlineMarkdown>
          </p>
          <div className="tag-row">
            {lab.tags.map((tag) => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
        </header>

        <div className="study-body">
          {lab.code && <CodeBlock code={lab.code} />}

          <section className="lab-prompt">
            <div className="section-label">
              <PenLine size={15} aria-hidden="true" />
              Your task
            </div>
            <Markdown>{lab.prompt}</Markdown>
          </section>

          {lab.hints && lab.hints.length > 0 && !revealed && (
            <details className="hints">
              <summary>
                <Lightbulb size={15} aria-hidden="true" />
                Stuck? Open a hint
              </summary>
              <ul>
                {lab.hints.map((hint) => (
                  <li key={hint}>
                    <InlineMarkdown>{hint}</InlineMarkdown>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <section className="notes-section">
            <label htmlFor="lab-notes">
              <span className="section-label">
                <PenLine size={15} aria-hidden="true" />
                Your analysis
              </span>
              <span className="muted small">
                {notes.length > 0 && !previousNoteSaved ? 'Saving on blur…' : 'Saved locally when you click away or reveal'}
              </span>
            </label>
            <textarea
              id="lab-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              onBlur={() => setLabNotes(lab.id, notes)}
              placeholder="Name the bug or broken contract, trace the failure, propose a fix, and note what you would check in review…"
              rows={5}
            />
          </section>

          {!revealed ? (
            <div className="reveal-panel">
              <p>Commit to a diagnosis first. Your notes are kept for comparison.</p>
              <button type="button" className="btn btn-primary btn-large" onClick={handleReveal}>
                <Eye size={17} aria-hidden="true" />
                Reveal model analysis
              </button>
            </div>
          ) : (
            <>
              <section className="answer-section lab-answer">
                <div className="section-label">
                  <Icon size={15} aria-hidden="true" />
                  Model analysis
                </div>
                <Markdown>{lab.modelAnswer}</Markdown>
              </section>

              <RubricChecklist
                rubric={lab.rubric}
                staffSignal={lab.staffSignal}
                standard={lab.standard}
              />

              {lab.checklist && lab.checklist.length > 0 && (
                <section className="answer-card">
                  <div className="section-label">
                    <ListChecks size={15} aria-hidden="true" />
                    Review checklist
                  </div>
                  <ul className="check-list">
                    {lab.checklist.map((item) => (
                      <li key={item}>
                        <InlineMarkdown>{item}</InlineMarkdown>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {lab.references && lab.references.length > 0 && (
                <section className="references">
                  <div className="section-label">Go deeper</div>
                  <div className="reference-links">
                    {lab.references.map((reference) => (
                      <a key={reference.url} href={reference.url} target="_blank" rel="noreferrer noopener">
                        {reference.label}
                      </a>
                    ))}
                  </div>
                </section>
              )}

              <SelfGrade onGrade={handleGrade} selected={result as 0 | 1 | 2 | 3 | undefined} label="How did your analysis compare?" />

              {result !== null && (
                <div className="result-banner" role="status">
                  <span className="result-icon">
                    <CheckCircle2 size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <strong>
                      Attempt {Math.max(1, progress?.attempts ?? 1)} saved as {['Again', 'Hard', 'Good', 'Easy'][result]}.
                    </strong>
                    <p>
                      {result >= 2
                        ? 'Nice diagnosis. Revisit this lab in a few days and try to explain the fix from memory.'
                        : 'Re-read the model analysis, then use “Try again” after a short break.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="study-footer">
                <Link to={listPath} className="btn btn-ghost">
                  <ArrowLeft size={16} aria-hidden="true" />
                  {kind === 'code' ? 'All code labs' : 'All build labs'}
                </Link>
                <div className="study-footer-right">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setRevealed(false);
                      setResult(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <RotateCcw size={15} aria-hidden="true" />
                    Try again
                  </button>
                  {nextLab && nextLab.id !== lab.id && (
                    <Link to={`/labs/${kind}/${nextLab.id}`} className="btn btn-primary">
                      Next lab
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </article>
    </div>
  );
}

void Wrench;
