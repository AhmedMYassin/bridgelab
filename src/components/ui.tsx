import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { CardType, Competency, Grade, Level, Scope, Track } from '../types';
import {
  CARD_TYPE_LABEL,
  COMPETENCY_LABEL,
  DIFFICULTY_LABEL,
  GRADE_META,
  GRADES,
  LEVEL_DESCRIPTION,
  LEVEL_LABEL,
  TRACK_META,
} from '../lib/ui';

export function TrackBadge({ track, subtle = false }: { track: Track; subtle?: boolean }) {
  return (
    <span className={`badge badge-track track-${track}${subtle ? ' badge-subtle' : ''}`}>
      {TRACK_META[track].label}
    </span>
  );
}

export function TypeBadge({ type }: { type: CardType }) {
  return <span className="badge badge-type">{CARD_TYPE_LABEL[type]}</span>;
}

export function PhasePill({ phase, name }: { phase: number; name?: string }) {
  return (
    <span className={`badge badge-phase phase-${phase}`}>
      Phase {phase}
      {name ? ` · ${name}` : ''}
    </span>
  );
}

export function DifficultyDots({ difficulty }: { difficulty: number }) {
  return (
    <span className="difficulty" title={`${DIFFICULTY_LABEL[difficulty]} (${difficulty}/4)`}>
      <span className="difficulty-label">{DIFFICULTY_LABEL[difficulty]}</span>
      <span className="difficulty-dots" aria-hidden="true">
        {[1, 2, 3, 4].map((level) => (
          <i key={level} className={level <= difficulty ? 'dot on' : 'dot'} />
        ))}
      </span>
    </span>
  );
}

export function LevelBadge({ level }: { level: Level }) {
  return (
    <span className={`badge badge-level level-${level}`} title={LEVEL_DESCRIPTION[level]}>
      {LEVEL_LABEL[level]}
    </span>
  );
}

export function CompetencyBadge({ competency }: { competency?: Competency }) {
  if (!competency) return null;
  return <span className="badge badge-competency">{COMPETENCY_LABEL[competency]}</span>;
}

export function ScopeBadge({ scope }: { scope?: Scope }) {
  if (!scope) return null;
  return (
    <span className="badge badge-soft" title="Scope of the evidence this item asks for">
      {scope} scope
    </span>
  );
}

export function ProgressBar({
  value,
  tone = 'accent',
  height = 8,
  label,
}: {
  value: number;
  tone?: 'accent' | 'teal' | 'amber' | 'violet' | 'green';
  height?: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`progress progress-${tone}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      style={{ height }}
    >
      <div className="progress-fill" style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

export function SelfGrade({
  onGrade,
  selected,
  label = 'How well did you know this?',
}: {
  onGrade: (grade: Grade) => void;
  selected?: Grade;
  label?: string;
}) {
  return (
    <div className="self-grade">
      <div className="self-grade-head">
        <p>{label}</p>
        <span className="muted small">Grade honestly. The schedule adapts.</span>
      </div>
      <div className="grade-grid">
        {GRADES.map((grade) => {
          const meta = GRADE_META[grade];
          return (
            <button
              key={grade}
              type="button"
              className={`grade-btn ${meta.tone}${selected === grade ? ' selected' : ''}`}
              onClick={() => onGrade(grade)}
              title={meta.description}
            >
              <span className="grade-key">{grade}</span>
              <span className="grade-text">
                <strong>{meta.label}</strong>
                <small>{meta.description}</small>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MasteryMark({ grade, reviewed }: { grade?: Grade; reviewed?: boolean }) {
  if (grade === undefined) {
    return (
      <span className="mastery-mark mastery-new" title="Not studied yet">
        New
      </span>
    );
  }
  if (grade < 2) {
    return (
      <span className="mastery-mark mastery-learning" title="Still learning">
        Learning
      </span>
    );
  }
  return (
    <span className="mastery-mark mastery-good" title={reviewed ? 'Reviewed and confident' : 'Confident'}>
      <Check size={12} strokeWidth={3} aria-hidden="true" />
      {reviewed ? 'Solid' : 'Good'}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">
        {icon}
      </div>
      <h2>{title}</h2>
      <p>{children}</p>
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}
