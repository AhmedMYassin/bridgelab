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
    question: 'How do C++ references, constructors/destructors, overloading, and templates and Rust ownership, moves, and borrowing change the C pointer-and-manual-free model?',
    followUps: ['Which ones actively cause bugs?'],
  },
  'rust-safety-meaning': {
    familyId: 'safety-models',
    step: 1,
    problem: 'Rust’s safety claim is often repeated, but it has precise boundaries.',
    question: 'How do Rust ownership, moves, references, bounds checks, and thread-safety rules prevent undefined behavior in safe code?',
    followUps: ['What can still go wrong?'],
  },
  'shared-source-is-not-the-build': {
    familyId: 'diagnostics',
    step: 1,
    problem: 'A file looks correct, yet the program fails only in one build.',
    question: 'Which compiler flags, macros, target triples, include paths, crate features, and linked libraries change the binary produced from the same source?',
    followUps: ['What should you inspect first when a build differs from the source you are reading?'],
  },
  'shared-compiler-error-triage': {
    familyId: 'diagnostics',
    step: 2,
    problem:
      'The compiler points at `value.prepare()` and says `Job` has no member named `prepare`.',
    question:'How do C++ template instantiation traces and Rust trait-bound errors identify the missing `prepare` operation on `Job` in a generic body?',
    followUps: ['Why is the error reported at the template body rather than at the call site?'],
  },
  'shared-build-log-triage': {
    familyId: 'diagnostics',
    step: 3,
    problem: 'The source compiles, then the link fails.',
    question:'Which missing symbol definition, library search path, C++ name-mangling mismatch, or ABI setting causes linking to fail after C++ or Rust compilation succeeds?',
    followUps: [
      'What has it not proven?',
      'What are the first three things you would inspect?',
    ],
  },
  'cpp-first-diagnostic-triage': {
    familyId: 'diagnostics',
    step: 4,
    problem: 'This program produces two compiler errors.',
    question: 'How do you identify the missing semicolon as the root cause in a C++ compiler transcript and treat the later brace error as a cascade?',
    followUps: ['Why should you not start editing near the last error?'],
  },
  'rust-first-diagnostic-triage': {
    familyId: 'diagnostics',
    step: 5,
    problem: 'A Rust program fails with the transcript below.',
    question: 'How do Rust’s `use` imports and path resolution fix the `use of undeclared type Path` error in this snippet?',
    followUps: [
      'What is the compiler suggesting?',
      'Why should you fix that before changing the type to `String`?',
    ],
  },
  'cpp-abi-symbol-read': {
    familyId: 'diagnostics',
    step: 6,
    problem: 'A vendor ships `libauth.so`. You inspect its exported symbols and see this.',
    question: 'Which ABI facts—C++ mangling, `std::__cxx11` string namespace, and weak versus defined symbols—do these `nm -C` exports from `libauth.so` reveal?',
    followUps: ['Why can an application still fail to link or crash at runtime?'],
  },
  'cpp-odr': {
    familyId: 'program-model',
    step: 1,
    problem: 'C++ headers are textually included into many translation units.',
    question:'How do declarations, definitions, inline functions, templates, and class definitions satisfy the C++ One Definition Rule across translation units?',
    followUps: ['Why is `inline` special?', 'Why do violations sometimes go undiagnosed?'],
  },
  'cpp-name-mangling': {
    familyId: 'program-model',
    step: 2,
    problem: 'C++ supports namespaces, overloading, and templates.',
    question: 'How does C++ name mangling turn namespaces, overloads, templates, and parameter types into linker symbols such as `_Z...`?',
    followUps: ['Why is `extern "C"` the usual interoperability escape hatch?'],
  },
  'rust-crates-modules': {
    familyId: 'program-model',
    step: 3,
    problem: 'Rust has no preprocessor and no header files.',
    question: 'How do `mod`, `pub`, `use`, crates, and Cargo packages make items in one Rust file visible to another?',
    followUps: ['What is the difference between a module, a crate, and a package?'],
  },
  'rust-monomorphization': {
    familyId: 'program-model',
    step: 4,
    problem:
      'C++ templates usually need their definitions in headers because each translation unit instantiates them.',
    question: 'How does Rust monomorphization specialize a generic function for each concrete type using compiler metadata instead of source headers?',
  },
  'shared-abi': {
    familyId: 'program-model',
    step: 5,
    problem: 'Two programs can agree on a function’s name and still fail to call each other.',
    question:'Which calling-convention, symbol-naming, struct-layout, alignment, and ownership rules must match for C++ and Rust code to share a C ABI?',
    followUps: ['Why do C++ and Rust expose C-style interfaces for FFI?'],
  },
  'cpp-dso-odr-review': {
    familyId: 'program-model',
    step: 6,
    problem:
      'A header defines `Config` differently depending on a macro. Two shared libraries include it with different macro settings, and an application passes a `Config` between them.',
    question: 'Which ODR violation, class-layout difference, macro configuration, or symbol-visibility mistake breaks the boundary between the two shared libraries and their consumer?',
    followUps: ['Why might no compiler diagnose it?'],
  },
  'rust-crate-graph-read': {
    familyId: 'program-model',
    step: 7,
    problem: 'The reverse dependency tree shows `rand` is used both directly and through `json`.',
    question: 'How does Cargo’s semver resolver unify compatible `rand 0.8.x` requirements while compiling separate major versions like `0.7` and `0.8`?',
    followUps: ['When does that become a problem?'],
  },
  'cpp-static-init': {
    familyId: 'initialization',
    step: 1,
    problem: 'Two global objects in different translation units use each other during construction.',
    question:'How does the C++ static initialization order fiasco affect dynamically initialized globals across translation units?',
    followUps: ['How does Rust avoid the same trap?'],
  },
  'cpp-initialization-traps': {
    familyId: 'initialization',
    step: 2,
    problem: 'C++ has default-, value-, zero-, direct-, copy-, and aggregate initialization.',
    question: 'How do default-initialization, value-initialization, and aggregate initialization differ for `T x;`, `T x{};`, and class member order?',
    followUps: ['What happens to members inside a class?'],
  },
  'cpp-raii-intro': {
    familyId: 'raii',
    step: 3,
    problem:
      'C++ ties cleanup to object lifetime instead of a manual call at the end of every function.',
    question: 'How do C++ constructors, destructors, and automatic scope exit implement RAII cleanup?',
    followUps: ['What order does cleanup run in?', 'What happens if cleanup itself fails?'],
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
    question: 'How do C++ value categories, `std::move`, rvalue references, and overload resolution select a move constructor or move assignment operator?',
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
    question:'How do Rust move semantics and the `Copy` trait invalidate the source binding after a non-`Copy` value is assigned or passed by value?',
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
    question:'How do Rust’s `&T` and `&mut T` borrow rules enforce aliasing XOR mutation for references to the same value?',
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
    question:'How do C++ `std::string_view` and Rust `&str` differ in lifetime tracking when the underlying string is destroyed or reallocated?',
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
    step: 6,
    problem:
      'A class owns a raw pointer and adds a destructor. Copying now leaves two objects pointing at the same allocation.',
    question:'Which copy and move operations change when a C++ class that owns a raw pointer declares a destructor or copy constructor?',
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
    question: 'How do lifetime parameters, borrow checking, and elision constrain the duration that references and structs may borrow their data?',
    followUps: ['When are lifetimes erased?', 'Why can a struct need a lifetime parameter?'],
  },
  'shared-ownership-cycles': {
    familyId: 'raii',
    step: 9,
    problem:
      'Two objects own each other through `shared_ptr`, and the last outside pointer has just been dropped.',
    question:'How do `weak_ptr` and `Weak` break reference cycles formed by C++ `shared_ptr` and Rust `Rc<RefCell<T>>`?',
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
    question: 'Which constructors and guaranteed copy elision explain the constructor calls for `a` and `b` in this C++17 snippet?',
    followUps: ['Why is `std::move(a)` not itself a move?'],
  },
  'rust-borrow-conflict-read': {
    familyId: 'borrowing-lifetimes',
    step: 4,
    problem: 'This safe Rust program does not compile.',
    question: 'Which line in this Rust code does the borrow checker reject because `names.push` needs mutable access while `first` borrows the vector?',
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
    question: 'How does `split_first_mut` let this function return two disjoint `&mut` slices from one vector?',
    followUps: ['What would a hand-written index version fail to prove?'],
  },
  'cpp-view-lifetime-review': {
    familyId: 'borrowing-lifetimes',
    step: 6,
    problem: 'A teammate proposes this helper to avoid copying labels.',
    question:'Which `std::string_view` lifetime bug occurs when `current_label()` returns a view into a destroyed local `std::string`?',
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
    question:
      'Why did `first` become invalid when ASan reports a use-after-free at the `std::cout` line?',
    followUps: ['Why did the compiler accept it?', 'What fix survives further growth?'],
  },
  'shared-iterator-invalidation': {
    familyId: 'borrowing-lifetimes',
    step: 8,
    problem: 'Modifying a container can invalidate iterators and references.',
    question: 'How do C++ container mutations invalidate iterators, references, and pointers differently from Rust borrow checking?',
    followUps: ['Why does Rust often turn the same mistake into a compile error?'],
  },
  'cpp-moved-from-state': {
    familyId: 'move-semantics',
    step: 4,
    problem: 'After `auto b = std::move(a);`, a colleague reads `a` and expects it to be empty.',
    question: 'Which operations on a moved-from C++ standard-library object are guaranteed to remain valid after its resources have been transferred?',
    followUps: [
      'Which operations are safe on it?',
      'How should a type document its moved-from state?',
    ],
  },
  'rust-move-in-loop-debug': {
    familyId: 'move-semantics',
    step: 5,
    problem: 'The compiler rejects this loop with `use of moved value: label` (E0382).',
    question: 'Which iteration of this loop moves `label`?',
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
      'What does the C++ standard guarantee about `name` after I pass `std::move(name)` to `consume`?',
    followUps: [
      'Is calling `name.size()` undefined behavior?',
      'What should the fix be?',
    ],
  },
  'rust-pin': {
    familyId: 'pin',
    step: 1,
    problem: 'Async futures and other self-referential types refer to their own fields.',
    question: 'How do `Pin<Ptr<T>>` and `Unpin` prevent moving self-referential futures after polling?',
    followUps: ['How does `Pin` prevent it without forbidding all movement?'],
  },
  'rust-pin-self-ref-read': {
    familyId: 'pin',
    step: 2,
    problem: 'A future stores a pointer to one of its own fields.',
    question:'How does `Pin` prevent moving a self-referential future after polling has created an internal pointer into its own buffer?',
    followUps: ['What exactly does `Pin<&mut T>` promise?'],
  },
  'cpp-virtual-dispatch': {
    familyId: 'dynamic-dispatch',
    step: 1,
    problem: 'A virtual function lets a base-class pointer call a derived implementation.',
    question:'How do virtual functions, vtables, and virtual destructors control dispatch and cleanup through a `Base*`?',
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
    question: 'How do generic `T: Trait` parameters, monomorphization, and `dyn Trait` vtables differ in dispatch, code size, and API flexibility?',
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
    question:'How do C++’s basic, strong, and no-throw exception-safety guarantees differ for object state and resource cleanup during unwinding?',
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
    question: 'How should a Rust function choose between `Result` with its propagation operator and a panic via `panic!`, `unwrap`, or `expect` for recoverable errors and programmer bugs?',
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
    step: 8,
    problem:
      'A teammate wants to pass `shared_ptr<T>` to every function. The API becomes noisy and stops saying who really owns the object.',
    question:'How do `unique_ptr<T>`, `shared_ptr<T>`, `T*`, and `T&` express ownership, sharing, or non-owning use in C++ function signatures?',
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
    question: 'How do Rust enums, data-carrying variants, exhaustive `match` expressions, and trait objects differ for closed state and open polymorphism?',
    followUps: ['When is a trait the better extension mechanism?'],
  },
  'shared-nullability': {
    familyId: 'sum-types',
    step: 2,
    problem:
      'C uses null pointers and sentinel values; C++ has `std::optional` and non-null references; Rust has `Option` and non-null references.',
    question:'How do C null pointers, C++ references and `std::optional<T>`, and Rust `Option<T>` represent a missing value or absence in types and usage?',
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
    question: 'Which return types, invariants, and implicit-conversion rules should overloaded `+`, `==`, `<`, and `[]` preserve for callers?',
    followUps: ['How does Rust’s operator-trait model differ?'],
  },
  'cpp-exception-path-predict': {
    familyId: 'error-models',
    step: 3,
    problem: 'The caller catches the exception and continues.',
    question: 'Which exception-safety guarantee does `update` provide when `push_back(1)` succeeds and `at(99)` throws?',
    followUps: ['How would you make it strong?'],
  },
  'rust-error-model-design': {
    familyId: 'error-models',
    step: 4,
    problem: 'You are writing a client library used by an application, a CLI, and a service.',
    question:'How should a reusable Rust library choose between a typed error enum, a boxed `dyn Error`, a `#[non_exhaustive]` error type, and panics for expected and invariant failures?',
    followUps: ['What must stay stable for callers?'],
  },
  'shared-ffi-error-boundary': {
    familyId: 'error-models',
    step: 5,
    problem: 'A core service in Rust must be callable from a C++ application and a C tool.',
    question: 'How should C++ exceptions, Rust panics, and typed errors be converted into stable C status codes and output parameters before crossing an `extern "C"` boundary?',
    followUps: [
      'Who owns the message?',
      'What must never unwind across the boundary?',
    ],
  },
  'cpp-type-erasure-tradeoff': {
    familyId: 'dynamic-dispatch',
    step: 3,
    problem: 'A hot path stores a callback in `std::function<void(int)>`.',
    question: 'How do `std::function` type erasure and template callback parameters differ in indirect calls, heap allocation, copy requirements, and inlining?',
    followUps: ['When would a template or another abstraction be better?'],
  },
  'rust-dyn-object-safety-read': {
    familyId: 'dynamic-dispatch',
    step: 4,
    problem: 'The trait has two methods, and `dyn Store` is rejected.',
    question: 'Which method’s `Self` return type prevents this trait from being used as `dyn Store`?',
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
    question:
      'What’s wrong with `Base` if deleting it through `Base*` never runs `Derived`’s destructor?',
    followUps: ['What does `unique_ptr<Base>` do at destruction?', 'How do you fix it?'],
  },
  'shared-templates-generics': {
    familyId: 'generics',
    step: 1,
    problem: 'Both languages generate specialized code for generic types.',
    question: 'How do C++ template instantiation and Rust generic trait bounds differ in when type errors are checked and the way specialized code is generated?',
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
    question: 'How do SFINAE with `enable_if` and `decltype` and C++20 concepts remove or constrain template overload candidates?',
    followUps: ['How does a `requires` clause change the design and diagnostics?'],
  },
  'rust-coherence-orphan': {
    familyId: 'generics',
    step: 3,
    problem: 'Rust rejects `impl Display for Vec<T>` in your crate.',
    question: 'How do Rust coherence and the orphan rule require a local trait or local type before a crate can implement `Display for Vec<T>`?',
    followUps: ['What are the legal ways to achieve the same design?'],
  },
  'cpp-concept-error-read': {
    familyId: 'generics',
    step: 4,
    problem: 'The compiler says `Buf` does not satisfy `Sized`.',
    question:'Which member expression does this named concept require on `Buf` that `len()` fails to satisfy in place of `size()`?',
    followUps: ['Why is the name misleading?', 'How would you fix the contract?'],
  },
  'rust-variance-hrtb': {
    familyId: 'borrowing-lifetimes',
    step: 9,
    problem:
      'Lifetimes are checked at compile time, but variance and higher-ranked bounds change which references are interchangeable.',
    question:'How do covariant, contravariant, and invariant lifetimes and higher-ranked `for<\'a>` bounds control reference and function subtyping?',
    followUps: ['What does `for<\'a>` mean in a bound?'],
  },
  'shared-compile-time-evaluation': {
    familyId: 'compile-time',
    step: 1,
    problem:
      '`constexpr`, `consteval`, `const fn`, and const generics blur the line between compile time and runtime.',
    question: 'How do C++ `constexpr`, `consteval`, `if constexpr`, and Rust `const`, `const fn`, and const generics require or allow compile-time evaluation?',
    followUps: ['What is merely allowed?'],
  },
  'shared-macros': {
    familyId: 'compile-time',
    step: 2,
    problem:
      'C macros are preprocessor substitution, C++ keeps the preprocessor, and Rust has `macro_rules!` and procedural macros.',
    question: 'How do C preprocessor macros, Rust `macro_rules!` token trees, and procedural macros differ in argument evaluation, scope, and hygiene?',
    followUps: ['Where do the hazards live in each model?'],
  },
  'shared-compile-time-budget': {
    familyId: 'compile-time',
    step: 3,
    problem:
      'A C++/Rust library has a large generic public API and a build that keeps getting slower.',
    question: 'Which measurements—clean versus incremental builds, `-ftime-trace`, `cargo build --timings`, and monomorphized code size—localize C++ template and Rust generic build costs?',
    followUps: ['Which changes are safe for the public API?'],
  },
  'rust-unsafe-soundness': {
    familyId: 'unsafe-soundness',
    step: 1,
    problem: 'An `unsafe` block compiles, tests pass, and Miri sees no problem on the test inputs.',
    question: 'Which aliasing, initialization, bounds, ownership, and `Send`/`Sync` invariants must a safe Rust wrapper uphold around `unsafe` code?',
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
    question:'How do C++ strict-aliasing rules restrict reading an object through an incompatible pointer type compared with `char*`, `memcpy`, and `std::bit_cast`?',
    followUps: ['How does Rust’s aliasing model compare?'],
  },
  'shared-layout': {
    familyId: 'layout-allocators',
    step: 1,
    problem: 'Adding a small field can double a struct’s size.',
    question: 'How do alignment, padding, field order, arrays, and `#[repr(C)]` versus `#[repr(Rust)]` determine struct size in C++ and Rust?',
    followUps: ['What layout guarantees do C++, Rust, and C actually give you?'],
  },
  'shared-allocators': {
    familyId: 'layout-allocators',
    step: 2,
    problem: 'Allocation is a function call with a cost and a contract.',
    question: 'How do bump/arena, pool, and general-purpose allocators differ in allocation cost, fragmentation, reuse, alignment, and matching free requirements in C++ and Rust?',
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
    question: 'How do monomorphization, inlining, devirtualization, and elision determine whether C++ templates, Rust iterators, smart pointers, and `dyn Trait`/trait objects add runtime cost?',
    followUps: ['Which abstractions can still cost you, and how do you check?'],
  },
  'shared-perf-investigation-plan': {
    familyId: 'layout-allocators',
    step: 4,
    problem: 'Latency and CPU are both up after a change.',
    question: 'How do `perf stat`, `perf record`/flame graphs, allocator profiling, and lock or TSan evidence separate CPU, cache, lock, and allocation regressions after a refactor?',
  },
  'cpp-aliasing-predict': {
    familyId: 'aliasing',
    step: 2,
    problem: 'This code often “prints 0” in a debug build.',
    question:'Which strict-aliasing rule makes reading this `float` through an `int*` undefined behavior in C++?',
    followUps: [
      'What is the difference between copying bytes and accessing an object through an incompatible type?',
    ],
  },
  'rust-unsound-safe-api-review': {
    familyId: 'unsafe-soundness',
    step: 2,
    problem: 'The function is safe and the unsafe block is small.',
    question: 'Which precondition of `get_unchecked(0)` does this safe wrapper fail to check on an empty slice?',
    followUps: ['What happens when `xs` is empty?', 'How would you fix or redesign it?'],
  },
  'rust-miri-aliasing-debug': {
    familyId: 'unsafe-soundness',
    step: 3,
    problem:
      'This function compiles, but under Miri a non-empty call reports undefined behavior because two `&mut u8` references alias the same byte.',
    question:
      'Why is this safe API unsound when Miri reports undefined behavior even though the tests pass?',
  },
  'shared-data-races': {
    familyId: 'memory-model',
    step: 1,
    problem: 'A program has a “race”, but the word covers several different failures.',
    question: 'How do the C++ and Rust memory models define a data race versus a check-then-act or timing-dependent race condition in multithreaded code?',
    followUps: ['What do C++ and Rust guarantee about each?'],
  },
  'cpp-memory-ordering': {
    familyId: 'memory-model',
    step: 2,
    problem: '`relaxed`, `acquire`, `release`, and `seq_cst` are not “weak, medium, strong”.',
    question: 'How do `memory_order_relaxed`, `acquire`, `release`, `acq_rel`, and `seq_cst` constrain reordering, visibility, and happens-before synchronization for `std::atomic`?',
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
    question: 'Why does ThreadSanitizer flag `++counter` even though I join every thread?',
    followUps: ['Why doesn’t `join()` prevent it?', 'What are the smallest fixes?'],
  },
  'rust-send-sync': {
    familyId: 'send-sync',
    step: 1,
    problem: '`Send` and `Sync` are auto traits, not method traits.',
    question: 'How do the `Send` and `Sync` auto traits, `Rc<T>`, `Arc<T>`, and `unsafe impl` decide whether a type can move across threads or be shared by reference?',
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
    question: 'How do C++20 `co_await`/promise_type coroutine frames and Rust `async`/`Future`/`Waker` state machines suspend and resume work without a thread per task?',
    followUps: ['What suspension primitive does each language provide itself?'],
  },
  'rust-async-pitfalls': {
    familyId: 'send-sync',
    step: 2,
    problem:
      'An async function locks a standard mutex, awaits I/O, then writes. It fails to spawn on a multi-threaded runtime.',
    question: 'Why does holding a `std::sync::MutexGuard` across `.await` make a Rust future `!Send` unless the guard is scoped or replaced by `tokio::sync::Mutex`?',
    followUps: ['What are the right fixes?'],
  },
  'shared-thread-lifetime': {
    familyId: 'thread-lifetime',
    step: 1,
    problem:
      'C’s `pthread_detach`, C++’s `std::thread`/`std::jthread`, and Rust’s `thread::spawn`/`thread::scope` have different lifetime rules.',
    question: 'How do C++ `std::thread`, `std::jthread`, and join/detach rules and Rust `std::thread::scope` ensure borrowed data outlives a worker thread?',
    followUps: ['How can a worker safely borrow local data?'],
  },
  'cpp-lock-order-review': {
    familyId: 'thread-lifetime',
    step: 2,
    problem: 'Two functions lock two account mutexes in opposite orders.',
    question:'Which lock-ordering inversion between `transfer(a, b)` and `audit(a, b)` can deadlock these two mutexes?',
    followUps: ['Does `scoped_lock` alone fix it?', 'What invariant would you enforce?'],
  },
  'rust-cancellation-read': {
    familyId: 'async-model',
    step: 2,
    problem: 'The `flush` future is cancelled when a new job arrives.',
    question: 'What partial state can `pending` be left in when `select!` drops the `flush_jobs(&mut pending)` future at an await point?',
    followUps: ['How would you make the operation cancellation-safe?'],
  },
  'shared-backpressure-design': {
    familyId: 'async-model',
    step: 3,
    problem: 'Producers submit jobs faster than workers can process them.',
    question: 'Which bounded-queue policy—`try_submit`/`try_send` rejection, timeout, blocking, or spilling—should apply when producers outrun workers?',
    followUps: ['Which latency is bounded?', 'What would you measure?'],
  },
  'rust-arc-mutex-design': {
    familyId: 'send-sync',
    step: 3,
    problem: 'An interviewer asks you to let several worker threads update shared state.',
    question: 'How do `Arc<Mutex<T>>`, `Arc<RwLock<T>>`, atomics, channels, and `thread::scope` differ for sharing or transferring mutable state across Rust threads?',
    followUps: ['What are the pitfalls?', 'What alternatives might be better?'],
  },
  'rust-send-future-debug': {
    familyId: 'send-sync',
    step: 4,
    problem:
      '`tokio::spawn(work())` fails with E0277 (`future cannot be sent between threads safely`) because `Rc<String>` is not `Send`.',
    question: 'Why does rustc blame the `.await` when the real problem is an `Rc<String>`?',
    followUps: ['What are the valid fixes?'],
  },
  'cpp-cmake-targets': {
    familyId: 'build-systems',
    step: 1,
    problem:
      'A CMake project uses `include_directories` and `add_definitions` at the top level and “works on my machine”.',
    question:'How do `target_include_directories`, `target_compile_definitions`, `target_compile_features`, and `target_link_libraries` propagate `PRIVATE`, `PUBLIC`, and `INTERFACE` usage requirements?',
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
    question: 'How does Cargo feature unification combine `tls-native` and `tls-rustls` when multiple dependents enable features on the same crate version?',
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
    question: 'Which C++ ABI choices—name mangling, standard-library types, inline and template code, RTTI/exceptions, and debug flags—make a dependency break across compilers?',
    followUps: ['How do package managers help or not help?'],
  },
  'shared-lockfiles-reproducibility': {
    familyId: 'build-systems',
    step: 4,
    problem:
      'A team commits `Cargo.lock`, pins every package version, and still gets different binaries on two machines.',
    question:'Which compiler version, target triple, linker, sysroot, build flags, environment, and generated inputs can still make two builds differ after dependency versions are locked?',
    followUps: ['How does C++ dependency locking compare?'],
  },
  'shared-cross-compilation': {
    familyId: 'build-systems',
    step: 5,
    problem: 'The same source builds for your laptop and an embedded ARM board.',
    question:'How do target triples, sysroots, cross-linkers, and host-only build scripts and proc macros differ when compiling C++ or Rust for an ARM target?',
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
    question:'Which CMake `target_link_libraries` visibility keyword—`PRIVATE`, `PUBLIC`, or `INTERFACE`—causes the consumer of `<fmt/core.h>` to miss fmt’s include path?',
    followUps: ['What is the correct visibility keyword?'],
  },
  'rust-feature-unification-predict': {
    familyId: 'build-systems',
    step: 7,
    problem:
      'A crate exposes mutually exclusive TLS implementations as features. A downstream application enables both directly and through another dependency.',
    question:'How does Cargo feature unification of `tls-native` and `tls-rustls` produce both backends in one build?',
    followUps: ['How should the features be designed instead?'],
  },
  'shared-ffi-boundary': {
    familyId: 'ffi',
    step: 1,
    problem: 'A Rust crate exposes a C API to a C++ application (or the reverse).',
    question:'Which calling convention, `#[repr(C)]` layout, symbol naming, ownership, allocator, and error-handling contracts must match when C++ calls a Rust library?',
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
    question: 'Which ownership, null-check, UTF-8, and panic-unwinding traps does this Rust wrapper around a C-allocated `char*` leave?',
  },
  'shared-linker-mangled-symbol-debug': {
    familyId: 'ffi',
    step: 3,
    problem:
      'A Rust function is marked `pub extern "C"` and the C++ caller declares it `extern "C"`, yet the linker says `undefined reference to bridge_compute`.',
    question:
      'Why does the C++ linker fail to find my `extern "C"` Rust function?',
    followUps: ['How would you verify the exported symbol?'],
  },
  'shared-review-method': {
    familyId: 'code-review',
    step: 1,
    problem:
      'You are handed a module in an unfamiliar C++ or Rust codebase and asked to find the riskiest issues.',
    question: 'Which C++ special members and smart pointers, Rust lifetimes and `Drop`, unsafe/FFI boundaries, locks, and async cancellation sites should you audit first in a new module?',
    followUps: ['What evidence do you write down?'],
  },
  'shared-release-only-bug': {
    familyId: 'debugging',
    step: 1,
    problem: 'Debug builds pass; optimized builds fail, possibly only under load.',
    question:'Which C++ assertions, signed overflow, uninitialized reads, strict-aliasing assumptions, and data races, along with Rust debug assertions and overflow checks, change behavior between debug and release builds?',
    followUps: ['What is your debugging plan in C++ and Rust?'],
  },
  'shared-incident-triage': {
    familyId: 'incident-response',
    step: 1,
    problem: 'At 14:02 the service starts timing out and is then OOM-killed.',
    question:'Which memory-growth, unbounded-queue, retry-amplification, blocking-lock, and allocator issues should you inspect first when a service times out and is OOM-killed?',
    followUps: ['What would you write in the postmortem?'],
  },
  'shared-migration-plan': {
    familyId: 'system-design',
    step: 1,
    problem:
      'You own a C++ module with a stable C API and three internal consumers. You have two engineers and one quarter.',
    question: 'Which stable C ABI, ownership, panic/exception, error-code, threading, and build contracts allow a slice-by-slice C++ to Rust migration with rollback behind the existing C API?',
  },
  'shared-behavioral-conflict': {
    familyId: 'behavioral',
    step: 1,
    problem: 'You disagreed with a senior engineer or another team about a technical direction.',
    question:'How would you use a prototype, benchmark, or ABI risk analysis to resolve a disagreement with a senior engineer over C++ ownership versus Rust borrowing in an API?',
    followUps: ['What changed as a result?'],
  },
  'shared-system-design-queue': {
    familyId: 'system-design',
    step: 2,
    problem: 'Design a multi-tenant job scheduler that must sustain 100k jobs per second.',
    question:'Which bounded queues, lease and idempotency keys, per-tenant fair scheduling, retry/backoff, and backpressure policies would you use in a multi-tenant job scheduler for 100k jobs per second?',
    followUps: ['What would you measure to validate the design?'],
  },
  'rust-staff-api-design': {
    familyId: 'public-api',
    step: 1,
    problem: 'You must design the public API for an async Rust client used by many teams.',
    question: 'Which Rust API choices—opaque handles, `Result` errors, `#[non_exhaustive]` types, `impl Trait`, cancellation-safe futures, and `Send` bounds—keep a public async client stable over time?',
  },
  'cpp-staff-pr-review': {
    familyId: 'code-review',
    step: 2,
    problem: 'A teammate adds this cache lookup to a service.',
    question: 'Which ownership, iterator-invalidation, lock-ordering, exception-safety, and cache-growth bugs can block this cache lookup PR?',
    followUps: [
      'What would you ask for in tests?',
      'What design concerns would you raise separately from style?',
    ],
  },
  'cpp-heap-corruption-debug': {
    familyId: 'raii',
    step: 15,
    problem:
      'This `Buffer` class has a destructor and a copy constructor, yet `b = a` followed by destroying both crashes with `free(): double free detected` or an ASan report.',
    question:
      'Which compiler-generated operation causes the double free after `b = a` in this `Buffer`?',
    followUps: ['Why is it wrong?'],
  },
  'shared-flaky-test-debug': {
    familyId: 'debugging',
    step: 2,
    problem:
      'A CI job has failed twice in the last ten runs with a different result for one transfer test. Running with one test thread always passes, and rerunning the failed job usually goes green.',
    question:'Which data races, shared-state test pollution, order dependence, or timing assumptions make a test fail intermittently while passing single-threaded?',
    followUps: ['What is a disciplined debug plan?'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 1 — program model                                             */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Phase 2 — values, ownership, and lifetimes                          */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Phase 3 — abstraction and errors                                    */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Phase 4 — generics and compile time                                 */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Phase 5 — low-level and performance                                 */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Phase 6 — concurrency and async                                     */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Phase 7 — build, packages, and FFI                                  */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Phase 8 — reading, review, and interviews                           */
  /* ------------------------------------------------------------------ */
};
