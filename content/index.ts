import { foundationCards } from './cards-foundations';
import { advancedCards } from './cards-advanced';
import { systemsCards } from './cards-systems';
import { codeLabs } from './labs';
import { buildLabs } from './buildLabs';
import { phases, roles } from './curriculum';

export const cards = [...foundationCards, ...advancedCards, ...systemsCards];
export const labs = [...codeLabs, ...buildLabs];
export const allCodeLabs = codeLabs;
export const allBuildLabs = buildLabs;

export { phases, roles };
