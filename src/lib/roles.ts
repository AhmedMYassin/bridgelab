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
    'no_std',
    'freestanding',
    'mmio',
    'dma',
    'interrupt',
    'isr',
    'rtos',
    'volatile',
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
  robotics: [
    'robotics',
    'real-time',
    'realtime',
    'control',
    'dds',
    'ros',
    'ipc',
    'zero-copy',
    'ring-buffer',
    'spsc',
    'sensor',
    'deterministic',
    'watchdog',
    'fault',
    'hil',
    'soa',
    'aos',
    'concurrency',
    'ffi',
    'abi',
    'latency',
  ],
  hpc: [
    'hpc',
    'numa',
    'cache',
    'false-sharing',
    'simd',
    'vectorization',
    'allocator',
    'allocators',
    'arena',
    'slab',
    'lock-free',
    'wait-free',
    'hazard',
    'epoch',
    'perf',
    'profiling',
    'benchmark',
    'measurement',
    'tlb',
    'huge-pages',
    'performance-low-level',
    'layout',
    'concurrency',
  ],
  gamedev: [
    'gamedev',
    'game',
    'graphics',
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
