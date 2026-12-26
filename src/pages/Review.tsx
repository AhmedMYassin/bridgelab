import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Compass,
  Eye,
  PartyPopper,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { cards, phases } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode, MODE_META } from '../lib/mode';
import {
  buildReviewQueue,
  formatDue,
  getNextDue,
  scheduleCard,
} from '../lib/progress';
import { GRADE_META, GRADES, cardCompetency, cardLevel, pluralize, shuffle } from '../lib/ui';
import type { Grade, LearningMode, ReviewQueueItem } from '../types';
import { CardAnswer, CardPrompt } from '../components/CardContent';
import { AnswerCapture } from '../components/AnswerCapture';
import {
  CompetencyBadge,
  DifficultyDots,
  EmptyState,
  LevelBadge,
  PageHeader,
  PhasePill,
  ProgressBar,
  ScopeBadge,
  SelfGrade,
  TrackBadge,
  TypeBadge,
} from '../components/ui';

interface SessionSummary {
  grades: Grade[];
  total: number;
}

function practiceAhead(cardsWithProgress: typeof cards, store: ReturnType<typeof useProgress>['store']): ReviewQueueItem[] {
  const candidates = cardsWithProgress.filter((card) => {
    const progress = store.cards[card.id];
    return !progress || progress.lastGrade < 2;
  });
  const fallback = cardsWithProgress.filter(
    (card) => !candidates.some((candidate) => candidate.id === card.id),
  );
  return shuffle([...candidates, ...fallback])
    .slice(0, 5)
    .map((card) => ({ card, progress: store.cards[card.id], isNew: !store.cards[card.id] }));
}

export function Review() {
  const { store } = useProgress();
  const mode = store.settings.mode;
  if (!mode) return null;
  // Remount per mode so an in-progress session never mixes C++ and Rust queues.
  return <ReviewSession key={mode} mode={mode} />;
}

function ReviewSession({ mode }: { mode: LearningMode }) {
  const { store, grade, setCardAnswer } = useProgress();
  const now = useMemo(() => new Date(), []);
  const modeCards = useMemo(() => filterByMode(cards, mode), [mode]);
  const [queue, setQueue] = useState<ReviewQueueItem[]>(() => buildReviewQueue(modeCards, store, now).queue);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [answer, setAnswer] = useState('');
  const [summary, setSummary] = useState<SessionSummary>({ grades: [], total: 0 });
  const [result, setResult] = useState<{ grade: Grade; due: string } | null>(null);

  const current = queue[index];
  const done = queue.length > 0 && index >= queue.length;
  const nextDue = getNextDue(store, now, modeCards);

  useEffect(() => {
    const id = current?.card.id;
    setAnswer(id ? (store.cardAnswers[id] ?? '') : '');
    setRevealed(false);
    // Load a draft when the queue advances; save explicitly on reveal/grade.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.card.id]);

  const saveAnswer = useCallback(() => {
    if (current && answer.trim()) setCardAnswer(current.card.id, answer);
  }, [answer, current, setCardAnswer]);

  const advance = useCallback(
    (value: Grade) => {
      if (!current) return;
      saveAnswer();
      const preview = scheduleCard(current.progress, current.card.id, value);
      grade(current.card.id, value);
      setSummary((previous) => ({
        grades: [...previous.grades, value],
        total: previous.total + 1,
      }));
      setResult({ grade: value, due: preview.due });
      setRevealed(false);
      setIndex((previous) => previous + 1);
    },
    [current, grade, saveAnswer],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)
      ) {
        return;
      }
      if (done || !current) return;
      if (!revealed && (event.key === ' ' || event.key === 'Enter')) {
        event.preventDefault();
        saveAnswer();
        setRevealed(true);
      } else if (revealed && ['0', '1', '2', '3'].includes(event.key)) {
        event.preventDefault();
        advance(Number(event.key) as Grade);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advance, current, done, revealed, saveAnswer]);

  const startFresh = () => {
    const next = buildReviewQueue(modeCards, store, new Date()).queue;
    setQueue(next);
    setIndex(0);
    setRevealed(false);
    setResult(null);
    setSummary({ grades: [], total: 0 });
  };

  const startAhead = () => {
    setQueue(practiceAhead(modeCards, store));
    setIndex(0);
    setRevealed(false);
    setResult(null);
    setSummary({ grades: [], total: 0 });
  };

  if (done) {
    const good = summary.grades.filter((value) => value >= 2).length;
    const accuracy = summary.total ? Math.round((good / summary.total) * 100) : 0;
    const counts = GRADES.map((value) => ({
      value,
      count: summary.grades.filter((gradeValue) => gradeValue === value).length,
    }));

    return (
      <div className="review-page">
        <PageHeader
          eyebrow={`Spaced review · ${MODE_META[mode].label} mode`}
          title="Session complete"
          description="The queue has been updated. Keep the streak alive with a short session tomorrow."
        />
        <section className="panel summary-panel">
          <div className="summary-icon" aria-hidden="true">
            <PartyPopper size={30} />
          </div>
          <h2>{summary.total} {summary.total === 1 ? 'concept' : 'concepts'} reviewed</h2>
          <p className="summary-subtitle">
            {accuracy >= 80
              ? 'Strong recall. Your intervals will stretch out.'
              : accuracy >= 50
                ? 'Solid work. The cards you marked Again or Hard will come back sooner.'
                : 'These ideas are still forming. Re-read the checklists and try again after a short break.'}
          </p>
          <div className="summary-stats">
            <div>
              <strong>{accuracy}%</strong>
              <span>Good or Easy</span>
            </div>
            {counts.map(({ value, count }) => (
              <div key={value}>
                <strong>{count}</strong>
                <span>{GRADE_META[value].label}</span>
              </div>
            ))}
          </div>
          {result && (
            <p className="summary-next">
              <Clock3 size={14} aria-hidden="true" />
              The last card returns {formatDue(result.due)}.
            </p>
          )}
          <div className="summary-actions">
            <button type="button" className="btn btn-primary" onClick={startFresh}>
              <RotateCcw size={16} aria-hidden="true" />
              Check for more due cards
            </button>
            <button type="button" className="btn btn-secondary" onClick={startAhead}>
              <Compass size={16} aria-hidden="true" />
              Practice ahead · 5 cards
            </button>
            <Link to="/" className="btn btn-ghost">
              <ArrowLeft size={16} aria-hidden="true" />
              Dashboard
            </Link>
          </div>
        </section>
        <p className="review-footnote">
          Need to look something up? <Link to="/learn" className="text-link">Browse the concept bank</Link>.
        </p>
      </div>
    );
  }

  if (!current) {
    const reviewedToday = summary.total;
    return (
      <div className="review-page">
        <PageHeader
          eyebrow={`Spaced review · ${MODE_META[mode].label} mode`}
          title="Review"
          description="Recall first, then reveal. Cards return at growing intervals based on how confidently you explain them."
        />
        <EmptyState
          icon={<CheckCircle2 size={30} />}
          title={reviewedToday > 0 ? 'No more cards due right now' : 'Nothing is due yet'}
          action={
            <div className="empty-actions">
              <Link to="/learn" className="btn btn-primary">
                Browse concepts
              </Link>
              <button type="button" className="btn btn-secondary" onClick={startAhead}>
                <Compass size={16} aria-hidden="true" />
                Practice ahead · 5 cards
              </button>
            </div>
          }
        >
          {nextDue
            ? `The next scheduled card is due ${formatDue(nextDue, new Date())}. New cards unlock up to your daily limit, or you can practice ahead without changing the schedule.`
            : 'Finish a concept card or lab first, and it will enter the spaced-repetition schedule.'}
        </EmptyState>
      </div>
    );
  }

  const phase = phases.find((item) => item.id === current.card.phase);
  const currentPct = Math.round((index / queue.length) * 100);

  return (
    <div className="review-page">
      <PageHeader
        eyebrow={`Spaced review · ${MODE_META[mode].label} mode`}
        title="Review"
        description="Recall first, then reveal. Grade the quality of your explanation, not just whether the answer feels familiar."
        actions={
          <button type="button" className="btn btn-ghost" onClick={startAhead}>
            <Compass size={16} aria-hidden="true" />
            Practice ahead
          </button>
        }
      />

      <section className="review-status" aria-label="Session progress">
        <div className="review-status-top">
          <span>
            <strong>{index + 1}</strong> of {queue.length} cards
          </span>
          <span className="muted small">
            {summary.total > 0
              ? `${summary.grades.filter((value) => value >= 2).length} of ${summary.total} confident so far`
              : `${queue.filter((item) => item.isNew).length} new · ${queue.filter((item) => !item.isNew).length} review`}
          </span>
        </div>
        <ProgressBar value={currentPct} height={6} tone="teal" />
      </section>

      <article className="study-card review-card">
        <header className="study-head">
          <div className="card-meta-row">
            <TrackBadge track={current.card.track} />
            <PhasePill phase={current.card.phase} name={phase?.name} />
            <TypeBadge type={current.card.type} />
            <LevelBadge level={cardLevel(current.card)} />
            <CompetencyBadge competency={cardCompetency(current.card)} />
            <ScopeBadge scope={current.card.scope} />
            <DifficultyDots difficulty={current.card.difficulty} />
            <span className="badge badge-soft">
              {current.isNew ? 'New card' : 'Scheduled review'}
            </span>
          </div>
          <h1>{current.card.title}</h1>
        </header>

        <div className="study-body">
          <CardPrompt card={current.card} showTitle={false} />

          {!revealed ? (
            <>
              <AnswerCapture
                id={`review-answer-${current.card.id}`}
                value={answer}
                onChange={setAnswer}
                onBlur={saveAnswer}
                label="Recall before you reveal"
                hint="Write the key points from memory. Saved locally as a draft."
              />
              <div className="reveal-panel">
                <p>Answer aloud or write it first, then reveal and compare against the model answer and rubric.</p>
                <button
                  type="button"
                  className="btn btn-primary btn-large"
                  onClick={() => {
                    saveAnswer();
                    setRevealed(true);
                  }}
                >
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
                  <div className="section-label">Your recalled answer</div>
                  <p>{answer}</p>
                </section>
              )}
              <CardAnswer card={current.card} />
              <SelfGrade
                onGrade={advance}
                label="Grade your recall"
              />
              <p className="keyboard-hint">
                Shortcuts: <kbd>0</kbd> Again · <kbd>1</kbd> Hard · <kbd>2</kbd> Good · <kbd>3</kbd> Easy
              </p>
            </>
          )}
        </div>
      </article>

      {result && summary.total > 0 && (
        <p className="last-result" role="status">
          <Sparkles size={14} aria-hidden="true" />
          Last card: {GRADE_META[result.grade].label} → next review {formatDue(result.due)}.
        </p>
      )}
      <p className="review-footnote">
        {pluralize(queue.length - index - 1, 'card')} left in this session.
      </p>
    </div>
  );
}
