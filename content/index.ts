import type { Card, Lab } from '../src/types';
import { foundationCards } from './cards-foundations';
import { advancedCards } from './cards-advanced';
import { systemsCards } from './cards-systems';
import { staffCards } from './cards-staff';
import { debugCards } from './cards-debug';
import { raiiCards } from './cards-raii';
import { sharedGraphCards } from './cards-shared-graphs';
import { cardReframes } from './reframe';
import { codeLabs } from './labs';
import { buildLabs } from './buildLabs';
import { staffCodeLabs, staffBuildLabs } from './labs-staff';
import { gapCodeLabs } from './labs-gaps';
import { sharedGraphDrills } from './drills-shared-graphs';
import { sharedGraphLabs } from './labs-shared-graphs';
import { legacyCardMeta, legacyLabMeta, type ItemMeta } from './legacy-meta';
import { cardCodeExamples } from './card-code-examples';
import { sharedCodeExamples } from './shared-code-examples';
import { phases, roles } from './curriculum';

function withLegacyMeta<T extends { id: string }>(item: T, meta: ItemMeta | undefined): T {
  return meta ? { ...item, ...meta } : item;
}

/**
 * Apply the reviewed question-design pass. The historical seed text stays in
 * its original file; this layer adds the motivating problem, ensures the
 * prompt is one focused question, moves the bundled sub-questions into
 * follow-ups, and assigns the card to a concept family.
 */
function withReframe(card: Card): Card {
  const reframe = cardReframes[card.id];
  if (!reframe) return card;
  const { followUps: extraFollowUps, ...fields } = reframe;
  const followUps = extraFollowUps
    ? [...(card.followUps ?? []), ...extraFollowUps]
    : card.followUps;
  return { ...card, ...fields, followUps };
}

function withAnswerCode(card: Card): Card {
  if (card.answerCode) return card;
  const answerCode = card.track === 'shared' ? sharedCodeExamples[card.id] : cardCodeExamples[card.id];
  return answerCode ? { ...card, answerCode } : card;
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
export const cards = [
  ...[...foundationCards, ...advancedCards, ...systemsCards].map((card) =>
    withReframe(withLegacyMeta<Card>(card, legacyCardMeta[card.id])),
  ),
  ...[...staffCards, ...debugCards, ...raiiCards, ...sharedGraphCards].map(withReframe),
].map(withAnswerCode);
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
