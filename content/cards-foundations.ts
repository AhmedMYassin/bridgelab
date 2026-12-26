import type { Card } from '../src/types';
import { md } from './format';

export const foundationCards: Card[] = [
  {
    id: 'shared-transfer-map',
    phase: 0,
    track: 'shared',
    type: 'contrast',
    title: 'How do C++ and Rust change the C pointer-and-manual-free model?',
    question:
      'You already know pointers, manual memory, translation units, and undefined behavior. Which C mental models help in C++ and Rust, and which ones actively cause bugs?',
    answer: md(
      '**What transfers:** the machine model, stack/heap/static storage, alignment, pointers, the compile → link → run pipeline, ABI basics, undefined behavior, and the need to reason about synchronization and performance. C++ in particular keeps C’s control and cost model.',
      '',
      '**C++ changes the object model.** Objects have lifetimes defined by constructors and destructors, references are non-null aliases, overloading and templates resolve at compile time, and RAII makes cleanup part of a type. Pointers still exist, so C-style mistakes can still compile and become undefined behavior.',
      '',
      '**Rust changes the ownership model.** Moves are the default, safe references cannot be null or dangling, values cannot be read before initialization, and safe code cannot contain data races. Ownership and aliasing are expressed in types and checked at compile time rather than documented in comments.',
      '',
      '**Habits to unlearn:** freeing at every return path, treating every pointer as optional, assuming copies are cheap, casting away type problems, and assuming “it compiled” means the aliasing or lifetime is valid.',
    ),
    cContrast:
      'C gives you explicit control with almost no type-level ownership or lifetime information. C++ adds abstractions that can enforce cleanup and value semantics, but still permits the same low-level mistakes. Rust attempts to make the common lifetime, aliasing, null, and data-race errors unrepresentable in safe code.',
    checklist: [
      'Who owns the underlying resource?',
      'Can this pointer or reference be null or dangling?',
      'What happens on early return, panic, or exception?',
      'Is mutation allowed to alias another access?',
    ],
    followUps: [
      'Which C idiom is hardest to express safely in Rust, and why?',
      'Which C++ feature makes resource management more reliable than C, and what new failure modes does it add?',
    ],
    references: [
      { label: 'Rust Book: ownership', url: 'https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html' },
      { label: 'C++ Core Guidelines', url: 'https://isocpp.github.io/CppCoreGuidelines/' },
    ],
    tags: ['semantics', 'ownership', 'lifetimes', 'review'],
    difficulty: 1,
    minutes: 8,
  },
  {
    id: 'cpp-raii-intro',
    phase: 2,
    track: 'cpp',
    type: 'concept',
    title: 'How does C++ implement RAII cleanup with constructors and destructors?',
    question:
      'C frees resources with explicit calls. C++ ties cleanup to object lifetime. What does RAII solve, what order does cleanup happen in, and what failure modes remain?',
    answer: md(
      'RAII means **Resource Acquisition Is Initialization**. A resource is acquired in a constructor and released in its destructor. When the object leaves scope, C++ calls the destructor automatically—on normal flow, early return, or exception unwinding.',
      '',
      'That ties cleanup to the object’s lifetime instead of a statement repeated at every exit. Ownership becomes a property of the type: `std::vector` frees its buffer, `std::string` frees its characters, and `std::unique_ptr` frees its pointee.',
      '',
      'The usual style is the **Rule of Zero**: compose existing owning types instead of writing your own destructor. The rest of this family walks through destruction order, copying and moving, and the cases where automatic cleanup is not enough.',
    ),
    cContrast:
      'In C, cleanup is a control-flow obligation at every exit. In C++, cleanup is an object invariant. C has no destructor, so a wrapper function is the closest equivalent. Rust applies the same lifetime-tied cleanup through `Drop`.',
    checklist: [
      'Does this type own a resource or merely refer to one?',
      'Is cleanup fallible or asynchronous?',
      'What happens if construction fails halfway through?',
      'Can cleanup run twice, or never?',
    ],
    followUps: [
      'What is the Rule of Zero, and why is it usually better than the Rule of Five?',
      'When is an explicit `close()` still necessary in C++?',
    ],
    references: [
      { label: 'cppreference: RAII', url: 'https://en.cppreference.com/w/cpp/language/raii' },
      { label: 'C++ Core Guidelines: R.1', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-raii' },
    ],
    tags: ['raii', 'lifetimes', 'errors', 'api-design'],
    difficulty: 1,
    minutes: 8,
  },
  {
    id: 'rust-safety-meaning',
    phase: 0,
    track: 'rust',
    type: 'concept',
    title: 'Which Rust language rules prevent undefined behavior in safe code?',
    question:
      'Rust’s safety claim is often repeated, but it has precise boundaries. What is guaranteed in safe Rust, and what can still go wrong?',
    answer: md(
      'In the safe subset, you cannot cause undefined behavior through ordinary operations: no out-of-bounds access, no null/reference dangling, no use of uninitialized values, no mutable aliasing that violates the model, and no data races. The compiler and standard library enforce these rules; safe APIs must be sound even if their implementation uses `unsafe`.',
      '',
      'Safety does **not** mean the program cannot: panic, abort, leak memory, deadlock, livelock, return a wrong answer, be slow, or read hostile input. A panic is a defined, controlled failure. Memory leaks are safe. `std::mem::forget` is safe.',
      '',
      '`unsafe` is a proof obligation, not a permission slip. Inside an `unsafe` block, the programmer must uphold contracts the compiler cannot check. If those contracts are violated, undefined behavior is possible. FFI and compiler/library bugs are also outside the safe guarantee.',
    ),
    cContrast:
      'C and C++ rely on the programmer to avoid undefined behavior at all times. Rust moves many of those obligations into compile-time checks, and some into runtime panics, but only inside the safe subset. Unsafe Rust still requires C-level reasoning about aliasing, initialization, and layout.',
    checklist: [
      'Is this claimed guarantee about safety, correctness, liveness, or performance?',
      'Does this safe API hide an unsafe implementation?',
      'What contract must an `unsafe` caller uphold?',
      'Could this be a panic rather than undefined behavior?',
    ],
    followUps: [
      'Why is a memory leak allowed in safe Rust?',
      'What makes an `unsafe` abstraction sound?',
    ],
    references: [
      { label: 'Rust Book: unsafe Rust', url: 'https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html' },
      { label: 'Rustonomicon', url: 'https://doc.rust-lang.org/nomicon/' },
    ],
    tags: ['unsafe', 'semantics', 'ub', 'soundness'],
    difficulty: 2,
    minutes: 8,
  },
  {
    id: 'shared-source-is-not-the-build',
    phase: 0,
    track: 'shared',
    type: 'reading',
    title: 'Which build inputs change a program when the source looks correct?',
    question:
      'A file looks correct, yet the program fails only in one build. What information lives outside the source text, and what should you inspect first?',
    answer: md(
      'A program is the product of preprocessing, compilation, linking, optimization, and a runtime environment. The source alone does not tell you which macros were defined, which headers or crates were selected, which compiler flags were used, which symbols were linked, which ABI was assumed, or which dependency version won resolution.',
      '',
      'Read the **build graph** before the code: compiler and version, standard/edition, optimization level, defines/features, target triple, include paths or crate graph, linked libraries, and generated files. Then compare a failing build with a known-good build.',
      '',
      'C++ adds ODR, header-order, and ABI hazards. Rust adds `cfg`, feature unification, dependency resolution, build scripts, and proc macros. Both can hide behavior in generated code or stale artifacts.',
    ),
    cContrast:
      'C programmers already know that a header can change a struct layout and that a linker error is not a compiler error. C++ and Rust expand the number of inputs: templates/generics, features, name mangling, and dependency graphs all become part of the build.',
    checklist: [
      'Is the failure at compile, link, load, or run time?',
      'Which flags, features, or target differ from the working build?',
      'Is the artifact stale?',
      'Could two dependencies have changed the selected ABI or version?',
    ],
    followUps: [
      'How would you make this build reproducible?',
      'What is the difference between a compile-time and link-time failure here?',
    ],
    tags: ['build', 'linking', 'tooling', 'review'],
    difficulty: 1,
    minutes: 6,
  },

  {
    id: 'cpp-odr',
    phase: 1,
    track: 'cpp',
    type: 'concept',
    title: 'What does the C++ One Definition Rule require across translation units?',
    question:
      'C++ headers are textually included into many translation units. What does the One Definition Rule (ODR) permit, why is `inline` special, and why do violations sometimes go undiagnosed?',
    answer: md(
      'Each translation unit is compiled separately. The ODR says that certain entities—functions, variables, class definitions, templates—must have exactly one definition across the whole program, while declarations may repeat. Class definitions and templates are usually placed in headers because every translation unit that uses them needs the complete definition.',
      '',
      'A normal function defined in a header would produce a definition in every translation unit and collide at link time. `inline` permits multiple identical definitions across translation units; the linker keeps one. `inline` is about linkage and ODR, not a command to inline the call. Templates and `constexpr` functions have related rules.',
      '',
      'ODR violations are allowed to be undiagnosed. If two translation units see different class layouts, different macro-dependent definitions, or different inline function bodies, the resulting program is ill-formed with no required diagnostic. This is why configuration macros and ABI boundaries are dangerous.',
    ),
    cContrast:
      'C has multiple declarations and definitions too, but C++ adds classes, templates, inline functions, and name mangling. A C `static` function gives each translation unit a private copy; C++ ODR concerns are usually about keeping one shared definition while allowing many declarations.',
    checklist: [
      'Is this a declaration or a definition?',
      'Does every translation unit see the same definition and configuration?',
      'Is a header-only definition marked inline or templated?',
      'Could an ABI or macro difference make two TUs disagree?',
    ],
    followUps: [
      'Why can a class definition appear in a header but a non-inline function definition usually cannot?',
      'What makes an ODR violation so hard to debug?',
    ],
    references: [
      { label: 'cppreference: ODR', url: 'https://en.cppreference.com/w/cpp/language/definition' },
      { label: 'C++ Core Guidelines: ODR', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-odr' },
    ],
    tags: ['odr', 'compilation', 'linking', 'abi'],
    difficulty: 2,
    minutes: 8,
  },
  {
    id: 'cpp-name-mangling',
    phase: 1,
    track: 'cpp',
    type: 'concept',
    title: 'How does C++ name mangling encode namespaces, overloads, and parameter types?',
    question:
      'C++ supports namespaces, overloading, and templates. What does the compiler put in the object file, and why is `extern "C"` the usual interoperability escape hatch?',
    answer: md(
      'C++ source names are not necessarily the symbol names in the object file. The compiler mangles names to encode namespaces, parameter types, templates, and other overload information. That is how two functions called `read` can coexist, and why a C linker cannot simply find `read` if the C++ symbol is `_Z4readi`.',
      '',
      'Mangling is part of the compiler’s ABI, not the C++ source language standard. Different compilers or versions may use different schemes. C symbols are much simpler and more stable, which is why `extern "C"` turns off C++ mangling for a declaration/definition.',
      '',
      'An interop boundary needs more than matching names: calling convention, struct layout, alignment, ownership, exceptions, and allocator compatibility must also agree. That is why real C++/C APIs use opaque handles and C-style functions.',
    ),
    cContrast:
      'C has one namespace and no overloading, so the source name often maps directly to the symbol. C++ encodes type and scope into the symbol, enabling overloading but making cross-language calls depend on a stable ABI boundary.',
    checklist: [
      'Is the symbol actually exported?',
      'Does the header use the correct linkage specification?',
      'Are struct layout and calling convention compatible?',
      'Who allocates and frees across the boundary?',
    ],
    followUps: [
      'Why is the C ABI often called the lingua franca of FFI?',
      'What can still go wrong even with `extern "C"`?',
    ],
    references: [
      { label: 'cppreference: language linkage', url: 'https://en.cppreference.com/w/cpp/language/language_linkage' },
      { label: 'Itanium C++ ABI', url: 'https://itanium-cxx-abi.github.io/cxx-abi/abi.html' },
    ],
    tags: ['abi', 'linking', 'ffi', 'tooling'],
    difficulty: 2,
    minutes: 8,
  },
  {
    id: 'rust-crates-modules',
    phase: 1,
    track: 'rust',
    type: 'concept',
    title: 'How do Rust modules, crates, and Cargo packages expose code to other files?',
    question:
      'Rust has no preprocessor and no header files. How does code in one file see code in another, and what is the difference between a module, a crate, and a package?',
    answer: md(
      'Rust items are organized into modules declared in source. `mod` brings a module into the crate tree; `pub` controls visibility; `use` creates a local path alias. There is no textual inclusion and no include guard.',
      '',
      'A **crate** is a compilation unit and the unit of code distribution. A **package** is a Cargo project containing one or more crates plus metadata. Cargo resolves dependencies between packages and passes the resulting crate graph to `rustc`. Imported crates expose compiled metadata and public items, not raw source headers.',
      '',
      'This removes header/source duplication and include-order bugs. It does not remove the need to think about public API, feature flags, crate versions, or ABI. Visibility is part of API design.',
    ),
    cContrast:
      'C includes text before compilation and relies on declarations in headers plus the linker for definitions. Rust resolves modules and crate metadata before code generation, so the compiler has a structured view of the whole crate graph.',
    checklist: [
      'Is this item public intentionally?',
      'Is the dependency a crate, a module, or a re-export?',
      'Does a feature flag change the public API?',
      'Is the crate graph bringing in duplicate major versions?',
    ],
    followUps: [
      'What is the difference between `pub`, `pub(crate)`, and private visibility?',
      'Why can Rust compile a generic function from a dependency without its source?',
    ],
    references: [
      { label: 'Rust Book: packages, crates, modules', url: 'https://doc.rust-lang.org/book/ch07-00-managing-growing-projects-with-packages-crates-and-modules.html' },
      { label: 'Cargo Book', url: 'https://doc.rust-lang.org/cargo/' },
    ],
    tags: ['modules', 'crates', 'cargo', 'build'],
    difficulty: 1,
    minutes: 7,
  },
  {
    id: 'rust-monomorphization',
    phase: 1,
    track: 'rust',
    type: 'concept',
    title: 'How does Rust monomorphization compile generic functions without headers?',
    question:
      'C++ templates usually need their definitions in headers because each translation unit instantiates them. How can a Rust crate expose a generic function from compiled code?',
    answer: md(
      'Rust checks a generic function once against its trait bounds, then stores enough metadata for downstream crates to instantiate it for concrete types. The downstream compiler generates specialized machine code for each used type. This is monomorphization, similar in spirit to C++ template instantiation.',
      '',
      'Because Rust’s metadata is structured, the compiler does not need the original header text. The generic body must still be available in the crate metadata for monomorphization. A trait object (`dyn Trait`) takes the opposite approach: one compiled function and a runtime vtable.',
      '',
      'The trade-off is familiar: monomorphization can produce fast, specialized code but increases compile time and binary size. Dynamic dispatch reduces code duplication but adds indirection and may inhibit inlining.',
    ),
    cContrast:
      'C++ templates are instantiated from definitions visible in the translation unit, usually via headers. Rust packages generic code in crate metadata and lets the downstream compiler instantiate it. Both are forms of static dispatch; C has no direct equivalent except macros and `void *` plus function pointers.',
    checklist: [
      'Is this generic code monomorphized or dispatched dynamically?',
      'Does the API need `Sized`?',
      'How much code bloat does this abstraction create?',
      'Are trait bounds part of the public contract?',
    ],
    followUps: [
      'When would `dyn Trait` be a better choice than a generic parameter?',
      'Why can too many generic instantiations hurt build time?',
    ],
    references: [
      { label: 'Rust Reference: generic parameters', url: 'https://doc.rust-lang.org/reference/items/generics.html' },
      { label: 'Rust Book: generic types', url: 'https://doc.rust-lang.org/book/ch10-01-syntax.html' },
    ],
    tags: ['generics', 'monomorphization', 'crates', 'performance'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'shared-abi',
    phase: 1,
    track: 'shared',
    type: 'concept',
    title: 'Which calling convention, layout, and symbol rules define a C ABI boundary?',
    question:
      'Two programs can agree on a function’s name and still fail to call each other. What does an ABI define, and why do C++ and Rust expose C-style interfaces for FFI?',
    answer: md(
      'An ABI (application binary interface) is the machine-level contract between caller and callee: symbol naming, calling convention, argument passing, return values, struct layout and alignment, register usage, exception/unwind rules, and often ownership and allocator conventions.',
      '',
      'C has a relatively small, stable ABI on each platform. C++ ABIs vary by compiler and standard library; features such as name mangling, exceptions, templates, and standard-library types are not portable across compilers. Rust does not have a stable general ABI and may reorder fields; `repr(C)` and `extern "C"` opt into C-compatible layout/calling conventions, but ownership and panics still need explicit rules.',
    ),
    cContrast:
      'C’s ABI is the shared language of native libraries. C++ and Rust can call C easily by using `extern "C"` and C-compatible data. Crossing the boundary still requires deciding who allocates, who frees, whether errors are codes or exceptions/panics, and how opaque data is represented.',
    checklist: [
      'Are types layout-compatible on both sides?',
      'Who owns each allocation?',
      'Can an exception or panic cross the boundary?',
      'Is the ABI stable across target platforms?',
    ],
    followUps: [
      'Why should a C++ or Rust library usually expose an opaque handle rather than its native object?',
      'What is the danger of passing a Rust `Vec` across an FFI boundary as raw parts?',
    ],
    references: [
      { label: 'Rust Nomicon: FFI', url: 'https://doc.rust-lang.org/nomicon/ffi.html' },
      { label: 'C++ Core Guidelines: C-style interfaces', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-cplegal' },
    ],
    tags: ['abi', 'ffi', 'linking', 'layout'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'cpp-static-init',
    phase: 1,
    track: 'cpp',
    type: 'concept',
    title: 'How does the static initialization order fiasco affect C++ globals?',
    question:
      'Two global objects in different translation units use each other during construction. What order are they initialized in, and how does Rust avoid the same trap?',
    answer: md(
      'Dynamic initialization of non-local objects happens before `main`, but the relative order across translation units is unspecified. If one global’s constructor reads another global that has not been constructed yet, the result is undefined behavior—often zero-initialized data or a crash.',
      '',
      'Fixes include: avoid dynamic-initialized globals; use `constexpr` where possible; use function-local statics for construct-on-first-use; or use an explicit initialization function with a defined order. Function-local static initialization is thread-safe in C++11 and later.',
      '',
      'Rust statics must be initialized with constant expressions, so arbitrary runtime initialization is rejected. Runtime-initialized global state uses `OnceLock`, `LazyLock`, or a similar synchronization primitive, making initialization explicit and thread-safe.',
    ),
    cContrast:
      'C has no constructors, so global initialization is mostly static/zero initialization. C++ adds dynamic initialization and the cross-translation-unit ordering problem. Rust makes the problem visible in the type system by separating const statics from lazily initialized state.',
    checklist: [
      'Does this global have a dynamic constructor?',
      'Does it depend on another translation unit’s global?',
      'Can initialization be deferred or made constexpr?',
      'Is concurrent first access possible?',
    ],
    followUps: [
      'Why are function-local statics usually safer than namespace-scope globals?',
      'What is the cost of `OnceLock` on the fast path?',
    ],
    references: [
      { label: 'cppreference: static initialization', url: 'https://en.cppreference.com/w/cpp/language/initialization#Static_initialization' },
      { label: 'std::sync::OnceLock', url: 'https://doc.rust-lang.org/std/sync/struct.OnceLock.html' },
    ],
    tags: ['initialization', 'lifetimes', 'build', 'concurrency'],
    difficulty: 3,
    minutes: 8,
  },

  {
    id: 'cpp-value-categories',
    phase: 2,
    track: 'cpp',
    type: 'concept',
    title: 'How do value categories let `std::move` select a move constructor?',
    question:
      '`std::move(x)` produces an rvalue expression, but it performs no transfer itself. How do value categories, overload resolution, and move constructors produce a move—and what is a moved-from object?',
    answer: md(
      'A value category describes the expression, not the object: an lvalue names a persistent object; a prvalue is a temporary/initializer; an xvalue is an object that may be reused. `std::move` is essentially a cast to an rvalue reference. It enables overload resolution to select a move constructor or move assignment operator.',
      '',
      'The actual transfer happens inside that selected function. A move constructor typically steals pointers or handles and leaves the source in a valid but unspecified state. For a type without a move constructor, the rvalue may bind to a copy constructor instead; some types simply copy.',
      '',
      'Copy elision can remove even the move entirely. Do not rely on move side effects. After a move, destroy, assign to, or reset the source—do not assume its old value.',
    ),
    cContrast:
      'C has no constructors, destructors, or move semantics; copying bytes is the default and ownership is a convention. C++ distinguishes expression categories so types can transfer resources efficiently while still allowing copies. Rust moves by default and invalidates the source at compile time.',
    checklist: [
      'Is this expression an lvalue or an rvalue?',
      'Which constructor/assignment is actually selected?',
      'Can the moved-from state be observed or reused accidentally?',
      'Is elision making this move disappear?',
    ],
    followUps: [
      'Why is `std::move` on a `const` object usually a pessimization?',
      'What makes a moved-from object safe to destroy but not safe to read?',
    ],
    references: [
      { label: 'cppreference: value categories', url: 'https://en.cppreference.com/w/cpp/language/value_category' },
      { label: 'C++ Core Guidelines: move semantics', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-move' },
    ],
    tags: ['move', 'value-categories', 'lifetimes', 'performance'],
    difficulty: 3,
    minutes: 10,
  },
  {
    id: 'rust-move-copy',
    phase: 2,
    track: 'rust',
    type: 'concept',
    title: 'How do Rust moves and the `Copy` trait change use-after-move behavior?',
    question:
      'Rust often implements moves as a bitwise copy. Why doesn’t the original remain usable, and how do `Copy` and `Clone` change the story?',
    answer: md(
      'A move transfers ownership. The bits may be copied, but the compiler treats the source binding as no longer initialized, so it cannot be used or dropped again. This is what prevents double frees and use-after-transfer; it is a type-system rule, not a runtime flag.',
      '',
      '`Copy` is for types whose bitwise duplication is a valid independent copy (integers, booleans, shared references, simple aggregates). Copying a `Copy` type does not invalidate the source. `Clone` is an explicit operation that may allocate or run arbitrary code; it is not implicit.',
      '',
      'A type implementing `Drop` cannot also implement `Copy`, because two owners would both run cleanup. Moving into a function, returning, or assigning transfers the cleanup responsibility.',
    ),
    cContrast:
      'C copies bytes implicitly and leaves both objects usable; ownership is entirely by convention. C++ tries to preserve source validity after a move, but the moved-from state is unspecified. Rust makes the source unusable at compile time, giving stronger static guarantees at the cost of adapting APIs to borrowing or cloning.',
    checklist: [
      'Is this type `Copy`, `Clone`, or move-only?',
      'Does this API need ownership, or would a borrow be enough?',
      'Is `clone()` hiding an unnecessary allocation?',
      'Can a moved-from value be observed through another path?',
    ],
    followUps: [
      'Why can’t a `Drop` type be `Copy`?',
      'When is cloning the right design choice rather than borrowing?',
    ],
    references: [
      { label: 'Rust Book: ownership and moves', url: 'https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html' },
      { label: 'std::marker::Copy', url: 'https://doc.rust-lang.org/std/marker/trait.Copy.html' },
    ],
    tags: ['ownership', 'move', 'copy', 'lifetimes'],
    difficulty: 2,
    minutes: 8,
  },
  {
    id: 'rust-borrowing',
    phase: 2,
    track: 'rust',
    type: 'concept',
    title: 'How do Rust shared and mutable references enforce aliasing XOR mutation?',
    question:
      'Rust allows many shared references or one mutable reference, but not both at the same time. What class of bugs does this rule prevent, and what does interior mutability change?',
    answer: md(
      'The rule is “aliasing XOR mutation”: at any point, a value has either any number of shared (`&T`) references or exactly one mutable (`&mut T`) reference. This prevents an iterator or view from observing a collection while it is reallocated, and it prevents unsynchronized mutation through multiple paths.',
      '',
      'The rule is checked at compile time and is about reachable aliases, not just variable names. Returning a reference extends the borrow; storing it in a struct makes the lifetime part of the type. The borrow checker is conservative, so some valid programs need restructuring.',
      '',
      'Interior mutability (`Cell`, `RefCell`, `Mutex`, atomics) moves the aliasing check to runtime or synchronization. `RefCell` can panic on a conflicting borrow; `Mutex` blocks and provides cross-thread safety. It does not make data races safe by itself.',
    ),
    cContrast:
      'C and C++ allow aliasing freely; the programmer must prove that mutation does not invalidate another access. Rust turns that proof into a compile-time requirement. C++ iterator invalidation and data races are runtime/undefined-behavior problems; Rust often rejects the corresponding code statically.',
    checklist: [
      'Is this reference shared or exclusive?',
      'How long does the borrow live?',
      'Does interior mutability move a compile-time check to runtime?',
      'Could this alias a container that may reallocate?',
    ],
    followUps: [
      'Why is `RefCell` not a way to bypass the borrow checker entirely?',
      'How does `Mutex` differ from `RefCell` in what it guarantees?',
    ],
    references: [
      { label: 'Rust Book: references and borrowing', url: 'https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html' },
      { label: 'std::cell', url: 'https://doc.rust-lang.org/std/cell/' },
    ],
    tags: ['borrowing', 'aliasing', 'ownership', 'interior-mutability'],
    difficulty: 2,
    minutes: 9,
  },
  {
    id: 'shared-views-dangle',
    phase: 2,
    track: 'shared',
    type: 'concept',
    title: 'How do C++ `string_view` and Rust `&str` track borrow lifetimes?',
    question:
      'Both are non-owning views into text. Why is a dangling `std::string_view` undefined behavior, while safe Rust generally rejects a dangling `&str`? What should you check in an API that stores one?',
    answer: md(
      'A view holds a pointer and a length; it does not own the characters. If the owner is destroyed, moved, reallocated, or mutated in a way that invalidates the range, the view becomes dangling. In C++, using it is undefined behavior with no lifetime tracking.',
      '',
      'In Rust, a `&str` carries a lifetime that the borrow checker ties to the owner. Safe code cannot keep the view beyond the owner’s borrow. A struct that stores a view must carry a lifetime parameter; returning a view of a local is rejected. Self-referential types, async state, and `unsafe` are places where the proof becomes harder.',
      '',
      'Review both APIs for: Does the function retain the view? How long is the owner guaranteed to live? Can the owner be mutated or reallocated? Is the text guaranteed to be NUL-terminated? Is length included?',
    ),
    cContrast:
      'C strings are pointers without explicit length; C++ `string_view` adds length but no lifetime. Rust `&str` adds length and a compile-time lifetime. None of them own the storage; only Rust statically prevents many dangling uses in safe code.',
    checklist: [
      'Does the API store or return a non-owning view?',
      'What keeps the backing storage alive and stable?',
      'Can the backing storage grow and reallocate?',
      'Is the Unicode/byte validity contract explicit?',
    ],
    followUps: [
      'When should an API take `std::string_view` versus `const std::string&`?',
      'When should a Rust API take `&str` versus `String`?',
    ],
    references: [
      { label: 'cppreference: string_view', url: 'https://en.cppreference.com/w/cpp/string/basic_string_view' },
      { label: 'Rust Book: slices', url: 'https://doc.rust-lang.org/book/ch04-03-slices.html' },
    ],
    tags: ['lifetimes', 'views', 'borrowing', 'review'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'cpp-initialization-traps',
    phase: 2,
    track: 'cpp',
    type: 'concept',
    title: 'How do `T x;` and `T x{};` differ for scalars and class members?',
    question:
      'C++ has default-, value-, zero-, direct-, copy-, and aggregate initialization. Why can `T x;` leave a scalar uninitialized while `T x{};` does not, and what happens inside a class?',
    answer: md(
      'For a class type, `T x;` calls a default constructor if one is available; that constructor may leave members uninitialized. For a scalar, `T x;` performs no initialization. `T x{};` value-initializes: scalars become zero and class types are constructed from `{}`. `new T;` and `new T();` differ in the same way.',
      '',
      'Members are initialized in declaration order, not initializer-list order. A member not mentioned in the constructor’s initializer list is default-initialized (often uninitialized for scalars). References and const members must be initialized. In-class member initializers help make the default state safe.',
      '',
      'Brace initialization also rejects narrowing conversions, but it can interact with initializer-list constructors and aggregate rules. The “most vexing parse” is a declaration ambiguity, not an initialization semantic. Prefer explicit initialization and the Rule of Zero.',
    ),
    cContrast:
      'C has automatic variables with indeterminate values and explicit `{0}` initialization. C++ adds constructors, member initializers, and multiple initialization forms. Rust’s safe subset does not allow reading an uninitialized value at all; `MaybeUninit` is the explicit unsafe tool for uninitialized storage.',
    checklist: [
      'Is every scalar member initialized?',
      'Does the constructor initialize members in declaration order?',
      'Is this brace initialization selecting the intended constructor?',
      'Is an uninitialized buffer hidden behind a safe API?',
    ],
    followUps: [
      'What is the most vexing parse?',
      'Why does member initialization order follow declaration order?',
    ],
    references: [
      { label: 'cppreference: initialization', url: 'https://en.cppreference.com/w/cpp/language/initialization' },
      { label: 'C++ Core Guidelines: initialization', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-init' },
    ],
    tags: ['initialization', 'lifetimes', 'types'],
    difficulty: 2,
    minutes: 8,
  },
  {
    id: 'cpp-rule-of-five',
    phase: 2,
    track: 'cpp',
    type: 'contrast',
    title: 'Which special member functions does declaring a C++ destructor suppress or require?',
    question:
      'A class with a raw resource adds a destructor. Why should it often also declare or delete copy/move operations, and what does the Rule of Zero avoid?',
    answer: md(
      'If a class owns a resource, its destructor must release it, its copy operations must duplicate it safely, and its move operations must transfer it without leaving two owners. A user-declared destructor suppresses implicit move operations, so copies may be selected silently. A shallow default copy of an owning pointer leads to double-free.',
      '',
      'The Rule of Three says: if you need a custom destructor, copy constructor, or copy assignment, you probably need all three. Modern C++ adds move construction and move assignment, giving the Rule of Five. The Rule of Zero says: prefer members that manage their own resources (`std::vector`, `std::string`, `unique_ptr`) so your type needs none of these operations.',
      '',
      'Move operations should leave the source valid and should usually be `noexcept`, because containers may use moves during reallocation only when they cannot throw. Copy-and-swap is one way to provide strong exception safety for assignment.',
    ),
    cContrast:
      'C has no copy/move constructors or destructors; struct copies are bitwise and resource ownership is convention. C++ ties special-member generation to resource management. Rust moves fields and runs `Drop`; it has no implicit deep copy, and explicit `Clone` is required.',
    checklist: [
      'Does this type directly own a resource?',
      'Are copy and move operations consistent with that ownership?',
      'Is a move operation accidentally copying?',
      'Could a shallow copy cause double-free?',
    ],
    followUps: [
      'What does “Rule of Zero” mean in practice?',
      'Why should move constructors often be `noexcept`?',
    ],
    references: [
      { label: 'C++ Core Guidelines: special members', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-zero' },
      { label: 'cppreference: rule of three/five/zero', url: 'https://en.cppreference.com/w/cpp/language/rule_of_three' },
    ],
    tags: ['raii', 'copy', 'move', 'api-design'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'rust-lifetimes',
    phase: 2,
    track: 'rust',
    type: 'concept',
    title: 'How do lifetime parameters like `\'a` constrain Rust references?',
    question:
      'Lifetimes look like runtime bookkeeping, but they are a compile-time constraint. What do they describe, when are they erased, and why can a struct need a lifetime parameter?',
    answer: md(
      'A lifetime is a generic parameter describing how long a borrow is valid. It is used by the borrow checker to prove that references do not outlive their referents. It has no runtime representation and does not keep anything alive.',
      '',
      'A struct that stores a reference must declare a lifetime, because the struct’s validity depends on data it does not own. Functions can often elide lifetimes, but the underlying relationships still exist. `\'static` means the reference can live for the whole program; it does not mean the value is immortal or heap-allocated.',
      '',
      'Lifetime checking is not the same as ownership. An owner such as `String` or `Vec` has a runtime lifetime ending at `Drop`; references into it are constrained by borrows. Async code can extend the apparent lifetime of borrows across `.await` points, which is why some borrows need restructuring.',
    ),
    cContrast:
      'C and C++ have no compile-time lifetime relationship in the type system. Rust makes the relationship explicit where the compiler cannot infer it. This is not garbage collection and does not add runtime checks.',
    checklist: [
      'Does this type borrow data or own it?',
      'What is the actual owner keeping the data alive?',
      'Is a borrow held across an await or stored in a long-lived structure?',
      'Is `\'static` being confused with “lives forever at runtime”?',
    ],
    followUps: [
      'Why can’t a function return a reference to a local variable?',
      'What is lifetime elision actually eliding?',
    ],
    references: [
      { label: 'Rust Book: valid references', url: 'https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html' },
      { label: 'Rust Reference: lifetime elision', url: 'https://doc.rust-lang.org/reference/lifetime-elision.html' },
    ],
    tags: ['lifetimes', 'borrowing', 'types'],
    difficulty: 3,
    minutes: 10,
  },
  {
    id: 'shared-ownership-cycles',
    phase: 2,
    track: 'shared',
    type: 'concept',
    title: 'How do `shared_ptr`, `Rc`, and `Weak` create or break reference cycles?',
    question:
      'Reference counting is used by both C++ `shared_ptr` and Rust `Rc`/`Arc`. Why can a cycle keep memory alive forever, and what is the standard way to break it?',
    answer: md(
      'A strong reference count reaches zero only when every strong owner is gone. If A owns B and B owns A through strong references, each keeps the other’s count above zero even when no outside code can reach either object. The memory is leaked logically, though the runtime may still be alive.',
      '',
      'The standard fix is to make one edge weak: `std::weak_ptr` or Rust `Weak`. A weak reference observes without owning; it must be upgraded to a strong reference before use and can fail if the object is gone. The ownership graph should be a DAG of strong edges, with back-edges weak.',
      '',
      'Also remember that `shared_ptr`/`Arc` make the control block thread-safe, not the pointee. Concurrent mutation still needs synchronization. Prefer unique ownership (`unique_ptr`/`Box`) unless sharing is genuinely required.',
    ),
    cContrast:
      'C manual memory management can leak cycles too, but there is no automatic reference count to observe. C++ and Rust add ownership tools without garbage collection; cycles are a design problem, not something the destructor can solve automatically.',
    checklist: [
      'Is sharing actually required?',
      'Which edge in the ownership graph is the back-edge?',
      'Can this weak reference fail to upgrade?',
      'Is the pointee also synchronized?',
    ],
    followUps: [
      'Why is `Arc<Mutex<T>>` not a license to share arbitrary mutable state?',
      'When is a `Weak` reference the wrong choice?',
    ],
    references: [
      { label: 'cppreference: shared_ptr', url: 'https://en.cppreference.com/w/cpp/memory/shared_ptr' },
      { label: 'std::rc::Weak', url: 'https://doc.rust-lang.org/std/rc/struct.Weak.html' },
    ],
    tags: ['ownership', 'raii', 'memory', 'api-design'],
    difficulty: 2,
    minutes: 8,
  },

  {
    id: 'cpp-virtual-dispatch',
    phase: 3,
    track: 'cpp',
    type: 'concept',
    title: 'How do virtual functions and vtables dispatch overrides through `Base*`?',
    question:
      'A virtual function lets a base-class pointer call a derived implementation. What does the object and vtable look like conceptually, why does the base need a virtual destructor, and what is object slicing?',
    answer: md(
      'A polymorphic object typically stores a pointer to a vtable. A virtual call loads the function pointer for the dynamic type; this enables runtime dispatch through a base reference/pointer. It also usually prevents inlining unless the compiler can devirtualize.',
      '',
      'Deleting a derived object through a base pointer requires a virtual destructor so the derived destructor runs. Without it, behavior is undefined. Object slicing happens when a derived object is copied into a base object by value: only the base subobject is copied, and virtual calls see the base type.',
      '',
      'Virtual dispatch is not the same as multiple inheritance complexity, but multiple inheritance can add pointer adjustment and ambiguous bases. Prefer composition and value semantics unless runtime polymorphism is required. Rust models closed alternatives with enums and open extension with trait objects instead of class inheritance.',
    ),
    cContrast:
      'C implements runtime polymorphism manually with function-pointer tables inside structs. C++ virtual functions automate the layout and dispatch, with ABI and lifetime rules. Rust uses trait objects (fat pointers to data + vtable) or enums for closed sets.',
    checklist: [
      'Is this polymorphism needed at runtime?',
      'Is the base destructor virtual?',
      'Could a by-value copy slice the object?',
      'Is the vtable pointer/object layout part of a boundary?',
    ],
    followUps: [
      'Why is calling a virtual function in a constructor or destructor surprising?',
      'When would an enum be better than a class hierarchy in C++?',
    ],
    references: [
      { label: 'cppreference: virtual functions', url: 'https://en.cppreference.com/w/cpp/language/virtual' },
      { label: 'C++ Core Guidelines: polymorphism', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-class' },
    ],
    tags: ['inheritance', 'dispatch', 'types', 'abi'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'rust-trait-objects',
    phase: 3,
    track: 'rust',
    type: 'concept',
    title: 'How do generic `T: Trait` and `dyn Trait` differ in monomorphization and dispatch?',
    question:
      'Both can call trait methods, but they make different trade-offs. What changes in dispatch, code size, type information, and object safety?',
    answer: md(
      'A generic parameter is monomorphized: the compiler generates a specialized implementation for each concrete type. Calls can inline, the concrete type is known statically, and the API propagates the type. This can increase compile time and binary size.',
      '',
      '`dyn Trait` erases the concrete type behind a fat pointer (data pointer + vtable pointer). Calls are indirect, code is shared, and heterogeneous collections are possible. The trade-off is indirection and limitations from object safety: methods that return `Self`, use generic parameters, or require `Sized` generally cannot be called on a trait object.',
      '',
      'Use generics when the concrete type should remain visible and performance is critical. Use trait objects when you need runtime polymorphism or heterogeneous collections. Enums are often better for a closed set of variants because matching is exhaustive and avoids allocation.',
    ),
    cContrast:
      'Generic Rust is close to C++ templates and CRTP; `dyn Trait` is close to a vtable or a C struct of function pointers. C++ templates also monomorphize but have different constraints and diagnostics. Rust makes object safety explicit.',
    checklist: [
      'Is the concrete type known at compile time?',
      'Do you need a heterogeneous collection?',
      'Is the trait object-safe?',
      'Is the extra indirection worth avoiding monomorphization?',
    ],
    followUps: [
      'Why can a method returning `Self` prevent a trait from being object-safe?',
      'How does `Box<dyn Trait>` compare to `&dyn Trait`?',
    ],
    references: [
      { label: 'Rust Book: trait objects', url: 'https://doc.rust-lang.org/book/ch17-02-trait-objects.html' },
      { label: 'Rust Reference: object safety', url: 'https://doc.rust-lang.org/reference/items/traits.html#object-safety' },
    ],
    tags: ['traits', 'dispatch', 'generics', 'performance'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'cpp-exception-safety',
    phase: 3,
    track: 'cpp',
    type: 'concept',
    title: 'How do the basic, strong, and no-throw exception-safety guarantees differ?',
    question:
      '“Exception safe” is not one promise. What are the basic, strong, and no-throw guarantees, and why does `noexcept` affect move semantics and container behavior?',
    answer: md(
      'The **basic guarantee** means invariants hold and no resources leak after an exception; the object remains usable but its value may change. The **strong guarantee** means an operation either succeeds or leaves the object unchanged (commit-or-rollback). **No-throw** means the operation cannot throw; destructors and swap operations generally need this.',
      '',
      'RAII is the foundation: local objects clean up during unwinding. But cleanup alone is not enough—a container operation that has already modified half its elements must restore invariants. Copy-and-swap is a common way to get the strong guarantee for assignment.',
      '',
      '`noexcept` is a promise. If a `noexcept` function throws, `std::terminate` is called. Library containers may prefer move construction during reallocation only if the move is `noexcept`; otherwise they copy to preserve the strong guarantee. Destructors should not throw, especially during unwinding.',
    ),
    cContrast:
      'C has no exceptions; error handling is return codes/`errno`/`longjmp`, and cleanup is manual. C++ exceptions make unwinding automatic but require exception-safety reasoning. Rust avoids exceptions in normal APIs, using `Result`; panic unwinding is not a general error channel.',
    checklist: [
      'What is the guarantee on each public operation?',
      'Can partially modified state be restored?',
      'Are destructors and moves `noexcept`?',
      'Does a callback or allocation throw through this boundary?',
    ],
    followUps: [
      'Why can a throwing destructor be catastrophic during unwinding?',
      'How does copy-and-swap provide the strong guarantee?',
    ],
    references: [
      { label: 'C++ Core Guidelines: exception safety', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-errors' },
      { label: 'cppreference: noexcept', url: 'https://en.cppreference.com/w/cpp/language/noexcept_spec' },
    ],
    tags: ['exceptions', 'errors', 'raii', 'api-design'],
    difficulty: 3,
    minutes: 10,
  },
  {
    id: 'rust-result-panic',
    phase: 3,
    track: 'rust',
    type: 'concept',
    title: 'How do `Result`, `?`, `panic!`, and `unwrap` split recoverable errors from bugs?',
    question:
      '`Result` and `panic!` both represent failure. Which failures belong in the type system, which are bugs, and what changes under `panic = "abort"` or across FFI?',
    answer: md(
      'Use `Result` for failures a caller can reasonably handle: missing files, invalid input, network errors, parse errors, capacity limits. Use panics for violated invariants or programmer bugs, such as an out-of-bounds index on a slice that should have been checked or an impossible state.',
      '',
      'Libraries should generally avoid panicking on ordinary input; they should expose errors. `?` propagates a `Result` while converting error types via `From`. Error enums/structs make failure modes explicit and composable. `Option` is for absence, not for an error with a reason.',
      '',
      '`panic = "abort"` changes unwinding behavior but not the logical distinction. A panic must not cross an FFI boundary; catch it deliberately or abort. Panics in destructors are especially dangerous. Async runtimes may turn a panic into a task failure or abort depending on configuration.',
    ),
    cContrast:
      'C uses return codes, sentinel values, and `errno`, which are easy to ignore. C++ uses exceptions or error types such as `std::expected`. Rust makes the success/failure split part of the return type, so ignoring a `Result` triggers a warning and `?` makes propagation explicit.',
    checklist: [
      'Can the caller recover from this failure?',
      'Is the error type meaningful and compositional?',
      'Could this panic cross an FFI or task boundary?',
      'Is `Option` being used where an error reason is needed?',
    ],
    followUps: [
      'What is the difference between a panic and an abort?',
      'Why is `unwrap()` sometimes acceptable in tests but dangerous in libraries?',
    ],
    references: [
      { label: 'Rust Book: recoverable errors', url: 'https://doc.rust-lang.org/book/ch09-00-error-handling.html' },
      { label: 'Rust Book: unrecoverable errors', url: 'https://doc.rust-lang.org/book/ch09-01-unrecoverable-errors-with-panic.html' },
    ],
    tags: ['errors', 'panic', 'api-design', 'ffi'],
    difficulty: 2,
    minutes: 8,
  },
  {
    id: 'cpp-smart-pointer-api',
    phase: 3,
    track: 'cpp',
    type: 'concept',
    title: 'How do `unique_ptr`, `shared_ptr`, `T*`, and `T&` express ownership in APIs?',
    question:
      '`unique_ptr` and `shared_ptr` both own memory, but they express very different designs. What should a function parameter look like when it only observes an object, and when is sharing justified?',
    answer: md(
      '`unique_ptr<T>` expresses exclusive ownership and is move-only. It is the default owning pointer. Pass it by value when the function takes ownership; pass `T&` or `const T&` when it only uses the object; pass `T*` only when null is meaningful and non-owning is documented.',
      '',
      '`shared_ptr<T>` expresses shared lifetime via a reference-counted control block. It is justified when multiple independent owners genuinely need to keep an object alive. It is not a default replacement for references, and it is not automatically thread-safe for the pointee. Use `weak_ptr` to break cycles or observe without extending lifetime.',
      '',
      'Avoid constructing multiple `shared_ptr`s from the same raw pointer; use `make_shared`/`enable_shared_from_this` as appropriate. Smart pointers solve ownership, not aliasing, lifetime, or concurrency by themselves.',
    ),
    cContrast:
      'C passes raw pointers and documents ownership in comments. C++ can encode ownership in the type. Rust encodes unique ownership with `Box`, shared ownership with `Rc`/`Arc`, and non-owning access with references. The API shape makes the caller’s responsibility visible.',
    checklist: [
      'Does this function need ownership or just access?',
      'Is null a meaningful state?',
      'Is sharing genuinely required?',
      'Could a cycle or duplicate control block occur?',
    ],
    followUps: [
      'Why is `shared_ptr` usually a poor default function parameter?',
      'How do `weak_ptr` and `Weak` differ from raw pointers?',
    ],
    references: [
      { label: 'C++ Core Guidelines: smart pointers', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-smartptrparam' },
      { label: 'cppreference: unique_ptr', url: 'https://en.cppreference.com/w/cpp/memory/unique_ptr' },
    ],
    tags: ['ownership', 'api-design', 'raii', 'memory'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'rust-enums-inheritance',
    phase: 3,
    track: 'rust',
    type: 'concept',
    title: 'How do Rust enums, variants, and `match` express closed state machines?',
    question:
      'A class hierarchy models alternatives through subclasses. How does a Rust enum model a closed set of variants, and when is a trait the better extension mechanism?',
    answer: md(
      'A Rust enum is a sum type: a value is exactly one of its variants, and variants can carry different data. `match` must handle every case, so adding a variant forces callers to revisit their logic. This is excellent for state machines, AST nodes, protocol messages, and command results.',
      '',
      'The trade-off is that the set is closed: downstream crates cannot add a variant without changing the enum and recompiling. Use a trait when extension by external code is required, or when behavior should be dispatched dynamically. Traits can also be implemented for types you control.',
      '',
      'C++ has `std::variant` for closed alternatives, but handling is less ergonomic and exhaustiveness is not enforced as strongly. C tagged unions are the low-level equivalent without type safety. With inheritance, adding a subclass does not force every switch/visitor to be updated.',
    ),
    cContrast:
      'C typically uses a tag plus a union, which is easy to misuse. C++ inheritance is open to new subclasses; a `variant` is closed. Rust enums make the closed alternative safe and exhaustive, while traits preserve open extension.',
    checklist: [
      'Is the set of alternatives closed or open?',
      'Does adding a variant need to force updates?',
      'Would dynamic dispatch or an enum simplify the design?',
      'Is the enum carrying a large payload that should be boxed?',
    ],
    followUps: [
      'When would a trait object be better than an enum?',
      'How does `match` improve review compared with a C switch?',
    ],
    references: [
      { label: 'Rust Book: enums', url: 'https://doc.rust-lang.org/book/ch06-00-enums.html' },
      { label: 'cppreference: std::variant', url: 'https://en.cppreference.com/w/cpp/utility/variant' },
    ],
    tags: ['enums', 'inheritance', 'types', 'dispatch'],
    difficulty: 2,
    minutes: 8,
  },
  {
    id: 'shared-iterator-invalidation',
    phase: 3,
    track: 'shared',
    type: 'reading',
    title: 'How do C++ container mutations invalidate iterators differently from Rust borrow checking?',
    question:
      'Modifying a container can invalidate iterators and references. How does C++ communicate those rules, and why does Rust often turn the same mistake into a compile error?',
    answer: md(
      'C++ containers document which operations invalidate iterators, pointers, and references. A `std::vector` growth invalidates all references to its elements; erasing invalidates at/after the erase point. Using an invalidated iterator is undefined behavior, and the compiler usually cannot detect it.',
      '',
      'Rust’s borrow checker prevents mutating a collection while an iterator or reference into it is live. This eliminates many invalidation bugs statically. Runtime-checked structures and interior mutability can still fail at runtime, and unsafe code can break the guarantee.',
      '',
      'When reading C++, look for mutation inside loops over the same container, references stored across a `push_back`, and iterators captured by callbacks. In Rust, look for unnecessary clones, `RefCell` runtime borrow conflicts, and unsafe abstractions that expose interior references.',
    ),
    cContrast:
      'C++ chooses maximum flexibility and documents invalidation. Rust chooses static safety and restricts simultaneous access. Neither makes all algorithms easy; Rust often pushes you toward indices, splitting borrows, or collecting into a new container.',
    checklist: [
      'Does a container operation reallocate or erase?',
      'Is a reference/iterator/view held across the mutation?',
      'Does a callback capture an iterator?',
      'Is interior mutability hiding a runtime borrow conflict?',
    ],
    followUps: [
      'Which `std::vector` operations invalidate references?',
      'How would you restructure this loop to satisfy the Rust borrow checker without cloning everything?',
    ],
    tags: ['iterators', 'borrowing', 'review', 'lifetimes'],
    difficulty: 2,
    minutes: 7,
  },
  {
    id: 'shared-nullability',
    phase: 3,
    track: 'shared',
    type: 'contrast',
    title: 'How do C `nullptr`, C++ `std::optional`, Rust `Option`, and references represent absence?',
    question:
      'C uses null pointers and sentinel values. C++ has `std::optional` and non-null references. Rust has `Option` and non-null references. What are the design and safety differences?',
    answer: md(
      'In C, a null pointer may mean absence or an error; nothing in the type distinguishes “required” from “optional.” Sentinels such as `-1` or a special string can collide with valid data. Every use needs a documented contract.',
      '',
      'C++ references are non-null by contract (forming a null reference is UB). `std::optional<T>` represents an inline optional value with explicit emptiness; it is not a pointer and doesn’t allocate by itself. Raw pointers can be null but carry no semantic meaning. `std::expected<T, E>` represents either a value or an error, useful when the reason matters.',
      '',
      'Rust `Option<T>` is an enum: `Some(T)` or `None`, handled with pattern matching or combinators. `&T` and `&mut T` are non-null. `Option<&T>` is often niche-optimized to a single pointer. Absence is explicit; `Option` is not an error with a reason—use `Result` for that.',
    ),
    cContrast:
      'C encodes optionality in conventions. C++ improves on null pointers with references and `optional`, but can still represent absence ambiguously. Rust makes absence a normal algebraic type and requires handling before use.',
    checklist: [
      'Does this API require a value or permit absence?',
      'Is absence different from an error?',
      'Is a null pointer being used as an error channel?',
      'Can the sentinel collide with valid data?',
    ],
    followUps: [
      'When should a C++ API take a pointer instead of a reference?',
      'Why is `Option<Result<T, E>>` usually a design smell?',
    ],
    tags: ['types', 'errors', 'api-design', 'nullability'],
    difficulty: 2,
    minutes: 7,
  },
  {
    id: 'cpp-operator-overloading',
    phase: 3,
    track: 'cpp',
    type: 'review',
    title: 'Which semantics should `operator+`, `operator==`, and `operator<` preserve?',
    question:
      'C++ lets user-defined types participate in arithmetic and comparison syntax. What invariants should an overload preserve, and how does Rust’s operator-trait model differ?',
    answer: md(
      'Operator overloading is valuable when it preserves the meaning users already expect: `+` combines values, `==` is an equivalence, `<` is a strict weak ordering, and `[]` accesses an element. It becomes a trap when it hides expensive work, allocates surprisingly, mutates through a “read-only” operator, or introduces implicit conversions.',
      '',
      'Provide overloads with coherent semantics and keep related operations consistent (`+=` with `+`, `==` with `!=`, ordering with `<=>`). Avoid conversion operators that make overload resolution unpredictable. Prefer named functions when the operation is not obvious.',
      '',
      'Rust allows operator overloading through traits such as `Add` and `PartialEq`. The set of overloadable operators is fixed, and orphan/coherence rules prevent unrelated crates from bolting operators onto foreign types. The result type can differ from the operands, so do not assume in-place behavior.',
    ),
    cContrast:
      'C has no operator overloading. C++ allows broad overloading with implicit conversions and ADL, which is powerful but hard to review. Rust restricts overloading to known traits with clearer coherence rules.',
    checklist: [
      'Does the operator preserve familiar semantics?',
      'Is the operation’s cost visible?',
      'Are conversions implicit and surprising?',
      'Do related operators stay consistent?',
    ],
    followUps: [
      'What makes `operator==` inconsistent with `operator!=`?',
      'Why can implicit conversion operators make overload resolution fragile?',
    ],
    tags: ['operator-overloading', 'api-design', 'review', 'types'],
    difficulty: 2,
    minutes: 7,
  },
];
