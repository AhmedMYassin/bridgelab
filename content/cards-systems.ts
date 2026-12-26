import type { Card } from '../src/types';
import { md } from './format';

export const systemsCards: Card[] = [
  {
    id: 'shared-data-races',
    phase: 6,
    track: 'shared',
    type: 'contrast',
    title: 'How do C++ and Rust distinguish data races from race conditions?',
    question:
      'A program has a “race.” Is that about undefined behavior, a wrong result, or an order-dependent bug? What do C++ and Rust guarantee about each?',
    answer: md(
      'A **data race** is two conflicting accesses to the same memory, at least one of them a write, in different threads, not ordered by happens-before. In C and C++ (and for non-atomic data), a data race is undefined behavior. In safe Rust, data races are prevented statically by `Send`/`Sync` and ownership.',
      '',
      'A **race condition** is broader: behavior depends on timing and the program can produce a wrong result even with every memory access synchronized. Check-then-act (`if !map.contains(k) { map.insert(k, v) }`) can be a race condition around a protected collection if the lock is released between steps. It is not a data race when all accesses hold the lock; it is still a logic error.',
      '',
      'Core synchronization tools (mutexes, atomics, channels) prevent data races when used correctly. They do not automatically make compound operations atomic or preserve your invariants. Rust removes data races from safe code, not race conditions; a Rust program can deadlock or produce wrong logic just as easily.',
    ),
    cContrast:
      'C and C++ trust the programmer to synchronize; a data race lets the compiler assume it never happens. Rust encodes “safe to transfer” and “safe to share” in auto traits, rejecting unsynchronized sharing. Neither language lets the type system check that a multi-step business invariant is atomic.',
    checklist: [
      'Is there a data race or a compound-operation race?',
      'Which lock or atomic order establishes happens-before?',
      'Are all accesses to the field protected by the same lock/protocol?',
      'Can timing change the result even without a data race?',
    ],
    followUps: [
      'Why is a mutex-protected check-then-insert still a race condition?',
      'What does Rust’s `Send`/`Sync` prevent that a careful C++ programmer must enforce manually?',
    ],
    references: [
      { label: 'cppreference: memory model', url: 'https://en.cppreference.com/w/cpp/language/memory_model' },
      { label: 'Rust Book: concurrency', url: 'https://doc.rust-lang.org/book/ch16-00-concurrency.html' },
    ],
    tags: ['concurrency', 'data-races', 'ub', 'send-sync'],
    difficulty: 3,
    minutes: 10,
  },
  {
    id: 'cpp-memory-ordering',
    phase: 6,
    track: 'cpp',
    type: 'concept',
    title: 'How do `relaxed`, `acquire`, `release`, and `seq_cst` memory orders constrain atomic access?',
    question:
      '`relaxed`, `acquire`, `release`, and `seq_cst` are not “weak, medium, strong.” What relationship does each establish, and what remains atomic without being ordered?',
    answer: md(
      '`memory_order_relaxed` guarantees only atomicity and per-object modification order: no torn reads/writes, and all threads agree on the order of modifications to that atomic. It does not order surrounding non-atomic memory operations.',
      '',
      'A release store combined with an acquire load that reads that stored value establishes **synchronizes-with**: writes before the release happen-before operations after the acquire. This publishes ordinary data safely. `acq_rel` does both for read-modify-write operations. A release sequence can extend the chain through later read-modify-write operations.',
      '',
      '`seq_cst` adds a single total order of all sequentially consistent operations, making the classic “store buffering” patterns easier to reason about. It is the default in C++ and the safest starting point. Use relaxed/acquire-release after identifying exactly which data needs publishing, not as a generic performance tweak. `volatile` is not a synchronization primitive.',
    ),
    cContrast:
      'C11 added the same model and orderings to C. C++ exposes them through `std::atomic` with `seq_cst` as the default. Rust exposes `Ordering` values on atomics with the same core notions, but its safe aliasing and `Send`/`Sync` rules remove other hazards. In all three, atomics do not automatically protect nearby non-atomic data.',
    checklist: [
      'Which data is being published from one thread to another?',
      'Does a load actually read the value written by the release store?',
      'Does the code rely on a total order across multiple atomics?',
      'Is relaxed ordering justified or just faster-looking?',
    ],
    followUps: [
      'Why doesn’t a relaxed store order earlier writes?',
      'How does an acquire load pair with a release store when there are intermediate RMW operations?',
    ],
    references: [
      { label: 'cppreference: std::memory_order', url: 'https://en.cppreference.com/w/cpp/atomic/memory_order' },
      { label: 'cppreference: memory model', url: 'https://en.cppreference.com/w/cpp/language/memory_model' },
    ],
    tags: ['concurrency', 'atomics', 'memory-model'],
    difficulty: 4,
    minutes: 12,
  },
  {
    id: 'rust-send-sync',
    phase: 6,
    track: 'rust',
    type: 'concept',
    title: 'How do Rust’s `Send` and `Sync` auto traits govern thread transfer and sharing?',
    question:
      '`Send` and `Sync` are auto traits, not method traits. What property does each describe, and why are `Rc`, `RefCell`, and raw pointers marked the way they are?',
    answer: md(
      '`Send` means a value of the type is safe to transfer to another thread, transferring ownership. `Sync` means `&T` is safe to share with another thread; equivalently `T: Sync` means `&T: Send`. Both are auto traits: the compiler derives them structurally unless a type opts out or has an `unsafe impl`.',
      '',
      '`Rc<T>` is neither `Send` nor `Sync` because its non-atomic strong/weak counts would race if shared or moved across threads. `RefCell<T>` is `Send` when `T: Send`, but not `Sync`: moving it to one thread is fine, while sharing `&RefCell<T>` would let two threads race on its non-atomic borrow flag. `Cell<T>` follows the same pattern. Raw pointers are neither `Send` nor `Sync`. `Arc<T>` requires `T: Send + Sync` to be `Send + Sync` as a whole because it shares ownership of `T`.',
      '',
      '`unsafe impl Send`/`Sync` is a promise that the type’s invariants make concurrent transfer/share safe. It is often needed for a wrapper whose field types are conservatively `!Send` but whose implementation prevents unsafe access. It must be audited like any other unsafe proof.',
    ),
    cContrast:
      'C++ threads accept any callable and rely on the programmer to keep shared data synchronized; there is no type-level distinction between safe and unsafe sharing. Rust makes the property part of the type and checks it at thread-spawn boundaries. It still does not stop logical race conditions.',
    checklist: [
      'Is this value moved or shared across threads?',
      'Does the type implement `Send` and `Sync` through its fields?',
      'Does an `unsafe impl` have a documented invariant?',
      'Could sharing `&T` mutate non-atomic state?',
    ],
    followUps: [
      'Why is `RefCell<T>` often `Send` but never `Sync`?',
      'Why does sharing `&T` across threads require `T: Sync` rather than `T: Send`?',
    ],
    references: [
      { label: 'std::marker: Send', url: 'https://doc.rust-lang.org/std/marker/trait.Send.html' },
      { label: 'std::marker: Sync', url: 'https://doc.rust-lang.org/std/marker/trait.Sync.html' },
    ],
    tags: ['concurrency', 'send-sync', 'traits', 'unsafe'],
    difficulty: 3,
    minutes: 10,
  },
  {
    id: 'shared-coroutines-async',
    phase: 6,
    track: 'shared',
    type: 'contrast',
    title: 'How do C++ coroutine frames and Rust futures represent a suspended async computation?',
    question:
      'Both suspend and resume stackless computations. What does each language provide, and which piece is left to libraries or runtimes?',
    answer: md(
      'Both are stackless: suspension stores state in a heap-allocated frame/state machine, not on a thread stack, so a single thread can multiplex many tasks. Both let an operation suspend at an await point and resume later; neither automatically creates threads for CPU parallelism.',
      '',
      'A C++20 coroutine is a language transformation around `co_await`/`co_yield`/`co_return` driven by a user/library-defined promise type. The standard supplies no executor, I/O reactor, or task scheduler; libraries build generators, tasks, and async frameworks. A coroutine’s initial suspend policy and whether it starts eagerly or lazily depend on its promise/library, and awaiters can resume inline or via a scheduler.',
      '',
      'A Rust `async fn`/async block returns a value implementing `Future`; nothing runs until it is polled. The runtime supplies polling, wakers, I/O, and timers. Futures are generally `!Unpin`, so polling needs `Pin<&mut F>`; `.await` desugars to a loop polling the inner future. Cancellation in Rust usually means dropping the future, which drops all in-flight locals; C++ must define cancellation through its library/task design.',
    ),
    cContrast:
      'C++ gives low-level coroutine machinery and leaves policy to libraries. Rust standardizes the `Future`/`Waker` interface and Pin, and leaves runtime to ecosystem crates. Both differ from C thread libraries and from OS threads; async is a scheduling abstraction, not a promise of parallelism.',
    checklist: [
      'Is this computation lazy or eager when created?',
      'Where is it polled/resumed, and by which thread?',
      'What happens to state if the task is dropped/cancelled?',
      'Is this code blocking the executor thread?',
    ],
    followUps: [
      'Why doesn’t a Rust `async fn` do anything until first poll?',
      'Why does C++ not have a standard async runtime?',
    ],
    references: [
      { label: 'cppreference: coroutines', url: 'https://en.cppreference.com/w/cpp/language/coroutines' },
      { label: 'Rust Book: async/await', url: 'https://doc.rust-lang.org/book/ch17-01-futures-and-syntax.html' },
    ],
    tags: ['async', 'coroutines', 'concurrency', 'futures'],
    difficulty: 4,
    minutes: 12,
  },
  {
    id: 'rust-async-pitfalls',
    phase: 6,
    track: 'rust',
    type: 'review',
    title: 'How does holding a `MutexGuard` across `.await` make a Rust future `!Send`?',
    question:
      'An async function locks a standard mutex, awaits I/O, then writes. It fails to spawn on a multi-threaded runtime. What is the compiler protecting against, and what are the right fixes?',
    answer: md(
      'An async fn becomes a future that may be moved between threads before it completes. If it holds a `std::sync::MutexGuard` at an `.await`, the guard—often `!Send`—would move with the suspended future, violating the guard’s thread-affinity assumptions. The future therefore becomes `!Send`, and `tokio::spawn`/similar multi-thread spawns reject it. Even on a single-threaded runtime, holding a synchronous lock across I/O blocks other tasks from making progress.',
      '',
      'Fix the critical section, not just the type. Compute under the lock, release it, then await I/O, then reacquire and validate. If a lock truly must span `.await`, an async-aware mutex such as a runtime-provided one may be appropriate; it does not make the lock safe to hold during unrelated long I/O. Never block a runtime thread on synchronous I/O or a long CPU loop; offload it or use an async API.',
      '',
      'Cancellation is the other review axis: dropping a future cancels it at an await point, running destructors but possibly abandoning protocol state. Use cancellation-safe operations in `select!` branches and ensure invariants, locks, and channels are left consistent.',
    ),
    cContrast:
      'C++ coroutine frames can also carry locks across suspension; the compiler does not generally encode executor affinity in the type. Rust makes the “future is moved between worker threads” consequence visible through `Send`, which is why the guard issue becomes a compile error at spawn. In C++ the same design is a runtime deadlock/blocking hazard.',
    checklist: [
      'Is a synchronous lock held across `.await`?',
      'Is blocking I/O or CPU work running on an async executor thread?',
      'Is each `select!` branch cancellation-safe?',
      'Can a dropped future leave state half-updated?',
    ],
    followUps: [
      'When is an async mutex justified?',
      'What does “cancellation-safe” mean for a channel receive?',
    ],
    references: [
      { label: 'Rust Book: async concurrency', url: 'https://doc.rust-lang.org/book/ch17-00-async-await.html' },
      { label: 'Tokio: shared state', url: 'https://tokio.rs/tokio/tutorial/shared-state' },
    ],
    tags: ['async', 'concurrency', 'send-sync', 'review'],
    difficulty: 4,
    minutes: 11,
  },
  {
    id: 'shared-thread-lifetime',
    phase: 6,
    track: 'shared',
    type: 'review',
    title: 'How do `std::jthread`, `std::thread`, and `std::thread::scope` tie thread lifetime to borrowed data?',
    question:
      'C’s `pthread_detach`, C++’s `std::thread`/`std::jthread`, and Rust’s `thread::spawn`/`thread::scope` have different lifetime rules. What happens on drop or scope exit, and how can a worker safely borrow local data?',
    answer: md(
      'A C `pthread_t` must be joined or detached, and data passed by pointer must outlive the thread’s use. C++ `std::thread` must be joined or detached before destruction; destroying a joinable `std::thread` calls `std::terminate`. `std::jthread` joins automatically on destruction and carries a `stop_token` for cooperative cancellation—but join only waits; the worker must actually observe the stop request.',
      '',
      'Rust’s `thread::spawn` requires a `\'static` closure and returns a `JoinHandle`; dropping the handle detaches the thread rather than joining it. `thread::scope` lets scoped threads borrow non-`\'static` local data and guarantees all scoped threads are joined before the scope returns. Borrowing is checked by the same lifetime rules, so the scope cannot end before the borrow is valid.',
      '',
      'In every language, “joined” solves lifetime, not synchronization or data-race freedom for shared mutable data. Use channels, locks, or atomics for data shared between threads; prefer transferring ownership or borrowing immutably.',
    ),
    cContrast:
      'C leaves thread lifetime and argument lifetime to APIs and conventions. C++20 adds automatic join plus cooperative stop tokens but still accepts unrestricted callables. Rust encodes borrowing in lifetimes and offers a structured scope for non-static data, while `spawn` requires owned/static data.',
    checklist: [
      'Is this thread joined, detached, or scoped?',
      'Does any borrowed data outlive the thread’s access?',
      'Is stop/cancellation actually observed?',
      'Is shared data synchronized or transferred?',
    ],
    followUps: [
      'Why does dropping a Rust `JoinHandle` not join the thread?',
      'What does `std::jthread` solve that `std::thread` does not?',
    ],
    references: [
      { label: 'std::thread', url: 'https://en.cppreference.com/w/cpp/thread/thread' },
      { label: 'std::thread::scope', url: 'https://doc.rust-lang.org/std/thread/fn.scope.html' },
    ],
    tags: ['concurrency', 'threads', 'lifetimes', 'review'],
    difficulty: 3,
    minutes: 10,
  },

  {
    id: 'cpp-cmake-targets',
    phase: 7,
    track: 'cpp',
    type: 'concept',
    title: 'How do CMake `target_*` commands replace global include and compile flags?',
    question:
      'A CMake project uses `include_directories` and `add_definitions` at the top level and “works on my machine.” What breaks as it grows, and how do targets and usage requirements fix it?',
    answer: md(
      'Modern CMake models the build as targets with properties. `target_compile_features`, `target_include_directories`, `target_compile_definitions`, and `target_link_libraries` attach requirements to a target. Keywords matter: `PRIVATE` applies only to building the target; `INTERFACE` applies only to consumers; `PUBLIC` applies to both. Consumers receive transitive usage requirements through linking, so a library describes how to use it.',
      '',
      'Global directory properties leak flags and include paths to unrelated targets, create order-dependent configuration, and hide which dependency required what. Targets compose, support generator expressions per configuration, and export cleanly for installation. They also make ABI-relevant flags (standard version, runtime library, exception/RTTI settings, defines) visible where they belong.',
      '',
      'Use out-of-source builds, build presets/toolchain files, and target-specific settings. `FetchContent`, `find_package`, and package managers handle dependencies; do not hard-code absolute paths or assume a single build configuration. When reading a CMake project, trace targets and their PUBLIC/INTERFACE requirements before blaming source code.',
    ),
    cContrast:
      'C Makefiles often use global variables and recursive make; this is flexible but can hide dependencies and require clean rebuilds. CMake targets declare dependency edges and usage requirements in one graph. Rust’s Cargo handles most of this automatically through manifests and crate targets, which is why reading C++ build files requires more explicit care.',
    checklist: [
      'Which target owns each flag or include path?',
      'Is a requirement PRIVATE, PUBLIC, or INTERFACE?',
      'Are generators, configs, and toolchains explicit?',
      'Could global flags leak ABI or ODR differences?',
    ],
    followUps: [
      'What does `target_link_libraries(app PRIVATE lib)` propagate?',
      'Why can mixing debug and release dependencies cause hard-to-find failures?',
    ],
    references: [
      { label: 'CMake: target usage requirements', url: 'https://cmake.org/cmake/help/latest/manual/cmake-buildsystem.7.html' },
      { label: 'CMake: installing/exporting', url: 'https://cmake.org/cmake/help/latest/guide/tutorial/Installing%20and%20Testing.html' },
    ],
    tags: ['cmake', 'build', 'dependencies', 'abi'],
    difficulty: 3,
    minutes: 10,
  },
  {
    id: 'rust-cargo-features',
    phase: 7,
    track: 'rust',
    type: 'concept',
    title: 'How does Cargo feature unification combine additive features across a dependency graph?',
    question:
      'A crate has features `tls-native` and `tls-rustls` that enable different implementations. Why can enabling both in one build cause trouble, and what does Cargo assume about features?',
    answer: md(
      'Cargo features are compile-time switches that enable optional dependencies or `cfg(feature = "...")` code. In a dependency graph, features are unified: if any crate enables a feature of a shared dependency, that dependency is built with it for all users in that build (with resolver subtleties for build/target contexts). There is no per-consumer build of the same package version.',
      '',
      'Cargo assumes features are additive: enabling more features only adds capabilities or code paths, never removes or conflicts with another feature. Mutually exclusive features work in a single crate’s tests but can break when another crate in the graph enables both. They also make `--all-features` builds fail or behave differently. Prefer additive options; encode exclusive choices as separate crates/types or runtime configuration, not conflicting feature flags.',
      '',
      'For libraries, test feature combinations (including no default features) and document the feature contract. `default-features = false` is common. Keep feature names stable and consider SemVer: removing a feature or changing what one enables can break downstream builds.',
    ),
    cContrast:
      'C/C++ preprocessor macros are global per translation unit and can also conflict, but there is no standard resolver guaranteeing a consistent feature set. Cargo’s unification gives consistent compilation but makes non-additive features especially dangerous across the graph. CMake options/definitions are closer to arbitrary configuration than to additive capabilities.',
    checklist: [
      'Are any features mutually exclusive?',
      'Does enabling this feature change an existing API in a breaking way?',
      'Does the graph unify this feature for unrelated consumers?',
      'Are default features and no-default builds tested?',
    ],
    followUps: [
      'Why can a “works in my crate” feature break an application?',
      'What does `default-features = false` actually disable?',
    ],
    references: [
      { label: 'Cargo Book: features', url: 'https://doc.rust-lang.org/cargo/reference/features.html' },
      { label: 'Cargo Book: feature resolver v2', url: 'https://doc.rust-lang.org/cargo/reference/resolver.html' },
    ],
    tags: ['cargo', 'features', 'dependencies', 'build'],
    difficulty: 3,
    minutes: 10,
  },
  {
    id: 'cpp-dependency-abi',
    phase: 7,
    track: 'cpp',
    type: 'concept',
    title: 'Which C++ ABI details make binary dependencies compiler- and flag-specific?',
    question:
      'A C library links cleanly across compilers, but a C++ dependency explodes with unresolved symbols or crashes. What extra contracts do C++ dependencies carry, and how do package managers help or not help?',
    answer: md(
      'C++ dependencies carry a wider ABI contract: compiler and version, standard library (libstdc++ vs libc++, debug/release), exception and RTTI settings, `_GLIBCXX_DEBUG`, C++ standard/library features, symbol visibility, and compile definitions. Inline functions and templates are emitted into consumers, so two copies of a header can produce ODR or symbol issues if configuration differs. Mixing static and shared libraries multiplies allocator and runtime-state problems.',
      '',
      'Package managers such as vcpkg and Conan help with acquisition, version resolution, build configurations, and toolchain integration. They do not erase ABI incompatibility: you still need a consistent toolchain/configuration and compatible binary packages or build from source. CMake’s `find_package`/imported targets express usage requirements; pkg-config is common for C libraries. Keep ABI-stable public interfaces narrow (C-style or PIMPL) when binary distribution matters.',
      '',
      'Before debugging source, verify the dependency graph: which exact library files are linked, which headers were found, which runtime libraries load, and whether all targets use the same configuration. “It compiles against one version and runs against another” is an ABI/environment bug, not a logic bug.',
    ),
    cContrast:
      'C has a small, stable ABI and mostly header + library compatibility. C++ exposes compiler/standard-library ABI and inlined code. Cargo gets a consistent dependency build for Rust packages, but still cares about linking, C dependencies, and FFI. No modern language escapes ABI at the binary boundary.',
    checklist: [
      'Do all targets use compatible compiler/STL/config flags?',
      'Which headers and library binaries were actually selected?',
      'Are debug and release runtimes mixed?',
      'Would a C ABI or PIMPL boundary isolate the dependency?',
    ],
    followUps: [
      'Why does `_GLIBCXX_DEBUG` need to match across libraries?',
      'How can PIMPL improve ABI stability, and what does it cost?',
    ],
    references: [
      { label: 'C++ Core Guidelines: ABI', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-abi' },
      { label: 'vcpkg docs', url: 'https://learn.microsoft.com/vcpkg/' },
    ],
    tags: ['dependencies', 'abi', 'cmake', 'packaging'],
    difficulty: 3,
    minutes: 10,
  },
  {
    id: 'shared-lockfiles-reproducibility',
    phase: 7,
    track: 'shared',
    type: 'concept',
    title: 'Which toolchain, flag, and target inputs does a Cargo/C++ lockfile fail to pin?',
    question:
      'A team commits `Cargo.lock`, pins every package version, and still gets different binaries on two machines. What else determines the build, and how does C++ dependency locking compare?',
    answer: md(
      'A lockfile pins dependency resolution: exact package versions and, in Cargo, checksums/sources. `cargo build --locked` fails if resolution would change, and `--frozen` also forbids network access. That makes dependency selection repeatable. It does not pin the compiler version, target, linker/sysroot, C library, environment variables, build scripts’ external tools, or arbitrary generated inputs.',
      '',
      'Reproducible builds also require a pinned toolchain/target, consistent build profiles/flags, network-free vendored sources, and deterministic build scripts/proc macros (no timestamps, host paths, randomness, or host-dependent ordering). For C/C++, there is no universal lockfile: Conan has lockfiles, vcpkg has baseline/versioning, system packages and CMake’s find_package may resolve whatever is installed. Toolchain and ABI settings remain part of the result.',
      '',
      'For supply-chain safety, lockfiles help only if reviewed and combined with advisory/audit tooling, checksum verification, controlled registries or vendoring, and minimal dependency/feature sets. In C++, audit the actual linked binaries and package manager metadata too.',
    ),
    cContrast:
      'Cargo has built-in resolution, checksums, and a lockfile for the crate graph. C++ projects compose system packages, package managers, vendored source, and prebuilt binaries with no universal resolver or lock format. Both need toolchain and configuration pinning for true reproducibility.',
    checklist: [
      'Is the dependency graph locked and verified?',
      'Is the compiler/toolchain and target pinned?',
      'Are build scripts/proc macros deterministic?',
      'Can the build run offline from vendored/archived sources?',
    ],
    followUps: [
      'Why do libraries often not commit `Cargo.lock`, while binaries do?',
      'What makes a build script non-reproducible?',
    ],
    references: [
      { label: 'Cargo Book: Cargo.lock', url: 'https://doc.rust-lang.org/cargo/guide/cargo-toml-vs-cargo-lock.html' },
      { label: 'Reproducible Builds', url: 'https://reproducible-builds.org/docs/' },
    ],
    tags: ['packaging', 'reproducibility', 'cargo', 'dependencies'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'shared-ffi-boundary',
    phase: 7,
    track: 'shared',
    type: 'review',
    title: 'Which ABI, layout, ownership, and error contracts cross a C++/Rust FFI boundary?',
    question:
      'A Rust crate exposes a C API to a C++ application (or the reverse). Beyond matching function names, what contracts must hold for ownership, errors, memory, and layout?',
    answer: md(
      '**Layout and calling:** use `#[repr(C)]`/C-compatible types, `extern "C"` functions, and an agreed ABI. Do not pass Rust `Vec`, `String`, trait objects, references with borrowed lifetimes as raw C structs, or C++ standard-library types across a C ABI. Opaque handles hide implementation layout; accessors/free functions operate on them.',
      '',
      '**Ownership:** document every pointer’s owner and lifetime. Typically the side that allocates frees. For Rust, convert owned allocations explicitly with `Box::into_raw`/`Box::from_raw` or into raw parts and reconstruct only with matching length/capacity/allocator; expose a destructor function so C callers do not call the wrong free. Never free with a different allocator. Strings need explicit pointer + length or a NUL-terminated C string contract (`CString`/`CStr`).',
      '',
      '**Errors and unwinding:** C has no exceptions. Do not let C++ exceptions or Rust panics unwind across the C ABI: catch at the boundary and return status codes, or configure abort. Translate errors explicitly and keep partial output states defined. C++ and Rust may use wrapper crates/tools (bindgen, cbindgen, cxx) to generate glue, but the ownership/error model is still your design. Avoid callbacks that store borrowed pointers without a documented lifetime.',
    ),
    cContrast:
      'C is the shared ABI substrate. C++ adds mangling and exceptions; Rust adds ownership, panics, and an unstable native ABI. Both languages therefore require an explicit boundary layer with C-compatible types and hand-written ownership/error rules. C’s lack of type-level ownership is the price of portability.',
    checklist: [
      'Is every type layout C-compatible and explicitly annotated?',
      'Who allocates and who frees? With which allocator?',
      'Can an exception or panic cross the boundary?',
      'Are lengths, nullability, alignment, and string termination specified?',
    ],
    followUps: [
      'Why is passing a Rust `Vec<T>` by value to C undefined?',
      'How should a callback signal an error back across the boundary?',
    ],
    references: [
      { label: 'Rustonomicon: FFI', url: 'https://doc.rust-lang.org/nomicon/ffi.html' },
      { label: 'Rust Book: calling unsafe functions', url: 'https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html' },
    ],
    tags: ['ffi', 'abi', 'unsafe', 'review'],
    difficulty: 4,
    minutes: 12,
  },
  {
    id: 'shared-cross-compilation',
    phase: 7,
    track: 'shared',
    type: 'concept',
    title: 'How do target triples, sysroots, and cross-linkers change host versus target builds?',
    question:
      'The same source builds for your laptop and an embedded ARM board. Which parts of the toolchain change, what runs on the host versus the target, and where do “works natively” builds break?',
    answer: md(
      'Cross-compiling means the compiler runs on a host but generates code for a different target triple (architecture, vendor, OS, ABI/environment). You need target-aware compiler/backend, target headers/libraries/sysroot, a compatible linker and startup files, and often an emulator or device for testing. Arithmetic widths, endianness, alignment, pointer size, atomic support, and available OS APIs may differ; use target configuration and conditional compilation deliberately.',
      '',
      'Build tooling splits by where it runs: compilers, linkers, Cargo/CMake, and host tools run on the host; procedural macros and Cargo build scripts compile and run on the host, but their output must describe target code. A dependency may need to be built for the target, while build-dependencies are built for the host. Rust uses target triples plus `.cargo/config.toml` linker settings and installed `rust-std` targets; CMake uses a toolchain file with compilers, sysroot, and find-root settings.',
      '',
      'C/C++ dependencies must also be built for the target with a compatible libc/ABI. Static linking, libc choice (glibc vs musl), C++ runtime, and exception/unwind support affect the result. Validate on the real target—neon/big-endian/alignment bugs rarely show up in a native build. Rust code using `cfg(target_...)` or inline assembly needs platform-specific review.',
    ),
    cContrast:
      'C and C++ cross-compilation is the familiar toolchain/sysroot/linker problem, made harder by C++ runtime and ABI. Cargo handles more of the build graph but still requires target toolchains, linker configuration, and host/target separation for build scripts and proc macros. Both need target testing.',
    checklist: [
      'Is every tool and dependency targeting the right triple?',
      'Do build scripts/proc macros run on the host and output for the target?',
      'Are libc, C++ runtime, and linker compatible with the target?',
      'Can the artifact be run on real hardware or a faithful emulator?',
    ],
    followUps: [
      'Why are proc macros compiled for the host?',
      'What breaks when targeting a big-endian or 32-bit platform?',
    ],
    references: [
      { label: 'Cargo Book: cross-compilation', url: 'https://doc.rust-lang.org/cargo/reference/config.html' },
      { label: 'CMake: toolchains', url: 'https://cmake.org/cmake/help/latest/manual/cmake-toolchains.7.html' },
    ],
    tags: ['cross-compilation', 'tooling', 'build', 'abi'],
    difficulty: 4,
    minutes: 11,
  },

  {
    id: 'shared-review-method',
    phase: 8,
    track: 'shared',
    type: 'review',
    title: 'Which ownership, lifetime, unsafe, and concurrency features do you audit first in an unfamiliar module?',
    question:
      'You are handed a module in an unfamiliar C++ or Rust codebase and asked to find the riskiest issues. What is your reading order, and what evidence do you write down?',
    answer: md(
      '1. **Build and boundaries.** Read the build files/manifest first: targets, dependencies, features, compiler flags, unsafe/FFI settings, and exposed public API. Know what this module is allowed to do and who links to it.',
      '2. **Public types and ownership.** Identify the main types, who owns each resource, what can be null/empty/invalid, what is borrowed and for how long, and which invariants the types do not encode. In C++, check special members, destructors, and smart pointers; in Rust, lifetimes, `Drop`, interior mutability, and `unsafe`.',
      '3. **Control and error paths.** Trace the entry points and at least one failure path. Where do resources get released, errors propagate, partial state roll back, panics/exceptions get caught, and callbacks run?',
      '4. **Shared state and concurrency.** Find globals/statics, locks, atomics, channels, async spawns, and invariants spanning multiple operations. Ask what happens on cancellation, panic/unwind, or thread interleaving.',
      '5. **Unsafe/FFI and tests.** Treat every `unsafe`/C boundary as a proof to audit. Check whether tests cover invalid input, lifetime edges, concurrency, and failure paths—not just the happy path.',
      '',
      'Write findings as: severity, location, triggering condition, and why it violates an invariant. Say explicitly what you could not verify in the time available; that is better review behavior than inventing certainty.',
    ),
    cContrast:
      'C++ review emphasizes special members, lifetime/ownership conventions, exception safety, and undefined behavior that the compiler cannot see. Rust review can trust safe ownership/aliasing checks for many issues, then concentrates on logic/invariants, panics/blocking, async cancellation, and the soundness of `unsafe`/FFI.',
    checklist: [
      'Did I read the build/API boundary before line-level code?',
      'Can I state every type’s ownership and validity invariant?',
      'Did I trace an error, unwind/panic, and cancellation path?',
      'Did I audit every unsafe/FFI/global state edge?',
    ],
    followUps: [
      'What would you review first if you only had five minutes?',
      'What is an example of a bug the compiler cannot catch in safe Rust?',
    ],
    references: [
      { label: 'Google Engineering Practices: code review', url: 'https://google.github.io/eng-practices/review/' },
      { label: 'C++ Core Guidelines', url: 'https://isocpp.github.io/CppCoreGuidelines/' },
      { label: 'Rust API Guidelines', url: 'https://rust-lang.github.io/api-guidelines/' },
    ],
    tags: ['review', 'code-reading', 'interview', 'api-design'],
    difficulty: 3,
    minutes: 10,
  },
  {
    id: 'cpp-moved-from-state',
    phase: 8,
    track: 'cpp',
    type: 'interview',
    title: 'Which operations remain valid on a moved-from C++ object?',
    question:
      'After `auto b = std::move(a);`, a colleague reads `a` and expects it to be empty. What does the standard actually promise, what operations are safe, and how should a type document its moved-from state?',
    answer: md(
      'A move constructor/assignment transfers resources and leaves the source in a valid but unspecified state (unless the type documents more). “Valid” means invariants that the type’s operations—including destruction and assignment—rely on still hold; it does not mean “empty” or “equal to a default value.” You may destroy, assign to, or reset the object; do not read its value or rely on its previous contents. Some standard types give stronger guarantees: a moved-from `unique_ptr` is empty, while a moved-from `std::vector`/`std::string` is valid but unspecified.',
      '',
      'The standard library’s own algorithms (for example, reallocation) move from elements they will immediately overwrite or destroy, which is why the weak guarantee is enough for generic containers. A custom type should document any stronger moved-from invariant it wants callers to rely on, and should make operations safe on that state. Self-move-assignment is generally allowed to leave a valid unspecified value; only assign if you depend on the result.',
      '',
      'In review, flag code that reads a moved-from object or passes it by value repeatedly. Also check that a moved-from type’s destructor and assignment are actually safe for the state its move leaves behind. Rust avoids this class of question in safe code by making a moved-from binding unusable at compile time.',
    ),
    cContrast:
      'C has no moves; copying bytes leaves both objects usable. C++ moves are an optimization that transfers resources and leaves a valid-but-unspecified source. Rust moves the resource and statically invalidates the source, so there is no moved-from value to inspect.',
    checklist: [
      'Does code read a moved-from object?',
      'Is “empty” actually guaranteed for this type?',
      'Are assignment/destruction safe on the source state?',
      'Does this API need move semantics at all?',
    ],
    followUps: [
      'Which standard types guarantee a specific moved-from state?',
      'How does Rust eliminate this issue, and what replaces it?',
    ],
    references: [
      { label: 'cppreference: move constructor', url: 'https://en.cppreference.com/w/cpp/language/move_constructor' },
      { label: 'C++ Core Guidelines: move semantics', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-move' },
    ],
    tags: ['move', 'interview', 'api-design', 'semantics'],
    difficulty: 3,
    minutes: 9,
  },
  {
    id: 'shared-release-only-bug',
    phase: 8,
    track: 'shared',
    type: 'interview',
    title: 'Which C++/Rust features behave differently in debug and release builds?',
    question:
      'Debug builds pass; optimized builds fail, possibly only under load. What classes of defect produce release-only failures, and what is your debugging plan in C++ and Rust?',
    answer: md(
      'Release-only behavior usually means the optimizer exposed a program that already had undefined behavior, or debug-only checks were removed. Common C++ causes: reading uninitialized memory, out-of-bounds/dangling access, signed overflow, strict-aliasing or lifetime violations, data races, use of a destroyed object, and code guarded by `assert`/`NDEBUG`. In Rust, safe code should not have UB; suspects shift to unsafe/FFI, interrupted async state, timing/data races, `debug_assert!`-guarded invariants, and overflow semantics (debug builds panic on overflow, release builds generally wrap unless `overflow-checks` is enabled).',
      '',
      'Plan: reproduce with symbols and minimal optimization differences; compare debug vs release flags; run ASan/UBSan/TSan or Miri where applicable; bisect flags and input; add logging/assertions in a diagnostic build; inspect disassembly or optimization remarks for the failing path. Treat `-fno-strict-aliasing` or `-O0` making the bug disappear as evidence pointing to UB, not a fix. In Rust, try `RUSTFLAGS="-C debug-assertions=yes -C overflow-checks=yes"` on a release profile, check `cfg(debug_assertions)`, and audit unsafe blocks and FFI. Only conclude “compiler bug” after ruling out UB and reducing to a reproducible case.',
    ),
    cContrast:
      'C++ compilers optimize aggressively under the assumption that no UB occurs; debug builds hide that assumption. Rust safe code moves many such bugs to compile time, but unsafe code, FFI, concurrency, and debug/release behavior differences remain. Both languages reward understanding what the compiler is allowed to assume.',
    checklist: [
      'What differs between builds (optimization, asserts, overflow, features)?',
      'Is there UB, a data race, or an unsafe/FFI path?',
      'Does disabling optimization just mask the defect?',
      'Can I reproduce it reliably and reduce the input?',
    ],
    followUps: [
      'Why can a data race appear only under optimization?',
      'How do Rust debug and release profiles differ by default?',
    ],
    references: [
      { label: 'cppreference: undefined behavior', url: 'https://en.cppreference.com/w/cpp/language/ub' },
      { label: 'Rust Reference: behavior considered undefined', url: 'https://doc.rust-lang.org/reference/behavior-considered-undefined.html' },
      { label: 'Cargo profiles', url: 'https://doc.rust-lang.org/cargo/reference/profiles.html' },
    ],
    tags: ['debugging', 'ub', 'performance', 'interview'],
    difficulty: 4,
    minutes: 11,
  },
  {
    id: 'rust-arc-mutex-design',
    phase: 8,
    track: 'rust',
    type: 'interview',
    title: 'How do `Arc<Mutex<T>>`, `Arc<RwLock<T>>`, atomics, channels, and scoped threads share Rust state?',
    question:
      'An interviewer asks you to let several worker threads update shared state. When is `Arc<Mutex<T>>` the answer, what are the pitfalls, and what alternatives might be better?',
    answer: md(
      '`Arc<Mutex<T>>` combines shared ownership (`Arc`) with exclusive access (`Mutex`), and is `Send + Sync` when `T: Send`. Clone the `Arc` to each thread, lock to access. Pitfalls: overusing a global lock and serializing everything; lock contention and convoying; deadlocks from inconsistent lock order or re-locking; forgetting that `Arc` synchronization is not the same as protecting compound invariants; holding the guard across `.await` (use no blocking guard across await; an async mutex only if truly needed); and poisoning—`std::sync::Mutex` returns a `PoisonError` after a panic, so decide whether to recover the data or propagate an error rather than blindly `unwrap` in production paths.',
      '',
      'Alternatives: let each worker own its shard and merge results at the end; use channels/message passing with a single owner thread; `thread::scope` to borrow state and avoid `Arc`; atomics for simple counters/flags; `RwLock` for read-heavy state; scoped parallel iterators or join-based libraries; or an async-aware actor/task design. Reduce shared mutable state rather than making it easier to lock.',
      '',
      'A strong interview answer states the invariant, which data is protected by which lock, lock ordering, what happens on panic/cancellation, and how the design scales with contention—not just the type name.',
    ),
    cContrast:
      'C++ would use `std::shared_ptr` plus a mutex or, better, unique ownership with references captured by threads. It would require the same invariant/lock-order reasoning without `Send`/`Sync` checks. Rust’s types reject some unsafe sharing mistakes, but `Arc<Mutex<T>>` is still a design choice with performance and liveness costs.',
    checklist: [
      'What invariant does the mutex protect?',
      'Is shared ownership actually needed?',
      'What is the lock ordering, and can a panic/cancellation leave state inconsistent?',
      'Would ownership transfer, sharding, or channels scale better?',
    ],
    followUps: [
      'Why does `Arc<Mutex<T>>` not prevent deadlocks?',
      'When would you use `RwLock` instead, and what is its risk?',
    ],
    references: [
      { label: 'Rust Book: shared state', url: 'https://doc.rust-lang.org/book/ch16-03-shared-state.html' },
      { label: 'std::sync::Mutex', url: 'https://doc.rust-lang.org/std/sync/struct.Mutex.html' },
    ],
    tags: ['concurrency', 'interview', 'send-sync', 'api-design'],
    difficulty: 4,
    minutes: 11,
  },
];
