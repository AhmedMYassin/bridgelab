import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Search, X } from 'lucide-react';
import { questions, roadmapByTrack } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode } from '../lib/mode';
import { isConfident } from '../lib/progress';
import { percent } from '../lib/ui';
import { InlineMarkdown } from './Markdown';
import { MasteryMark, ProgressBar } from './ui';
import type { LearningMode, QuestionKind } from '../types';

type StatusFilter = 'all' | 'new' | 'learning' | 'confident' | 'due';

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'new', label: 'New' },
  { value: 'learning', label: 'Learning' },
  { value: 'confident', label: 'Confident' },
  { value: 'due', label: 'Due now' },
];

const KIND_OPTIONS: { value: QuestionKind | 'all'; label: string }[] = [
  { value: 'all', label: 'All question types' },
  { value: 'interview', label: 'Interview questions' },
  { value: 'exercise', label: 'Exercises' },
];

const KIND_LABEL: Record<QuestionKind, string> = {
  interview: 'Interview',
  exercise: 'Exercise',
};

function toneForPercent(value: number): 'accent' | 'teal' | 'amber' | 'green' {
  if (value >= 70) return 'green';
  if (value >= 40) return 'teal';
  if (value > 0) return 'accent';
  return 'amber';
}

function statusOf(
  questionId: string,
  store: ReturnType<typeof useProgress>['store'],
  now: Date,
): Exclude<StatusFilter, 'all'> {
  const progress = store.cards[questionId];
  if (!progress) return 'new';
  if (new Date(progress.due).getTime() <= now.getTime()) return 'due';
  return progress.lastGrade >= 2 ? 'confident' : 'learning';
}

/**
 * Curriculum roadmap modules rendered as dropdowns. Each module expands into
 * a plain list of its roadmap questions instead of tiles.
 */
export function CurriculumModules({ mode }: { mode: LearningMode }) {
  const { store } = useProgress();
  const [params, setParams] = useSearchParams();
  const now = useMemo(() => new Date(), []);
  const modeModules = roadmapByTrack[mode];
  const modeQuestions = useMemo(() => filterByMode(questions, mode), [mode]);

  const kind = (params.get('kind') as QuestionKind | 'all' | null) ?? 'all';
  const activeKind = kind === 'interview' || kind === 'exercise' ? kind : 'all';
  const status = (params.get('status') as StatusFilter | null) ?? 'all';
  const activeStatus =
    status === 'new' || status === 'learning' || status === 'confident' || status === 'due'
      ? status
      : 'all';
  const query = params.get('q') ?? '';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const reset = () => {
    const next = new URLSearchParams(params);
    next.delete('q');
    next.delete('kind');
    next.delete('status');
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return modeQuestions.filter((question) => {
      if (activeKind !== 'all' && question.questionKind !== activeKind) return false;
      if (activeStatus !== 'all' && statusOf(question.id, store, now) !== activeStatus) return false;
      if (needle) {
        const module = modeModules.find((item) => item.id === question.moduleId);
        const haystack = [
          question.title,
          question.problem ?? '',
          question.question,
          question.answer,
          question.tags.join(' '),
          module?.title ?? '',
          module?.summary ?? '',
          module?.topics.join(' ') ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [modeQuestions, activeKind, activeStatus, query, store, now, modeModules]);

  const activeFilters =
    (activeKind !== 'all' ? 1 : 0) + (activeStatus !== 'all' ? 1 : 0) + (query.trim() ? 1 : 0);

  const groups = modeModules
    .map((module) => {
      const moduleQuestions = modeQuestions.filter((question) => question.moduleId === module.id);
      const solid = moduleQuestions.filter((question) => isConfident(store.cards[question.id])).length;
      const touched = moduleQuestions.filter((question) => store.cards[question.id]).length;
      return {
        module,
        total: moduleQuestions.length,
        solid,
        touched,
        pct: percent(solid, moduleQuestions.length),
        items: filtered.filter((question) => question.moduleId === module.id),
      };
    })
    .filter((group) => !activeFilters || group.items.length > 0);

  const filteredCount = filtered.length;

  return (
    <div className="curriculum-modules">
      <div className="curriculum-filters" aria-label="Filter roadmap questions">
        <div className="search-field">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => updateParam('q', event.target.value)}
            placeholder="Search questions, modules, or topics…"
            aria-label="Search roadmap questions"
          />
          {query && (
            <button
              type="button"
              className="clear-input"
              onClick={() => updateParam('q', '')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>
        <div className="filter-selects">
          <label className="select-wrap">
            <span className="sr-only">Question type</span>
            <select
              value={activeKind}
              onChange={(event) => updateParam('kind', event.target.value)}
              aria-label="Filter by question type"
            >
              {KIND_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="select-wrap">
            <span className="sr-only">Study status</span>
            <select
              value={activeStatus}
              onChange={(event) => updateParam('status', event.target.value)}
              aria-label="Filter by status"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {activeFilters > 0 && (
            <button type="button" className="btn btn-ghost btn-small" onClick={reset}>
              <X size={14} aria-hidden="true" />
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="result-line curriculum-result-line">
        <span>
          {filteredCount} {filteredCount === 1 ? 'question' : 'questions'} across{' '}
          {groups.length} {groups.length === 1 ? 'module' : 'modules'}
        </span>
        <span className="muted small">Open a module to see its questions</span>
      </div>

      {groups.length === 0 ? (
        <div className="empty-state panel">
          <div className="empty-icon">
            <Search size={24} aria-hidden="true" />
          </div>
          <h2>No questions match those filters</h2>
          <p>Try a broader search or clear one of the filters.</p>
          <div className="empty-action">
            <button type="button" className="btn btn-secondary" onClick={reset}>
              Clear all filters
            </button>
          </div>
        </div>
      ) : (
        <div className="phase-list module-dropdown-list">
          {groups.map(({ module, total, solid, touched, pct, items }) => (
            <details className="module-dropdown" key={module.id}>
              <summary className="phase-row module-summary">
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
                <span className="phase-weeks">{items.length} Q</span>
                <ChevronDown size={15} className="module-chevron" aria-hidden="true" />
              </summary>
              {items.length === 0 ? (
                <p className="module-empty muted small">No questions match the current filters.</p>
              ) : (
                <ul className="module-question-list">
                  {items.map((question) => {
                    const progress = store.cards[question.id];
                    const kind = question.questionKind ?? 'interview';
                    return (
                      <li key={question.id}>
                        <Link to={`/questions/${question.id}`} className="module-question-row">
                          <span className="module-question-kind">{KIND_LABEL[kind]}</span>
                          <span className="module-question-text">
                            <InlineMarkdown>{question.question}</InlineMarkdown>
                          </span>
                          <span className="module-question-meta">
                            <span className="muted small">{question.minutes} min</span>
                            <MasteryMark
                              grade={progress?.lastGrade}
                              reviewed={(progress?.reps ?? 0) >= 2}
                            />
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
