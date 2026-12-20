import type { Solution } from '../src/types';

/**
 * Question-design pass for the original seed cards.
 *
 * The seed often bundled three or four questions into one prompt. This map
 * keeps the historical card files untouched and applies a reviewed prompt to
 * the content index instead:
 *
 *   - `problem` states the situation that makes the question worth asking.
 *   - `question` is exactly one focused question.
 *   - `followUps` holds the sub-questions that used to be packed into the
 *     prompt, so they remain visible after the model answer.
 *   - `familyId` and `step` place the card in a build-up category.
 *   - `solutions` lists alternative designs where the concept has more than
 *     one reasonable implementation.
 *
 * New content should declare these fields directly instead of adding entries
 * here.
 */
export interface CardReframe {
  problem: string;
  question: string;
  followUps?: string[];
  familyId: string;
  step: number;
  solutions?: Solution[];
}

export const cardReframes: Record<string, CardReframe> = {
  /* ------------------------------------------------------------------ */
  /* Phase 0 — orientation and reading evidence                          */
  /* ------------------------------------------------------------------ */
  'shared-transfer-map': {
    familyId: 'foundations',
    step: 1,
    problem:
      'You already know C pointers, manual memory, translation units, and undefined behavior.',
    question: 'Which C mental models help in C++ and Rust?',
    followUps: ['Which ones actively cause bugs?'],
  },
  'rust-safety-meaning': {
    familyId: 'safety-models',
    step: 1,
    problem: 'Rust’s safety claim is often repeated, but it has precise boundaries.',
    question: 'What is guaranteed in safe Rust?',
    followUps: ['What can still go wrong?'],
  },
  'shared-source-is-not-the-build': {
    familyId: 'diagnostics',
    step: 1,
    problem: 'A file looks correct, yet the program fails only in one build.',
    question: 'What information lives outside the source text?',
    followUps: ['What should you inspect first when a build differs from the source you are reading?'],
  },
  'shared-compiler-error-triage': {
    familyId: 'diagnostics',
    step: 2,
    problem:
      'The compiler points at `value.prepare()` and says `Job` has no member named `prepare`.',
    question: 'What is the first useful question to ask about this diagnostic?',
    followUps: ['Why is the error reported at the template body rather than at the call site?'],
  },
  'shared-build-log-triage': {
    familyId: 'diagnostics',
    step: 3,
    problem: 'The source compiles, then the link fails.',
    question: 'What has the compiler already proven?',
    followUps: [
      'What has it not proven?',
      'What are the first three things you would inspect?',
    ],
  },
  'cpp-first-diagnostic-triage': {
    familyId: 'diagnostics',
    step: 4,
    problem: 'This program produces two compiler errors.',
    question: 'Which error should you fix first?',
    followUps: ['Why should you not start editing near the last error?'],
  },
  'rust-first-diagnostic-triage': {
    familyId: 'diagnostics',
    step: 5,
    problem: 'A Rust program fails with the transcript below.',
    question: 'What is the root cause of the error?',
    followUps: [
      'What is the compiler suggesting?',
      'Why should you fix that before changing the type to `String`?',
    ],
  },
  'cpp-abi-symbol-read': {
    familyId: 'diagnostics',
    step: 6,
    problem: 'A vendor ships `libauth.so`. You inspect its exported symbols and see this.',
    question: 'What does the exported symbol table tell you about the library’s ABI?',
    followUps: ['Why can an application still fail to link or crash at runtime?'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 1 — program model                                             */
  /* ------------------------------------------------------------------ */
  'cpp-odr': {
    familyId: 'program-model',
    step: 1,
    problem: 'C++ headers are textually included into many translation units.',
    question: 'What does the One Definition Rule permit?',
    followUps: ['Why is `inline` special?', 'Why do violations sometimes go undiagnosed?'],
  },
  'cpp-name-mangling': {
    familyId: 'program-model',
    step: 2,
    problem: 'C++ supports namespaces, overloading, and templates.',
    question: 'What does the compiler put in the object file to represent a function name?',
    followUps: ['Why is `extern "C"` the usual interoperability escape hatch?'],
  },
  'rust-crates-modules': {
    familyId: 'program-model',
    step: 3,
    problem: 'Rust has no preprocessor and no header files.',
    question: 'How does code in one file see code in another?',
    followUps: ['What is the difference between a module, a crate, and a package?'],
  },
  'rust-monomorphization': {
    familyId: 'program-model',
    step: 4,
    problem:
      'C++ templates usually need their definitions in headers because each translation unit instantiates them.',
    question: 'How can a Rust crate expose a generic function from compiled code?',
  },
  'shared-abi': {
    familyId: 'program-model',
    step: 5,
    problem: 'Two programs can agree on a function’s name and still fail to call each other.',
    question: 'What does an ABI define?',
    followUps: ['Why do C++ and Rust expose C-style interfaces for FFI?'],
  },
  'cpp-dso-odr-review': {
    familyId: 'program-model',
    step: 6,
    problem:
      'A header defines `Config` differently depending on a macro. Two shared libraries include it with different macro settings, and an application passes a `Config` between them.',
    question: 'What is wrong with this shared-library boundary?',
    followUps: ['Why might no compiler diagnose it?'],
  },
  'rust-crate-graph-read': {
    familyId: 'program-model',
    step: 7,
    problem: 'The reverse dependency tree shows `rand` is used both directly and through `json`.',
    question: 'Why can two versions of the same crate coexist?',
    followUps: ['When does that become a problem?'],
  },
  'cpp-static-init': {
    familyId: 'initialization',
    step: 1,
    problem: 'Two global objects in different translation units use each other during construction.',
    question: 'What order are globals in different translation units initialized in?',
    followUps: ['How does Rust avoid the same trap?'],
  },
  'cpp-initialization-traps': {
    familyId: 'initialization',
    step: 2,
    problem: 'C++ has default-, value-, zero-, direct-, copy-, and aggregate initialization.',
    question: 'Why can `T x;` leave a scalar uninitialized while `T x{};` does not?',
    followUps: ['What happens to members inside a class?'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 2 — values, ownership, and lifetimes                          */
  /* ------------------------------------------------------------------ */
  'cpp-raii-intro': {
    familyId: 'raii',
    step: 2,
    problem: 'C frees resources with explicit calls; C++ ties cleanup to object lifetime.',
    question: 'How does binding cleanup to an object’s destructor remove the manual-exit-path problem?',
    followUps: ['What order does cleanup happen in?', 'What failure modes remain?'],
    solutions: [
      {
        approach: 'Custom RAII wrapper',
        useWhen: 'The resource has acquire/release operations and is used in many scopes.',
        tradeoff: 'Adds a type to review, but makes ownership explicit and reusable.',
      },
      {
        approach: 'Compose standard owning members',
        useWhen: 'The state can be held in `std::string`, `std::vector`, or a smart pointer.',
        tradeoff: 'Usually the Rule of Zero; may add a level of indirection.',
      },
      {
        approach: 'Scope guard',
        useWhen: 'Cleanup is local, one-off, and not worth a named type.',
        tradeoff: 'Keeps cleanup near the acquisition, but hides ownership from callers.',
      },
    ],
  },
  'cpp-value-categories': {
    familyId: 'move-semantics',
    step: 1,
    problem: '`std::move(x)` produces an rvalue expression, but it performs no transfer itself.',
    question: 'What actually happens when an rvalue is passed to a move constructor?',
    followUps: [
      'How do value categories and overload resolution choose that constructor?',
      'What is a moved-from object allowed to do?',
    ],
    solutions: [
      {
        approach: 'Move constructor and move assignment',
        useWhen: 'A type owns a resource that can be transferred more cheaply than copied.',
        tradeoff: 'The moved-from object must remain valid, and every operation must honor that state.',
      },
      {
        approach: 'Copy and swap',
        useWhen: 'A correct copy is already available and assignment must be strongly exception-safe.',
        tradeoff: 'One extra allocation and copy; not the cheapest path for hot types.',
      },
      {
        approach: 'Rule of Zero composition',
        useWhen: 'The type can delegate ownership to standard members.',
        tradeoff: 'Moves are generated correctly, but the type cannot customize transfer cost.',
      },
    ],
  },
  'rust-move-copy': {
    familyId: 'move-semantics',
    step: 2,
    problem: 'Rust often implements moves as a bitwise copy.',
    question: 'Why is the original binding unusable afterward if a Rust move is only a bitwise copy?',
    followUps: ['How do `Copy` and `Clone` change the story?'],
    solutions: [
      {
        approach: 'Move-only owning type',
        useWhen: 'The value owns a resource or a unique identity.',
        tradeoff: 'The original binding is invalidated; callers must pass ownership explicitly.',
      },
      {
        approach: 'Implement `Clone`',
        useWhen: 'A deep copy is meaningful and callers may need both values.',
        tradeoff: 'Copying can be expensive and must be requested explicitly.',
      },
      {
        approach: 'Implement `Copy`',
        useWhen: 'The type is a small, plain value with no owned resource.',
        tradeoff: 'Every assignment silently copies; adding a heap field later is a breaking change.',
      },
    ],
  },
  'rust-borrowing': {
    familyId: 'borrowing-lifetimes',
    step: 1,
    problem: 'Rust allows many shared references or one mutable reference, but not both at the same time.',
    question: 'What class of bugs does Rust’s aliasing rule prevent?',
    followUps: ['What does interior mutability change?'],
    solutions: [
      {
        approach: 'Shared borrows for read-only access',
        useWhen: 'Several readers can observe the value at once.',
        tradeoff: 'No mutation through the borrow, even if the underlying value supports it.',
      },
      {
        approach: 'One mutable borrow for exclusive access',
        useWhen: 'A caller must mutate or replace the value.',
        tradeoff: 'No other borrow may overlap, which can force restructuring.',
      },
      {
        approach: 'Interior mutability (`Cell`, `RefCell`, `Mutex`)',
        useWhen: 'The API needs shared access plus controlled mutation.',
        tradeoff: 'Moves some checks to runtime and may introduce panics or blocking.',
      },
    ],
  },
  'shared-views-dangle': {
    familyId: 'borrowing-lifetimes',
    step: 2,
    problem: 'Both `std::string_view` and `&str` are non-owning views into text.',
    question:
      'Why is a dangling `std::string_view` undefined behavior while safe Rust generally rejects a dangling `&str`?',
    followUps: ['What should you check in an API that stores a view?'],
    solutions: [
      {
        approach: 'Own the data',
        useWhen: 'The view must outlive the call or the source may be mutated.',
        tradeoff: 'Copies or allocates; makes the lifetime obvious.',
      },
      {
        approach: 'Borrow with an explicit lifetime',
        useWhen: 'The caller owns storage that outlives the use.',
        tradeoff: 'Restricts the API and requires the caller to prove the lifetime.',
      },
      {
        approach: 'Copy at the boundary',
        useWhen: 'The view crosses into long-lived state or another thread.',
        tradeoff: 'Adds an allocation but removes a whole class of dangling bugs.',
      },
    ],
  },
  'cpp-rule-of-five': {
    familyId: 'raii',
    step: 5,
    problem: 'A class with a raw resource adds a destructor.',
    question: 'Why does declaring a destructor change the compiler-generated copy and move operations?',
    followUps: ['What does the Rule of Zero avoid?'],
    solutions: [
      {
        approach: 'Rule of Zero',
        useWhen: 'The resource can be owned by a standard member.',
        tradeoff: 'Least code and usually correct; may add indirection.',
      },
      {
        approach: 'Rule of Five',
        useWhen: 'The type is the resource boundary itself.',
        tradeoff: 'Every operation must be implemented and tested consistently.',
      },
      {
        approach: 'Delete copying, allow moving',
        useWhen: 'The resource is unique and must not be duplicated.',
        tradeoff: 'Callers must transfer ownership explicitly.',
      },
      {
        approach: 'Copy-and-swap',
        useWhen: 'Copy assignment must be strongly exception-safe.',
        tradeoff: 'One extra copy and allocation.',
      },
    ],
  },
  'rust-lifetimes': {
    familyId: 'borrowing-lifetimes',
    step: 3,
    problem: 'Lifetimes look like runtime bookkeeping, but they are a compile-time constraint.',
    question: 'What does a lifetime actually describe?',
    followUps: ['When are lifetimes erased?', 'Why can a struct need a lifetime parameter?'],
  },
  'shared-ownership-cycles': {
    familyId: 'raii',
    step: 7,
    problem: 'Reference counting is used by both C++ `shared_ptr` and Rust `Rc`/`Arc`.',
    question: 'Why can a reference cycle keep memory alive forever?',
    followUps: ['What is the standard way to break the cycle?'],
    solutions: [
      {
        approach: 'One owning direction plus `weak_ptr`/`Weak`',
        useWhen: 'A parent owns a child and the child needs a back-reference.',
        tradeoff: 'The back-reference can expire and must be upgraded before use.',
      },
      {
        approach: 'Arena or intrusive ownership',
        useWhen: 'Many nodes share one lifetime and can be freed together.',
        tradeoff: 'Requires a clear arena owner and complicates incremental removal.',
      },
      {
        approach: 'Avoid cycles by design',
        useWhen: 'The graph can be represented as a tree or a flat registry.',
        tradeoff: 'May require an explicit teardown or index-based links.',
      },
    ],
  },
  'cpp-move-elision-predict': {
    familyId: 'move-semantics',
    step: 3,
    problem: 'Assume the compiler performs standard copy elision where permitted.',
    question: 'What constructors run for `a` and `b`?',
    followUps: ['Why is `std::move(a)` not itself a move?'],
  },
  'rust-borrow-conflict-read': {
    familyId: 'borrowing-lifetimes',
    step: 4,
    problem: 'This safe Rust program does not compile.',
    question: 'Which line does the borrow checker reject?',
    followUps: [
      'What is the borrow checker protecting?',
      'What would `first` point into?',
      'What are two fixes with different costs?',
    ],
  },
  'rust-borrow-split-read': {
    familyId: 'borrowing-lifetimes',
    step: 5,
    problem: 'This safe function compiles and returns two `&mut` values.',
    question: 'What makes returning two mutable borrows from one slice legal?',
    followUps: ['What would a hand-written index version fail to prove?'],
  },
  'cpp-view-lifetime-review': {
    familyId: 'borrowing-lifetimes',
    step: 6,
    problem: 'A teammate proposes this helper to avoid copying labels.',
    question: 'What is the lifetime defect in this helper?',
    followUps: [
      'Why can it compile?',
      'How would you redesign the API for callers that already own storage?',
    ],
  },
  'cpp-asan-iterator-invalidation-debug': {
    familyId: 'borrowing-lifetimes',
    step: 7,
    problem:
      'With AddressSanitizer, this program reports a **heap-use-after-free** at the `std::cout` line.',
    question: 'Why did the reference `first` become invalid?',
    followUps: ['Why did the compiler accept it?', 'What fix survives further growth?'],
  },
  'shared-iterator-invalidation': {
    familyId: 'borrowing-lifetimes',
    step: 8,
    problem: 'Modifying a container can invalidate iterators and references.',
    question: 'How does C++ communicate iterator invalidation rules?',
    followUps: ['Why does Rust often turn the same mistake into a compile error?'],
  },
  'cpp-moved-from-state': {
    familyId: 'move-semantics',
    step: 4,
    problem: 'After `auto b = std::move(a);`, a colleague reads `a` and expects it to be empty.',
    question: 'What does the standard actually promise about a moved-from object?',
    followUps: [
      'Which operations are safe on it?',
      'How should a type document its moved-from state?',
    ],
  },
  'rust-move-in-loop-debug': {
    familyId: 'move-semantics',
    step: 5,
    problem: 'The compiler rejects this loop with `use of moved value: label` (E0382).',
    question: 'Which iteration triggers the error conceptually?',
    followUps: [
      'Why does the compiler complain about the loop rather than the first use?',
      'What are the ownership-correct fixes?',
    ],
  },
  'cpp-moved-from-debug': {
    familyId: 'move-semantics',
    step: 6,
    problem: 'This code compiles and may “work” in a test build.',
    question:
      'What does the C++ standard guarantee about `name` after it is passed to `consume`?',
    followUps: [
      'Is calling `name.size()` undefined behavior?',
      'What should the fix be?',
    ],
  },
  'rust-pin': {
    familyId: 'pin',
    step: 1,
    problem: 'Async futures and other self-referential types refer to their own fields.',
    question: 'Why is moving a self-referential value after it has been polled unsafe?',
    followUps: ['How does `Pin` prevent it without forbidding all movement?'],
  },
  'rust-pin-self-ref-read': {
    familyId: 'pin',
    step: 2,
    problem: 'A future stores a pointer to one of its own fields.',
    question: 'Why is moving the future after it has been polled unsafe?',
    followUps: ['What exactly does `Pin<&mut T>` promise?'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 3 — abstraction and errors                                    */
  /* ------------------------------------------------------------------ */
  'cpp-virtual-dispatch': {
    familyId: 'dynamic-dispatch',
    step: 1,
    problem: 'A virtual function lets a base-class pointer call a derived implementation.',
    question: 'What do the object and vtable look like conceptually?',
    followUps: ['Why does the base class need a virtual destructor?', 'What is object slicing?'],
    solutions: [
      {
        approach: 'Virtual functions and a vtable',
        useWhen: 'The set of implementations is open and dispatch must be dynamic.',
        tradeoff: 'Indirection, larger objects, and no inlining at the call site.',
      },
      {
        approach: 'Templates or CRTP',
        useWhen: 'The concrete type is known at compile time and performance matters.',
        tradeoff: 'Code bloat and slower builds; the set of types is closed.',
      },
      {
        approach: '`std::variant` plus `std::visit`',
        useWhen: 'The set of alternatives is closed and value semantics are preferred.',
        tradeoff: 'Requires listing every alternative and handling the largest one inline.',
      },
    ],
  },
  'rust-trait-objects': {
    familyId: 'dynamic-dispatch',
    step: 2,
    problem: 'Generic `T` and `dyn Trait` can both call trait methods, but they make different trade-offs.',
    question: 'What changes when you choose generic `T` versus `dyn Trait`?',
    solutions: [
      {
        approach: 'Generic `T: Trait`',
        useWhen: 'The concrete type is known at the call site and performance matters.',
        tradeoff: 'Monomorphization increases code size and build time.',
      },
      {
        approach: '`dyn Trait` behind a pointer',
        useWhen: 'The set of implementations is open or must be stored in one collection.',
        tradeoff: 'Dynamic dispatch and object safety restrictions.',
      },
      {
        approach: 'Enum dispatch',
        useWhen: 'The set of variants is closed and owned by your crate.',
        tradeoff: 'Adding a variant requires updating every match.',
      },
    ],
  },
  'cpp-exception-safety': {
    familyId: 'error-models',
    step: 1,
    problem: '“Exception safe” is not one promise.',
    question: 'What are the basic, strong, and no-throw guarantees?',
    followUps: ['Why does `noexcept` affect move semantics and container behavior?'],
    solutions: [
      {
        approach: 'Basic guarantee',
        useWhen: 'Any valid state is acceptable after failure, as long as nothing leaks.',
        tradeoff: 'Cheapest; callers cannot assume the old value is intact.',
      },
      {
        approach: 'Strong guarantee',
        useWhen: 'A failed operation must leave the object unchanged.',
        tradeoff: 'Often requires a copy, a temporary, or copy-and-swap.',
      },
      {
        approach: 'No-throw guarantee',
        useWhen: 'The operation is a destructor, a move used by a container, or a swap.',
        tradeoff: 'Restricts the implementation and must be enforced by review.',
      },
    ],
  },
  'rust-result-panic': {
    familyId: 'error-models',
    step: 2,
    problem: '`Result` and `panic!` both represent failure.',
    question: 'Which failures belong in the type system?',
    followUps: [
      'Which failures are bugs instead?',
      'What changes under `panic = "abort"` or across FFI?',
    ],
    solutions: [
      {
        approach: 'Typed `Result`',
        useWhen: 'The caller can reasonably handle the failure or add context.',
        tradeoff: 'Adds error types and propagation to every signature.',
      },
      {
        approach: 'Boxed or erased error',
        useWhen: 'The library surface should not expose every internal error type.',
        tradeoff: 'Callers lose the ability to match on specific causes.',
      },
      {
        approach: '`panic!`',
        useWhen: 'The failure is a broken invariant or a programming bug.',
        tradeoff: 'Unwinds or aborts; must not cross an FFI boundary.',
      },
    ],
  },
  'cpp-smart-pointer-api': {
    familyId: 'raii',
    step: 6,
    problem: '`unique_ptr` and `shared_ptr` both own memory, but they express very different designs.',
    question: 'What should a function parameter look like when it only observes an object?',
    followUps: ['When is shared ownership justified?'],
    solutions: [
      {
        approach: '`T&` or `const T&` for observation',
        useWhen: 'The callee does not participate in ownership and the object cannot be null.',
        tradeoff: 'The caller must guarantee lifetime for the call.',
      },
      {
        approach: '`T*` for optional observation',
        useWhen: 'The object may be absent and the callee does not own it.',
        tradeoff: 'Null must be handled; ownership is still ambiguous without a comment.',
      },
      {
        approach: '`unique_ptr<T>` by value for transfer',
        useWhen: 'The callee takes ownership and the resource has one owner.',
        tradeoff: 'Callers must move; no sharing.',
      },
      {
        approach: '`shared_ptr<T>` by value for shared ownership',
        useWhen: 'The lifetime genuinely must be shared and no single owner exists.',
        tradeoff: 'Atomic reference counting and cycles; usually overused.',
      },
    ],
  },
  'rust-enums-inheritance': {
    familyId: 'sum-types',
    step: 1,
    problem: 'A class hierarchy models alternatives through subclasses.',
    question: 'How does a Rust enum model a closed set of variants?',
    followUps: ['When is a trait the better extension mechanism?'],
  },
  'shared-nullability': {
    familyId: 'sum-types',
    step: 2,
    problem:
      'C uses null pointers and sentinel values; C++ has `std::optional` and non-null references; Rust has `Option` and non-null references.',
    question: 'What are the design and safety differences between these ways of expressing “no value”?',
    solutions: [
      {
        approach: 'Reference when the value must exist',
        useWhen: 'Absence is a contract violation.',
        tradeoff: 'No runtime check; the caller must prove the value exists.',
      },
      {
        approach: 'Optional wrapper (`std::optional`, `Option`)',
        useWhen: 'Absence is expected and must be handled.',
        tradeoff: 'Adds a tag and forces the caller to unwrap or match.',
      },
      {
        approach: 'Sentinel value',
        useWhen: 'Working at a C boundary or a compact wire format.',
        tradeoff: 'The sentinel is easy to mistake for a real value.',
      },
    ],
  },
  'cpp-operator-overloading': {
    familyId: 'operators',
    step: 1,
    problem: 'C++ lets user-defined types participate in arithmetic and comparison syntax.',
    question: 'What invariants should an operator overload preserve?',
    followUps: ['How does Rust’s operator-trait model differ?'],
  },
  'cpp-exception-path-predict': {
    familyId: 'error-models',
    step: 3,
    problem: 'The caller catches the exception and continues.',
    question: 'What guarantee does `update` provide for the vector?',
    followUps: ['How would you make it strong?'],
  },
  'rust-error-model-design': {
    familyId: 'error-models',
    step: 4,
    problem: 'You are writing a client library used by an application, a CLI, and a service.',
    question: 'When should the API return a typed error, a boxed error, or panic?',
    followUps: ['What must stay stable for callers?'],
  },
  'shared-ffi-error-boundary': {
    familyId: 'error-models',
    step: 5,
    problem: 'A core service in Rust must be callable from a C++ application and a C tool.',
    question: 'How should errors cross the FFI boundary?',
    followUps: [
      'Who owns the message?',
      'What must never unwind across the boundary?',
    ],
  },
  'cpp-type-erasure-tradeoff': {
    familyId: 'dynamic-dispatch',
    step: 3,
    problem: 'A hot path stores a callback in `std::function<void(int)>`.',
    question: 'What costs and design constraints does `std::function` introduce?',
    followUps: ['When would a template or another abstraction be better?'],
  },
  'rust-dyn-object-safety-read': {
    familyId: 'dynamic-dispatch',
    step: 4,
    problem: 'The trait has two methods, and `dyn Store` is rejected.',
    question: 'Which method prevents `dyn Store`?',
    followUps: [
      'Why does Rust care about that method?',
      'What are two ways to keep dynamic dispatch?',
    ],
  },
  'cpp-virtual-dtor-debug': {
    familyId: 'dynamic-dispatch',
    step: 5,
    problem:
      'The program compiles and `p->run()` prints `derived`, but `Derived`’s destructor never prints cleanup.',
    question: 'What is wrong with `Base`?',
    followUps: ['What does `unique_ptr<Base>` do at destruction?', 'How do you fix it?'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 4 — generics and compile time                                 */
  /* ------------------------------------------------------------------ */
  'shared-templates-generics': {
    familyId: 'generics',
    step: 1,
    problem: 'Both languages generate specialized code for generic types.',
    question: 'When are generic requirements checked in each language?',
    followUps: [
      'Where must the definition live?',
      'What does each language do about specialization?',
    ],
    solutions: [
      {
        approach: 'C++ templates',
        useWhen: 'The definition can live in a header and requirements can be expressed with concepts.',
        tradeoff: 'Slow builds and code bloat; diagnostics depend on the constraint quality.',
      },
      {
        approach: 'Rust generics with trait bounds',
        useWhen: 'Requirements can be stated as traits and definitions may be compiled once.',
        tradeoff: 'Monomorphization still duplicates code; coherence restricts impls.',
      },
      {
        approach: 'Type erasure',
        useWhen: 'Code size or binary boundaries matter more than inlining.',
        tradeoff: 'Dynamic dispatch and a loss of concrete type information.',
      },
    ],
  },
  'cpp-sfinae-concepts': {
    familyId: 'generics',
    step: 2,
    problem: 'Older C++ libraries constrain overloads with `enable_if` and detection tricks.',
    question: 'Why did template substitution make SFINAE necessary?',
    followUps: ['How does a `requires` clause change the design and diagnostics?'],
  },
  'rust-coherence-orphan': {
    familyId: 'generics',
    step: 3,
    problem: 'Rust rejects `impl Display for Vec<T>` in your crate.',
    question: 'What problem do coherence and the orphan rule prevent?',
    followUps: ['What are the legal ways to achieve the same design?'],
  },
  'cpp-concept-error-read': {
    familyId: 'generics',
    step: 4,
    problem: 'The compiler says `Buf` does not satisfy `Sized`.',
    question: 'What does the concept actually check?',
    followUps: ['Why is the name misleading?', 'How would you fix the contract?'],
  },
  'rust-variance-hrtb': {
    familyId: 'borrowing-lifetimes',
    step: 9,
    problem:
      'Lifetimes are checked at compile time, but variance and higher-ranked bounds change which references are interchangeable.',
    question:
      'Why can a `&\'static str` be used where a shorter `&\'a str` is expected, but not the reverse?',
    followUps: ['What does `for<\'a>` mean in a bound?'],
  },
  'shared-compile-time-evaluation': {
    familyId: 'compile-time',
    step: 1,
    problem:
      '`constexpr`, `consteval`, `const fn`, and const generics blur the line between compile time and runtime.',
    question: 'What is guaranteed to be evaluated at compile time?',
    followUps: ['What is merely allowed?'],
  },
  'shared-macros': {
    familyId: 'compile-time',
    step: 2,
    problem:
      'C macros are preprocessor substitution, C++ keeps the preprocessor, and Rust has `macro_rules!` and procedural macros.',
    question: 'What can each macro system see and produce?',
    followUps: ['Where do the hazards live in each model?'],
  },
  'shared-compile-time-budget': {
    familyId: 'compile-time',
    step: 3,
    problem:
      'A C++/Rust library has a large generic public API and a build that keeps getting slower.',
    question: 'What do you measure first when a generic build slows down?',
    followUps: ['Which changes are safe for the public API?'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 5 — low-level and performance                                 */
  /* ------------------------------------------------------------------ */
  'rust-unsafe-soundness': {
    familyId: 'unsafe-soundness',
    step: 1,
    problem: 'An `unsafe` block compiles, tests pass, and Miri sees no problem on the test inputs.',
    question: 'Why might the abstraction still be unsound?',
    followUps: ['What contract must a safe function uphold?'],
    solutions: [
      {
        approach: 'Keep the unsafe surface minimal',
        useWhen: 'A safe API needs one small primitive with a checked contract.',
        tradeoff: 'Requires documenting and testing the invariant for every caller path.',
      },
      {
        approach: 'Use a proven abstraction',
        useWhen: 'A standard or well-audited crate already provides the primitive.',
        tradeoff: 'Adds a dependency and may not match the exact performance profile.',
      },
      {
        approach: 'Avoid unsafe entirely',
        useWhen: 'Safe code is fast enough for the workload.',
        tradeoff: 'May require copies, allocation, or a different data structure.',
      },
    ],
  },
  'cpp-strict-aliasing': {
    familyId: 'aliasing',
    step: 1,
    problem: 'Two pointers refer to the same bytes with different types.',
    question: 'When is accessing the same bytes through a different type undefined behavior?',
    followUps: ['How does Rust’s aliasing model compare?'],
  },
  'shared-layout': {
    familyId: 'layout-allocators',
    step: 1,
    problem: 'Adding a small field can double a struct’s size.',
    question: 'Why can adding a small field double a struct’s size?',
    followUps: ['What layout guarantees do C++, Rust, and C actually give you?'],
  },
  'shared-allocators': {
    familyId: 'layout-allocators',
    step: 2,
    problem: 'Allocation is a function call with a cost and a contract.',
    question: 'What allocator strategies exist?',
    followUps: [
      'When should you use each?',
      'How do C++ and Rust expose them?',
      'What can go wrong when ownership crosses an allocator boundary?',
    ],
  },
  'shared-zero-cost': {
    familyId: 'layout-allocators',
    step: 3,
    problem: 'C++ and Rust both claim zero-cost abstractions.',
    question: 'What does “zero cost” mean, and compared with what?',
    followUps: ['Which abstractions can still cost you, and how do you check?'],
  },
  'shared-perf-investigation-plan': {
    familyId: 'layout-allocators',
    step: 4,
    problem: 'Latency and CPU are both up after a change.',
    question:
      'What measurement plan separates noise, workload change, algorithmic cost, allocation, locking, and code generation?',
  },
  'cpp-aliasing-predict': {
    familyId: 'aliasing',
    step: 2,
    problem: 'This code often “prints 0” in a debug build.',
    question: 'Is reading a float through an `int` pointer valid C++?',
    followUps: [
      'What is the difference between copying bytes and accessing an object through an incompatible type?',
    ],
  },
  'rust-unsound-safe-api-review': {
    familyId: 'unsafe-soundness',
    step: 2,
    problem: 'The function is safe and the unsafe block is small.',
    question: 'What contract must this safe function uphold?',
    followUps: ['What happens when `xs` is empty?', 'How would you fix or redesign it?'],
  },
  'rust-miri-aliasing-debug': {
    familyId: 'unsafe-soundness',
    step: 3,
    problem:
      'This function compiles, but under Miri a non-empty call reports undefined behavior because two `&mut u8` references alias the same byte.',
    question: 'Why is this function unsound as a safe API even if its tests pass?',
  },

  /* ------------------------------------------------------------------ */
  /* Phase 6 — concurrency and async                                     */
  /* ------------------------------------------------------------------ */
  'shared-data-races': {
    familyId: 'memory-model',
    step: 1,
    problem: 'A program has a “race”, but the word covers several different failures.',
    question: 'What is the difference between a data race and a race condition?',
    followUps: ['What do C++ and Rust guarantee about each?'],
  },
  'cpp-memory-ordering': {
    familyId: 'memory-model',
    step: 2,
    problem: '`relaxed`, `acquire`, `release`, and `seq_cst` are not “weak, medium, strong”.',
    question: 'What relationship does each memory order establish?',
    followUps: ['What remains atomic without being ordered?'],
    solutions: [
      {
        approach: '`seq_cst`',
        useWhen: 'The default is fast enough and the proof is easier to review.',
        tradeoff: 'Strongest ordering and often the slowest.',
      },
      {
        approach: '`acquire` / `release` pairs',
        useWhen: 'One thread publishes data and another consumes it through a flag or queue.',
        tradeoff: 'Requires every access path to use the matching order.',
      },
      {
        approach: '`relaxed`',
        useWhen: 'Only atomicity is needed, such as a counter or a statistics value.',
        tradeoff: 'Provides no visibility ordering for surrounding data.',
      },
    ],
  },
  'cpp-tsan-counter-debug': {
    familyId: 'memory-model',
    step: 3,
    problem:
      'This program joins all four threads before printing the final counter, yet ThreadSanitizer reports a data race on `counter`.',
    question: 'What interleaving makes `++counter` unsafe?',
    followUps: ['Why doesn’t `join()` prevent it?', 'What are the smallest fixes?'],
  },
  'rust-send-sync': {
    familyId: 'send-sync',
    step: 1,
    problem: '`Send` and `Sync` are auto traits, not method traits.',
    question: 'What property do `Send` and `Sync` each describe?',
    followUps: ['Why are `Rc`, `RefCell`, and raw pointers marked the way they are?'],
    solutions: [
      {
        approach: 'Move ownership to the thread (`Send`)',
        useWhen: 'The worker can own the value outright.',
        tradeoff: 'The original thread can no longer use it.',
      },
      {
        approach: 'Share behind a synchronization primitive (`Sync`)',
        useWhen: 'Several threads need concurrent access.',
        tradeoff: 'Locking or atomic overhead; deadlock risk.',
      },
      {
        approach: 'Use thread-local or message passing',
        useWhen: 'Shared mutable state can be avoided entirely.',
        tradeoff: 'Requires a protocol and may add latency.',
      },
    ],
  },
  'shared-coroutines-async': {
    familyId: 'async-model',
    step: 1,
    problem: 'Both C++ coroutines and Rust async/await suspend and resume stackless computations.',
    question: 'What is left to libraries and runtimes in each language?',
    followUps: ['What suspension primitive does each language provide itself?'],
  },
  'rust-async-pitfalls': {
    familyId: 'send-sync',
    step: 2,
    problem:
      'An async function locks a standard mutex, awaits I/O, then writes. It fails to spawn on a multi-threaded runtime.',
    question: 'What is the compiler protecting against when a mutex guard crosses `.await`?',
    followUps: ['What are the right fixes?'],
  },
  'shared-thread-lifetime': {
    familyId: 'thread-lifetime',
    step: 1,
    problem:
      'C’s `pthread_detach`, C++’s `std::thread`/`std::jthread`, and Rust’s `thread::spawn`/`thread::scope` have different lifetime rules.',
    question: 'What happens to a thread and its borrowed data on drop or scope exit?',
    followUps: ['How can a worker safely borrow local data?'],
  },
  'cpp-lock-order-review': {
    familyId: 'thread-lifetime',
    step: 2,
    problem: 'Two functions lock two account mutexes in opposite orders.',
    question: 'What deadlock interleaving can occur?',
    followUps: ['Does `scoped_lock` alone fix it?', 'What invariant would you enforce?'],
  },
  'rust-cancellation-read': {
    familyId: 'async-model',
    step: 2,
    problem: 'The `flush` future is cancelled when a new job arrives.',
    question: 'What state can `pending` be left in when the future is cancelled?',
    followUps: ['How would you make the operation cancellation-safe?'],
  },
  'shared-backpressure-design': {
    familyId: 'async-model',
    step: 3,
    problem: 'Producers submit jobs faster than workers can process them.',
    question: 'What should the queue do when it is full?',
    followUps: ['Which latency is bounded?', 'What would you measure?'],
  },
  'rust-arc-mutex-design': {
    familyId: 'send-sync',
    step: 3,
    problem: 'An interviewer asks you to let several worker threads update shared state.',
    question: 'When is `Arc<Mutex<T>>` the right answer?',
    followUps: ['What are the pitfalls?', 'What alternatives might be better?'],
  },
  'rust-send-future-debug': {
    familyId: 'send-sync',
    step: 4,
    problem:
      '`tokio::spawn(work())` fails with E0277 (`future cannot be sent between threads safely`) because `Rc<String>` is not `Send`.',
    question: 'Why does the compiler blame the await point?',
    followUps: ['What are the valid fixes?'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 7 — build, packages, and FFI                                  */
  /* ------------------------------------------------------------------ */
  'cpp-cmake-targets': {
    familyId: 'build-systems',
    step: 1,
    problem:
      'A CMake project uses `include_directories` and `add_definitions` at the top level and “works on my machine”.',
    question: 'What breaks as the project grows?',
    followUps: ['How do targets and usage requirements fix it?'],
    solutions: [
      {
        approach: 'Target-based `target_link_libraries` and usage requirements',
        useWhen: 'Dependencies should propagate only to targets that need them.',
        tradeoff: 'Requires modeling the target graph explicitly.',
      },
      {
        approach: '`PUBLIC`, `PRIVATE`, and `INTERFACE` scopes',
        useWhen: 'A target exposes headers or flags to consumers.',
        tradeoff: 'Choosing the wrong scope leaks or hides requirements.',
      },
      {
        approach: 'Package config files (`install(EXPORT)`)',
        useWhen: 'External consumers must find the library with `find_package`.',
        tradeoff: 'Adds install and export maintenance.',
      },
    ],
  },
  'rust-cargo-features': {
    familyId: 'build-systems',
    step: 2,
    problem: 'A crate has features `tls-native` and `tls-rustls` that enable different implementations.',
    question: 'Why can enabling both in one build cause trouble?',
    followUps: ['What does Cargo assume about features?'],
    solutions: [
      {
        approach: 'Additive features',
        useWhen: 'Each feature adds capability and any combination is valid.',
        tradeoff: 'May compile more code than a particular consumer needs.',
      },
      {
        approach: 'Exclusive runtime selection via a separate crate',
        useWhen: 'Implementations truly cannot coexist.',
        tradeoff: 'Splits the API and adds packaging overhead.',
      },
      {
        approach: 'Compile-time `cfg` selection with a default',
        useWhen: 'One implementation is the default and alternatives are opt-in.',
        tradeoff: 'Feature unification can still enable more than the application intended.',
      },
    ],
  },
  'cpp-dependency-abi': {
    familyId: 'build-systems',
    step: 3,
    problem:
      'A C library links cleanly across compilers, but a C++ dependency explodes with unresolved symbols or crashes.',
    question: 'What extra contracts do C++ dependencies carry?',
    followUps: ['How do package managers help or not help?'],
  },
  'shared-lockfiles-reproducibility': {
    familyId: 'build-systems',
    step: 4,
    problem:
      'A team commits `Cargo.lock`, pins every package version, and still gets different binaries on two machines.',
    question: 'What else determines the build besides pinned versions?',
    followUps: ['How does C++ dependency locking compare?'],
  },
  'shared-cross-compilation': {
    familyId: 'build-systems',
    step: 5,
    problem: 'The same source builds for your laptop and an embedded ARM board.',
    question: 'Which parts of the toolchain change when you cross-compile?',
    followUps: [
      'What runs on the host versus the target?',
      'Where do “works natively” builds break?',
    ],
  },
  'cpp-cmake-consumer-read': {
    familyId: 'build-systems',
    step: 6,
    problem:
      'The library compiles and links. A consumer includes `geo/format.hpp`, which includes `<fmt/core.h>`, and compilation fails.',
    question: 'What is the CMake mistake that hides `<fmt/core.h>` from the consumer?',
    followUps: ['What is the correct visibility keyword?'],
  },
  'rust-feature-unification-predict': {
    familyId: 'build-systems',
    step: 7,
    problem:
      'A crate exposes mutually exclusive TLS implementations as features. A downstream application enables both directly and through another dependency.',
    question: 'What goes wrong when two mutually exclusive features are unified?',
    followUps: ['How should the features be designed instead?'],
  },
  'shared-ffi-boundary': {
    familyId: 'ffi',
    step: 1,
    problem: 'A Rust crate exposes a C API to a C++ application (or the reverse).',
    question: 'What contracts must hold across the FFI boundary beyond matching function names?',
    followUps: ['What must be true about ownership, errors, memory, and layout?'],
    solutions: [
      {
        approach: 'C ABI with opaque handles',
        useWhen: 'The other side must not depend on internal layout.',
        tradeoff: 'Every operation goes through a function and a handle check.',
      },
      {
        approach: 'Flat C structs with explicit layout',
        useWhen: 'The data is simple, stable, and cheap to copy.',
        tradeoff: 'Layout and alignment become part of the contract.',
      },
      {
        approach: 'Serialized messages',
        useWhen: 'The boundary crosses process or language versions.',
        tradeoff: 'Adds encoding cost and a schema to maintain.',
      },
    ],
  },
  'shared-ffi-ownership-review': {
    familyId: 'ffi',
    step: 2,
    problem: 'A C library returns an allocated name and provides a matching free function.',
    question: 'What ownership, null, UTF-8, panic, and error-handling hazards does this Rust wrapper have?',
  },
  'shared-linker-mangled-symbol-debug': {
    familyId: 'ffi',
    step: 3,
    problem:
      'A Rust function is marked `pub extern "C"` and the C++ caller declares it `extern "C"`, yet the linker says `undefined reference to bridge_compute`.',
    question: 'What is missing from the Rust export?',
    followUps: ['How would you verify the exported symbol?'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 8 — reading, review, and interviews                           */
  /* ------------------------------------------------------------------ */
  'shared-review-method': {
    familyId: 'code-review',
    step: 1,
    problem:
      'You are handed a module in an unfamiliar C++ or Rust codebase and asked to find the riskiest issues.',
    question: 'What is your reading order for an unfamiliar module?',
    followUps: ['What evidence do you write down?'],
  },
  'shared-release-only-bug': {
    familyId: 'debugging',
    step: 1,
    problem: 'Debug builds pass; optimized builds fail, possibly only under load.',
    question: 'What classes of defect produce release-only failures?',
    followUps: ['What is your debugging plan in C++ and Rust?'],
  },
  'shared-incident-triage': {
    familyId: 'incident-response',
    step: 1,
    problem: 'At 14:02 the service starts timing out and is then OOM-killed.',
    question: 'What are your first five minutes: mitigation, evidence, and hypotheses?',
    followUps: ['What would you write in the postmortem?'],
  },
  'shared-migration-plan': {
    familyId: 'system-design',
    step: 1,
    problem:
      'You own a C++ module with a stable C API and three internal consumers. You have two engineers and one quarter.',
    question: 'How do you scope, sequence, de-risk, and measure the migration?',
  },
  'shared-behavioral-conflict': {
    familyId: 'behavioral',
    step: 1,
    problem: 'You disagreed with a senior engineer or another team about a technical direction.',
    question: 'How did you handle the disagreement?',
    followUps: ['What changed as a result?'],
  },
  'shared-system-design-queue': {
    familyId: 'system-design',
    step: 2,
    problem: 'Design a multi-tenant job scheduler that must sustain 100k jobs per second.',
    question: 'What are the core API, data model, ordering, failure, and backpressure decisions?',
    followUps: ['What would you measure to validate the design?'],
  },
  'rust-staff-api-design': {
    familyId: 'public-api',
    step: 1,
    problem: 'You must design the public API for an async Rust client used by many teams.',
    question:
      'What makes the API stable under errors, cancellation, timeouts, retries, concurrency limits, and semver?',
  },
  'cpp-staff-pr-review': {
    familyId: 'code-review',
    step: 2,
    problem: 'A teammate adds this cache lookup to a service.',
    question: 'What are the blocking correctness issues in this cache PR?',
    followUps: [
      'What would you ask for in tests?',
      'What design concerns would you raise separately from style?',
    ],
  },
  'cpp-heap-corruption-debug': {
    familyId: 'raii',
    step: 12,
    problem:
      'This class has a correct-looking destructor and copy constructor, yet assigning one `Buffer` to another and then destroying both crashes with `free(): double free detected` or an ASan double-free report.',
    question: 'Which special member operation did the compiler generate?',
    followUps: ['Why is it wrong?'],
  },
  'shared-flaky-test-debug': {
    familyId: 'debugging',
    step: 2,
    problem:
      'A CI job has failed twice in the last ten runs with a different result for one transfer test. Running with one test thread always passes, and rerunning the failed job usually goes green.',
    question: 'What categories of bug produce a test that fails once every few runs?',
    followUps: ['What is a disciplined debug plan?'],
  },
};
