import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Map as MapIcon, Search, SlidersHorizontal, X } from 'lucide-react';
import { questions, roadmapByTrack } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode, MODE_META } from '../lib/mode';
import { pluralize } from '../lib/ui';
import { InlineMarkdown } from './Markdown';
import { LevelBadge, MasteryMark, TrackBadge } from './ui';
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
  interview: 'Interview question',
  exercise: 'Exercise',
};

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
 * Roadmap question bank merged into the Dashboard: browse, filter, and open
 * questions generated from the active mode's roadmap modules.
 */
export function QuestionBank({ mode }: { mode: LearningMode }) {
  const { store } = useProgress();
  const [params, setParams] = useSearchParams();
  const now = useMemo(() => new Date(), []);
  const modeModules = roadmapByTrack[mode];
  const modeQuestions = useMemo(() => filterByMode(questions, mode), [mode]);
  const moduleIds = useMemo(() => new Set(modeModules.map((module) => module.id)), [modeModules]);

  const moduleParam = params.get('module') ?? 'all';
  const moduleId = moduleParam !== 'all' && moduleIds.has(moduleParam) ? moduleParam : 'all';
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

  const reset = () => setParams({}, { replace: true });

  useEffect(() => {
    if (moduleId !== 'all') {
      document
        .getElementById('question-bank')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [moduleId]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return modeQuestions.filter((question) => {
      if (moduleId !== 'all' && question.moduleId !== moduleId) return false;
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
  }, [modeQuestions, moduleId, activeKind, activeStatus, query, store, now, modeModules]);

  const activeFilters =
    (moduleId !== 'all' ? 1 : 0) +
    (activeKind !== 'all' ? 1 : 0) +
    (activeStatus !== 'all' ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const groups = modeModules
    .map((module) => ({
      module,
      items: filtered.filter((question) => question.moduleId === module.id),
    }))
    .filter((group) => group.items.length > 0);

  const dueCount = modeQuestions.filter(
    (question) => statusOf(question.id, store, now) === 'due',
  ).length;

  return (
    <section id="question-bank" className="question-bank" aria-label="Roadmap question bank">
      <div className="panel-head question-bank-head">
        <div>
          <p className="eyebrow">
            {MODE_META[mode].label} mode · Roadmap question bank
          </p>
          <h2>Practice the roadmap questions</h2>
          <p className="muted small">
            Interview questions and exercises drawn directly from the {MODE_META[mode].label} roadmap
            modules. Recall your answer in your mind, reveal the module context, then self-grade.
          </p>
        </div>
        <div className="question-bank-actions">
          <Link to="/roadmap" className="btn btn-secondary btn-small">
            <MapIcon size={15} aria-hidden="true" />
            Open roadmap
          </Link>
          <Link to="/review" className="btn btn-secondary btn-small">
            <BookOpen size={15} aria-hidden="true" />
            Review due{dueCount > 0 ? ` · ${dueCount}` : ''}
          </Link>
        </div>
      </div>

      <section className="filter-panel" aria-label="Filter roadmap questions">
        <div className="search-field">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => updateParam('q', event.target.value)}
            placeholder="Search questions, modules, or topics…"
            aria-label="Search roadmap questions"
          />
          {query && (
            <button type="button" className="clear-input" onClick={() => updateParam('q', '')} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </div>
        <div className="filter-row">
          <div className="track-filter" role="group" aria-label="Filter by question type">
            {KIND_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`chip${activeKind === option.value ? ' active' : ''}`}
                onClick={() => updateParam('kind', option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="filter-selects">
            <label className="select-wrap">
              <span className="sr-only">Roadmap module</span>
              <select
                value={moduleId}
                onChange={(event) => updateParam('module', event.target.value)}
                aria-label="Filter by roadmap module"
              >
                <option value="all">All roadmap modules</option>
                {modeModules.map((module) => (
                  <option key={module.id} value={module.id}>
                    Module {module.number} · {module.title}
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
      </section>

      <div className="result-line">
        <span>
          <SlidersHorizontal size={14} aria-hidden="true" />
          {pluralize(filtered.length, 'question')} across {pluralize(groups.length, 'module')}
        </span>
        <span className="muted small">Grouped by roadmap module</span>
      </div>

      {groups.length === 0 ? (
        <div className="empty-state panel">
          <div className="empty-icon">
            <Search size={26} aria-hidden="true" />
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
        <div className="phase-groups">
          {groups.map(({ module, items }) => (
            <section className="phase-group" key={module.id} aria-labelledby={`module-heading-${module.id}`}>
              <div className="phase-group-head">
                <span className="phase-number">{module.number}</span>
                <div>
                  <h2 id={`module-heading-${module.id}`}>{module.title}</h2>
                  <p>{module.summary}</p>
                </div>
                <span className="phase-group-count">
                  {items.length} {items.length === 1 ? 'question' : 'questions'}
                </span>
              </div>
              <div className="card-grid">
                {items.map((question) => {
                  const progress = store.cards[question.id];
                  const kind = question.questionKind ?? 'interview';
                  const relatedModule = modeModules.find((item) => item.id === question.moduleId);
                  return (
                    <Link to={`/questions/${question.id}`} className="concept-card" key={question.id}>
                      <div className="concept-card-top">
                        <TrackBadge track={question.track} />
                        <span className="badge badge-type">{KIND_LABEL[kind]}</span>
                        <LevelBadge level={question.level ?? 2} />
                        <span className="concept-card-spacer" />
                        <MasteryMark
                          grade={progress?.lastGrade}
                          reviewed={(progress?.reps ?? 0) >= 2}
                        />
                      </div>
                      <h3>
                        <InlineMarkdown>{question.question}</InlineMarkdown>
                      </h3>
                      <p className="concept-card-question">
                        {relatedModule ? `Module ${relatedModule.number} · ${relatedModule.title}` : ''}
                      </p>
                      <div className="concept-card-tags">
                        {question.tags
                          .filter((tag) => tag !== 'roadmap' && tag !== question.track && tag !== kind)
                          .slice(0, 3)
                          .map((tag) => (
                            <span className="tag" key={tag}>
                              #{tag}
                            </span>
                          ))}
                      </div>
                      <div className="concept-card-foot">
                        <span className="muted small">{question.minutes} min</span>
                        <span className="muted small">Recall → reveal → self-grade</span>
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
    </section>
  );
}
