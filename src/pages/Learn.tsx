import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Search, SlidersHorizontal, X } from 'lucide-react';
import { cards, families, familiesById, phases } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { resolveCode } from '../lib/code';
import { filterByMode, MODE_META, tracksForMode } from '../lib/mode';
import { CARD_TYPE_LABEL, LEVEL_LABEL, TRACK_META, cardCompetency, cardLevel, pluralize } from '../lib/ui';
import { InlineMarkdown } from '../components/Markdown';
import {
  DifficultyDots,
  LevelBadge,
  MasteryMark,
  PageHeader,
  TrackBadge,
} from '../components/ui';
import type { CardType, Level, Track } from '../types';

type StatusFilter = 'all' | 'new' | 'learning' | 'confident' | 'due';

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'new', label: 'New' },
  { value: 'learning', label: 'Learning' },
  { value: 'confident', label: 'Confident' },
  { value: 'due', label: 'Due now' },
];

const TYPE_OPTIONS = Object.entries(CARD_TYPE_LABEL) as [CardType, string][];
const LEVEL_OPTIONS: Level[] = [1, 2, 3, 4];

function plainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_>#]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function statusOf(
  cardId: string,
  store: ReturnType<typeof useProgress>['store'],
  now: Date,
): Exclude<StatusFilter, 'all'> {
  const progress = store.cards[cardId];
  if (!progress) return 'new';
  if (new Date(progress.due).getTime() <= now.getTime()) return 'due';
  return progress.lastGrade >= 2 ? 'confident' : 'learning';
}

export function Learn() {
  const { store } = useProgress();
  const [params, setParams] = useSearchParams();
  const now = useMemo(() => new Date(), []);
  const mode = store.settings.mode ?? 'cpp';
  const modeCards = useMemo(() => filterByMode(cards, mode), [mode]);
  const trackOptions = tracksForMode(mode);
  const modeFamilyIds = useMemo(
    () => new Set(modeCards.map((card) => card.familyId).filter((id): id is string => !!id)),
    [modeCards],
  );

  const rawTrack = params.get('track') as Track | 'all' | null;
  const track: Track | 'all' =
    rawTrack && rawTrack !== 'all' && trackOptions.includes(rawTrack) ? rawTrack : 'all';
  const phaseParam = params.get('phase');
  const phase = phaseParam === null || phaseParam === 'all' ? 'all' : Number(phaseParam);
  const type = (params.get('type') as CardType | 'all' | null) ?? 'all';
  const levelParam = params.get('level');
  const level: Level | 'all' =
    levelParam && ['1', '2', '3', '4'].includes(levelParam) ? (Number(levelParam) as Level) : 'all';
  const status = (params.get('status') as StatusFilter | null) ?? 'all';
  const familyParam = params.get('family') ?? 'all';
  const familyId = familyParam !== 'all' && modeFamilyIds.has(familyParam) ? familyParam : 'all';
  const query = params.get('q') ?? '';

  const familySize = useMemo(() => {
    const sizes = new Map<string, number>();
    for (const card of modeCards) {
      const key = card.familyId ?? '';
      sizes.set(key, (sizes.get(key) ?? 0) + 1);
    }
    return sizes;
  }, [modeCards]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const reset = () => setParams({}, { replace: true });

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return modeCards.filter((card) => {
      if (track !== 'all' && card.track !== track) return false;
      if (phase !== 'all' && card.phase !== phase) return false;
      if (familyId !== 'all' && card.familyId !== familyId) return false;
      if (type !== 'all' && card.type !== type) return false;
      if (level !== 'all' && cardLevel(card) !== level) return false;
      if (status !== 'all' && statusOf(card.id, store, now) !== status) return false;
      if (needle) {
        const phaseName = phases.find((item) => item.id === card.phase)?.name ?? '';
        const competency = cardCompetency(card);
        const family = familiesById.get(card.familyId ?? '');
        const haystack = [
          card.title,
          card.problem ?? '',
          card.question,
          card.answer,
          card.tags.join(' '),
          phaseName,
          family?.title ?? '',
          family?.problem ?? '',
          TRACK_META[card.track].label,
          LEVEL_LABEL[cardLevel(card)],
          competency ?? '',
          resolveCode(card.code, mode)?.content ?? '',
          resolveCode(card.answerCode, mode)?.content ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [modeCards, track, phase, familyId, type, level, status, query, store, now]);

  const activeFilters =
    (track !== 'all' ? 1 : 0) +
    (phase !== 'all' ? 1 : 0) +
    (familyId !== 'all' ? 1 : 0) +
    (type !== 'all' ? 1 : 0) +
    (level !== 'all' ? 1 : 0) +
    (status !== 'all' ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const familyOrder = useMemo(() => {
    const order = new Map<string, number>();
    cards.forEach((card, index) => order.set(card.id, index));
    return order;
  }, []);

  const groups = phases
    .map((item) => {
      const items = filtered.filter((card) => card.phase === item.id);
      const byFamily = new Map<string, typeof items>();
      for (const card of items) {
        const key = card.familyId ?? 'ungrouped';
        byFamily.set(key, [...(byFamily.get(key) ?? []), card]);
      }
      const familyGroups = [...byFamily.entries()]
        .map(([id, members]) => ({
          id,
          family: familiesById.get(id),
          items: [...members].sort((a, b) => (a.step ?? 0) - (b.step ?? 0)),
        }))
        .sort((a, b) => {
          const aFirst = Math.min(...a.items.map((card) => familyOrder.get(card.id) ?? 0));
          const bFirst = Math.min(...b.items.map((card) => familyOrder.get(card.id) ?? 0));
          return aFirst - bFirst;
        });
      return { phase: item, items, familyGroups };
    })
    .filter((group) => group.items.length > 0);

  const activeFamily = familyId !== 'all' ? familiesById.get(familyId) : undefined;
  const sortedFamilies = useMemo(
    () =>
      [...families]
        .filter((family) => modeFamilyIds.has(family.id))
        .sort((a, b) => a.phase - b.phase || a.title.localeCompare(b.title)),
    [modeFamilyIds],
  );

  return (
    <div className="learn-page">
      <PageHeader
        eyebrow={`${MODE_META[mode].label} mode · Concept bank`}
        title="Learn the why behind the code"
        description={`Each question starts with the problem it solves, asks one focused question, and builds toward a solution within a concept family. Recall the answer in your mind before you reveal the model and rubric. This bank shows ${MODE_META[mode].label} and shared bridge concepts; switch modes to change the lens.`}
        actions={
          <Link to="/review" className="btn btn-secondary">
            <BookOpen size={16} aria-hidden="true" />
            Review due cards
          </Link>
        }
      />

      <section className="filter-panel" aria-label="Filter concepts">
        <div className="search-field">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => updateParam('q', event.target.value)}
            placeholder="Search concepts, tags, or code terms…"
            aria-label="Search concepts"
          />
          {query && (
            <button type="button" className="clear-input" onClick={() => updateParam('q', '')} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </div>
        <div className="filter-row">
          <div className="track-filter" role="group" aria-label={`Filter by track in ${MODE_META[mode].label} mode`}>
            <button
              type="button"
              className={`chip${track === 'all' ? ' active' : ''}`}
              onClick={() => updateParam('track', 'all')}
            >
              All in {MODE_META[mode].label} mode
            </button>
            {trackOptions.map((option) => (
              <button
                key={option}
                type="button"
                className={`chip chip-${option}${track === option ? ' active' : ''}`}
                onClick={() => updateParam('track', option)}
              >
                {TRACK_META[option].label}
              </button>
            ))}
          </div>
          <div className="filter-selects">
            <label className="select-wrap">
              <span className="sr-only">Phase</span>
              <select
                value={phase === 'all' ? 'all' : String(phase)}
                onChange={(event) => updateParam('phase', event.target.value)}
                aria-label="Filter by phase"
              >
                <option value="all">All phases</option>
                {phases.map((item) => (
                  <option key={item.id} value={item.id}>
                    Phase {item.id} · {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-wrap">
              <span className="sr-only">Question type</span>
              <select
                value={type}
                onChange={(event) => updateParam('type', event.target.value)}
                aria-label="Filter by question type"
              >
                <option value="all">All question types</option>
                {TYPE_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-wrap">
              <span className="sr-only">Concept family</span>
              <select
                value={familyId}
                onChange={(event) => updateParam('family', event.target.value)}
                aria-label="Filter by concept family"
              >
                <option value="all">All concept families</option>
                {sortedFamilies.map((family) => (
                  <option key={family.id} value={family.id}>
                    P{family.phase} · {family.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-wrap">
              <span className="sr-only">Question level</span>
              <select
                value={level === 'all' ? 'all' : String(level)}
                onChange={(event) => updateParam('level', event.target.value)}
                aria-label="Filter by question level"
              >
                <option value="all">All levels</option>
                {LEVEL_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    L{option} · {LEVEL_LABEL[option].replace(/^L\d /, '')}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-wrap">
              <span className="sr-only">Study status</span>
              <select
                value={status}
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
          {pluralize(filtered.length, 'concept')} across {pluralize(groups.length, 'phase')} and{' '}
          {pluralize(new Set(filtered.map((card) => card.familyId)).size, 'category')}
        </span>
        <span className="muted small">Questions build up in order within each category</span>
      </div>

      {activeFamily && (
        <section className="family-overview" aria-label="Selected concept family">
          <div>
            <div className="section-label">Concept family</div>
            <h2>{activeFamily.title}</h2>
            <p>{activeFamily.problem}</p>
          </div>
          <p className="family-overview-summary">{activeFamily.summary}</p>
        </section>
      )}

      {groups.length === 0 ? (
        <div className="empty-state panel">
          <div className="empty-icon">
            <Search size={26} aria-hidden="true" />
          </div>
          <h2>No concepts match those filters</h2>
          <p>Try a broader search or clear one of the filters.</p>
          <div className="empty-action">
            <button type="button" className="btn btn-secondary" onClick={reset}>
              Clear all filters
            </button>
          </div>
        </div>
      ) : (
        <div className="phase-groups">
          {groups.map(({ phase: item, items, familyGroups }) => (
            <section className="phase-group" key={item.id} aria-labelledby={`phase-heading-${item.id}`}>
              <div className="phase-group-head">
                <span className={`phase-number phase-${item.id}`}>{item.id}</span>
                <div>
                  <h2 id={`phase-heading-${item.id}`}>{item.name}</h2>
                  <p>{item.description}</p>
                </div>
                <span className="phase-group-count">
                  {items.length} {items.length === 1 ? 'card' : 'cards'}
                </span>
              </div>
              <div className="family-groups">
                {familyGroups.map(({ id, family, items: familyItems }) => {
                  const totalInFamily = familySize.get(id) ?? familyItems.length;
                  return (
                    <section
                      className="family-group"
                      key={id}
                      aria-labelledby={`family-${item.id}-${id}`}
                    >
                      <div className="family-group-head">
                        <div>
                          <h3 id={`family-${item.id}-${id}`}>
                            {family?.title ?? 'Standalone concepts'}
                          </h3>
                          {family && <p>{family.problem}</p>}
                        </div>
                        <span className="family-group-count">
                          {totalInFamily > familyItems.length
                            ? `${familyItems.length} of ${totalInFamily} steps in this phase`
                            : `${familyItems.length} ${familyItems.length === 1 ? 'question' : 'questions'}`}
                        </span>
                      </div>
                      <div className="card-grid">
                        {familyItems.map((card) => {
                          const progress = store.cards[card.id];
                          return (
                            <Link to={`/learn/${card.id}`} className="concept-card" key={card.id}>
                              <div className="concept-card-top">
                                <TrackBadge track={card.track} />
                                <span className="badge badge-type">{CARD_TYPE_LABEL[card.type]}</span>
                                <LevelBadge level={cardLevel(card)} />
                                {totalInFamily > 1 && (
                                  <span className="step-badge">Step {card.step}</span>
                                )}
                                <span className="concept-card-spacer" />
                                <MasteryMark
                                  grade={progress?.lastGrade}
                                  reviewed={(progress?.reps ?? 0) >= 2}
                                />
                              </div>
                              <h3>
                                <InlineMarkdown>{card.title}</InlineMarkdown>
                              </h3>
                              <p className="concept-card-question">{plainText(card.question)}</p>
                              <div className="concept-card-tags">
                                {card.tags.slice(0, 3).map((tag) => (
                                  <span className="tag" key={tag}>
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                              <div className="concept-card-foot">
                                <DifficultyDots difficulty={card.difficulty} />
                                <span className="muted small">{card.minutes} min</span>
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
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
