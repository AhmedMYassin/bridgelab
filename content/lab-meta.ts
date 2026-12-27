import type { Artifact, Competency, Level, Rubric, Scope } from '../src/types';

/**
 * Explicit metadata for the original seed labs.
 *
 * The original labs predate the leveled schema, so the UI used local inference.
 * Keeping the backfill in one typed map makes the migration auditable and lets
 * the content index merge it without duplicating long files. New labs should
 * declare these fields directly on the item instead.
 */
export interface ItemMeta {
  level: Level;
  competency: Competency;
  scope: Scope;
  artifact: Artifact;
  familyId: string;
  standard: string;
  rubric: Rubric;
  staffSignal: string[];
}

function meta(
  level: Level,
  competency: Competency,
  scope: Scope,
  artifact: Artifact,
  familyId: string,
  standard: string,
  mustHit: string[],
  redFlags: string[],
  signal: string,
): ItemMeta {
  return {
    level,
    competency,
    scope,
    artifact,
    familyId,
    standard,
    rubric: { mustHit, redFlags },
    staffSignal: [signal],
  };
}


export const legacyLabMeta: Record<string, ItemMeta> = {
  'lab-cpp-dangling-view': meta(
    2,
    'ownership-lifetimes',
    'snippet',
    'diff',
    'views-lifetimes',
    'C++17/20',
    [
      'Notes that the code compiles because string_view stores only pointer and length.',
      'Identifies that returning a view into a local string leaves it dangling after return (UB).',
      'Fixes the API to return an owning string or borrow from caller-owned storage with an explicit lifetime contract.',
    ],
    ['Says string_view keeps the string alive or causes a compile error.', 'Proposes returning a reference/view to a temporary as a safe optimization.'],
    'Reasons about non-owning view validity across function boundaries and caller storage',
  ),
  'lab-rust-refcell-panic': meta(
    2,
    'ownership-lifetimes',
    'snippet',
    'diff',
    'interior-mutability',
    'Rust 2021/2024',
    [
      'Explains that the code compiles and panics at borrow_mut because the shared Ref guard is still live.',
      'Distinguishes this controlled BorrowMutError panic from undefined behavior.',
      'Shortens guard scopes or restructures to compile-time borrowing where runtime interior mutability is unnecessary.',
    ],
    ['Calls the RefCell failure undefined behavior.', 'Fixes the panic with try_borrow_mut().unwrap() without addressing guard lifetime or design.'],
    'Reads runtime borrow guard lifetimes and knows when interior mutability is the right tool',
  ),
  'lab-cpp-slicing-dispatch': meta(
    2,
    'abstraction-api',
    'snippet',
    'answer',
    'dynamic-dispatch',
    'C++17/20',
    [
      'Explains that passing by value slices the derived object into a Shape and loses dynamic type.',
      'Explains why the call resolves to Shape::area rather than the derived override.',
      'Proposes reference/pointer polymorphism or a variant/enum design and compares their costs.',
    ],
    ['Says the compiler should have called the derived override through the base parameter.', 'Omits the copy/slicing step or claims `const Shape` preserves dynamic type.'],
    'Spots value slicing and chooses a dispatch design that matches ownership and polymorphism needs',
  ),
  'lab-cpp-exception-invariant': meta(
    3,
    'errors-safety',
    'module',
    'diff',
    'exception-safety',
    'C++17/20',
    [
      'States the class invariant requiring both containers to stay consistent.',
      'Traces the add path where the first container is modified and the second allocation throws, leaving partial state.',
      'Restores at least the basic guarantee via non-throwing rollback/single-container design or copy-and-swap strong guarantee.',
    ],
    ['Claims the operation is exception-safe because the exception eventually propagates.', 'Ignores that rollback must itself not throw.'],
    'States and repairs object invariants across throwing allocation paths',
  ),
  'lab-rust-rc-cycle': meta(
    2,
    'ownership-lifetimes',
    'module',
    'answer',
    'shared-ownership-cycles',
    'Rust 2021/2024',
    [
      'Explains that each node’s strong count includes the cycle edge and that dropping locals does not free the nodes.',
      'Identifies the back-edge that should be Weak and explains how upgrade handles an already-dropped owner.',
      'Explains why Rust does not run a cycle collector for Rc.',
    ],
    ['Says dropping the local handles frees both nodes even though they point to each other.', 'Replaces every edge with Weak so no owner keeps the nodes alive.'],
    'Reads reference-count graphs and breaks cycles with the right weak back-edge',
  ),
  'lab-cpp-data-race': meta(
    2,
    'concurrency-async',
    'snippet',
    'diff',
    'data-races',
    'C++17/20',
    [
      'Classifies the non-atomic counter increments as a data race and undefined behavior.',
      'Explains that join() only waits for completion; it does not make concurrent increments atomic.',
      'Fixes with a mutex or atomic counter and explains the ordering/simplest guarantee.',
    ],
    ['Says join() makes the increments safe.', 'Suggests volatile as the fix or calls the bug only a lost-update race condition.'],
    'Reads synchronization edges and fixes compound shared state without relying on volatile or lucky timing',
  ),
  'lab-rust-async-lock': meta(
    3,
    'concurrency-async',
    'module',
    'diff',
    'async-send',
    'Rust 2021/2024',
    [
      'Explains the std::sync::MutexGuard is !Send and held across .await, so the future is not Send.',
      'Explains blocking/contention if a sync guard is held across suspension and what happens if the future is dropped at await.',
      'Scopes the lock before await with a consistent commit, or uses an async-aware mutex with documented trade-offs.',
    ],
    ['Says replacing every mutex with tokio::sync::Mutex solves all correctness issues without analysis.', 'Ignores cancellation/partial-state hazard at the await point.'],
    'Keeps async critical sections free of !Send guards and consistent under cancellation',
  ),
  'build-cpp-undefined-reference': meta(
    2,
    'build-tooling-abi',
    'module',
    'command',
    'build-graph-reading',
    'CMake 3.20+',
    [
      'Distinguishes successful compilation from the linker failing on an unresolved external symbol.',
      'Explains that greet.cpp is not part of the target, so no object defines greet.',
      'Fixes by adding the source or a library target and linking it with proper usage requirements.',
    ],
    ['Calls the failure a compiler error or thinks include paths fix an unresolved symbol.', 'Adds only a declaration without providing a linked definition.'],
    'Follows the compile-to-link graph to find which target provides a missing definition',
  ),
  'build-cpp-usage-requirements': meta(
    2,
    'build-tooling-abi',
    'module',
    'diff',
    'cmake-targets',
    'CMake 3.20+',
    [
      'Explains that PRIVATE include directories are not propagated to consumers.',
      'Fixes public header requirements with PUBLIC or INTERFACE and build/install generator expressions.',
      'Keeps implementation-only headers PRIVATE and explains the consumer include failure.',
    ],
    ['Uses PRIVATE for include directories referenced by a public header.', 'Marks implementation-only includes PUBLIC without reason.'],
    'Models public vs private include requirements correctly across build and install interfaces',
  ),
  'build-cargo-gated-feature': meta(
    2,
    'build-tooling-abi',
    'module',
    'diff',
    'cargo-features',
    'Cargo 1.80+',
    [
      'Explains that the optional serde dependency is only enabled by the json feature, while code uses it unconditionally.',
      'Gates imports/impls/items with the correct cfg feature or enables the feature explicitly by design.',
      'Verifies default, --features json, and --no-default-features builds and checks additive feature behavior.',
    ],
    ['Removes optional = true without defining the intended feature contract.', 'Gates only imports while leaving ungated impl blocks or item references.'],
    'Keeps code and Cargo feature gates aligned and verifies every supported feature configuration',
  ),
  'build-cpp-abi-mismatch': meta(
    3,
    'build-tooling-abi',
    'service',
    'command',
    'binary-compat',
    'C++17/20; ELF/ABI',
    [
      'Explains that successful linking does not prove ABI compatibility.',
      'Identifies concrete mismatches such as compiler/STL/standard-library differences, debug macros, or wrong loaded library.',
      'Designs a stable C ABI boundary for distributed binaries and verifies actual loaded libraries/build config.',
    ],
    ['Claims matching headers or same architecture guarantee runtime ABI compatibility.', 'Treats a clean link as proof the correct shared library will load.'],
    'Audits the binary compatibility contract end to end, including runtime-loaded artifacts',
  ),
};
