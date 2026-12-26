import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Dumbbell,
  Eye,
  FileCode2,
  Lightbulb,
  ListChecks,
  PenLine,
  RotateCcw,
} from 'lucide-react';
import { cards, drills, familiesById, phases } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode, MODE_META, modeIncludesTrack, tracksForMode } from '../lib/mode';
import { formatRelative } from '../lib/progress';
import { COMPETENCY_LABEL, cardCompetency, cardLevel } from '../lib/ui';
import type { Drill, DrillKind, LearningMode, Track } from '../types';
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

const TRACK_LABEL: Record<Track, string> = { cpp: 'C++', rust: 'Rust', shared: 'Shared' };

const DRILL_KIND_LABEL: Record<DrillKind, string> = {
  predict: 'Predict output',
  debug: 'Debug',
  choose: 'Choose a model',
  trace: 'Trace',
  write: 'Rewrite',
};

function statusLabel(
  drill: Drill,
  store: ReturnType<typeof useProgress>['store'],
): { text: string; tone: string } {
  const progress = store.drills[drill.id];
  if (!progress || progress.attempts === 0) return { text: 'Not attempted', tone: 'muted' };
  if (progress.due && new Date(progress.due).getTime() <= Date.now()) {
    return { text: 'Review due', tone: 'warn' };
  }
  if (progress.lastGrade >= 2) {
    return {
      text: `Solid · ${['Again', 'Hard', 'Good', 'Easy'][progress.lastGrade]}`,
      tone: 'good',
    };
  }
  return {
    text: `Needs another rep · ${['Again', 'Hard', 'Good', 'Easy'][progress.lastGrade]}`,
    tone: 'warn',
  };
}

export function DrillListPage() {
  const { store } = useProgress();
  const [trackFilter, setTrackFilter] = useState<'all' | Track>('all');
  const [kindFilter, setKindFilter] = useState<'all' | DrillKind>('all');
  const mode = store.settings.mode ?? 'cpp';
  const allowedTracks = tracksForMode(mode);
  const items = useMemo(() => filterByMode(drills, mode), [mode]);
  const activeTrackFilter =
    trackFilter === 'all' || allowedTracks.includes(trackFilter) ? trackFilter : 'all';

  const filtered = items.filter(
    (drill) =>
      (activeTrackFilter === 'all' || drill.track === activeTrackFilter) &&
      (kindFilter === 'all' || drill.kind === kindFilter),
  );
  const attempted = items.filter((drill) => (store.drills[drill.id]?.attempts ?? 0) > 0).length;
  const solid = items.filter((drill) => {
    const progress = store.drills[drill.id];
    return progress && progress.attempts > 0 && progress.lastGrade >= 2;
  }).length;

  const tracksInUse = allowedTracks.filter((track) => items.some((drill) => drill.track === track));
  const kindsInUse = (['predict', 'debug', 'choose', 'trace', 'write'] as DrillKind[]).filter(
    (kind) => items.some((drill) => drill.kind === kind),
  );

  const grouped = [...familiesById.values()]
    .sort((a, b) => a.phase - b.phase || a.title.localeCompare(b.title))
    .map((family) => ({
      family,
      items: filtered.filter((drill) => drill.familyId === family.id),
    }))
    .filter((group) => group.items.length > 0);

  if (items.length === 0) {
    return (
      <div className="labs-page">
        <PageHeader
          eyebrow={`Practice Drills · ${MODE_META[mode].label} mode`}
          title="Short reps before the lab"
          description="One focused failure mode per drill: predict, trace, debug, choose a design, or rewrite a small module."
        />
        <EmptyState
          icon={<Dumbbell size={28} />}
          title={`No ${MODE_META[mode].label} mode drills yet`}
          action={
            <div className="empty-actions">
              <Link to="/learn" className="btn btn-primary">
                Browse concepts
              </Link>
              <Link to="/labs/code" className="btn btn-secondary">
                Open Code Lab
              </Link>
            </div>
          }
        >
          The current drill pack covers shared ownership and graph-shaped data in Rust mode. Switch modes
          from the sidebar or top bar to practice it; progress is kept across both modes.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="labs-page">
      <PageHeader
        eyebrow={`Practice Drills · ${MODE_META[mode].label} mode`}
        title="Short reps before the lab"
        description={`One focused failure mode per drill: predict, trace, debug, choose a design, or rewrite a small module. This list shows ${MODE_META[mode].label} and shared bridge drills.`}
      />

      <section className="lab-summary panel">
        <div className="lab-summary-main">
          <span className="stat-icon tone-teal">
            <Dumbbell size={22} aria-hidden="true" />
          </span>
          <div>
            <strong>
              {attempted} of {items.length} drills attempted
            </strong>
            <p className="muted small">
              {solid} solid at Good or above. Drills isolate one step of a concept family.
            </p>
          </div>
        </div>
        <div className="lab-summary-progress">
          <ProgressBar value={(solid / Math.max(1, items.length)) * 100} tone="teal" height={7} />
        </div>
        <div className="filter-row">
          <div className="track-filter" role="group" aria-label="Filter drills by track">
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
                {TRACK_LABEL[track]}
              </button>
            ))}
          </div>
          <div className="track-filter" role="group" aria-label="Filter drills by kind">
            <button
              type="button"
              className={`chip${kindFilter === 'all' ? ' active' : ''}`}
              onClick={() => setKindFilter('all')}
            >
              All kinds
            </button>
            {kindsInUse.map((kind) => (
              <button
                key={kind}
                type="button"
                className={`chip${kindFilter === kind ? ' active' : ''}`}
                onClick={() => setKindFilter(kind)}
              >
                {DRILL_KIND_LABEL[kind]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {grouped.length === 0 ? (
        <EmptyState
          icon={<Dumbbell size={28} />}
          title="No drills match this filter"
          action={
            <Link to="/drills" className="btn btn-primary">
              Clear filters
            </Link>
          }
        >
          Try another track or drill kind.
        </EmptyState>
      ) : (
        <div className="lab-groups">
          {grouped.map(({ family, items }) => {
            const familyPhase = phases.find((phase) => phase.id === family.phase);
            return (
              <section key={family.id} className="lab-group">
                <div className="lab-group-head">
                  <span className={`phase-number phase-${family.phase}`}>{family.phase}</span>
                  <div>
                    <h2>{family.title}</h2>
                    <p>
                      {familyPhase?.name} · {items.length} {items.length === 1 ? 'drill' : 'drills'} ·{' '}
                      <InlineMarkdown>{family.summary}</InlineMarkdown>
                    </p>
                  </div>
                </div>
                <div className="lab-grid">
                  {items.map((drill) => {
                    const status = statusLabel(drill, store);
                    return (
                      <Link key={drill.id} to={`/drills/${drill.id}`} className="lab-card">
                        <div className="lab-card-top">
                          <TrackBadge track={drill.track} />
                          <PhasePill phase={drill.phase} />
                          <LevelBadge level={drill.level} />
                          <span className={`lab-status tone-${status.tone}`}>{status.text}</span>
                        </div>
                        <span className="badge badge-type">{DRILL_KIND_LABEL[drill.kind]}</span>
                        <h3>
                          <InlineMarkdown>{drill.title}</InlineMarkdown>
                        </h3>
                        <p className="lab-scenario">
                          <InlineMarkdown>{drill.problem}</InlineMarkdown>
                        </p>
                        <div className="concept-card-tags">
                          {drill.tags.slice(0, 4).map((tag) => (
                            <span key={tag} className="tag">
                              #{tag}
                            </span>
                          ))}
                        </div>
                        <div className="concept-card-foot">
                          <span className="meta-time">
                            <Clock3 size={13} aria-hidden="true" /> {drill.minutes} min
                          </span>
                          <span className="muted small">Answer → reveal → self-grade</span>
                          <ArrowRight size={16} className="concept-card-arrow" aria-hidden="true" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DrillDetailPage() {
  const { drillId } = useParams<{ drillId: string }>();
  const { store, gradeDrillAttempt, setDrillNotes, updateSettings } = useProgress();
  const mode = store.settings.mode ?? 'cpp';
  const modeDrills = useMemo(() => filterByMode(drills, mode), [mode]);

  const drill = modeDrills.find((item) => item.id === drillId);
  const drillInOtherMode = drill ? undefined : drills.find((item) => item.id === drillId);
  const linkedCard = drill?.cardId ? cards.find((card) => card.id === drill.cardId) : undefined;
  const progress = drill ? store.drills[drill.id] : undefined;

  const [notes, setNotes] = useState(progress?.notes ?? '');
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<number | null>(null);

  useEffect(() => {
    setNotes(store.drills[drillId ?? '']?.notes ?? '');
    setRevealed(false);
    setResult(null);
    // Only reset when navigating to another drill; notes are saved on blur/grade.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drillId]);

  const nextDrill = useMemo(() => {
    if (!drill) return undefined;
    const index = modeDrills.findIndex((item) => item.id === drill.id);
    return modeDrills[(index + 1) % modeDrills.length];
  }, [modeDrills, drill]);

  if (!drill) {
    if (drillInOtherMode && !modeIncludesTrack(mode, drillInOtherMode.track)) {
      const neededMode: LearningMode = drillInOtherMode.track === 'rust' ? 'rust' : 'cpp';
      return (
        <EmptyState
          icon={<Dumbbell size={28} />}
          title={`This drill is in ${MODE_META[neededMode].label} mode`}
          action={
            <div className="empty-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => updateSettings({ mode: neededMode })}
              >
                Switch to {MODE_META[neededMode].label} mode
              </button>
              <Link to="/drills" className="btn btn-secondary">
                Back to {MODE_META[mode].label} mode drills
              </Link>
            </div>
          }
        >
          Your current mode is {MODE_META[mode].label}. Switch modes to open this drill; your progress stays
          intact.
        </EmptyState>
      );
    }
    return (
      <EmptyState
        icon={<Dumbbell size={28} />}
        title="That drill does not exist"
        action={
          <Link to="/drills" className="btn btn-primary">
            Back to Practice Drills
          </Link>
        }
      >
        The drill link may be outdated.
      </EmptyState>
    );
  }

  const phase = phases.find((item) => item.id === drill.phase);
  const family = familiesById.get(drill.familyId);
  const previousNoteSaved = progress?.notes === notes;

  const handleReveal = () => {
    if (notes.trim()) setDrillNotes(drill.id, notes);
    setRevealed(true);
  };

  const handleGrade = (value: 0 | 1 | 2 | 3) => {
    gradeDrillAttempt(drill.id, value, notes);
    setResult(value);
  };

  return (
    <div className="study-page">
      <div className="study-nav">
        <Link to="/drills" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Practice Drills
        </Link>
        {progress && progress.attempts > 0 && (
          <span className="study-nav-progress">
            {progress.attempts} {progress.attempts === 1 ? 'attempt' : 'attempts'} · last{' '}
            {formatRelative(progress.lastAttemptAt)}
          </span>
        )}
      </div>

      <article className="study-card lab-detail-card">
        <header className="study-head">
          <div className="card-meta-row">
            <TrackBadge track={drill.track} />
            <PhasePill phase={drill.phase} name={phase?.name} />
            <span className="badge badge-type">{DRILL_KIND_LABEL[drill.kind]}</span>
            <LevelBadge level={drill.level} />
            <CompetencyBadge competency={drill.competency} />
            <ScopeBadge scope={drill.scope} />
            <span className="meta-time">
              <Clock3 size={13} aria-hidden="true" /> {drill.minutes} min
            </span>
          </div>
          <h1>
            <InlineMarkdown>{drill.title}</InlineMarkdown>
          </h1>
          {family && (
            <p className="muted small">
              Part of <strong>{family.title}</strong> · <InlineMarkdown>{family.summary}</InlineMarkdown>
            </p>
          )}
          <p className="lab-detail-scenario">
            <InlineMarkdown>{drill.problem}</InlineMarkdown>
          </p>
          <div className="tag-row">
            {drill.tags.map((tag) => (
              <span key={tag} className="tag">
                #{tag}
              </span>
            ))}
          </div>
        </header>

        <div className="study-body">
          {drill.code && <CodeBlock code={drill.code} />}

          <section className="lab-prompt">
            <div className="section-label">
              <PenLine size={15} aria-hidden="true" />
              Your task
            </div>
            <Markdown>{drill.prompt}</Markdown>
          </section>

          {drill.hints && drill.hints.length > 0 && !revealed && (
            <details className="hints">
              <summary>
                <Lightbulb size={15} aria-hidden="true" />
                Stuck? Open a hint
              </summary>
              <ul>
                {drill.hints.map((hint) => (
                  <li key={hint}>
                    <InlineMarkdown>{hint}</InlineMarkdown>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <section className="notes-section">
            <label htmlFor="drill-notes">
              <span className="section-label">
                <PenLine size={15} aria-hidden="true" />
                Your answer
              </span>
              <span className="muted small">
                {notes.length > 0 && !previousNoteSaved
                  ? 'Saving on blur…'
                  : 'Saved locally when you click away or reveal'}
              </span>
            </label>
            <textarea
              id="drill-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              onBlur={() => setDrillNotes(drill.id, notes)}
              placeholder="Commit to an answer before revealing the model response. Name the mechanism, the exact result, and the fix."
              rows={4}
            />
          </section>

          {!revealed ? (
            <div className="reveal-panel">
              <p>Commit to an answer first. Your notes are kept for comparison.</p>
              <button type="button" className="btn btn-primary btn-large" onClick={handleReveal}>
                <Eye size={17} aria-hidden="true" />
                Reveal model answer
              </button>
            </div>
          ) : (
            <>
              <section className="answer-section lab-answer">
                <div className="section-label">
                  <FileCode2 size={15} aria-hidden="true" />
                  Model answer
                </div>
                <Markdown>{drill.answer}</Markdown>
              </section>

              <RubricChecklist rubric={drill.rubric} staffSignal={drill.staffSignal} standard={drill.standard} />

              {drill.checklist && drill.checklist.length > 0 && (
                <section className="answer-card">
                  <div className="section-label">
                    <ListChecks size={15} aria-hidden="true" />
                    Review checklist
                  </div>
                  <ul className="check-list">
                    {drill.checklist.map((item) => (
                      <li key={item}>
                        <InlineMarkdown>{item}</InlineMarkdown>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {linkedCard && (
                <section className="answer-card">
                  <div className="section-label">Related concept</div>
                  <p>
                    <Link to={`/learn/${linkedCard.id}`} className="text-link">
                      <InlineMarkdown>{linkedCard.title}</InlineMarkdown>
                    </Link>
                    <span className="muted small">
                      {' '}
                      · Level {cardLevel(linkedCard)} · {cardCompetency(linkedCard) ? COMPETENCY_LABEL[cardCompetency(linkedCard)!] : 'General'}
                    </span>
                  </p>
                </section>
              )}

              {drill.references && drill.references.length > 0 && (
                <section className="references">
                  <div className="section-label">Go deeper</div>
                  <div className="reference-links">
                    {drill.references.map((reference) => (
                      <a key={reference.url} href={reference.url} target="_blank" rel="noreferrer noopener">
                        {reference.label}
                      </a>
                    ))}
                  </div>
                </section>
              )}

              <SelfGrade
                onGrade={handleGrade}
                selected={result as 0 | 1 | 2 | 3 | undefined}
                label="How did your answer compare?"
              />

              {result !== null && (
                <div className="result-banner" role="status">
                  <span className="result-icon">
                    <CheckCircle2 size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <strong>
                      Attempt {Math.max(1, progress?.attempts ?? 1)} saved as{' '}
                      {['Again', 'Hard', 'Good', 'Easy'][result]}.
                    </strong>
                    <p>
                      {result >= 2
                        ? 'Good rep. This drill will come back for spaced review; try the synthesis lab when the family feels solid.'
                        : 'Re-read the model answer, then try again after a short break.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="study-footer">
                <Link to="/drills" className="btn btn-ghost">
                  <ArrowLeft size={16} aria-hidden="true" />
                  All practice drills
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
                  {nextDrill && nextDrill.id !== drill.id && (
                    <Link to={`/drills/${nextDrill.id}`} className="btn btn-primary">
                      Next drill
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
