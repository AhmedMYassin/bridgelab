import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Eye,
  Map as MapIcon,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { questions, roadmapLessons, roadmapModules } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode, MODE_META, modeIncludesTrack } from '../lib/mode';
import { formatDue, formatRelative, scheduleCard } from '../lib/progress';
import { itemCompetency, questionLevel } from '../lib/ui';
import type { Grade, LearningMode, QuestionKind } from '../types';
import { QuestionContext, QuestionPrompt } from '../components/QuestionContent';
import { InlineMarkdown } from '../components/Markdown';
import {
  CompetencyBadge,
  DifficultyDots,
  EmptyState,
  LevelBadge,
  ScopeBadge,
  SelfGrade,
  TrackBadge,
} from '../components/ui';

interface GradeResult {
  grade: Grade;
  due: string;
}

const KIND_LABEL: Record<QuestionKind, string> = {
  interview: 'Interview question',
  exercise: 'Exercise',
};

export function QuestionDetail() {
  const { questionId } = useParams<{ questionId: string }>();
  const { store, grade, updateSettings } = useProgress();
  const mode = store.settings.mode ?? 'cpp';
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<GradeResult | null>(null);

  const question = questions.find((item) => item.id === questionId);
  const modeQuestions = useMemo(() => filterByMode(questions, mode), [mode]);
  const progress = question ? store.cards[question.id] : undefined;
  const module = question ? roadmapModules.find((item) => item.id === question.moduleId) : undefined;
  const lesson = question
    ? roadmapLessons.find((item) => item.moduleId === question.moduleId)
    : undefined;
  const siblings = useMemo(() => {
    if (!question) return [];
    return modeQuestions.filter((item) => item.moduleId === question.moduleId);
  }, [question, modeQuestions]);

  useEffect(() => {
    setRevealed(false);
    setResult(null);
  }, [questionId]);

  const siblingIndex = question ? siblings.findIndex((item) => item.id === question.id) : -1;
  const previousSibling = siblingIndex > 0 ? siblings[siblingIndex - 1] : undefined;
  const nextSibling =
    siblingIndex >= 0 && siblingIndex < siblings.length - 1
      ? siblings[siblingIndex + 1]
      : undefined;

  const handleGrade = (value: Grade) => {
    if (!question) return;
    const preview = scheduleCard(progress, question.id, value);
    grade(question.id, value);
    setResult({ grade: value, due: preview.due });
  };

  if (!question) {
    return (
      <EmptyState
        icon={<Sparkles size={28} />}
        title="That question does not exist"
        action={
          <Link to="/learn" className="btn btn-primary">
            Back to question bank
          </Link>
        }
      >
        The question may have been removed or the link is mistyped.
      </EmptyState>
    );
  }

  if (!modeIncludesTrack(mode, question.track)) {
    const neededMode: LearningMode = question.track === 'rust' ? 'rust' : 'cpp';
    return (
      <EmptyState
        icon={<Sparkles size={28} />}
        title={`This question is in ${MODE_META[neededMode].label} mode`}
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
              Back to {MODE_META[mode].label} mode question bank
            </Link>
          </div>
        }
      >
        Your current mode is {MODE_META[mode].label}. Switch modes to open this question; your
        progress and schedule stay intact.
      </EmptyState>
    );
  }

  const kind = question.questionKind;

  return (
    <div className="study-page">
      <div className="study-nav">
        <Link to="/learn" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Roadmap question bank
        </Link>
        {module && (
          <span className="study-nav-progress">
            {question.track === 'cpp' ? 'C++' : 'Rust'} · Module {module.number}
          </span>
        )}
      </div>

      <article className="study-card">
        <header className="study-head">
          <div className="card-meta-row">
            <TrackBadge track={question.track} />
            {module && <span className="badge badge-soft">Module {module.number}</span>}
            <span className="badge badge-type">{KIND_LABEL[kind]}</span>
            <LevelBadge level={questionLevel(question)} />
            <CompetencyBadge competency={itemCompetency(question)} />
            <ScopeBadge scope={question.scope} />
            <DifficultyDots difficulty={question.difficulty} />
            <span className="meta-time">
              <Clock3 size={13} aria-hidden="true" /> {question.minutes} min
            </span>
          </div>
          <h1>
            <InlineMarkdown>{question.title}</InlineMarkdown>
          </h1>
          {module && (
            <div className="family-context">
              <span className="family-eyebrow">
                {question.track === 'rust' ? 'Rust' : 'C++'} · Roadmap module {module.number}
              </span>
              <strong className="family-name">{module.title}</strong>
              <span className="family-step">
                Question {siblingIndex + 1} of {siblings.length}
              </span>
            </div>
          )}
          <div className="tag-row">
            {question.tags
              .filter((tag) => tag !== 'roadmap' && tag !== question.track && tag !== kind)
              .slice(0, 6)
              .map((tag) => (
                <span key={tag} className="tag">
                  #{tag}
                </span>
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
          <QuestionPrompt question={question} showTitle={false} />

          {!revealed ? (
            <button type="button" className="btn btn-primary btn-large card-reveal" onClick={() => setRevealed(true)}>
              <Eye size={17} aria-hidden="true" />
              Reveal module context
            </button>
          ) : (
            <>
              <QuestionContext question={question} />
              {module && (
                <section className="answer-card">
                  <div className="section-label">
                    <MapIcon size={15} aria-hidden="true" />
                    Continue with this module
                  </div>
                  <p>
                    Study the full module objectives, topics, mini-project, and tracker on the roadmap.
                    {lesson ? ' The structured lesson for this module is ready too.' : ''}
                  </p>
                  <div className="empty-actions" style={{ marginTop: 10 }}>
                    <Link to="/roadmap" className="btn btn-secondary btn-small">
                      <MapIcon size={14} aria-hidden="true" />
                      Open roadmap
                    </Link>
                    {lesson && (
                      <Link to={`/roadmap/lessons/${lesson.id}`} className="btn btn-primary btn-small">
                        <BookOpen size={14} aria-hidden="true" />
                        Open lesson
                      </Link>
                    )}
                  </div>
                </section>
              )}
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
                        ? 'You will see this again soon—review the module context before moving on.'
                        : 'The interval grows as your recall stays strong.'}
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {module && siblings.length > 1 && (
            <nav className="family-pager" aria-label={`${module.title} question navigation`}>
              <div className="family-pager-head">
                <div>
                  <div className="section-label">More questions in this module</div>
                  <h2>{module.title}</h2>
                </div>
                <span className="family-pager-count">
                  Question {siblingIndex + 1} of {siblings.length}
                </span>
              </div>
              <div className="family-pager-links">
                {previousSibling ? (
                  <Link to={`/learn/${previousSibling.id}`} className="family-pager-link prev" rel="prev">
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
                      <strong>Start of module</strong>
                    </span>
                  </span>
                )}
                {nextSibling ? (
                  <Link to={`/learn/${nextSibling.id}`} className="family-pager-link next" rel="next">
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
                      <strong>End of module</strong>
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
              Back to question bank
            </Link>
            <div className="study-footer-right">
              <Link to="/roadmap" className="btn btn-secondary">
                <MapIcon size={15} aria-hidden="true" />
                Roadmap
              </Link>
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
