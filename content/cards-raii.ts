import type { Card } from '../src/types';
import { md } from './format';

/**
 * RAII family expansion.
 *
 * The ladder starts with the concrete C problem—manual allocation and
 * cleanup—then moves one simple question at a time through the C++ and Rust
 * answers: RAII, scope exit, destruction order, special members, ownership
 * APIs, shared cycles, fallible cleanup, Rust ownership, Drop, drop order, and
 * panics. The final debug card brings the double-free bug back into focus.
 *
 * Existing cards that belong to the family keep their own files and are
 * assigned to `raii` in content/reframe.ts: cpp-raii-intro, cpp-rule-of-five,
 * cpp-smart-pointer-api, shared-ownership-cycles, cpp-heap-corruption-debug.
 */
export const raiiCards: Card[] = [
  {
    id: 'cpp-raii-why',
    phase: 2,
    track: 'cpp',
    type: 'concept',
    level: 1,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'raii',
    step: 1,
    title: 'Which C error paths leak, double-free, or use-after-free with manual `malloc`/`free`?',
    problem:
      'A C function allocates a buffer with `malloc`, then adds an early error return before the matching `free`.',
    question: 'Which C error paths cause leaks, double frees, or use-after-free when `malloc` and `free` are managed manually instead of through a cleanup path?',
    answer: md(
      'You have to remember to `free` the buffer on **every** path. Miss one early return or error branch and the allocation leaks. Free it twice and you corrupt the heap. Use it after freeing and you read or write memory you no longer own.',
      '',
      'The deeper problem is that ownership lives in the programmer’s head, not in the type. The compiler cannot tell whether a pointer is still valid, who must free it, or whether a function returned early before cleanup.',
      '',
      'C code usually reduces the risk with one cleanup path (`goto cleanup`) or by wrapping the resource in a helper that always releases it. C++ and Rust go further: they make cleanup part of the value’s lifetime. The next question asks how.',
    ),
    cContrast:
      'This is the C baseline the rest of the family builds on. C offers discipline and conventions, but no destructor or ownership check to enforce them.',
    solutions: [
      {
        approach: 'Free manually on every path',
        useWhen: 'A tiny function has one exit and no error handling.',
        tradeoff: 'Works until the first early return or refactor, then leaks or double-frees.',
      },
      {
        approach: 'Single `goto cleanup` path',
        useWhen: 'C code acquires several resources and has multiple error exits.',
        tradeoff: 'Centralizes release, but still depends on every path jumping to the label.',
      },
      {
        approach: 'Wrapper function or owning struct',
        useWhen: 'The resource is used in several places and can be encapsulated.',
        tradeoff: 'Adds boilerplate; callers can still copy the handle incorrectly.',
      },
    ],
    checklist: [
      'Does every return path release the allocation?',
      'Can two owners believe they own the same pointer?',
      'Is the pointer ever used after `free`?',
      'What C idiom centralizes cleanup, and what does it still not enforce?',
    ],
    followUps: [
      'Which C idiom centralizes cleanup, and what does it still fail to guarantee?',
      'How would you make cleanup automatic?',
    ],
    references: [
      { label: 'C++ Core Guidelines: R.1', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-raii' },
      { label: 'cppreference: RAII', url: 'https://en.cppreference.com/w/cpp/language/raii' },
    ],
    tags: ['raii', 'ownership', 'c', 'memory'],
    difficulty: 1,
    minutes: 6,
    standard: 'C17',
    rubric: {
      mustHit: [
        'Names memory leaks, double free, or use-after-free.',
        'Explains that manual ownership requires cleanup on every path.',
        'Mentions a C mitigation such as `goto cleanup` or a wrapper.',
      ],
      redFlags: [
        'Says the code is fine because the happy path calls `free`.',
        'Treats RAII as syntax rather than a lifetime rule.',
      ],
    },
    staffSignal: ['Explains memory bugs as an ownership problem, not just a forgotten call'],
  },
  {
    id: 'cpp-raii-fix',
    phase: 2,
    track: 'shared',
    type: 'concept',
    level: 1,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'raii',
    step: 2,
    title: 'How do C++ RAII destructors and Rust `Drop` release resources on every exit path?',
    problem:
      'The C bug in the previous card exists because cleanup is a manual step. Both C++ and Rust move that step into the lifetime of a value.',
    question: 'How do C++ constructors/destructors and Rust ownership with `Drop` release resources automatically on normal return and early exit?',
    answer: md(
      'C++ uses **RAII** (Resource Acquisition Is Initialization). A resource is acquired when an object is constructed and released when that object is destroyed. The compiler calls the destructor automatically when the object leaves scope—on normal return, early return, or exception.',
      '',
      'Rust uses **ownership**. Every value has one owner, and the value is dropped automatically when its owner goes out of scope. Passing or assigning an owner moves it, and the compiler rejects later use of the old binding. That prevents leaks, double frees, and use-after-free in safe code.',
      '',
      'The common idea is the same in both languages: tie the resource to a value’s lifetime instead of a line of cleanup code. The next questions unpack the C++ version first, then the Rust version.',
    ),
    cContrast:
      'C has no automatic cleanup. C++ attaches cleanup to object lifetime through destructors. Rust attaches it to ownership and `Drop`, with moves enforced by the compiler.',
    solutions: [
      {
        approach: 'C++ RAII object',
        useWhen: 'You are writing C++ and a resource has a clear acquire/release pair.',
        tradeoff: 'Requires the type to handle copying and moving correctly.',
      },
      {
        approach: 'Rust ownership and `Drop`',
        useWhen: 'You are writing Rust and a value owns a resource or allocation.',
        tradeoff: 'Ownership rules force explicit moves or borrows; shared ownership needs `Rc`/`Arc`.',
      },
      {
        approach: 'C manual cleanup',
        useWhen: 'You are working in C or across a C ABI boundary.',
        tradeoff: 'No compiler enforcement; conventions such as `goto cleanup` carry the burden.',
      },
    ],
    checklist: [
      'What resource is being acquired?',
      'What language mechanism releases it when scope ends?',
      'Who owns the resource if the value is copied or moved?',
    ],
    followUps: [
      'What does RAII stand for, and where does cleanup happen?',
      'How does Rust know when to free a value?',
    ],
    references: [
      { label: 'cppreference: RAII', url: 'https://en.cppreference.com/w/cpp/language/raii' },
      { label: 'The Rust Book: ownership', url: 'https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html' },
    ],
    tags: ['raii', 'ownership', 'c', 'cpp', 'rust'],
    difficulty: 1,
    minutes: 6,
    standard: 'C++17 / Rust 2021',
    rubric: {
      mustHit: [
        'Names RAII for C++ and ownership for Rust.',
        'Explains that cleanup is tied to scope/lifetime instead of manual calls.',
        'Says the C problem is forgotten free or dangling pointers.',
      ],
      redFlags: [
        'Describes RAII as garbage collection.',
        'Claims Rust requires manual `free`.',
      ],
    },
    staffSignal: ['Connects the C failure to the language mechanisms that remove it'],
  },
  {
    id: 'cpp-raii-unwind',
    phase: 2,
    track: 'cpp',
    type: 'concept',
    level: 1,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'raii',
    step: 4,
    title: 'How do C++ destructors run during early return and exception unwinding?',
    problem:
      'A function creates a local guard, returns from the middle of the function, and later a called function throws.',
    question: 'How do C++ destructors run for local objects during early `return`, `break`, and exception stack unwinding?',
    answer: md(
      'Local objects are destroyed whenever their scope is left. That includes normal fall-through, `return`, `break`, `continue`, and an exception unwinding the stack.',
      '',
      'The compiler places destructor calls on every exit path for fully constructed locals, in reverse order of construction. During exception unwinding this is called **stack unwinding**: each stack frame destroys its local objects before the exception moves outward.',
      '',
      'If a constructor throws, only the bases and members that finished constructing are destroyed. Destructors are assumed not to throw; if one throws while another exception is already unwinding, the program calls `std::terminate`.',
      '',
      'This is why RAII works with multiple early returns: the cleanup is tied to the scope, not to a line at the bottom of the function.',
    ),
    cContrast:
      'C has no destructor calls on scope exit. Every early return must jump to a cleanup block, and an error return can easily bypass it.',
    solutions: [
      {
        approach: 'Local RAII object',
        useWhen: 'The resource should live for the rest of the scope.',
        tradeoff: 'Cleanup is automatic, but ownership must be designed correctly.',
      },
      {
        approach: 'Scope guard',
        useWhen: 'Cleanup is local and one-off rather than a reusable type.',
        tradeoff: 'Keeps cleanup near acquisition, but is easy to dismiss accidentally.',
      },
      {
        approach: 'Single-exit cleanup block',
        useWhen: 'Writing C or interfacing with C-style APIs.',
        tradeoff: 'Centralizes release, but every path must remember to reach it.',
      },
    ],
    checklist: [
      'Are locals still alive when an early return happens?',
      'What happens to already-constructed members if a constructor throws?',
      'Could any destructor throw during unwinding?',
    ],
    followUps: [
      'In what order are local objects destroyed?',
      'Why is throwing from a destructor dangerous?',
    ],
    references: [
      { label: 'cppreference: destructors', url: 'https://en.cppreference.com/w/cpp/language/destructor' },
      { label: 'cppreference: throw expression', url: 'https://en.cppreference.com/w/cpp/language/throw' },
    ],
    tags: ['raii', 'exceptions', 'unwinding', 'scope'],
    difficulty: 1,
    minutes: 7,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'States that local objects are destroyed on every scope exit, including exceptions.',
        'Mentions reverse construction order during unwinding.',
        'Notes that destructors must not throw.',
      ],
      redFlags: [
        'Says early returns skip destructors.',
        'Thinks only normal returns run cleanup.',
      ],
    },
    staffSignal: ['Relies on stack unwinding as the mechanism behind RAII'],
  },
  {
    id: 'cpp-raii-order',
    phase: 2,
    track: 'cpp',
    type: 'concept',
    level: 2,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'raii',
    step: 5,
    title: 'In what order are C++ locals, members, and bases destroyed?',
    problem:
      'A class owns a logger and a connection. The connection’s destructor writes a shutdown message through the logger, but the logger has already been destroyed.',
    question:'In what order are C++ local objects, class members, and base classes destroyed when a scope exits?',
    answer: md(
      'Locals are destroyed in **reverse order of construction**. When a scope exits, the most recently constructed local is destroyed first, so a value can safely use anything declared before it.',
      '',
      'Inside a class, the destructor body runs first, then **members are destroyed in reverse declaration order**, then base classes are destroyed in reverse base order. Construction runs in the opposite direction: bases, then members in declaration order, then the constructor body. A member therefore cannot rely on a member declared after it during construction, and the earlier-declared member is destroyed last.',
      '',
      '**Partial construction** follows the same rule: if a constructor throws, only the bases and members already constructed are destroyed. That is why a constructor should acquire resources through members rather than in the body.',
      '',
      '**Static and global objects** are different. Their destruction order across translation units is unspecified, so shutdown code must not depend on another global still being alive. Function-local statics are destroyed in reverse order of construction, but only if they were constructed.',
      '',
      'The fix is to make the dependency order explicit: declare a dependency before its user, hold optional or late-bound collaborators in a smart pointer, or give the type an explicit `shutdown()` that runs while all members are alive.',
    ),
    cContrast:
      'Rust drops locals in reverse declaration order too, but **struct fields are dropped in declaration order**, not reverse. A Rust type that needs a field to outlive another must therefore declare it first. C has no automatic destruction at all, so the order is whatever the cleanup block says.',
    solutions: [
      {
        approach: 'Order members by dependency',
        useWhen: 'The dependency is a direct member and always present.',
        tradeoff: 'Free and efficient; the constraint is invisible unless documented.',
      },
      {
        approach: 'Hold the dependency indirectly',
        useWhen: 'The dependency is optional, shared, or created later.',
        tradeoff: 'Adds indirection and a possible null/empty state.',
      },
      {
        approach: 'Explicit shutdown before scope exit',
        useWhen: 'Cleanup must report errors or coordinate several members.',
        tradeoff: 'Reintroduces a manual obligation and needs a safe idempotent destructor backstop.',
      },
    ],
    checklist: [
      'Which member must outlive which other member?',
      'Is the destructor body using a member that may already be gone?',
      'Can a constructor throw after acquiring only part of the state?',
      'Does shutdown depend on a global or another translation unit?',
    ],
    followUps: [
      'What breaks when cleanup depends on that order?',
      'Why is the destruction order of globals across translation units unspecified?',
      'How does Rust’s field drop order change the design of this class?',
    ],
    references: [
      { label: 'cppreference: destructors', url: 'https://en.cppreference.com/w/cpp/language/destructor' },
      { label: 'Rust Reference: destructors', url: 'https://doc.rust-lang.org/reference/destructors.html' },
    ],
    tags: ['raii', 'lifetimes', 'initialization', 'api-design'],
    difficulty: 2,
    minutes: 8,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'States reverse order for locals and reverse declaration order for members.',
        'Explains partial construction and which subobjects are destroyed.',
        'Names the cross-translation-unit static destruction hazard.',
      ],
      redFlags: [
        'Claims members are destroyed in declaration order.',
        'Assumes global destruction order is defined across translation units.',
      ],
    },
    staffSignal: ['Reasons about destruction as a dependency order, not a cleanup afterthought'],
  },
  {
    id: 'cpp-raii-rule-of-zero',
    phase: 2,
    track: 'cpp',
    type: 'concept',
    level: 2,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'raii',
    step: 7,
    title: 'When do C++ special member functions follow the Rule of Zero or Rule of Five?',
    problem:
      'A class holds a `std::string` and a `std::vector` but also hand-writes a destructor, copy, and move operations. The hand-written versions are subtly wrong.',
    question:'When do the C++ Rule of Zero and `= default`/`= delete` let the compiler generate a coherent destructor, copy, and move set?',
    answer: md(
      'A type should declare none of them when it **does not manage a resource directly**. If every member already has correct copy, move, and destruction behavior, the compiler-generated special members compose those behaviors correctly. This is the **Rule of Zero**.',
      '',
      'The Rule of Zero is not a style preference; it is the default correctness argument. A `std::string` member already frees its buffer, a `std::vector` member already moves its storage, and a `std::unique_ptr` member already transfers ownership. Writing a destructor by hand usually means the type has taken on a resource it could have delegated to a member.',
      '',
      'Declaring any one special member affects the others. A user-declared destructor suppresses the implicit move operations, so copies may silently be used instead. That is why the Rule of Zero is safer than “just add a destructor”: the compiler-generated set stays coherent only while you declare none of them.',
      '',
      'Write the special members only when the type is the **resource boundary** itself: a C API handle, a platform descriptor, a type-erased owner, or an ABI-stable pimpl. In that case follow the Rule of Five and state the ownership contract explicitly.',
    ),
    cContrast:
      'C has no compiler-generated copy or destruction, so every wrapper must implement release and copying by hand. C++ can compose resource-owning members; Rust goes further and removes copy construction for owning types unless `Copy` is implemented.',
    solutions: [
      {
        approach: 'Compose standard RAII members',
        useWhen: 'The type can express its state with `std::string`, `std::vector`, smart pointers, and other value types.',
        tradeoff: 'Almost always correct and move-friendly; may add a level of indirection.',
      },
      {
        approach: '`unique_ptr` with a custom deleter',
        useWhen: 'A single C handle needs ownership without a wrapper class.',
        tradeoff: 'Keeps the Rule of Zero, but the deleter type leaks into the declaration.',
      },
      {
        approach: 'Pimpl with a smart pointer',
        useWhen: 'The header must stay ABI-stable while the implementation changes.',
        tradeoff: 'Adds allocation and indirection; copy semantics must be chosen deliberately.',
      },
      {
        approach: 'Hand-written Rule of Five',
        useWhen: 'The type is the resource boundary and cannot delegate.',
        tradeoff: 'Correct but expensive to review; every operation must be stated and tested.',
      },
    ],
    checklist: [
      'Does this type own a resource directly, or through a member?',
      'Would the compiler-generated copy/move/destructor be correct?',
      'Did declaring one special member suppress another?',
      'Is the type meant to be copyable, movable, or neither?',
    ],
    followUps: [
      'What does declaring a destructor do to the implicit move constructor?',
      'When is a pimpl still worth the indirection?',
    ],
    references: [
      { label: 'C++ Core Guidelines: Rule of Zero', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-zero' },
      { label: 'cppreference: special members', url: 'https://en.cppreference.com/w/cpp/language/member_functions#Special_member_functions' },
    ],
    tags: ['raii', 'special-members', 'api-design', 'ownership'],
    difficulty: 2,
    minutes: 8,
    standard: 'C++11/20',
    rubric: {
      mustHit: [
        'Defines the Rule of Zero as delegating resource management to members.',
        'Explains that declaring one special member suppresses or changes others.',
        'Names the cases where a hand-written Rule of Five is justified.',
      ],
      redFlags: [
        'Adds a destructor “to be safe” without considering copy and move.',
        'Believes the Rule of Zero forbids ever writing a destructor.',
      ],
    },
    staffSignal: ['Prefers compositional ownership over hand-written special members'],
  },
  {
    id: 'cpp-raii-fallible-cleanup',
    phase: 2,
    track: 'cpp',
    type: 'concept',
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'module',
    artifact: 'design',
    familyId: 'raii',
    step: 10,
    title: 'How should a C++ type report fallible `flush()` or `close()` errors outside a destructor?',
    problem:
      'A network session buffers writes and flushes them in its destructor. The flush can fail, and the destructor has no way to return that failure to the caller.',
    question:'How should a C++ type report fallible `flush()` or `close()` errors instead of throwing or swallowing them in a destructor?',
    answer: md(
      'A destructor is a **best-effort backstop**, not an error-reporting channel. It has no return value, it cannot safely throw during unwinding, and it cannot suspend. Cleanup that can fail or must wait needs an explicit operation with a result.',
      '',
      'The usual design is **two-phase**: an explicit `close()`, `commit()`, or `flush()` performs the fallible work and returns a status; the destructor then performs only the infallible remainder, such as releasing the handle. The destructor must be idempotent and must tolerate being called after `close()`, after a move, or during unwinding. If the caller forgets to call `close()`, the destructor should at least log or abort rather than silently lose data.',
      '',
      'For asynchronous cleanup, the destructor cannot await. Either expose an `async close()` that the caller must await, or have the destructor hand the resource to a background reaper that owns the eventual shutdown. Blocking in a destructor to wait for I/O can deadlock an event loop or a thread pool.',
      '',
      'Scope guards cover cleanup that is not a reusable resource: `gsl::finally`, `std::experimental::scope_exit`, or a small local guard. They still cannot report failure, so they are for rollback and release, not for commit.',
      '',
      'Rust has the same constraint: `Drop::drop` cannot fail and cannot be async. A fallible close is an explicit `close(self) -> Result<(), E>`, and async shutdown is a separate future.',
    ),
    cContrast:
      'C reports cleanup failure through a return code at every call site. C++ and Rust can make release automatic, but they cannot make a fallible release automatic without a place to put the error.',
    solutions: [
      {
        approach: 'Explicit `close()` plus a destructor backstop',
        useWhen: 'Cleanup can fail but the resource is still owned by one object.',
        tradeoff: 'Callers can ignore the result; the destructor must still be safe and idempotent.',
      },
      {
        approach: 'Two-phase commit',
        useWhen: 'Partial output must not be published on failure.',
        tradeoff: 'Requires a clear commit point and storage for the pending result.',
      },
      {
        approach: 'Async `close()` or background reaper',
        useWhen: 'Shutdown needs I/O or must not block the current executor.',
        tradeoff: 'Adds lifetime and ownership complexity; the process may exit before the reaper finishes.',
      },
      {
        approach: 'Scope guard for rollback',
        useWhen: 'The cleanup is local, infallible, and not a reusable resource.',
        tradeoff: 'No error channel; easy to dismiss accidentally.',
      },
    ],
    checklist: [
      'Can this cleanup fail, block, or suspend?',
      'Who observes the failure if the destructor runs?',
      'Is the destructor idempotent after an explicit close?',
      'What happens if the process exits before async cleanup finishes?',
    ],
    followUps: [
      'Why is throwing from a destructor during unwinding fatal?',
      'How would you test that the destructor backstop runs after a forgotten close?',
    ],
    references: [
      { label: 'C++ Core Guidelines: destructors', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-dtor' },
      { label: 'Rust `Drop` docs', url: 'https://doc.rust-lang.org/std/ops/trait.Drop.html' },
    ],
    tags: ['raii', 'errors', 'api-design', 'async'],
    difficulty: 3,
    minutes: 9,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Explains that a destructor cannot report failure or suspend.',
        'Proposes an explicit fallible close plus a safe destructor backstop.',
        'Addresses async shutdown without blocking the destructor.',
      ],
      redFlags: [
        'Throws from the destructor to report a flush failure.',
        'Blocks in the destructor waiting for asynchronous I/O.',
      ],
    },
    staffSignal: ['Separates infallible release from fallible or asynchronous shutdown'],
  },
  {
    id: 'rust-ownership',
    phase: 2,
    track: 'rust',
    type: 'concept',
    level: 2,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'raii',
    step: 11,
    title: 'How do Rust ownership, moves, and `Clone` prevent double free and use-after-free?',
    problem:
      'Rust has no C++-style destructors and no manual `free`, yet heap allocations still have to be released exactly once.',
    question: 'How do Rust ownership, move semantics, `Clone`, `Copy`, and borrowing prevent double free and use-after-free?',
    answer: md(
      'Every value in Rust has exactly **one owner** at a time. When the owner goes out of scope, Rust drops the value and releases its memory.',
      '',
      'Passing or assigning an owning value **moves** it. The old binding is no longer valid, so you cannot use it or free it a second time. Copying is explicit through `Clone` (or `Copy` for small plain values). This removes use-after-free and double-free at compile time.',
      '',
      'Borrowing lets code use a value without taking ownership. Shared references (`&T`) can coexist, but a mutable reference (`&mut T`) is exclusive, so aliasing and mutation cannot overlap. The borrow checker also ensures references cannot outlive their data.',
      '',
      'When ownership truly must be shared, Rust uses `Rc<T>` or `Arc<T>` with reference counting, and `Weak<T>` to break cycles. So Rust solves the same problem as RAII—cleanup tied to lifetime—but enforces ownership and moves in the type system.',
    ),
    cContrast:
      'C leaves ownership to convention. C++ uses RAII and copying rules. Rust makes ownership single-owner by default and treats a move as a compile-time transfer rather than a runtime destructor call.',
    solutions: [
      {
        approach: 'Single ownership with values and `Box`',
        useWhen: 'One owner is natural, which is most of the time.',
        tradeoff: 'The value moves instead of being copied; sharing requires borrowing or reference counting.',
      },
      {
        approach: 'Borrowing with references',
        useWhen: 'A function needs temporary access without taking ownership.',
        tradeoff: 'Lifetimes and aliasing rules constrain how long references can live.',
      },
      {
        approach: 'Shared ownership with `Rc`/`Arc`',
        useWhen: 'Several independent owners must keep a value alive.',
        tradeoff: 'Reference counting overhead and possible cycles; use `Weak` for back-edges.',
      },
    ],
    checklist: [
      'Who owns this value right now?',
      'Was the value moved, borrowed, or cloned?',
      'Does any reference outlive the value it points to?',
      'Is shared ownership really necessary?',
    ],
    followUps: [
      'How does Rust run cleanup when an owner goes out of scope?',
      'What is the difference between a move and a clone?',
    ],
    references: [
      { label: 'The Rust Book: ownership', url: 'https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html' },
      { label: 'Rust Reference: destructors', url: 'https://doc.rust-lang.org/reference/destructors.html' },
    ],
    tags: ['ownership', 'raii', 'rust', 'borrowing'],
    difficulty: 2,
    minutes: 8,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Explains single ownership and automatic drop when the owner leaves scope.',
        'Explains moves invalidating the old binding and preventing double free.',
        'Mentions borrowing rules or reference counting for sharing.',
      ],
      redFlags: [
        'Claims Rust uses a garbage collector.',
        'Says Rust copies owning values implicitly.',
      ],
    },
    staffSignal: ['Explains Rust ownership as the type-system answer to the C lifetime problem'],
  },
  {
    id: 'rust-drop',
    phase: 2,
    track: 'rust',
    type: 'concept',
    level: 2,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'raii',
    step: 12,
    title: 'How does Rust call `Drop::drop` when an owned value leaves scope?',
    problem:
      'A Rust value owns a file, lock, or buffer. There is no destructor call in the source, but the resource still has to close.',
    question: 'How does Rust run `Drop::drop` on normal scope exit, early `return`, error propagation, and panic unwinding?',
    answer: md(
      'When a value that implements `Drop` goes out of scope, the compiler inserts a call to `Drop::drop(&mut self)`. It runs on normal fall-through, early `return`, `?` propagation, and panic unwinding. Ownership determines exactly one value is responsible, so cleanup is deterministic and cannot be skipped by forgetting a call.',
      '',
      'Unlike a C++ destructor, `Drop::drop` takes `&mut self`, cannot be called directly, and is selected statically for the concrete type. `std::mem::drop(value)` is the explicit way to end a value early. A type that implements `Drop` also cannot be partially moved, because the destructor may need every field.',
      '',
      '`Drop` cannot fail and cannot be async. If cleanup needs to report an error, expose an explicit `close(self) -> Result<(), E>` and let `Drop` handle only the infallible remainder. A panic inside `Drop` is also dangerous: during unwinding it aborts the process.',
      '',
      'Rust permits intentional leaks: `std::mem::forget` and `Box::leak` are safe. Leaking is not undefined behavior, but it breaks the assumption that `Drop` always runs. `ManuallyDrop` is the unsafe building block for taking control of destruction in FFI and low-level code.',
    ),
    cContrast:
      'A C++ destructor can be virtual and dispatch dynamically; Rust’s `Drop` is resolved statically on the concrete type. C++ destructors can throw (and should not); a Rust panic in `Drop` during unwinding aborts. C++ copies require a copy constructor; Rust moves by default and forbids use after move.',
    solutions: [
      {
        approach: 'Implement `Drop` for an owning handle',
        useWhen: 'A value owns a resource with an infallible release operation.',
        tradeoff: 'Prevents partial moves and adds an implicit destructor call that is hard to trace.',
      },
      {
        approach: 'Compose standard owning types',
        useWhen: 'The resource can be represented by `Vec`, `String`, `File`, `MutexGuard`, or a smart pointer.',
        tradeoff: 'Usually correct and cancellation-safe; may add indirection.',
      },
      {
        approach: '`ManuallyDrop` in unsafe code',
        useWhen: 'The code must control exactly when a value is destroyed, such as in FFI or a custom container.',
        tradeoff: 'The programmer becomes responsible for preventing leaks and double drops.',
      },
      {
        approach: 'Explicit `close(self) -> Result`',
        useWhen: 'Cleanup can fail or must be async.',
        tradeoff: 'Callers can forget it; `Drop` still needs a safe backstop.',
      },
    ],
    checklist: [
      'Does this type own the resource or borrow it?',
      'Can release fail or require awaiting?',
      'Is the value ever partially moved?',
      'Is a panic in `Drop` possible during unwinding?',
    ],
    followUps: [
      'How does it differ from a C++ destructor?',
      'Why can a type implementing `Drop` not be partially moved?',
      'When is leaking a value the correct behavior?',
    ],
    references: [
      { label: 'Rust `Drop` docs', url: 'https://doc.rust-lang.org/std/ops/trait.Drop.html' },
      { label: 'Rust Reference: destructors', url: 'https://doc.rust-lang.org/reference/destructors.html' },
    ],
    tags: ['raii', 'drop', 'ownership', 'lifetimes'],
    difficulty: 2,
    minutes: 8,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Explains scope exit, early return, `?`, and unwinding as drop points.',
        'States that `Drop::drop` cannot fail, cannot be async, and cannot be called directly.',
        'Distinguishes deterministic cleanup from a guarantee that it always runs.',
      ],
      redFlags: [
        'Claims `Drop` is guaranteed to run even after `mem::forget` or process abort.',
        'Treats `Drop` as a virtual destructor.',
      ],
    },
    staffSignal: ['Treats ownership as the mechanism that makes cleanup deterministic'],
  },
  {
    id: 'rust-drop-order',
    phase: 2,
    track: 'rust',
    type: 'concept',
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'raii',
    step: 13,
    title: 'In what order does Rust drop locals, fields, and collection elements?',
    problem:
      'A Rust struct holds a lock guard and the buffer it protects. The drop order has to keep the guard alive while the buffer is cleaned up.',
    question:'In what order does Rust drop local variables, struct fields, tuple fields, enum variants, and collection elements?',
    answer: md(
      'Locals are dropped in **reverse declaration order**, so a value can safely borrow anything declared before it. Temporaries are dropped at the end of the enclosing statement. Struct fields, tuple fields, and enum variant fields are dropped in **declaration order**, not reverse. Bases do not exist, so there is no base-class phase.',
      '',
      'If a lock guard must still be held while the buffer is cleaned up, declare the buffer **before** the guard in the struct: fields drop in declaration order, so the buffer is dropped first and the guard is released last.',
      '',
      'A partial move changes the picture. Moving a field out of a struct leaves the remaining fields to be dropped normally, but a type that implements `Drop` cannot be partially moved at all. Use `Option::take` or `std::mem::replace` to move a value out of a field while leaving a valid placeholder behind.',
      '',
      'You can control order explicitly with `std::mem::drop`, `Option::take`, or `ManuallyDrop`. Do not rely on drop order for correctness when the dependency is not visible in the declaration; make the order explicit or document it.',
    ),
    cContrast:
      'C++ destroys members in reverse declaration order and bases after members. Rust destroys fields in declaration order and has no bases. Both destroy locals in reverse construction order, and both leave cross-translation-unit static destruction order unspecified in the C++ case; Rust statics are not dropped at all.',
    solutions: [
      {
        approach: 'Order fields by required drop order',
        useWhen: 'The dependency is structural and always present.',
        tradeoff: 'Free, but invisible to a reader who does not know Rust’s field order.',
      },
      {
        approach: '`Option::take` or `mem::replace`',
        useWhen: 'A field must be moved out while the rest of the value stays valid.',
        tradeoff: 'Introduces an empty state that every access must handle.',
      },
      {
        approach: '`ManuallyDrop`',
        useWhen: 'Unsafe code must control destruction precisely.',
        tradeoff: 'Leaks or double drops become the programmer’s responsibility.',
      },
      {
        approach: 'Explicit `drop` at a named point',
        useWhen: 'Order is part of the algorithm rather than the type.',
        tradeoff: 'Makes the order visible but adds a manual step.',
      },
    ],
    checklist: [
      'Which field must be dropped before which other field?',
      'Is the field order consistent with that requirement?',
      'Does any code partially move out of a `Drop` type?',
      'Are statics expected to run destructors at process exit?',
    ],
    followUps: [
      'Why are Rust statics not dropped at program exit?',
      'How does `Option::take` preserve the outer value’s validity?',
    ],
    references: [
      { label: 'Rust Reference: destructors', url: 'https://doc.rust-lang.org/reference/destructors.html' },
      { label: 'Rust `ManuallyDrop` docs', url: 'https://doc.rust-lang.org/std/mem/struct.ManuallyDrop.html' },
    ],
    tags: ['raii', 'drop', 'lifetimes', 'layout'],
    difficulty: 3,
    minutes: 8,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'States reverse declaration order for locals and declaration order for fields.',
        'Explains the consequence for a guard that must outlive its data.',
        'Names a way to control order explicitly.',
      ],
      redFlags: [
        'Assumes Rust fields drop in reverse declaration order like C++ members.',
        'Believes statics run destructors at process exit.',
      ],
    },
    staffSignal: ['Makes destruction order explicit when correctness depends on it'],
  },
  {
    id: 'rust-drop-panic',
    phase: 2,
    track: 'rust',
    type: 'concept',
    level: 3,
    competency: 'errors-safety',
    scope: 'module',
    artifact: 'design',
    familyId: 'raii',
    step: 14,
    title: 'How do `panic = "unwind"` and `panic = "abort"` affect Rust `Drop` cleanup?',
    problem:
      'A panic unwinds through a function that owns a mutex guard and a partially written file. What happens if cleanup itself panics?',
    question: 'How do `panic = "unwind"`, `panic = "abort"`, and double panics determine whether Rust runs `Drop` for live values?',
    answer: md(
      'With the default `panic = "unwind"`, a panic starts unwinding and runs `Drop` for every live value on the way out. That is what makes mutex guards release and partially written files close. With `panic = "abort"`, unwinding does not happen, so destructors do not run; the process terminates and the operating system reclaims the resources.',
      '',
      'A panic that occurs **while already unwinding** cannot start a second unwind. The runtime aborts the process. A destructor must therefore never panic: no indexing that can go out of bounds, no `unwrap`, no allocation failure assumptions, and no user callback that can unwind.',
      '',
      '`catch_unwind` can stop a panic at a boundary, but it is not ordinary error handling. It requires `UnwindSafe`, it does not make the program’s state consistent, and it must not be used to continue after an invariant violation. At an FFI boundary, unwinding into C or C++ is undefined behavior, so the `extern "C"` function must catch panics and translate them into an error code.',
      '',
      '`ManuallyDrop` is the escape hatch when automatic destruction is wrong: FFI ownership transfer, custom containers, and `Pin` projections. It makes the programmer responsible for calling the destructor exactly once. `Pin` adds one guarantee: if a pinned value is dropped, its destructor is called in place, so a self-referential type can rely on that.',
    ),
    cContrast:
      'C++ exception unwinding also runs destructors, and a second exception escaping a destructor during unwinding calls `std::terminate`. C++ has no equivalent of `catch_unwind` as a safe boundary primitive, and unwinding across an `extern "C"` boundary is likewise undefined.',
    solutions: [
      {
        approach: 'Keep `Drop` panic-free',
        useWhen: 'Every owning type, especially one holding a lock or a file.',
        tradeoff: 'Requires discipline and careful review of every operation reachable from `drop`.',
      },
      {
        approach: '`panic = "abort"`',
        useWhen: 'The process cannot recover from an invariant violation and leaks at exit are acceptable.',
        tradeoff: 'Skips all destructors and makes cleanup tests meaningless.',
      },
      {
        approach: '`catch_unwind` at a boundary',
        useWhen: 'A thread pool, FFI edge, or plugin host must contain a panic.',
        tradeoff: 'State may be inconsistent; `UnwindSafe` does not prove logical safety.',
      },
      {
        approach: '`ManuallyDrop` in unsafe code',
        useWhen: 'Ownership is transferred or destruction must be deferred.',
        tradeoff: 'Leaks and double drops become possible.',
      },
    ],
    checklist: [
      'Can any operation in this destructor panic?',
      'Does the process use unwinding or abort?',
      'Is a panic allowed to cross an FFI boundary here?',
      'Does the type rely on `Drop` running at process exit?',
    ],
    followUps: [
      'When must you take manual control from the automatic drop machinery?',
      'Why does a second panic during unwinding abort instead of nesting?',
      'What does `Pin` guarantee about dropping a pinned value?',
    ],
    references: [
      { label: 'Rust Reference: unwinding', url: 'https://doc.rust-lang.org/reference/runtime.html#unwinding' },
      { label: '`catch_unwind` docs', url: 'https://doc.rust-lang.org/std/panic/fn.catch_unwind.html' },
    ],
    tags: ['raii', 'drop', 'panic', 'ffi', 'errors'],
    difficulty: 3,
    minutes: 9,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Explains that unwinding runs `Drop` and abort does not.',
        'States that a second panic during unwinding aborts the process.',
        'Requires catching panics at an FFI boundary rather than unwinding across it.',
      ],
      redFlags: [
        'Assumes destructors always run regardless of panic strategy.',
        'Uses `catch_unwind` as a substitute for `Result`.',
      ],
    },
    staffSignal: ['Treats panic as a process-level event with cleanup consequences'],
  },
];
