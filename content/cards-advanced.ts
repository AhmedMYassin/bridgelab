import type { Card } from '../src/types';
import { md } from './format';

export const advancedCards: Card[] = [
  {
    id: 'shared-templates-generics',
    phase: 4,
    track: 'shared',
    type: 'contrast',
    title: 'How do C++ templates and Rust generics differ in checking and monomorphization?',
    question:
      'Both languages generate specialized code for generic types. When are requirements checked, where must the definition live, and what does each language do about specialization?',
    answer: md(
      '**What is similar:** both usually monomorphize, generating separate machine code per concrete type. Both can inline through generic code and both can increase compile time and binary size. Both let a generic function call operations on a type without knowing that type at definition time.',
      '',
      '**C++ is checked at instantiation.** The template body is type-checked against the concrete types actually used. A misspelled member or missing operator is discovered only when the template is instantiated. The definition normally must be visible, so templates live in headers. C++ supports explicit/full specialization and partial specialization, which makes libraries powerful but can make overload resolution and ODR reasoning harder.',
      '',
      '**Rust is checked at definition against bounds.** A generic function must declare the traits it needs, so its body is checked once and callers know the contract. Definitions live in crate metadata, so downstream crates can instantiate them. Rust does not allow arbitrary specialization on stable; overlapping implementations are rejected to keep coherence. The errors are usually earlier and more local, though bounds make signatures more explicit.',
    ),
    cContrast:
      'C approximates generics with macros or `void *` plus function pointers, losing type information. C++ keeps templates late-checked and open to specialization. Rust keeps generics early-checked with explicit trait bounds and coherence. Conceptually both C++ and Rust choose static polymorphism and monomorphization, but enforce the contract at different times.',
    checklist: [
      'Where must this generic definition live?',
      'When is the type requirement checked?',
      'Is this relying on specialization or coherence rules?',
      'Does monomorphization explain the compile time or code size?',
    ],
    followUps: [
      'What does “duck typing at instantiation” mean in C++?',
      'Why does Rust usually report a bound error instead of an error inside the generic body?',
    ],
    references: [
      { label: 'cppreference: templates', url: 'https://en.cppreference.com/w/cpp/language/templates' },
      { label: 'Rust Book: generic data types', url: 'https://doc.rust-lang.org/book/ch10-01-syntax.html' },
    ],
    tags: ['templates', 'generics', 'monomorphization', 'compile-time'],
    difficulty: 3,
    minutes: 10,
  },
  {
    id: 'cpp-sfinae-concepts',
    phase: 4,
    track: 'cpp',
    type: 'concept',
    title: 'How do SFINAE and C++20 concepts constrain template overloads?',
    question:
      'Older C++ libraries constrain overloads with `enable_if` and detection tricks. Why does template substitution work that way, and how does a `requires` clause change the design and diagnostics?',
    answer: md(
      'When template arguments are substituted into a candidate signature, a failure in the immediate context removes that candidate instead of aborting compilation. That is SFINAE: substitution failure is not an error. Libraries exploited it to make an overload exist only when an expression is valid, often via `enable_if`, `decltype`, and detection idioms.',
      '',
      'SFINAE is fragile: the boundary of “immediate context” is subtle, the syntax is noisy, and errors often mention a wall of failed candidates rather than the missing capability. It also encourages unreadable template signatures that are hard for reviewers.',
      '',
      'Concepts name a set of requirements. A constrained template is checked and documented at its declaration, participates in overload ordering through subsumption, and produces a direct “constraint not satisfied” diagnostic. `requires` expressions can test whether an expression is valid. Concepts still check syntax/expressions, not semantic contracts such as “this comparator is a strict weak ordering.”',
    ),
    cContrast:
      'C has no overloading or generic constraints; invalid operations become compile errors when a macro is expanded or a function is written. C++ templates historically used substitution tricks to simulate constraints. Expressions with concepts make the requirement part of the interface.',
    checklist: [
      'Is this constraint a real syntactic requirement or a semantic contract?',
      'Would a named concept make the signature clearer?',
      'Is this SFINAE trick still necessary on the targeted standard?',
      'Does the diagnostic explain the missing capability?',
    ],
    followUps: [
      'What is subsumption between constrained overloads?',
      'What can a concept not express about a type?',
    ],
    references: [
      { label: 'cppreference: constraints and concepts', url: 'https://en.cppreference.com/w/cpp/language/constraints' },
      { label: 'cppreference: SFINAE', url: 'https://en.cppreference.com/w/cpp/language/sfinae' },
    ],
    tags: ['templates', 'concepts', 'generics', 'compile-time'],
    difficulty: 4,
    minutes: 11,
  },
  {
    id: 'rust-coherence-orphan',
    phase: 4,
    track: 'rust',
    type: 'concept',
    title: 'How do Rust’s coherence and orphan rules restrict `impl Display for Vec<T>`?',
    question:
      'Rust rejects `impl Display for Vec<T>` in your crate. What problem do coherence and the orphan rule prevent, and what are the legal ways to achieve the same design?',
    answer: md(
      'Coherence requires that for any type and trait, there is at most one applicable implementation. If any crate could implement any trait for any type, two upstream crates could add conflicting implementations and downstream code would become ambiguous or break without changing its own source.',
      '',
      'The orphan rule says an implementation is allowed only if either the trait or the type is local to the current crate (with `#[fundamental]` types and generic-parameter coverage nuances). So you may implement your trait for `Vec<T>` or `Display` for your own type, but not `Display` for `Vec<T>`.',
      '',
      'Legal designs: wrap the foreign type in a newtype (`struct Wrapper(Vec<T>)`) and implement the trait on it; implement a local extension trait for the foreign type; or contribute the implementation upstream. Newtypes also let you attach local semantics and invariants without changing the original type.',
    ),
    cContrast:
      'C++ allows adding overloads, specializations, and ADL-visible functions in the namespace associated with a type, which is open but can create ambiguities and ODR issues across libraries. Rust chooses global coherence and accepts that trait implementations are deliberately less open. C has no operator/trait implementation system.',
    checklist: [
      'Are both the trait and the type foreign?',
      'Would a newtype clarify the domain meaning?',
      'Could an extension trait isolate local operations?',
      'Does this need upstream support instead of a workaround?',
    ],
    followUps: [
      'Why does implementing a local trait for `Vec<T>` work?',
      'Does `Deref` let a crate bypass the orphan rule?',
    ],
    references: [
      { label: 'Rust Reference: coherence', url: 'https://doc.rust-lang.org/reference/items/implementations.html#trait-implementation-coherence' },
      { label: 'Rust Book: newtype pattern', url: 'https://doc.rust-lang.org/book/ch19-04-advanced-types.html' },
    ],
    tags: ['traits', 'coherence', 'types', 'api-design'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'rust-variance-hrtb',
    phase: 4,
    track: 'rust',
    type: 'concept',
    title: 'How do lifetime variance and higher-ranked bounds control reference subtyping?',
    question:
      'Why can a `&\'static str` sometimes be used where a shorter `&\'a str` is expected, but the reverse fails? What does `for<\'a>` mean in a bound?',
    answer: md(
      'Variance describes whether a generic type can be used with a longer or shorter lifetime than its parameter. `&\'a T` is covariant in the lifetime: a longer borrow can stand in for a shorter one. Function arguments are contravariant (a function accepting a shorter-lived reference is more flexible in one position), and mutable references are invariant in their pointee type because mutation could write a shorter-lived value into a longer-lived slot. `PhantomData` and trait objects can change variance.',
      '',
      'A higher-ranked trait bound, written `for<\'a>`, means “for every lifetime `\'a`.” The classic case is a closure or function that must work for any caller-chosen borrow: `for<\'a> Fn(&\'a str) -> &\'a str`. It is not one fixed lifetime chosen by the implementor.',
      '',
      'Variance and HRTBs explain many lifetime errors around callbacks, trait objects, and closures that return references. Most code never writes them explicitly; they matter when reading signatures and designing reusable APIs.',
    ),
    cContrast:
      'C and C++ have no counterpart in the type system. C++ references can bind to temporaries with lifetime-extension rules and library designs like `std::function` do not track the lifetime of captures in the type. Rust’s lifetime polymorphism is a compile-time constraint, not a runtime mechanism.',
    checklist: [
      'Is a longer borrow being used where a shorter one is expected?',
      'Does mutation make this type invariant?',
      'Does this callback need to work for any lifetime?',
      'Are trait-object lifetime bounds explicit?',
    ],
    followUps: [
      'Why is `&mut T` invariant in `T` but covariant in its own outer lifetime?',
      'What does `Box<dyn Trait + \'static>` mean?',
    ],
    references: [
      { label: 'Rust Reference: variance', url: 'https://doc.rust-lang.org/reference/subtyping.html' },
      { label: 'Rustonomicon: subtyping and variance', url: 'https://doc.rust-lang.org/nomicon/subtyping.html' },
    ],
    tags: ['lifetimes', 'variance', 'hrTB', 'traits'],
    difficulty: 4,
    minutes: 12,
  },
  {
    id: 'shared-compile-time-evaluation',
    phase: 4,
    track: 'shared',
    type: 'concept',
    title: 'How do C++ `constexpr`/`consteval` and Rust `const`/`const fn` control compile-time evaluation?',
    question:
      '`constexpr`, `consteval`, `const fn`, and const generics blur the line between compile time and runtime. What is guaranteed to be evaluated at compile time, and what is merely allowed?',
    answer: md(
      'In C++, `constexpr` means a function/variable is usable in constant expressions. A call is evaluated at compile time only where constant evaluation is required, such as a `constexpr` variable initializer, array bound, or template argument. `consteval` requires immediate evaluation; `if constexpr` discards a branch during compilation. Constant evaluation has rules against undefined behavior and restricted operations. Templates do type-level computation separately.',
      '',
      'In Rust, `const fn` can run in const contexts, and `const` items/array lengths require constant evaluation. Const generics let types be parameterized by values. Not all runtime operations are allowed in const evaluation, and generic code is still compiled for runtime. `const` does not mean the value is inlined or that the function only runs at compile time.',
      '',
      'Both languages use compile-time evaluation to remove runtime work and enable type-level guarantees. The costs are longer compiles, tricky errors, and binary growth from many instantiations. Macros and build scripts are different mechanisms: they generate code before type checking rather than evaluating typed code.',
    ),
    cContrast:
      'C relies on the preprocessor and `static const`/compiler extensions for similar effects. C++ moves computation into the type system with constexpr and templates. Rust keeps a cleaner separation between const evaluation and type-level generics, then uses macros for syntax generation.',
    checklist: [
      'Is this value required in a constant context?',
      'Is compilation cost from evaluation or monomorphization?',
      'Could this code run at runtime too?',
      'Is a macro being used where const evaluation would be clearer?',
    ],
    followUps: [
      'Why is `constexpr` on a function not a promise that every call is compile-time?',
      'What is the difference between `const fn` and a macro?',
    ],
    references: [
      { label: 'cppreference: constexpr', url: 'https://en.cppreference.com/w/cpp/language/constexpr' },
      { label: 'Rust Reference: constant evaluation', url: 'https://doc.rust-lang.org/reference/const_eval.html' },
    ],
    tags: ['compile-time', 'constexpr', 'const-generics', 'performance'],
    difficulty: 3,
    minutes: 10,
  },
  {
    id: 'shared-macros',
    phase: 4,
    track: 'shared',
    type: 'contrast',
    title: 'How do C preprocessor macros, Rust `macro_rules!`, and procedural macros differ in expansion and hygiene?',
    question:
      'C macros are preprocessor substitution, C++ adds templates but still has the preprocessor, and Rust has `macro_rules!` and procedural macros. What can each see, what can each produce, and where do the hazards live?',
    answer: md(
      'The C preprocessor operates on tokens before parsing. A macro can paste names, rewrite control flow, and ignore scope and types. That is powerful for headers/constants and dangerous for arguments with side effects, precedence, hygiene, and debugging. C++ inherits all of it; templates are the type-safe alternative for many generic computations.',
      '',
      'Rust declarative macros (`macro_rules!`) match token trees and expand to syntax inside the compiler. They are hygienic for locals introduced by the macro and cannot inspect types, but can match and generate repetitive structure. Errors can point inside expansions.',
      '',
      'Rust procedural macros are compiled programs that consume and produce token streams. Derive macros generate trait impls, attribute macros transform items, and function-like macros transform syntax. They can use crates like `syn`/`quote` and therefore do real parsing, at the cost of compile time and a separate proc-macro crate. Good macro design produces readable errors; good review checks expansion, hygiene, and side effects.',
    ),
    cContrast:
      'C’s macro system is textual and universal but untyped. C++ templates cover many generic needs with type checking but awkward syntax. Rust macros work on syntax trees and are typed after expansion; they are safer than text substitution, not risk-free.',
    checklist: [
      'Can a normal function, generic, or const replace this macro?',
      'Does a macro argument get evaluated more than once?',
      'Are generated names hygienic and visible in diagnostics?',
      'Does the expansion hide control flow or panics?',
    ],
    followUps: [
      'Why are C macros for `max(a, b)` dangerous?',
      'What is the difference between a derive macro and a declarative macro?',
    ],
    references: [
      { label: 'Rust Book: macros', url: 'https://doc.rust-lang.org/book/ch20-05-macros.html' },
      { label: 'C++ Core Guidelines: macros', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-macros' },
    ],
    tags: ['macros', 'compile-time', 'tooling', 'review'],
    difficulty: 3,
    minutes: 9,
  },

  {
    id: 'rust-unsafe-soundness',
    phase: 5,
    track: 'rust',
    type: 'concept',
    title: 'Which invariants make a safe Rust wrapper around `unsafe` sound?',
    question:
      'An `unsafe` block compiles, tests pass, and Miri sees no problem on the test inputs. Why might the abstraction still be unsound, and what contract must a safe function uphold?',
    answer: md(
      'Soundness is a property of an API: **no amount of safe client code can use it to cause undefined behavior.** A safe function that contains `unsafe` must validate every precondition the unsafe operation requires, or make the caller’s obligation impossible to violate through safe code. The `unsafe` block is an internal proof obligation, not a declaration that the function is safe.',
      '',
      'Typical obligations: pointers are aligned, non-null, and point to initialized, live values; references obey aliasing and validity; lengths and capacities match allocations; values are not used after move/drop; `Send`/`Sync` implementations are justified; layouts match `repr`; panics do not leave broken invariants exposed to safe code.',
      '',
      'Tests and Miri are evidence, not proof—Miri cannot explore every input or all compiler behavior. Review unsafe code by writing down invariants, checking every constructor/mutation path, and minimizing the unsafe surface behind a small module boundary.',
    ),
    cContrast:
      'C and C++ have no safe/unsafe boundary; every function can cause undefined behavior and the programmer carries the proof. Rust lets most code be checked and concentrates the proof in `unsafe`. Unsafe Rust therefore demands the same rigor as C, plus Rust-specific aliasing, initialization, and pinning rules.',
    checklist: [
      'What exact invariants does this `unsafe` operation require?',
      'Can safe code construct a value that violates them?',
      'Is the unsafe surface minimal and documented with `SAFETY` comments?',
      'Do panics keep the abstraction consistent?',
    ],
    followUps: [
      'Why is “it works under Miri” not a soundness proof?',
      'What does an `unsafe impl Send` promise?',
    ],
    references: [
      { label: 'Rustonomicon: safety', url: 'https://doc.rust-lang.org/nomicon/safety.html' },
      { label: 'Rust Book: unsafe Rust', url: 'https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html' },
    ],
    tags: ['unsafe', 'soundness', 'ub', 'review'],
    difficulty: 4,
    minutes: 11,
  },
  {
    id: 'cpp-strict-aliasing',
    phase: 5,
    track: 'cpp',
    type: 'concept',
    title: 'How does C++ strict aliasing restrict access through mismatched pointer types?',
    question:
      'Two pointers refer to the same bytes with different types. When is accessing through one of them undefined behavior, and how does Rust’s aliasing model compare?',
    answer: md(
      'C and C++ restrict which typed expressions may access an object’s stored value. Reading/writing through an incompatible pointer type generally violates effective-type/strict-aliasing rules and is undefined behavior. The compiler is allowed to assume such accesses do not alias, so optimizing one path while ignoring a write through another can produce silent miscompilation.',
      '',
      '`char`, `unsigned char`, and `std::byte` may inspect object representation, and `memcpy` copies bytes with proper semantics. An object’s lifetime and the type used to create/access it matter; reinterpret casts do not create a valid object of another type. `std::bit_cast` is the modern value-level conversion when layouts match.',
      '',
      'Rust does not use the C++ “strict aliasing” rule verbatim, but it has its own aliasing and validity rules. References must point to valid, aligned, initialized values and obey shared/exclusive access. `UnsafeCell` is how interior mutability is expressed. Raw pointers may exist freely, but dereferencing them still requires validity and aliasing discipline. Transmuting arbitrary types is UB when invalid bit patterns result.',
    ),
    cContrast:
      'C has type-based aliasing rules; C++ inherits and formalizes object lifetime/effective type. Rust removes the C rule but adds reference validity and aliasing constraints. In all three, “the bytes are the same” does not mean every typed access is legal.',
    checklist: [
      'Are the same bytes accessed through incompatible types?',
      'Is `memcpy`/`bit_cast` the correct value conversion?',
      'Does the pointer still point to a live, initialized object?',
      'In Rust, are references honoring validity and aliasing?',
    ],
    followUps: [
      'Why is `reinterpret_cast<T*>` followed by a dereference often UB?',
      'What does `UnsafeCell` change about aliasing?',
    ],
    references: [
      { label: 'cppreference: objects and alignment', url: 'https://en.cppreference.com/w/cpp/language/object' },
      { label: 'Rustonomicon: working with unsafe', url: 'https://doc.rust-lang.org/nomicon/working-with-unsafe.html' },
    ],
    tags: ['ub', 'aliasing', 'unsafe', 'performance'],
    difficulty: 4,
    minutes: 11,
  },
  {
    id: 'shared-layout',
    phase: 5,
    track: 'shared',
    type: 'concept',
    title: 'How do alignment, padding, field order, and `repr(C)` control struct layout?',
    question:
      'Adding a small field can double a struct’s size. Why does that happen, and what layout guarantees do C++, Rust, and C actually give you?',
    answer: md(
      'Fields must satisfy alignment requirements. The compiler inserts padding between fields and at the end so array elements remain correctly aligned. Reordering fields by descending alignment often reduces size, but only if nothing requires declaration order. Arrays have no per-element padding, so `sizeof(T)` must be a multiple of `alignof(T)`.',
      '',
      'C and C++ guarantee layout primarily for standard-layout/C-compatible types and expose it through `offsetof`/`alignas` rules; C++ classes with virtual functions, multiple inheritance, or access-control layout can add hidden state. Rust’s default `repr(Rust)` may reorder fields and optimize enum representations (including niche optimizations) with no stable layout guarantee. `#[repr(C)]` fixes fields in declaration order with C-compatible layout; other reprs control integers, transparent wrappers, or alignment.',
      '',
      'At an FFI, serialization, mmap, or DMA boundary, layout is part of the contract. Use `repr(C)`, static assertions/`offset_of!`, and explicit serialization instead of assuming memory layout. Zero-sized types have no storage, and empty structs can still have size 1 to give distinct addresses.',
    ),
    cContrast:
      'C’s layout rules are simple but still include implementation-defined padding; you use `offsetof` and static assertions. C++ adds classes and ABI-specific object layout. Rust’s default layout is intentionally unspecified; opt into C layout explicitly when the boundary requires it.',
    checklist: [
      'Is layout part of an external ABI or file format?',
      'Are padding and tail padding accounted for?',
      'Could field reordering change this type’s meaning?',
      'Are alignment and size asserted where the boundary requires it?',
    ],
    followUps: [
      'Why can Rust reorder fields safely by default?',
      'Why is a struct with a virtual function not safely `memcpy`-able?',
    ],
    references: [
      { label: 'Rust Reference: type layout', url: 'https://doc.rust-lang.org/reference/type-layout.html' },
      { label: 'cppreference: object size and alignment', url: 'https://en.cppreference.com/w/cpp/language/object' },
    ],
    tags: ['layout', 'alignment', 'abi', 'ffi'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'rust-pin',
    phase: 5,
    track: 'rust',
    type: 'concept',
    title: 'How does `Pin<Ptr<T>>` prevent moving self-referential values?',
    question:
      'Async futures and other self-referential types refer to their own fields. Why is moving one after it has been polled unsafe, and how does `Pin` prevent it without forbidding all movement?',
    answer: md(
      'A self-referential value stores pointers or references into its own storage. If the value is moved, those internal pointers still point to the old address. Rust normally moves values freely, so such a type needs a way to promise “I will not move again.”',
      '',
      '`Pin<Ptr<T>>` is a pointer wrapper that prevents moving `T` through that pointer unless `T: Unpin`. `Unpin` is an auto trait for types that are safe to move even when pinned; most ordinary types are `Unpin`. Compiler-generated futures are often `!Unpin` because they may hold references across suspension points. `Box::pin` pins on the heap; `std::pin::pin!` pins on the stack for a scope.',
      '',
      'Pin is not about immutability, thread safety, or heap allocation. It is about address stability after pinning. A value can still be mutated through `Pin<&mut T>` if the API allows it; it just cannot be moved out and invalidated. `Drop` must still run for pinned values, so pinned storage has a drop guarantee.',
    ),
    cContrast:
      'C++ move constructors are expected to fix up internal pointers when an object moves. Rust moves by bitwise copy by default and does not run code on the source, so self-referential types opt out of movement with `Pin`. C has no move semantics at all; self-references are a manual lifetime hazard.',
    checklist: [
      'Does this type contain references/pointers into itself?',
      'Is this future being polled through a pinned pointer?',
      'Can a safe API move the value after pinning?',
      'Is `Unpin` being implemented without a proof?',
    ],
    followUps: [
      'Why is `Pin<&mut T>` not simply `&mut T` with a comment?',
      'When is `Box::pin` preferred over stack pinning?',
    ],
    references: [
      { label: 'std::pin', url: 'https://doc.rust-lang.org/std/pin/' },
      { label: 'Rustonomicon: pinning', url: 'https://doc.rust-lang.org/nomicon/pin-and-projections.html' },
    ],
    tags: ['pin', 'async', 'unsafe', 'lifetimes'],
    difficulty: 4,
    minutes: 11,
  },
  {
    id: 'shared-allocators',
    phase: 5,
    track: 'shared',
    type: 'concept',
    title: 'How do arena, pool, and general-purpose allocators differ in lifetime and reuse?',
    question:
      'Allocation is a function call with a cost and a contract. What allocator strategies exist, how do C++ and Rust expose them, and what can go wrong when ownership crosses an allocator boundary?',
    answer: md(
      'Each allocation has overhead (metadata, locking/contention, fragmentation, locality) and a contract: the same allocator must release the memory with the correct size/alignment, and that must happen before the allocator’s lifetime ends. General-purpose allocation is flexible but can dominate latency and fragment memory in long-running or real-time systems.',
      '',
      'Common strategies: arena/bump allocation for phase-scoped data, pool/fixed-size allocation for stable object sizes, stack/path buffers, slab allocators, and thread-local caches. They trade generality for speed and predictable lifetimes. Rust has `GlobalAlloc` for the process allocator and crates for arena/pool strategies; per-container allocator generics exist but are less standardized than C++’s allocator-aware containers.',
      '',
      'C++ propagates allocators through containers via `allocator_traits` and polymorphic allocators (`std::pmr`), plus `allocate`/`deallocate` and fancy pointers. Rust `Box`/`Vec`/`String` use the global allocator by default; `alloc` APIs may expose allocation methods, and custom global allocators are a large hammer. Across FFI, never free with a different allocator—who allocates must typically also free.',
    ),
    cContrast:
      'C exposes `malloc`/`free` directly and custom allocators are manual code. C++ makes allocator objects part of container types. Rust usually uses a process-wide global allocator and expresses specialized lifetimes/strategies in the type or crate rather than per-container parameters.',
    checklist: [
      'Who allocates and who frees, with which allocator?',
      'What is the lifetime of the allocator itself?',
      'Can allocations be grouped or pooled by phase?',
      'Does an FFI boundary cross allocator ownership?',
    ],
    followUps: [
      'When is an arena allocator a bad fit?',
      'Why can Vec::from_raw_parts with a different capacity be UB?',
    ],
    references: [
      { label: 'std::alloc', url: 'https://doc.rust-lang.org/std/alloc/' },
      { label: 'cppreference: dynamic memory management', url: 'https://en.cppreference.com/w/cpp/memory' },
    ],
    tags: ['allocators', 'performance', 'ffi', 'memory'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'shared-zero-cost',
    phase: 5,
    track: 'shared',
    type: 'concept',
    title: 'Which C++ and Rust abstractions compile away, and which keep runtime cost?',
    question:
      'C++ and Rust both claim zero-cost abstractions. Does that mean no overhead, or no overhead compared with what? Which abstractions can still cost you, and how do you check?',
    answer: md(
      'The slogan means you do not pay for what you do not use, and what you use is comparable to writing the lower-level code by hand. It does not mean every abstraction is free in every program. Inlining, monomorphization, devirtualization, elision, and optimization determine whether the abstraction disappears.',
      '',
      'Costs that remain: dynamic dispatch and trait objects add indirection; smart pointers add ownership/control-block overhead; `shared_ptr`/`Arc` add atomic refcount traffic; bounds checks in Rust may remain on paths the optimizer cannot prove; eager containers allocate; iterator chains are often zero-cost relative to loops when inlined, but `collect` materializes; formatting and error paths may allocate. Rust’s bounds checks can be eliminated or paid; C++ avoids them by trusting the programmer, which is a safety trade, not a free win.',
      '',
      '“Zero-cost” is an empirical claim about generated code. Read the abstraction’s docs, inspect assembly or benchmarks, and measure with representative workloads and builds. C’s macro/function-pointer alternatives are not automatically faster; they just make different trade-offs visible.',
    ),
    cContrast:
      'C gives you raw control and lets you see the cost, but it can also block optimizations through aliasing or external calls. C++ and Rust expose high-level abstractions that often compile to the same loops but can hide allocation, dispatch, or code bloat. The question is always “compared with what generated code?”',
    checklist: [
      'Which abstraction can be eliminated by inlining/monomorphization?',
      'Does this allocate, lock, or dispatch dynamically?',
      'Are safety checks present on this hot path?',
      'Has the cost been measured in release mode?',
    ],
    followUps: [
      'Why can `Box<dyn Trait>` be slower than a generic call?',
      'Why is a Rust slice bounds check sometimes eliminated and sometimes not?',
    ],
    references: [
      { label: 'C++ Core Guidelines: performance', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-performance' },
      { label: 'Rust Book: performance', url: 'https://doc.rust-lang.org/book/ch13-00-functional-features.html' },
    ],
    tags: ['performance', 'optimization', 'generics', 'dispatch'],
    difficulty: 3,
    minutes: 9,
  },
];
