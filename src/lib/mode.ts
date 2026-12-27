import type { LearningMode, MockSession, Track } from '../types';

export const LEARNING_MODES: LearningMode[] = ['cpp', 'rust'];

export const MODE_META: Record<
  LearningMode,
  {
    label: string;
    title: string;
    description: string;
    summary: string;
  }
> = {
  cpp: {
    label: 'C++',
    title: 'C++ mode',
    description:
      'C++ semantics, ownership, lifetimes, templates, build contracts, and ABI, with shared bridge concepts that compare both languages.',
    summary: 'C++ track plus cross-language bridge concepts.',
  },
  rust: {
    label: 'Rust',
    title: 'Rust mode',
    description:
      'Rust ownership, borrows, traits, async, Cargo, unsafe, and system boundaries, with shared bridge concepts that compare both languages.',
    summary: 'Rust track plus cross-language bridge concepts.',
  },
};

export function isLearningMode(value: unknown): value is LearningMode {
  return value === 'cpp' || value === 'rust';
}

/**
 * A mode is a lens over the same curriculum, not a separate progress store.
 * Shared-track labs and drills are cross-language bridge material, so they
 * stay visible in both modes; track-specific material only appears in its own mode.
 */
export function modeIncludesTrack(mode: LearningMode, track: Track): boolean {
  return track === 'shared' || track === mode;
}

export function tracksForMode(mode: LearningMode): Track[] {
  return [mode, 'shared'];
}

export function filterByMode<T extends { track: Track }>(items: T[], mode: LearningMode): T[] {
  return items.filter((item) => modeIncludesTrack(mode, item.track));
}

/**
 * Mock sessions written after modes were introduced record `learningMode`.
 * Older sessions are attributed by their exact focus when possible; a legacy
 * mixed session cannot be assigned to one language safely.
 */
export function sessionBelongsToMode(session: MockSession, mode: LearningMode): boolean {
  if (session.learningMode) return session.learningMode === mode;
  return session.focus === mode || session.focus === 'shared';
}
