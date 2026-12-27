import type { Lab } from '../src/types';
import { codeLabs } from './labs';
import { buildLabs } from './buildLabs';
import { staffCodeLabs, staffBuildLabs } from './labs-staff';
import { gapCodeLabs } from './labs-gaps';
import { sharedGraphDrills } from './drills-shared-graphs';
import { sharedGraphLabs } from './labs-shared-graphs';
import { legacyLabMeta, type ItemMeta } from './lab-meta';
import { phases, roles } from './curriculum';
import { roadmapModules } from './roadmap';
import { roadmapQuestions } from './roadmap-questions';

function withLegacyMeta<T extends { id: string }>(item: T, meta: ItemMeta | undefined): T {
  return meta ? { ...item, ...meta } : item;
}

export const allCodeLabs = [
  ...codeLabs.map((lab) => withLegacyMeta<Lab>(lab, legacyLabMeta[lab.id])),
  ...staffCodeLabs,
  ...gapCodeLabs,
  ...sharedGraphLabs,
];
export const allBuildLabs = [
  ...buildLabs.map((lab) => withLegacyMeta<Lab>(lab, legacyLabMeta[lab.id])),
  ...staffBuildLabs,
];
export const drills = [...sharedGraphDrills];
export const labs = [...allCodeLabs, ...allBuildLabs];

export { phases, roles };
export { families, familiesById } from './families';
export {
  cppRoadmap,
  rustRoadmap,
  roadmapModules,
  roadmapByTrack,
  comparisonRows,
  learningStages,
  teachingLevels,
} from './roadmap';
export { roadmapLessons, lessonsById } from './lessons';
export {
  cppQuestions,
  rustQuestions,
  roadmapQuestions,
  roadmapQuestionsByModule,
  roadmapQuestionById,
} from './roadmap-questions';

/**
 * The single question pool used by Dashboard, Learn, Review, and mocks.
 * Only questions generated from a real roadmap module are eligible; anything
 * outside the roadmap is skipped.
 */
export const questions = roadmapQuestions.filter((question) =>
  roadmapModules.some(
    (module) => module.id === question.moduleId && module.track === question.track,
  ),
);
