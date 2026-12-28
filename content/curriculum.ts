import type { Phase, RoleOverlay } from '../src/types';

export const phases: Phase[] = [
  {
    id: 0,
    name: 'Orientation',
    weeks: '1–2 weeks',
    description:
      'Set up both toolchains, run the diagnostic, and build the mental model that will carry the rest of the course.',
    focus: ['C transfer map', 'Toolchains', 'Debugging', 'Build/run loop'],
  },
  {
    id: 1,
    name: 'Program model',
    weeks: '3–4 weeks',
    description:
      'See how source becomes a running program: translation units, linkage, crates, monomorphization, and ABI.',
    focus: ['Compilation', 'Linkage & ODR', 'Crates/modules', 'ABI'],
  },
  {
    id: 2,
    name: 'Values & lifetimes',
    weeks: '4–5 weeks',
    description:
      'The heart of both languages: object lifetime, ownership, borrowing, moves, views, and destruction.',
    focus: ['Ownership', 'Borrowing', 'Copy/move', 'RAII & Drop'],
  },
  {
    id: 3,
    name: 'Abstraction & errors',
    weeks: '4–5 weeks',
    description:
      'Compare inheritance and vtables with traits and enums, exceptions with Result, and smart pointers with Rust ownership.',
    focus: ['Dispatch', 'Traits', 'Errors', 'API ownership'],
  },
  {
    id: 4,
    name: 'Generics & compile time',
    weeks: '4–5 weeks',
    description:
      'Read and reason about templates, concepts, trait bounds, lifetimes, const evaluation, and macros.',
    focus: ['Templates', 'Trait bounds', 'Lifetimes', 'Macros'],
  },
  {
    id: 5,
    name: 'Low-level & performance',
    weeks: '3–4 weeks',
    description:
      'Undefined behavior, aliasing, layout, allocators, unsafe Rust, Pin, and what “zero-cost” really means.',
    focus: ['UB', 'Layout & ABI', 'Allocators', 'Soundness'],
  },
  {
    id: 6,
    name: 'Concurrency & async',
    weeks: '4–5 weeks',
    description:
      'Build a real memory-model mental model, then compare C++ threads/coroutines with Rust threads/async.',
    focus: ['Memory model', 'Atomics', 'Async', 'Cancellation'],
  },
  {
    id: 7,
    name: 'Build, packages & FFI',
    weeks: '3–4 weeks',
    description:
      'Master CMake and Cargo, dependency resolution, feature flags, ABI boundaries, cross-compilation, and C interop.',
    focus: ['CMake', 'Cargo', 'Dependencies', 'FFI'],
  },
  {
    id: 8,
    name: 'Reading & interviews',
    weeks: '6–8 weeks',
    description:
      'Turn concepts into review instincts and interview performance through realistic code and timed mocks.',
    focus: ['Code reading', 'Review', 'Mock loops', 'Role overlays'],
  },
];

export const roles: RoleOverlay[] = [
  {
    id: 'broad',
    name: 'Broad coverage',
    description:
      'Universal language, systems, review, and live-coding fundamentals with a sample from each role overlay.',
    topics: ['Language semantics', 'Code review', 'Systems basics', 'DSA'],
  },
  {
    id: 'systems',
    name: 'Systems / backend',
    description:
      'Concurrency, processes, memory, networking, APIs, debugging, and production reasoning.',
    topics: ['OS & memory', 'Concurrency', 'Networking', 'API design'],
  },
  {
    id: 'embedded',
    name: 'Embedded / real-time',
    description:
      'no_std, freestanding C++, MMIO, interrupts, DMA, linker scripts, deterministic memory, RTOS, and FFI boundaries.',
    topics: ['no_std & freestanding', 'MMIO & DMA', 'RTOS & ISRs', 'Linkers & static alloc'],
  },
  {
    id: 'robotics',
    name: 'Robotics / autonomy',
    description:
      'Real-time control loops, zero-copy shared-memory IPC (DDS/ROS 2), sensor pipelines, spatial math layout, and fault tolerance.',
    topics: ['Real-time control', 'Zero-copy IPC', 'Sensor pipelines', 'Safety & HIL'],
  },
  {
    id: 'hpc',
    name: 'High-performance computing',
    description:
      'NUMA, cache hierarchy, false sharing, SIMD vectorization, custom allocators, lock-free reclamation, and perf/flamegraph profiling.',
    topics: ['Cache & NUMA', 'SIMD & vectorization', 'Lock-free & allocators', 'Profiling & perf'],
  },
  {
    id: 'gamedev',
    name: 'Game / graphics',
    description:
      'Data-oriented design, ECS layout, frame-budget allocators, job systems, and GPU/render-pipeline basics.',
    topics: ['Data-oriented design', 'Frame allocators', 'Job systems', 'Graphics'],
  },
];

export const phasesById = new Map(phases.map((phase) => [phase.id, phase]));
