import { foundationCards } from './cards-foundations';
import { advancedCards } from './cards-advanced';
import { systemsCards } from './cards-systems';
import { staffCards } from './cards-staff';
import { codeLabs } from './labs';
import { buildLabs } from './buildLabs';
import { staffCodeLabs, staffBuildLabs } from './labs-staff';
import { phases, roles } from './curriculum';

export const allCodeLabs = [...codeLabs, ...staffCodeLabs];
export const allBuildLabs = [...buildLabs, ...staffBuildLabs];
export const cards = [...foundationCards, ...advancedCards, ...systemsCards, ...staffCards];
export const labs = [...allCodeLabs, ...allBuildLabs];

export { phases, roles };
