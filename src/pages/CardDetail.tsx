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
import { AnswerCapture } from '../components/AnswerCapture';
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
  const { store, grade, setCardAnswer, updateSettings } = useProgress();
  const mode = store.settings.mode ?? 'cpp';
  const [revealed, setRevealed] = useState(false);
  const [answer, setAnswer] = useState('');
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
    setAnswer(cardId ? (store.cardAnswers[cardId] ?? '') : '');
    // Load the saved draft only when the card changes; saving on blur/reveal
    // must not overwrite what the learner is currently typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardId]);

  const nextCard = useMemo(() => {
    if (!card) return undefined;
    // Follow the family build-up first: the next question in the same
    // category is usually the next step toward the same problem.
    const index = siblings.findIndex((item) => item.id === card.id);
    const nextSibling = index >= 0 ? siblings[index + 1] : undefined;
    if (nextSibling) return nextSibling;
    const currentIndex = modeCards.findIndex((item) => item.id === card.id);
    const after = [...modeCards.slice(currentIndex + 1), ...modeCards.slice(0, currentIndex)];
    return (
      after.find((item) => !store.cards[item.id]) ??
      after.find((item) => (store.cards[item.id]?.lastGrade ?? 0) < 2) ??
      after[0]
    );
  }, [card, modeCards, siblings, store.cards]);

  const saveAnswer = () => {
    if (card && answer.trim()) setCardAnswer(card.id, answer);
  };

  const reveal = () => {
    saveAnswer();
    setRevealed(true);
  };

  const handleGrade = (value: Grade) => {
    if (!card) return;
    saveAnswer();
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
        Your current mode is {MODE_META[mode].label}. Switch modes to open this concept; your progress,
        drafts, and schedule stay intact.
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
          <CardPrompt card={card} showTitle={false} />

          {!revealed ? (
            <>
              <AnswerCapture
                id={`card-answer-${card.id}`}
                value={answer}
                onChange={setAnswer}
                onBlur={saveAnswer}
                label="Commit to your answer first"
                hint="Say it aloud or write the key points. Saved locally as a draft."
              />
              <div className="reveal-panel">
                <p>Reveal only after committing. A strong answer names the rule, explains why it exists, and gives a concrete failure mode or trade-off.</p>
                <button type="button" className="btn btn-primary btn-large" onClick={reveal}>
                  <Eye size={17} aria-hidden="true" />
                  Reveal model answer
                  <kbd>Space</kbd>
                </button>
              </div>
            </>
          ) : (
            <>
              {answer.trim() && (
                <section className="your-answer">
                  <div className="section-label">Your committed answer</div>
                  <p>{answer}</p>
                </section>
              )}
              <CardAnswer card={card} />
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

              {family && siblings.length > 1 && (
                <section className="family-path" aria-label={`Build-up in ${family.title}`}>
                  <div className="family-path-head">
                    <div>
                      <div className="section-label">Build-up in this category</div>
                      <h2>{family.title}</h2>
                      <p>{family.problem}</p>
                    </div>
                    <span className="family-path-count">
                      Step {card.step} of {siblings.length}
                    </span>
                  </div>
                  <ol className="family-path-list">
                    {siblings.map((item) => {
                      const isCurrent = item.id === card.id;
                      const itemProgress = store.cards[item.id];
                      return (
                        <li key={item.id} className={isCurrent ? 'current' : undefined}>
                          <Link
                            to={`/learn/${item.id}`}
                            aria-current={isCurrent ? 'step' : undefined}
                          >
                            <span className="family-path-index">{item.step}</span>
                            <span className="family-path-body">
                              <span className="family-path-title">
                                <InlineMarkdown>{item.title}</InlineMarkdown>
                              </span>
                              <span className="family-path-question">
                                <InlineMarkdown>{item.question}</InlineMarkdown>
                              </span>
                            </span>
                            {itemProgress && (
                              <span className="family-path-status">
                                {['Again', 'Hard', 'Good', 'Easy'][itemProgress.lastGrade]}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </section>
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
                  {nextCard && (
                    <Link to={`/learn/${nextCard.id}`} className="btn btn-primary">
                      Next concept
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
              <p className="keyboard-hint">
                Shortcuts after reveal: <kbd>0</kbd><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> to grade.
              </p>
            </>
          )}
        </div>
      </article>
    </div>
  );
}
