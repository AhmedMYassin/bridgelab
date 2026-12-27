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
import { questions } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode, MODE_META } from '../lib/mode';
import {
  buildReviewQueue,
  formatDue,
  getNextDue,
  scheduleCard,
} from '../lib/progress';
import { GRADE_META, GRADES, itemCompetency, questionLevel, pluralize, shuffle } from '../lib/ui';
import type { Grade, LearningMode, ReviewQueueItem } from '../types';
import { QuestionContext, QuestionPrompt } from '../components/QuestionContent';
import {
  CompetencyBadge,
  DifficultyDots,
  EmptyState,
  LevelBadge,
  PageHeader,
  ProgressBar,
  ScopeBadge,
  SelfGrade,
  TrackBadge,
} from '../components/ui';

interface SessionSummary {
  grades: Grade[];
  total: number;
}

function practiceAhead(questionsWithProgress: typeof questions, store: ReturnType<typeof useProgress>['store']): ReviewQueueItem[] {
  const candidates = questionsWithProgress.filter((question) => {
    const progress = store.cards[question.id];
    return !progress || progress.lastGrade < 2;
  });
  const fallback = questionsWithProgress.filter(
    (question) => !candidates.some((candidate) => candidate.id === question.id),
  );
  return shuffle([...candidates, ...fallback])
    .slice(0, 5)
    .map((question) => ({ question, progress: store.cards[question.id], isNew: !store.cards[question.id] }));
}

export function Review() {
  const { store } = useProgress();
  const mode = store.settings.mode;
  if (!mode) return null;
  // Remount per mode so an in-progress session never mixes C++ and Rust queues.
  return <ReviewSession key={mode} mode={mode} />;
}

function ReviewSession({ mode }: { mode: LearningMode }) {
  const { store, grade } = useProgress();
  const now = useMemo(() => new Date(), []);
  const modeQuestions = useMemo(() => filterByMode(questions, mode), [mode]);
  const [queue, setQueue] = useState<ReviewQueueItem[]>(() => buildReviewQueue(modeQuestions, store, now).queue);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [summary, setSummary] = useState<SessionSummary>({ grades: [], total: 0 });
  const [result, setResult] = useState<{ grade: Grade; due: string } | null>(null);

  const current = queue[index];
  const done = queue.length > 0 && index >= queue.length;
  const nextDue = getNextDue(store, now, modeQuestions);

  useEffect(() => {
    setRevealed(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.question.id]);

  const advance = useCallback(
    (value: Grade) => {
      if (!current) return;
      const preview = scheduleCard(current.progress, current.question.id, value);
      grade(current.question.id, value);
      setSummary((previous) => ({
        grades: [...previous.grades, value],
        total: previous.total + 1,
      }));
      setResult({ grade: value, due: preview.due });
      setRevealed(false);
      setIndex((previous) => previous + 1);
    },
    [current, grade],
  );

  const startFresh = () => {
    const next = buildReviewQueue(modeQuestions, store, new Date()).queue;
    setQueue(next);
    setIndex(0);
    setRevealed(false);
    setResult(null);
    setSummary({ grades: [], total: 0 });
  };

  const startAhead = () => {
    setQueue(practiceAhead(modeQuestions, store));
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
          <h2>{summary.total} {summary.total === 1 ? 'question' : 'questions'} reviewed</h2>
          <p className="summary-subtitle">
            {accuracy >= 80
              ? 'Strong recall. Your intervals will stretch out.'
              : accuracy >= 50
                ? 'Solid work. The questions you marked Hard will come back sooner.'
                : 'These ideas are still forming. Re-read the module context and try again after a short break.'}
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
              The last question returns {formatDue(result.due)}.
            </p>
          )}
          <div className="summary-actions">
            <button type="button" className="btn btn-primary" onClick={startFresh}>
              <RotateCcw size={16} aria-hidden="true" />
              Check for more due questions
            </button>
            <button type="button" className="btn btn-secondary" onClick={startAhead}>
              <Compass size={16} aria-hidden="true" />
              Practice ahead · 5 questions
            </button>
            <Link to="/" className="btn btn-ghost">
              <ArrowLeft size={16} aria-hidden="true" />
              Dashboard
            </Link>
          </div>
        </section>
        <p className="review-footnote">
          Need to look something up? <Link to="/learn" className="text-link">Browse the question bank</Link>.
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
          description="Recall first, then reveal. Questions return at growing intervals based on how confidently you explain them."
        />
        <EmptyState
          icon={<CheckCircle2 size={30} />}
          title={reviewedToday > 0 ? 'No more questions due right now' : 'Nothing is due yet'}
          action={
            <div className="empty-actions">
              <Link to="/learn" className="btn btn-primary">
                Browse roadmap questions
              </Link>
              <button type="button" className="btn btn-secondary" onClick={startAhead}>
                <Compass size={16} aria-hidden="true" />
                Practice ahead · 5 questions
              </button>
            </div>
          }
        >
          {nextDue
            ? `The next scheduled question is due ${formatDue(nextDue, new Date())}. New questions unlock up to your daily limit, or you can practice ahead without changing the schedule.`
            : 'Answer a roadmap question or lab first, and it will enter the spaced-repetition schedule.'}
        </EmptyState>
      </div>
    );
  }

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
            <strong>{index + 1}</strong> of {queue.length} questions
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
            <TrackBadge track={current.question.track} />
            <span className="badge badge-soft">Module {current.question.phase}</span>
            <span className="badge badge-type">{current.question.questionKind === 'exercise' ? 'Exercise' : 'Interview question'}</span>
            <LevelBadge level={questionLevel(current.question)} />
            <CompetencyBadge competency={itemCompetency(current.question)} />
            <ScopeBadge scope={current.question.scope} />
            <DifficultyDots difficulty={current.question.difficulty} />
            <span className="badge badge-soft">
              {current.isNew ? 'New question' : 'Scheduled review'}
            </span>
          </div>
          <h1>{current.question.title}</h1>
        </header>

        <div className="study-body">
          <QuestionPrompt question={current.question} showTitle={false} />

          {!revealed ? (
            <div className="reveal-panel">
              <p>Recall your answer in your mind, then reveal and compare against the module context.</p>
              <button
                type="button"
                className="btn btn-primary btn-large"
                onClick={() => setRevealed(true)}
              >
                <Eye size={17} aria-hidden="true" />
                Reveal module context
              </button>
            </div>
          ) : (
            <>
              <QuestionContext question={current.question} />
              <SelfGrade
                onGrade={advance}
                label="Grade your recall"
              />
            </>
          )}
        </div>
      </article>

      {result && summary.total > 0 && (
        <p className="last-result" role="status">
          <Sparkles size={14} aria-hidden="true" />
          Last question: {GRADE_META[result.grade].label} → next review {formatDue(result.due)}.
        </p>
      )}
      <p className="review-footnote">
        {pluralize(queue.length - index - 1, 'question')} left in this session.
      </p>
    </div>
  );
}
