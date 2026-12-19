import type { CardType, Grade, Track } from '../types';

export const TRACK_META: Record<Track, { label: string; short: string }> = {
  cpp: { label: 'C++', short: 'C++' },
  rust: { label: 'Rust', short: 'Rust' },
  shared: { label: 'Shared', short: 'C++ ↔ Rust' },
};

export const CARD_TYPE_LABEL: Record<CardType, string> = {
  concept: 'Concept',
  contrast: 'Contrast',
  predict: 'Predict',
  reading: 'Code reading',
  review: 'Review',
  interview: 'Interview',
};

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

export const GRADES: Grade[] = [0, 1, 2, 3];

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
