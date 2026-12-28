import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock3,
  Compass,
  Map as MapIcon,
  Route,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  comparisonRows,
  learningStages,
  roadmapByTrack,
  roadmapLessons,
  teachingLevels,
} from '../../content';
import { useProgress } from '../context/ProgressContext';
import { Markdown } from '../components/Markdown';
import { EmptyState, PageHeader, ProgressBar, TrackBadge } from '../components/ui';
import { MODE_META } from '../lib/mode';
import type {
  RoadmapModule,
  RoadmapModuleProgress,
  RoadmapTrack,
  RoadmapTrackField,
} from '../types';

const TRACKER_FIELDS: { key: RoadmapTrackField; label: string; hint: string }[] = [
  { key: 'understood', label: 'Studied', hint: 'I understand the core mechanism and trade-offs.' },
  { key: 'exercisesDone', label: 'Practiced', hint: 'I completed the hands-on exercises or mini-project.' },
  { key: 'interviewReady', label: 'Interview ready', hint: 'I can explain and defend these concepts in an interview.' },
  { key: 'needsRevision', label: 'Revisit', hint: 'Bookmark this module to review again.' },
];

const EVIDENCE_FIELDS: RoadmapTrackField[] = [
  'understood',
  'exercisesDone',
  'interviewReady',
];

const EMPTY_PROGRESS: RoadmapModuleProgress = {
  introduced: false,
  understood: false,
  needsRevision: false,
  exercisesDone: false,
  projectDone: false,
  interviewReady: false,
  updatedAt: '',
};

function trackLabel(track: RoadmapTrack): string {
  return MODE_META[track].label;
}

function moduleEvidenceCount(progress?: RoadmapModuleProgress): number {
  if (!progress) return 0;
  return EVIDENCE_FIELDS.filter((field) => progress[field]).length;
}

function ModuleCard({
  module,
  progress,
  lessonId,
  onToggle,
}: {
  module: RoadmapModule;
  progress?: RoadmapModuleProgress;
  lessonId?: string;
  onToggle: (field: RoadmapTrackField, value: boolean) => void;
}) {
  const current = progress ?? EMPTY_PROGRESS;
  const tracked = TRACKER_FIELDS.filter(({ key }) => current[key]).length;
  const pct = (moduleEvidenceCount(progress) / EVIDENCE_FIELDS.length) * 100;

  return (
    <article className="panel roadmap-module">
      <div className="roadmap-module-head">
        <div className="roadmap-module-title">
          <span className="roadmap-module-number" aria-hidden="true">
            {module.number}
          </span>
          <div>
            <p className="eyebrow">
              {trackLabel(module.track)} · Module {module.number}
            </p>
            <h2>{module.title}</h2>
            <p className="roadmap-module-summary">{module.summary}</p>
          </div>
        </div>
        <div className="roadmap-module-progress">
          <span className="muted small">
            {tracked}/{TRACKER_FIELDS.length} tracked
          </span>
          <ProgressBar
            value={pct}
            tone={pct >= 70 ? 'green' : pct > 0 ? 'teal' : 'amber'}
            height={6}
            label={`${module.title} evidence progress`}
          />
        </div>
      </div>

      <div className="roadmap-topics" aria-label="Key topics">
        {module.topics.slice(0, 3).map((topic) => (
          <span key={topic} className="roadmap-topic">
            {topic}
          </span>
        ))}
        {module.topics.length > 3 && (
          <span className="roadmap-topic roadmap-topic-more">
            +{module.topics.length - 3} more
          </span>
        )}
      </div>

      <div className="roadmap-tracker" role="group" aria-label={`${module.title} study tracker`}>
        {TRACKER_FIELDS.map(({ key, label, hint }) => {
          const checked = current[key];
          const Icon = checked ? CheckCircle2 : Circle;
          return (
            <label
              key={key}
              className={`roadmap-check${checked ? ' checked' : ''}${
                key === 'needsRevision' && checked ? ' revision' : ''
              }`}
              title={hint}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onToggle(key, event.target.checked)}
              />
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </label>
          );
        })}
      </div>

      <div className="roadmap-module-actions">
        {lessonId && (
          <Link to={`/roadmap/lessons/${lessonId}`} className="btn btn-primary btn-small">
            <BookOpen size={14} aria-hidden="true" />
            Open lesson
          </Link>
        )}
        <Link
          to={`/questions/${module.id}-interview-1`}
          className="btn btn-secondary btn-small"
        >
          Practice questions
        </Link>
        <details className="roadmap-module-details">
          <summary>Objectives, prerequisites, practice, and interview focus</summary>
          <div className="roadmap-module-detail-grid">
            <div>
              <h3>Prerequisites</h3>
              <ul>
                {module.prerequisites.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Objectives</h3>
              <ul>
                {module.objectives.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Exercises</h3>
              <ul>
                {module.exercises.map((item, idx) => (
                  <li key={item}>
                    <Link
                      to={`/questions/${module.id}-exercise-${idx + 1}`}
                      className="roadmap-question-link"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Interview questions</h3>
              <ul>
                {module.interviewQuestions.map((item, idx) => (
                  <li key={item}>
                    <Link
                      to={`/questions/${module.id}-interview-${idx + 1}`}
                      className="roadmap-question-link"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Mini-project</h3>
              <p>{module.miniProject}</p>
            </div>
            <div>
              <h3>Exit skills</h3>
              <ul>
                {module.exitSkills.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </details>
      </div>
    </article>
  );
}

type StatusFilter = 'all' | 'revision' | 'unstarted' | 'in-progress' | 'completed' | 'has-lesson';
type DomainFilter = 'all' | 'embedded' | 'robotics' | 'hpc';

const DOMAIN_FILTER_KEYWORDS: Record<Exclude<DomainFilter, 'all'>, RegExp> = {
  embedded: /no_std|freestanding|mmio|dma|volatile|rtos|isr|linker|memory|pointer|abi|ffi|layout|interrupt/,
  robotics: /robotics|real-time|control|ipc|spsc|ring|dds|ros|sensor|concurrency|async|ffi|latency/,
  hpc: /hpc|numa|cache|simd|vector|allocator|arena|slab|lock-free|perf|profiling|benchmark|layout|false sharing/,
};

export function Roadmap() {
  const { store, setRoadmapModuleField } = useProgress();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [domainFilter, setDomainFilter] = useState<DomainFilter>('all');

  const mode = store.settings.mode ?? 'cpp';
  const modules = roadmapByTrack[mode];
  const totalEvidence = modules.length * EVIDENCE_FIELDS.length;
  const evidenceDone = modules.reduce(
    (sum, module) => sum + moduleEvidenceCount(store.roadmap[module.id]),
    0,
  );
  const modulesStarted = modules.filter((module) => {
    const progress = store.roadmap[module.id];
    return progress && TRACKER_FIELDS.some(({ key }) => progress[key]);
  }).length;
  const needsRevision = modules.filter((module) => store.roadmap[module.id]?.needsRevision).length;
  const lessonsForMode = roadmapLessons.filter((lesson) => lesson.track === mode);

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return modules.filter((module) => {
      const progress = store.roadmap[module.id];
      const evidence = moduleEvidenceCount(progress);
      const hasLesson = lessonsForMode.some((lesson) => lesson.moduleId === module.id);

      if (statusFilter === 'revision' && !progress?.needsRevision) return false;
      if (statusFilter === 'unstarted' && evidence > 0) return false;
      if (statusFilter === 'in-progress' && (evidence === 0 || evidence === EVIDENCE_FIELDS.length)) return false;
      if (statusFilter === 'completed' && evidence < EVIDENCE_FIELDS.length) return false;
      if (statusFilter === 'has-lesson' && !hasLesson) return false;

      if (domainFilter !== 'all') {
        const haystack = [
          module.title,
          module.summary,
          ...module.topics,
          ...module.objectives,
          ...module.interviewQuestions,
          ...module.exercises,
        ]
          .join(' ')
          .toLowerCase();
        if (!DOMAIN_FILTER_KEYWORDS[domainFilter].test(haystack)) return false;
      }

      if (q) {
        const haystack = [
          module.title,
          module.summary,
          ...module.topics,
          ...module.objectives,
          ...module.interviewQuestions,
          ...module.exercises,
          module.miniProject,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [modules, store.roadmap, lessonsForMode, searchQuery, statusFilter, domainFilter]);

  return (
    <div className="roadmap-page">
      <PageHeader
        eyebrow={`Roadmap · ${MODE_META[mode].label} mode`}
        title="A complete C++ and Rust engineering path."
        description={`${MODE_META[mode].label} modules, prerequisites, objectives, practice, mini-projects, and interview focus in one place. Checkpoints are manual study notes kept in this browser; mastery still needs evidence from roadmap questions, labs, and mocks.`}
        actions={
          lessonsForMode.length > 0 ? (
            <Link
              to={`/roadmap/lessons/${lessonsForMode[0].id}`}
              className="btn btn-primary"
            >
              <BookOpen size={16} aria-hidden="true" />
              Start Lesson {lessonsForMode[0].number}
            </Link>
          ) : undefined
        }
      />

      <section className="roadmap-summary-grid">
        <div className="panel roadmap-summary-card">
          <span className="stat-icon tone-teal">
            <MapIcon size={20} aria-hidden="true" />
          </span>
          <div>
            <strong>{modulesStarted}/{modules.length} modules touched</strong>
            <p className="muted small">
              {modules.length} {MODE_META[mode].label} modules in this track
            </p>
          </div>
        </div>
        <div className="panel roadmap-summary-card">
          <span className="stat-icon tone-accent">
            <Target size={20} aria-hidden="true" />
          </span>
          <div>
            <strong>{evidenceDone}/{totalEvidence} checkpoints</strong>
            <p className="muted small">Evidence fields tracked per module</p>
          </div>
        </div>
        <div className="panel roadmap-summary-card">
          <span className="stat-icon tone-amber">
            <Route size={20} aria-hidden="true" />
          </span>
          <div>
            <strong>{needsRevision} to revisit</strong>
            <p className="muted small">Modules marked needs revision</p>
          </div>
        </div>
      </section>

      <section className="panel roadmap-stages">
        <div className="panel-head">
          <div>
            <p className="eyebrow">How to use this roadmap</p>
            <h2>Four stages from foundations to proof</h2>
          </div>
        </div>
        <div className="roadmap-stage-grid">
          {learningStages.map((stage) => (
            <div key={stage.title} className="roadmap-stage">
              <strong>{stage.title}</strong>
              <p>{stage.body}</p>
            </div>
          ))}
        </div>
        <p className="panel-note">
          Switch learning mode in the top bar to view the other language track. The comparison
          table below stays available in both modes.
        </p>
      </section>

      <section className="roadmap-levels">
        <div className="section-head">
          <div>
            <p className="eyebrow">Teaching method</p>
            <h2>Six levels for every lesson</h2>
          </div>
        </div>
        <div className="roadmap-level-grid">
          {teachingLevels.map((level) => (
            <div key={level.level} className="roadmap-level">
              <span className="roadmap-level-number">L{level.level}</span>
              <strong>{level.title}</strong>
              <p>{level.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="roadmap-modules-section">
        <div className="section-head">
          <div>
            <p className="eyebrow">{MODE_META[mode].label} track</p>
            <h2>Modules</h2>
          </div>
          <span className="muted small">
            Showing {filteredModules.length}/{modules.length} modules · {lessonsForMode.length} structured lesson
            {lessonsForMode.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="panel roadmap-filter-bar" role="search" aria-label="Filter roadmap modules">
          <label className="roadmap-search-input">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, internals, or interview questions..."
              aria-label="Search roadmap modules"
            />
          </label>
          <div className="roadmap-filter-group">
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value as DomainFilter)}
              aria-label="Filter by target domain"
            >
              <option value="all">All domains</option>
              <option value="embedded">Embedded &amp; Real-Time</option>
              <option value="robotics">Robotics &amp; Control</option>
              <option value="hpc">HPC &amp; Performance</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              aria-label="Filter by study status"
            >
              <option value="all">All statuses</option>
              <option value="has-lesson">Has structured lesson</option>
              <option value="revision">Needs revision</option>
              <option value="in-progress">In progress</option>
              <option value="unstarted">Not started</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="roadmap-module-list">
          {filteredModules.length === 0 ? (
            <div className="panel">
              <p className="muted">
                No modules match your current search or filter.{' '}
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                    setDomainFilter('all');
                  }}
                >
                  Clear filters
                </button>
              </p>
            </div>
          ) : (
            filteredModules.map((module) => {
              const lesson = lessonsForMode.find((item) => item.moduleId === module.id);
              return (
                <ModuleCard
                  key={module.id}
                  module={module}
                  progress={store.roadmap[module.id]}
                  lessonId={lesson?.id}
                  onToggle={(field, value) =>
                    setRoadmapModuleField(module.id, field, value)
                  }
                />
              );
            })
          )}
        </div>
      </section>

      <section className="panel roadmap-comparison">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Cross-language bridge</p>
            <h2>C++ and Rust at a glance</h2>
          </div>
        </div>
        <div className="roadmap-compare-wrap">
          <table className="roadmap-compare-table">
            <thead>
              <tr>
                <th scope="col">Area</th>
                <th scope="col">C++</th>
                <th scope="col">Rust</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr key={row.area}>
                  <th scope="row">{row.area}</th>
                  <td>{row.cpp}</td>
                  <td>{row.rust}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function LessonDetail() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { store, updateSettings } = useProgress();
  const lesson = roadmapLessons.find((item) => item.id === lessonId);
  const mode = store.settings.mode ?? 'cpp';

  if (!lesson) {
    return (
      <EmptyState
        icon={<BookOpen size={28} />}
        title="Lesson not found"
        action={
          <Link to="/roadmap" className="btn btn-primary">
            Back to roadmap
          </Link>
        }
      >
        This lesson does not exist yet. Return to the roadmap to see available modules.
      </EmptyState>
    );
  }

  const module = roadmapByTrack[lesson.track].find((item) => item.id === lesson.moduleId);
  const trackLessons = roadmapLessons.filter((item) => item.track === lesson.track);
  const lessonIndex = trackLessons.findIndex((item) => item.id === lesson.id);
  const prevLesson = lessonIndex > 0 ? trackLessons[lessonIndex - 1] : undefined;
  const nextLesson =
    lessonIndex >= 0 && lessonIndex < trackLessons.length - 1
      ? trackLessons[lessonIndex + 1]
      : undefined;

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (mode !== lesson.track) {
    return (
      <EmptyState
        icon={<Compass size={28} />}
        title={`This lesson belongs to the ${trackLabel(lesson.track)} roadmap`}
        action={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => updateSettings({ mode: lesson.track })}
          >
            Switch to {trackLabel(lesson.track)} mode
          </button>
        }
      >
        You are currently studying in {MODE_META[mode].label} mode. Switch modes to open{' '}
        {trackLabel(lesson.track)} lessons, or return to the roadmap for your current track.
      </EmptyState>
    );
  }

  return (
    <div className="lesson-page">
      <div className="lesson-topbar">
        <Link to="/roadmap" className="btn btn-ghost btn-small">
          <ArrowLeft size={15} aria-hidden="true" />
          Roadmap
        </Link>
      </div>

      <PageHeader
        eyebrow={`${trackLabel(lesson.track)} · Module ${module?.number ?? '?'} · Lesson ${lesson.number}`}
        title={lesson.title}
        description={lesson.summary}
        actions={
          <>
            {lesson.id === 'rust-m5-l1-advanced-type-system' && (
              <Link to={`/roadmap/lessons/${lesson.id}`} className="btn btn-primary">
                <Sparkles size={16} aria-hidden="true" />
                Open visual lesson
              </Link>
            )}
            {module && (
              <Link to="/roadmap" className="btn btn-secondary">
                <MapIcon size={16} aria-hidden="true" />
                Module {module.number}
              </Link>
            )}
          </>
        }
      />

      <div className="lesson-meta">
        <TrackBadge track={lesson.track} />
        <span className="badge badge-soft">
          <Clock3 size={12} aria-hidden="true" /> {lesson.minutes} min read
        </span>
        {module && (
          <span className="badge badge-soft">
            <Sparkles size={12} aria-hidden="true" /> {module.title}
          </span>
        )}
      </div>

      <nav className="lesson-section-nav" aria-label="Lesson sections">
        {lesson.sections.map((section) => (
          <button
            key={section.id}
            type="button"
            className="lesson-section-jump"
            onClick={() => scrollToSection(section.id)}
          >
            {section.label}
          </button>
        ))}
        <button
          type="button"
          className="lesson-section-jump"
          onClick={() => scrollToSection('lesson-exercises')}
        >
          Exercises
        </button>
      </nav>

      <div className="lesson-sections">
        {lesson.sections.map((section) => (
          <section key={section.id} id={section.id} className="panel lesson-section">
            <p className="eyebrow">{section.label}</p>
            <h2>{section.title}</h2>
            <Markdown>{section.body}</Markdown>
          </section>
        ))}
      </div>

      <section id="lesson-exercises" className="panel lesson-exercises">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Practice</p>
            <h2>Lesson exercises</h2>
          </div>
        </div>
        <div className="lesson-exercise-grid">
          {lesson.exercises.map((group) => (
            <div key={group.title} className="lesson-exercise-group">
              <h3>{group.title}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>
                    <Markdown>{item}</Markdown>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="panel-note">
          Track completion on the module in the roadmap: exercises, mini-project, and interview
          readiness are separate checkpoints.
        </p>
        <div className="lesson-footer-actions">
          <div className="lesson-prev-next">
            {prevLesson ? (
              <Link to={`/roadmap/lessons/${prevLesson.id}`} className="btn btn-secondary">
                <ArrowLeft size={15} aria-hidden="true" />
                Prev: M{prevLesson.number}
              </Link>
            ) : (
              <Link to="/roadmap" className="btn btn-secondary">
                <ArrowLeft size={15} aria-hidden="true" />
                Back to roadmap
              </Link>
            )}
            {nextLesson && (
              <Link to={`/roadmap/lessons/${nextLesson.id}`} className="btn btn-secondary">
                Next: M{nextLesson.number}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            )}
          </div>
          <Link to="/review" className="btn btn-primary">
            Practice roadmap questions
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
