import type { CodeSample, LearningMode, ModeAwareCode } from '../types';

function isCodeSample(value: ModeAwareCode): value is CodeSample {
  return 'content' in value;
}

/** Pick the code sample for the active learning mode. */
export function resolveCode(
  sample: ModeAwareCode | undefined,
  mode: LearningMode,
): CodeSample | undefined {
  if (!sample) return undefined;
  if (isCodeSample(sample)) return sample;
  return sample[mode];
}
