import type { Competency, Grade, Lab, Level, RoadmapQuestion, Track } from '../types';

export const TRACK_META: Record<Track, { label: string; short: string }> = {
  cpp: { label: 'C++', short: 'C++' },
  rust: { label: 'Rust', short: 'Rust' },
  shared: { label: 'Shared', short: 'C++ ↔ Rust' },
};

export const LEVEL_LABEL: Record<Level, string> = {
  1: 'L1 Foundation',
  2: 'L2 Working',
  3: 'L3 Senior',
  4: 'L4 Staff',
};

export const LEVEL_DESCRIPTION: Record<Level, string> = {
  1: 'Recall and precise definitions',
  2: 'Trace, predict, read code, interpret diagnostics',
  3: 'Diagnose, review, design, implement, measure',
  4: 'Ambiguity, migration, incidents, cross-team judgment',
};

export const COMPETENCY_LABEL: Record<Competency, string> = {
  'language-semantics': 'Language semantics',
  'ownership-lifetimes': 'Ownership & lifetimes',
  'abstraction-api': 'Abstraction & API design',
  'errors-safety': 'Errors & safety',
  'concurrency-async': 'Concurrency & async',
  'performance-low-level': 'Performance & low-level',
  'build-tooling-abi': 'Build, tooling & ABI',
  'debugging-testing': 'Debugging & testing',
  'system-design': 'System design',
  'leadership-communication': 'Leadership & communication',
};

export const COMPETENCY_ORDER: Competency[] = [
  'language-semantics',
  'ownership-lifetimes',
  'abstraction-api',
  'errors-safety',
  'concurrency-async',
  'performance-low-level',
  'build-tooling-abi',
  'debugging-testing',
  'system-design',
  'leadership-communication',
];

export function questionLevel(question: Pick<RoadmapQuestion, 'level' | 'difficulty'>): Level {
  return question.level ?? (Math.min(4, Math.max(1, question.difficulty)) as Level);
}

export function labLevel(lab: Pick<Lab, 'level' | 'kind'>): Level {
  if (lab.level) return lab.level;
  return lab.kind === 'build' ? 2 : 3;
}

export function itemCompetency(item: Pick<Lab, 'competency' | 'tags'> | Pick<RoadmapQuestion, 'competency' | 'tags'>): Competency | undefined {
  if (item.competency) return item.competency;
  const tags = new Set(item.tags);
  if (tags.has('concurrency') || tags.has('async') || tags.has('atomics') || tags.has('send-sync')) return 'concurrency-async';
  if (tags.has('unsafe') || tags.has('ub') || tags.has('soundness') || tags.has('errors') || tags.has('exceptions')) return 'errors-safety';
  if (tags.has('build') || tags.has('cargo') || tags.has('cmake') || tags.has('abi') || tags.has('ffi') || tags.has('linking')) return 'build-tooling-abi';
  if (tags.has('performance') || tags.has('allocators') || tags.has('layout') || tags.has('pin')) return 'performance-low-level';
  if (tags.has('api-design') || tags.has('traits') || tags.has('generics') || tags.has('templates')) return 'abstraction-api';
  if (tags.has('ownership') || tags.has('lifetimes') || tags.has('borrowing') || tags.has('move') || tags.has('raii')) return 'ownership-lifetimes';
  if (tags.has('review') || tags.has('debugging') || tags.has('code-reading')) return 'debugging-testing';
  if (tags.has('interview')) return 'leadership-communication';
  return 'language-semantics';
}

export const GRADE_META: Record<
  Grade,
  { label: string; short: string; description: string; tone: string }
> = {
  0: {
    label: 'Again',
    short: 'Again',
    description: 'No real recall. See it again soon.',
    tone: 'grade-again',
  },
  1: {
    label: 'Hard',
    short: 'Hard',
    description: 'Remembered with effort or missed a part.',
    tone: 'grade-hard',
  },
  2: {
    label: 'Good',
    short: 'Good',
    description: 'Solid, correct explanation. Schedule normally.',
    tone: 'grade-good',
  },
  3: {
    label: 'Easy',
    short: 'Easy',
    description: 'Instant and complete. Push the interval out.',
    tone: 'grade-easy',
  },
};

export const DIFFICULTY_LABEL: Record<number, string> = {
  1: 'Foundation',
  2: 'Working',
  3: 'Advanced',
  4: 'Deep',
};

export const GRADES: Grade[] = [1, 2, 3];

export function phaseTone(phase: number): string {
  return `phase-${phase}`;
}

export const GRADE_QUALITY: Record<Grade, number> = {
  0: 0,
  1: 0.5,
  2: 0.85,
  3: 1,
};

/**
 * Interview-style quality score from self-grades.
 * Good is a confident answer and should not read as a failing 67%.
 */
export function qualityScore(grades: Grade[]): number {
  if (grades.length === 0) return 0;
  const total = grades.reduce<number>((sum, grade) => sum + GRADE_QUALITY[grade], 0);
  return Math.round((total / grades.length) * 100);
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function percent(value: number, total: number): number {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export function languageLabel(language: string): string {
  switch (language) {
    case 'cpp':
      return 'C++';
    case 'rust':
      return 'Rust';
    case 'c':
      return 'C';
    case 'cmake':
      return 'CMake';
    case 'toml':
      return 'TOML';
    case 'bash':
      return 'Shell';
    default:
      return language.toUpperCase();
  }
}
