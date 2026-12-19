import type { RoleOverlay } from '../types';

/**
 * Lightweight role relevance used to weight mock selection and show coverage.
 * It is intentionally transparent: tags/keywords are easier to audit than an
 * opaque recommendation model, and the universal core is never hidden.
 */
const ROLE_KEYWORDS: Record<Exclude<RoleOverlay['id'], 'broad'>, string[]> = {
  systems: [
    'systems',
    'backend',
    'concurrency',
    'async',
    'api-design',
    'system-design',
    'incident',
    'queueing',
    'backpressure',
    'locking',
    'cancellation',
    'ffi',
    'migration',
    'networking',
    'review',
    'debugging-testing',
  ],
  embedded: [
    'embedded',
    'low-level',
    'unsafe',
    'soundness',
    'abi',
    'ffi',
    'layout',
    'allocators',
    'pin',
    'ub',
    'aliasing',
    'build-tooling-abi',
    'cmake',
    'cargo',
    'linker',
    'build',
    'performance-low-level',
  ],
  gamedev: [
    'gamedev',
    'game',
    'graphics',
    'hpc',
    'performance',
    'performance-low-level',
    'allocators',
    'layout',
    'simd',
    'cache',
    'profiling',
    'measurement',
    'concurrency',
    'dispatch',
  ],
};

export interface RoleMatchable {
  tags?: string[];
  title?: string;
  type?: string;
  competency?: string;
  track?: string;
}

export function roleRelevance(item: RoleMatchable, roleId: RoleOverlay['id']): number {
  if (roleId === 'broad') return 0;
  const haystack = [
    ...(item.tags ?? []),
    item.title ?? '',
    item.type ?? '',
    item.competency ?? '',
    item.track ?? '',
  ]
    .join(' ')
    .toLowerCase();
  return ROLE_KEYWORDS[roleId].reduce(
    (score, keyword) => score + (haystack.includes(keyword) ? 1 : 0),
    0,
  );
}

export function selectedRoleBoost(
  item: RoleMatchable,
  roles: RoleOverlay['id'] | RoleOverlay['id'][],
): number {
  const list = Array.isArray(roles) ? roles : [roles];
  return list.reduce((best, roleId) => Math.max(best, roleRelevance(item, roleId)), 0);
}
