import type { Card, Lab } from '../src/types';
import { foundationCards } from './cards-foundations';
import { advancedCards } from './cards-advanced';
import { systemsCards } from './cards-systems';
import { staffCards } from './cards-staff';
import { debugCards } from './cards-debug';
import { codeLabs } from './labs';
import { buildLabs } from './buildLabs';
import { staffCodeLabs, staffBuildLabs } from './labs-staff';
import { gapCodeLabs } from './labs-gaps';
import { legacyCardMeta, legacyLabMeta, type ItemMeta } from './legacy-meta';
import { phases, roles } from './curriculum';

function withLegacyMeta<T extends { id: string }>(item: T, meta: ItemMeta | undefined): T {
  return meta ? { ...item, ...meta } : item;
}

export const allCodeLabs = [
  ...codeLabs.map((lab) => withLegacyMeta<Lab>(lab, legacyLabMeta[lab.id])),
  ...staffCodeLabs,
  ...gapCodeLabs,
];
export const allBuildLabs = [
  ...buildLabs.map((lab) => withLegacyMeta<Lab>(lab, legacyLabMeta[lab.id])),
  ...staffBuildLabs,
];
export const cards = [
  ...[...foundationCards, ...advancedCards, ...systemsCards].map((card) =>
    withLegacyMeta<Card>(card, legacyCardMeta[card.id]),
  ),
  ...staffCards,
  ...debugCards,
];
export const labs = [...allCodeLabs, ...allBuildLabs];

export { phases, roles };
