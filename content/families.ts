import type { ConceptFamily } from '../src/types';

/**
 * Concept families.
 *
 * A family is a category of questions that share one problem. The `problem`
 * is stated once at the category level; each member card then asks a single,
 * focused question that builds toward the solution. Cards declare membership
 * with `familyId` and an ordering hint with `step`.
 *
 * Keep families small enough to read in one sitting. If a family grows past
 * roughly a dozen cards, split it into two categories with distinct problems.
 */
export const families: ConceptFamily[] = [
  {
    id: 'foundations',
    title: 'What carries over from C',
    phase: 0,
    track: 'shared',
    problem:
      'C teaches a machine model but almost no type-level ownership. C++ and Rust keep different parts of that model, so some C instincts transfer cleanly and others create bugs.',
    summary:
      'Separate durable machine knowledge (storage, pointers, builds, undefined behavior) from habits that each language replaces.',
  },
  {
    id: 'safety-models',
    title: 'What “safe” actually promises',
    phase: 0,
    track: 'rust',
    problem:
      '“Safe Rust has no undefined behavior” is repeated as a slogan, but it has precise boundaries and does not cover logic errors, leaks, or deadlocks.',
    summary:
      'Define the safe subset, what it prevents, and what remains the programmer’s responsibility.',
  },
  {
    id: 'diagnostics',
    title: 'Reading compilers, linkers, and build logs',
    phase: 0,
    track: 'shared',
    problem:
      'A failed build is evidence about which stage of translation failed, but the transcript is often read from the bottom up and patched by symptom.',
    summary:
      'Learn a stable triage order: first error, stage of the pipeline, evidence to preserve, and the smallest experiment that discriminates hypotheses.',
  },
  {
    id: 'program-model',
    title: 'From source to a running program',
    phase: 1,
    track: 'shared',
    problem:
      'Source files are not the program. Translation units, symbols, crates, linkage, and ABI determine what the machine actually runs, and most build and FFI bugs live in that gap.',
    summary:
      'Trace one function from declaration through object file, linker, and dynamic loader in both languages.',
  },
  {
    id: 'initialization',
    title: 'When does a value actually exist?',
    phase: 1,
    track: 'cpp',
    problem:
      'C++ has several initialization forms with different effects, and global initialization order across translation units is not defined.',
    summary:
      'Distinguish storage from lifetime, and choose initialization forms that cannot leave an object indeterminate.',
  },
  {
    id: 'raii',
    title: 'RAII and deterministic cleanup',
    phase: 2,
    track: 'cpp',
    problem:
      'In C, every allocation and resource must be released by hand on every path. One missed call leaks memory; one extra call corrupts the heap; one use after release is undefined behavior.',
    summary:
      'Start with the C memory bug, then take one step at a time through what C++ RAII and Rust ownership do about it: destructors, scope exit, drop order, copying and moving, ownership APIs, shared cycles, fallible cleanup, Rust’s Drop, and panics.',
  },
  {
    id: 'move-semantics',
    title: 'Moves, copies, and moved-from values',
    phase: 2,
    track: 'shared',
    problem:
      'A move is not a language-level transfer of bytes; it is a set of constructor and ownership rules. Confusing the expression category, the operation, and the resulting object state produces bugs in both languages.',
    summary:
      'Separate value categories, the move operation, elision, and the contract for a moved-from object.',
  },
  {
    id: 'borrowing-lifetimes',
    title: 'Borrowing, views, and lifetimes',
    phase: 2,
    track: 'shared',
    problem:
      'Non-owning access is necessary for performance, but it can outlive the storage it points into. C++ leaves the proof to the programmer; Rust tries to make the proof a compile-time obligation.',
    summary:
      'Connect aliasing rules, reference lifetimes, view invalidation, and the places where each language still cannot help.',
  },
  {
    id: 'shared-graphs',
    title: 'Shared ownership and graph-shaped data',
    phase: 2,
    track: 'rust',
    problem:
      'Single-owner trees fit `Box` and plain references, but a graph can give one node several parents, back-links, and paths that form cycles. Rust makes the ownership choice explicit, and each choice moves cost to a different place.',
    summary:
      'Move from tree ownership to shared graphs: decide which edges own, understand `Rc<RefCell<T>>` as runtime-checked aliasing, and compare shared nodes with an arena of index handles.',
  },
  {
    id: 'pin',
    title: 'Self-reference and Pin',
    phase: 5,
    track: 'rust',
    problem:
      'Some values contain pointers to their own fields. Moving such a value after those pointers exist invalidates them, but Rust’s default move is a memcpy.',
    summary:
      'Understand why self-reference is a safety problem and what Pin actually guarantees.',
  },
  {
    id: 'dynamic-dispatch',
    title: 'Runtime polymorphism',
    phase: 3,
    track: 'shared',
    problem:
      'A base pointer or trait object lets one call site reach many implementations, but dispatch, object layout, destruction, and object safety all change when the concrete type is erased.',
    summary:
      'Compare vtables, trait objects, virtual destructors, object safety, and type erasure as one design space.',
  },
  {
    id: 'error-models',
    title: 'Representing and propagating failure',
    phase: 3,
    track: 'shared',
    problem:
      'Failure can be expected, exceptional, a bug, or a cancellation. Putting every failure in one channel produces either silent errors or control flow nobody can review.',
    summary:
      'Choose among return values, exceptions, panics, and FFI error codes by asking who must handle the failure and what must remain stable.',
  },
  {
    id: 'sum-types',
    title: 'Closed alternatives and absent values',
    phase: 3,
    track: 'shared',
    problem:
      'Inheritance and sentinel values both encode alternatives, but neither states the full set or forces every consumer to handle the missing case.',
    summary:
      'Model alternatives and absence so the compiler can check exhaustiveness and nullability.',
  },
  {
    id: 'operators',
    title: 'Operator overloading as API design',
    phase: 3,
    track: 'cpp',
    problem:
      'Operators are syntax with strong built-in expectations. Overloading them can make a type read naturally or make it lie about cost, identity, or ordering.',
    summary:
      'Preserve the invariants callers assume, and compare C++’s free-form operators with Rust’s trait-bound model.',
  },
  {
    id: 'generics',
    title: 'Generic code and its contracts',
    phase: 4,
    track: 'shared',
    problem:
      'Generic code is checked against requirements that are often implicit. When a requirement is missing, the diagnostic points at the body; when it is over-constrained, the API becomes unusable.',
    summary:
      'Make requirements explicit, understand instantiation and coherence, and choose between static and dynamic abstraction.',
  },
  {
    id: 'compile-time',
    title: 'Compile-time evaluation and macros',
    phase: 4,
    track: 'shared',
    problem:
      'Compile-time work can remove runtime cost, but “const,” “constexpr,” and macros do not all mean the same thing, and moving work earlier can move failures and build time with it.',
    summary:
      'Separate guaranteed evaluation, permitted evaluation, syntactic expansion, and the build-time budget.',
  },
  {
    id: 'aliasing',
    title: 'Aliasing and undefined behavior',
    phase: 5,
    track: 'cpp',
    problem:
      'The optimizer assumes that differently typed pointers do not alias. Code that violates that assumption may appear to work in a debug build and fail once optimization changes.',
    summary:
      'Distinguish copying bytes from accessing an object, and compare C++’s type-based rules with Rust’s validity and borrow model.',
  },
  {
    id: 'unsafe-soundness',
    title: 'Unsafe code and sound abstractions',
    phase: 5,
    track: 'rust',
    problem:
      'An unsafe block can compile and pass tests while still being unsound, because safety is a contract over all inputs, not a property of the tested path.',
    summary:
      'State the invariants a safe API must uphold and the obligations its unsafe implementation relies on.',
  },
  {
    id: 'layout-allocators',
    title: 'Layout, allocation, and cost',
    phase: 5,
    track: 'shared',
    problem:
      'Performance claims depend on memory layout, allocator behavior, and what the abstraction is compared against. None of those are visible from the source alone.',
    summary:
      'Reason about padding, allocation strategies, zero-cost claims, and measurement before optimization.',
  },
  {
    id: 'memory-model',
    title: 'Data races and memory ordering',
    phase: 6,
    track: 'shared',
    problem:
      'A “race” can mean a data race with undefined behavior, an atomic operation with a missing ordering edge, or a higher-level order-dependent bug. They require different fixes.',
    summary:
      'Separate data races from race conditions, then read acquire/release and relaxed orderings as visibility contracts.',
  },
  {
    id: 'send-sync',
    title: 'Thread safety as a type property',
    phase: 6,
    track: 'rust',
    problem:
      'Whether a value can cross a thread boundary or be shared depends on what it contains, but that property is usually discovered only when a spawn call fails.',
    summary:
      'Read Send and Sync as structural auto traits, then apply them to mutexes, futures, and shared state.',
  },
  {
    id: 'async-model',
    title: 'Suspension, cancellation, and backpressure',
    phase: 6,
    track: 'shared',
    problem:
      'Async code suspends in the middle of an operation. That makes cancellation, partial state, and queue growth first-class design problems rather than edge cases.',
    summary:
      'Compare stackless coroutine models and design operations that remain correct when a future is dropped.',
  },
  {
    id: 'thread-lifetime',
    title: 'Thread lifetime and borrowed data',
    phase: 6,
    track: 'shared',
    problem:
      'A thread outlives the scope that started it unless something joins it. Borrowed data must remain valid for the entire thread lifetime, not just the spawning statement.',
    summary:
      'Compare detach, join, jthread, and scoped threads, then connect that to lock ordering.',
  },
  {
    id: 'build-systems',
    title: 'Build graphs, packages, and reproducibility',
    phase: 7,
    track: 'shared',
    problem:
      'A build is a graph of targets, flags, features, and resolved dependencies. Global settings and non-additive features make the graph ambiguous, and a lockfile does not pin the toolchain.',
    summary:
      'Model CMake usage requirements and Cargo feature unification, then reason about binary compatibility and reproducible inputs.',
  },
  {
    id: 'ffi',
    title: 'Crossing the FFI boundary',
    phase: 7,
    track: 'shared',
    problem:
      'Two languages can agree on a symbol name and still disagree about ownership, layout, errors, unwinding, and lifetime. The boundary must state those contracts explicitly.',
    summary:
      'Design an ABI-stable boundary with clear ownership, error translation, and no unwinding across the edge.',
  },
  {
    id: 'code-review',
    title: 'Reviewing unfamiliar code',
    phase: 8,
    track: 'shared',
    problem:
      'A review has limited time and must find the issues that can hurt production, not every stylistic preference.',
    summary:
      'Use a repeatable reading order and separate blocking correctness findings from design follow-ups.',
  },
  {
    id: 'debugging',
    title: 'Debugging non-deterministic failures',
    phase: 8,
    track: 'shared',
    problem:
      'A failure that appears only in optimized builds or only under concurrency is evidence about a class of defect, not a random event.',
    summary:
      'Turn release-only and flaky failures into discriminating experiments instead of rerun-and-hope.',
  },
  {
    id: 'incident-response',
    title: 'First response to a production incident',
    phase: 8,
    track: 'shared',
    problem:
      'During an incident, mitigation, evidence preservation, and hypothesis testing compete for the same minutes.',
    summary:
      'Sequence immediate mitigation before root-cause work, and preserve the evidence needed for a postmortem.',
  },
  {
    id: 'system-design',
    title: 'Designing systems under constraints',
    phase: 8,
    track: 'shared',
    problem:
      'A design question rarely has one correct answer. The useful answer names the constraints, the failure modes, and the trade-offs that change with scale.',
    summary:
      'Practice turning ambiguous requirements into explicit contracts for queues, migrations, and multi-tenant systems.',
  },
  {
    id: 'public-api',
    title: 'Evolving a public API',
    phase: 8,
    track: 'rust',
    problem:
      'A public API is a long-lived contract. Error types, cancellation behavior, and trait boundaries are difficult to change after callers depend on them.',
    summary:
      'Design for semver stability, cancellation, and observability before the first release.',
  },
  {
    id: 'behavioral',
    title: 'Technical disagreement and influence',
    phase: 8,
    track: 'shared',
    problem:
      'A technically correct proposal can fail if it ignores incentives, timing, or the people who must adopt it.',
    summary:
      'Tell a concrete story about disagreement, evidence, trade-offs, and what changed.',
  },
];

export const familiesById = new Map(families.map((family) => [family.id, family]));
