import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Eye,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { cards, familiesById, phases } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode, MODE_META, modeIncludesTrack } from '../lib/mode';
import { formatDue, formatRelative, scheduleCard } from '../lib/progress';
import { cardCompetency, cardLevel } from '../lib/ui';
import type { Grade, LearningMode } from '../types';
import { CardAnswer, CardPrompt } from '../components/CardContent';
import { InlineMarkdown } from '../components/Markdown';
import {
  CompetencyBadge,
  DifficultyDots,
  EmptyState,
  LevelBadge,
  PhasePill,
  ScopeBadge,
  SelfGrade,
  TrackBadge,
  TypeBadge,
} from '../components/ui';

interface GradeResult {
  grade: Grade;
  due: string;
}

export function CardDetail() {
  const { cardId } = useParams<{ cardId: string }>();
  const { store, grade, updateSettings } = useProgress();
  const mode = store.settings.mode ?? 'cpp';
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<GradeResult | null>(null);

  const card = cards.find((item) => item.id === cardId);
  const modeCards = useMemo(() => filterByMode(cards, mode), [mode]);
  const progress = card ? store.cards[card.id] : undefined;
  const phase = card ? phases.find((item) => item.id === card.phase) : undefined;
  const family = card ? familiesById.get(card.familyId ?? '') : undefined;
  const siblings = useMemo(() => {
    if (!card) return [];
    return modeCards
      .filter((item) => item.familyId === card.familyId && item.familyId !== undefined)
      .sort((a, b) => (a.step ?? 0) - (b.step ?? 0));
  }, [card, modeCards]);

  useEffect(() => {
    setRevealed(false);
    setResult(null);
    // Reset the reveal state when the card changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardId]);

  const siblingIndex = card ? siblings.findIndex((item) => item.id === card.id) : -1;
  const previousSibling = siblingIndex > 0 ? siblings[siblingIndex - 1] : undefined;
  const nextSibling =
    siblingIndex >= 0 && siblingIndex < siblings.length - 1
      ? siblings[siblingIndex + 1]
      : undefined;

  const reveal = () => {
    setRevealed(true);
  };

  const handleGrade = (value: Grade) => {
    if (!card) return;
    const preview = scheduleCard(progress, card.id, value);
    grade(card.id, value);
    setResult({ grade: value, due: preview.due });
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (!card || !modeIncludesTrack(mode, card.track)) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)
      ) {
        return;
      }
      if (!revealed && (event.key === ' ' || event.key === 'Enter')) {
        event.preventDefault();
        reveal();
      } else if (revealed && ['0', '1', '2', '3'].includes(event.key)) {
        event.preventDefault();
        handleGrade(Number(event.key) as Grade);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!card) {
    return (
      <EmptyState
        icon={<Sparkles size={28} />}
        title="That concept does not exist"
        action={
          <Link to="/learn" className="btn btn-primary">
            Back to concept bank
          </Link>
        }
      >
        The card may have been removed or the link is mistyped.
      </EmptyState>
    );
  }

  if (!modeIncludesTrack(mode, card.track)) {
    const neededMode: LearningMode = card.track === 'rust' ? 'rust' : 'cpp';
    return (
      <EmptyState
        icon={<Sparkles size={28} />}
        title={`This concept is in ${MODE_META[neededMode].label} mode`}
        action={
          <div className="empty-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => updateSettings({ mode: neededMode })}
            >
              Switch to {MODE_META[neededMode].label} mode
            </button>
            <Link to="/learn" className="btn btn-secondary">
              Back to {MODE_META[mode].label} mode bank
            </Link>
          </div>
        }
      >
        Your current mode is {MODE_META[mode].label}. Switch modes to open this concept; your progress
        and schedule stay intact.
      </EmptyState>
    );
  }

  return (
    <div className="study-page">
      <div className="study-nav">
        <Link to="/learn" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Concept bank
        </Link>
        <span className="study-nav-progress">
          {phases.findIndex((item) => item.id === card.phase) + 1} / {phases.length} phases
        </span>
      </div>

      <article className="study-card">
        <header className="study-head">
          <div className="card-meta-row">
            <TrackBadge track={card.track} />
            <PhasePill phase={card.phase} name={phase?.name} />
            <TypeBadge type={card.type} />
            <LevelBadge level={cardLevel(card)} />
            <CompetencyBadge competency={cardCompetency(card)} />
            <ScopeBadge scope={card.scope} />
            <DifficultyDots difficulty={card.difficulty} />
            <span className="meta-time">
              <Clock3 size={13} aria-hidden="true" /> {card.minutes} min
            </span>
          </div>
          <h1>
            <InlineMarkdown>{card.title}</InlineMarkdown>
          </h1>
          {family && (
            <div className="family-context">
              <span className="family-eyebrow">Concept family</span>
              <Link to={`/learn?family=${family.id}`} className="family-name">
                {family.title}
              </Link>
              <span className="family-step">
                Step {card.step} of {siblings.length}
              </span>
            </div>
          )}
          <div className="tag-row">
            {card.tags.map((tag) => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
          {progress && (
            <p className="previous-attempt">
              Previous: <strong>{['Again', 'Hard', 'Good', 'Easy'][progress.lastGrade]}</strong> ·{' '}
              {progress.history.length} {progress.history.length === 1 ? 'review' : 'reviews'} · last{' '}
              {formatRelative(progress.lastReviewedAt)}
            </p>
          )}
        </header>

        <div className="study-body">
          <CardPrompt card={card} mode={mode} showTitle={false} />

          {!revealed ? (
            <button type="button" className="btn btn-primary btn-large card-reveal" onClick={reveal}>
              <Eye size={17} aria-hidden="true" />
              Reveal model answer
              <kbd>Space</kbd>
            </button>
          ) : (
            <>
              <CardAnswer card={card} mode={mode} />
              <SelfGrade onGrade={handleGrade} selected={result?.grade} />

              {result && (
                <div className="result-banner" role="status">
                  <span className="result-icon">
                    <CheckCircle2 size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <strong>Saved as {['Again', 'Hard', 'Good', 'Easy'][result.grade]}.</strong>
                    <p>
                      Next review {formatDue(result.due)}.{' '}
                      {result.grade < 2
                        ? 'You will see this again soon—re-read the checklist before moving on.'
                        : 'The interval grows as your recall stays strong.'}
                    </p>
                  </div>
                </div>
              )}

              <p className="keyboard-hint">
                Shortcuts after reveal: <kbd>0</kbd><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> to grade.
              </p>
            </>
          )}

          {family && siblings.length > 1 && (
            <nav className="family-pager" aria-label={`${family.title} question navigation`}>
              <div className="family-pager-head">
                <div>
                  <div className="section-label">Build-up in this category</div>
                  <h2>{family.title}</h2>
                </div>
                <span className="family-pager-count">
                  Step {card.step} of {siblings.length}
                </span>
              </div>
              <div className="family-pager-links">
                {previousSibling ? (
                  <Link
                    to={`/learn/${previousSibling.id}`}
                    className="family-pager-link prev"
                    rel="prev"
                  >
                    <ArrowLeft size={16} aria-hidden="true" />
                    <span>
                      <small>Previous question</small>
                      <strong>
                        <InlineMarkdown>{previousSibling.title}</InlineMarkdown>
                      </strong>
                    </span>
                  </Link>
                ) : (
                  <span className="family-pager-link prev is-disabled" aria-disabled="true">
                    <ArrowLeft size={16} aria-hidden="true" />
                    <span>
                      <small>Previous question</small>
                      <strong>Start of category</strong>
                    </span>
                  </span>
                )}
                {nextSibling ? (
                  <Link
                    to={`/learn/${nextSibling.id}`}
                    className="family-pager-link next"
                    rel="next"
                  >
                    <span>
                      <small>Next question</small>
                      <strong>
                        <InlineMarkdown>{nextSibling.title}</InlineMarkdown>
                      </strong>
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="family-pager-link next is-disabled" aria-disabled="true">
                    <span>
                      <small>Next question</small>
                      <strong>End of category</strong>
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </span>
                )}
              </div>
            </nav>
          )}

          <div className="study-footer">
            <Link to="/learn" className="btn btn-ghost">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to bank
            </Link>
            <div className="study-footer-right">
              <Link to="/review" className="btn btn-secondary">
                <RotateCcw size={15} aria-hidden="true" />
                Review queue
              </Link>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
