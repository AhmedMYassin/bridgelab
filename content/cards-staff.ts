import type { Card } from '../src/types';
import { md } from './format';

/**
 * Staff-track expansion.
 *
 * These cards deliberately add the missing dimensions: code reading,
 * prediction, review, design, incident reasoning, and staff-scope judgment.
 * The answer is still concept-first: name the rule, explain why it exists,
 * then show how it changes what you do in code.
 */
export const staffCards: Card[] = [
  /* ------------------------------------------------------------------ */
  /* Phase 0 — learn to read compiler and tool output                    */
  /* ------------------------------------------------------------------ */
  {
    id: 'shared-compiler-error-triage',
    phase: 0,
    track: 'shared',
    type: 'reading',
    level: 2,
    competency: 'debugging-testing',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'compiler-diagnostics',
    title: 'How do C++ template instantiation and Rust generic bound errors report a missing method?',
    question:
      'The compiler points at `value.prepare()` and says `Job` has no member named `prepare`. What is the first useful question, and why is the error at the template or generic body rather than at the call site?',
    code: {
      cpp: {
        language: 'cpp',
        caption: 'A diagnostic points through the instantiation stack.',
        content: `template <typename T>
void process(T value) {
    value.prepare();
}

struct Job { void run(); };

int main() {
    Job job;
    process(job);
}`,
      },
      rust: {
        language: 'rust',
        caption: 'Rust reports the missing operation against the generic body.',
        content: `fn process<T>(value: T) {
    value.prepare(); // error: no method named \`prepare\` found for type parameter T
}

struct Job;
impl Job { fn run(&self) {} }

fn main() {
    process(Job);
}`,
      },
    },
    answer: md(
      'Read the **first** error and the instantiation trace, not the last line. The template body is not wrong in isolation: `T` is only known to have `prepare()` when `process<Job>` is instantiated. The compiler is saying the chosen `Job` does not satisfy an operation the template actually performs.',
      '',
      'The useful question is “what capability does this template require, and where is that requirement stated?” Here it is implicit in the body. The fix is either to give `Job` that operation (if the domain needs it), constrain the template with a concept or `requires` clause, or change the abstraction so `prepare` is not required. Do not add a dummy `prepare()` just to silence the compiler; that hides an API contract that callers and reviewers cannot see.',
      '',
      'This is C++’s late checking: the definition is parsed without a concrete `T`, then instantiated against `Job`. Rust’s equivalent is usually reported at the generic definition because the bound is missing there. Either way, the skill is separating “the type cannot do the operation” from “the operation is the wrong design.”',
    ),
    cContrast:
      'C macros or `void *` callbacks hide the requirement until runtime or until a function pointer cast fails. C++ and Rust move the requirement into instantiation or trait bounds; the diagnostic is evidence about a contract, not a list of typos to patch.',
    checklist: [
      'What is the first error, and what is the instantiation path?',
      'Which concrete type supplies the failing member?',
      'Is the requirement real domain behavior or accidental?',
      'Should the fix be on the type, the constraint, or the abstraction?',
    ],
    followUps: [
      'How would a concept change the diagnostic and the API contract?',
      'When would a type-erased interface be better than a template here?',
    ],
    references: [
      { label: 'cppreference: constraints and concepts', url: 'https://en.cppreference.com/w/cpp/language/constraints' },
    ],
    tags: ['compile-time', 'templates', 'diagnostics', 'api-design'],
    difficulty: 2,
    minutes: 7,
    standard: 'C++20',
    rubric: {
      mustHit: [
        'Reads the first error and instantiation trace.',
        'Explains that the template requirement is checked at instantiation.',
        'Offers a real fix: implement the operation, constrain the template, or change the abstraction.',
      ],
      redFlags: [
        'Treats every diagnostic line as a separate bug.',
        'Adds a dummy method solely to silence the compiler.',
      ],
    },
    staffSignal: ['Reads evidence before proposing a change', 'Distinguishes a type defect from an API defect'],
  },
  {
    id: 'rust-borrow-conflict-read',
    phase: 0,
    track: 'rust',
    type: 'reading',
    level: 2,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'borrow-checking',
    title: 'Which line does Rust’s borrow checker reject, and which aliasing rule is it enforcing?',
    question:
      'This safe Rust program does not compile. Identify the rejected line, explain what `first` would point into, and give two fixes with different costs.',
    code: {
      language: 'rust',
      caption: 'A shared borrow is held across a mutation that may move the buffer.',
      content: `fn main() {
    let mut names = vec![String::from("a")];
    let first = &names[0];
    names.push(String::from("b"));
    println!("{first}");
}`,
    },
    answer: md(
      'The rejection is at `names.push(...)`: `first` is a shared borrow of an element inside the `Vec`’s allocation, while `push` requires mutable access to the `Vec` and may reallocate. If the push were allowed, `first` would point into freed or moved storage while `println!` still expected a valid `&String`.',
      '',
      'The borrow checker is enforcing two ideas at once: `first` keeps the current allocation alive and stable, and mutation through `names` would invalidate the path that produced `first`. It does not matter that `first` is not used until the last line; its lifetime spans the use.',
      '',
      'Fixes: (1) use `first` before `push` or copy/clone its value if you need the old value later; (2) use an index or reacquire the reference after the mutation; (3) if the old value must survive, own it (`String`) rather than borrow it. Cloning everything is valid but hides whether ownership is actually required.',
    ),
    cContrast:
      'C and C++ would compile the equivalent pointer or reference; reallocation turns it into a dangling pointer, and use is undefined behavior. Rust rejects the simultaneous access at compile time. The cost is that some valid patterns need indices, split borrows, or owned values.',
    checklist: [
      'What storage does the borrow point into?',
      'Which operations may move or free that storage?',
      'What is the last use of the borrow?',
      'Is ownership, an index, or a shorter borrow the right fix?',
    ],
    followUps: [
      'How would the answer change if `names` were a `Vec<&str>`?',
      'How could `split_at_mut` allow two mutable regions without a clone?',
    ],
    references: [
      { label: 'Rust Book: references and borrowing', url: 'https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html' },
    ],
    tags: ['borrowing', 'lifetimes', 'code-reading', 'review'],
    difficulty: 2,
    minutes: 7,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Identifies `names.push(...)` as the conflict.',
        'Connects the borrow to the Vec allocation and possible reallocation.',
        'Offers a fix that matches whether ownership or a short borrow is needed.',
      ],
      redFlags: [
        'Says the borrow checker is “just being strict” without naming the invalidated path.',
        'Always answers “clone it” without discussing ownership.',
      ],
    },
    staffSignal: ['Explains a compiler rejection in terms of program invariants'],
  },
  {
    id: 'shared-build-log-triage',
    phase: 0,
    track: 'shared',
    type: 'reading',
    level: 2,
    competency: 'build-tooling-abi',
    scope: 'module',
    artifact: 'answer',
    familyId: 'build-triage',
    title: 'Which missing symbol, library, or ABI mismatch causes a linker error after compilation?',
    question:
      'The source compiles, then the link fails. What has already been proven, what has not, and what are the first three things you would inspect?',
    code: {
      language: 'text',
      caption: 'A build log from a CMake project.',
      content: `$ cmake --build build
[ 40%] Linking CXX executable app
/usr/bin/ld: undefined reference to
  make_request(std::__cxx11::basic_string<char> const&)
collect2: error: ld returned 1 exit status`,
    },
    answer: md(
      'Compilation succeeded for the translation units that were compiled: their syntax and types were accepted. Linking failed because some code path references a symbol whose **definition** was not found in any object file or library the linker searched. The compiler cannot prove that a definition exists in another translation unit or library.',
      '',
      'First inspect the symbol demangled and the exact signature: is `make_request` declared but never defined, defined with different parameters or a different ABI tag, defined in a source file missing from the target, or defined in a library that is not linked? Then check the target graph for the source/library and the link line (`ninja -v`, `make VERBOSE=1`). Finally compare the failing build with a known-good build: compiler, flags, `std::__cxx11` ABI, and linked libraries.',
      '',
      'The `std::__cxx11::basic_string` in the symbol is a clue about the C++ ABI configuration. A mismatch in `_GLIBCXX_USE_CXX11_ABI` can produce missing symbols even when the source looks correct. Do not “fix” this with a cast; fix the build contract.',
    ),
    cContrast:
      'In C, a missing definition is the same linker problem, but C’s symbols are simpler and there is less ABI variation. C++ adds namespaces, overloading, mangling, inline/template instantiation, and standard-library ABI, so “the header declares it” is not enough.',
    checklist: [
      'What failed: compile, assemble, link, load, or run?',
      'What exact symbol and signature is missing?',
      'Which target or library should define it?',
      'Is a configuration or ABI difference hiding the definition?',
    ],
    followUps: [
      'What would you inspect if the symbol exists but the program crashes at load time?',
      'How would you make this build reproducible across machines?',
    ],
    references: [
      { label: 'GCC: ABI policy and guidelines', url: 'https://gcc.gnu.org/onlinedocs/libstdc++/manual/abi.html' },
    ],
    tags: ['build', 'linking', 'debugging', 'abi'],
    difficulty: 2,
    minutes: 8,
    rubric: {
      mustHit: [
        'Separates compile-time checking from link-time symbol resolution.',
        'Names missing definition, missing library/source, wrong signature, or ABI mismatch as hypotheses.',
        'Checks target graph and actual link line.',
      ],
      redFlags: [
        'Suggests editing the source before checking the link graph.',
        'Ignores the ABI tag in the symbol.',
      ],
    },
    staffSignal: ['Uses build evidence to narrow a diagnosis', 'Communicates a toolchain failure without guessing'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 1 — program model, symbols, DSOs, crate graph                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'cpp-abi-symbol-read',
    phase: 1,
    track: 'cpp',
    type: 'reading',
    level: 3,
    competency: 'build-tooling-abi',
    scope: 'module',
    artifact: 'answer',
    familyId: 'abi-symbols',
    title: 'Which ABI facts do `nm -C` symbols expose in a shared library?',
    question:
      'A vendor ships `libauth.so`. You inspect its exported symbols and see this. What is useful here, and why can an application still fail to link or crash at runtime?',
    code: {
      language: 'bash',
      caption: 'Demangled dynamic symbols from a shared object.',
      content: `$ nm -D -C libauth.so | grep verify
0000000000012a40 T auth::verify(std::__cxx11::basic_string<char, std::char_traits<char>, std::allocator<char> > const&)
0000000000012b10 W auth::detail::checked(bool)`,
    },
    answer: md(
      '`nm` shows the **symbol names present in the object file**. `T` is a defined text symbol; `W` is a weak symbol. `-C` demangles names so you can see the namespace, parameter types, and the `std::__cxx11` ABI namespace. That tells you which definitions this library can satisfy and which standard-library string ABI it was built against.',
      '',
      'It does not prove call compatibility. An application can still fail if its header expects a different signature, if it uses a different `_GLIBCXX_USE_CXX11_ABI` value, if a different compiler or standard-library version lays out an object differently, or if the loader resolves a different library at runtime. A symbol can exist and still be called with an incompatible object layout, exception model, or ownership convention.',
      '',
      'For a stable interface, inspect the exported API boundary rather than relying on C++ mangled names. Prefer a C ABI or a deliberately versioned pure-virtual/factory interface, pin the toolchain, and test the consumer with the exact deployed shared library (`ldd`, rpath, `LD_DEBUG=libs` if needed).',
    ),
    cContrast:
      'C exposes a simple, mostly stable symbol and calling convention. C++ exports mangled names plus ABI-sensitive object layouts and runtime services. Rust has no stable native ABI, so `extern "C"` or a wrapper crate is the usual boundary. The symbol table is necessary evidence, not a compatibility guarantee.',
    checklist: [
      'What symbol is defined, undefined, local, or weak?',
      'Does the consumer compile against the same headers and ABI configuration?',
      'Which library will the loader actually resolve at runtime?',
      'Is the public boundary C-compatible or explicitly versioned?',
    ],
    followUps: [
      'How would `objdump -T` or `readelf --dyn-syms` add to this picture?',
      'What would you put in a compatibility test for a shipped shared library?',
    ],
    references: [
      { label: 'GCC: libstdc++ ABI', url: 'https://gcc.gnu.org/onlinedocs/libstdc++/manual/abi.html' },
    ],
    tags: ['abi', 'linking', 'tooling', 'code-reading'],
    difficulty: 3,
    minutes: 10,
    standard: 'C++17/20 on Itanium ABI',
    rubric: {
      mustHit: [
        'Reads the symbol and the `std::__cxx11` ABI namespace.',
        'Explains that a present symbol does not prove ABI compatibility.',
        'Mentions loader resolution, compiler/STL differences, or ownership contracts.',
      ],
      redFlags: [
        'Concludes the library is compatible because the symbol is found.',
        'Treats mangled names as a stable cross-language API.',
      ],
    },
    staffSignal: ['Reasons about binary compatibility beyond source compatibility'],
  },
  {
    id: 'cpp-dso-odr-review',
    phase: 1,
    track: 'cpp',
    type: 'review',
    level: 3,
    competency: 'build-tooling-abi',
    scope: 'module',
    artifact: 'diff',
    familyId: 'odr-and-linkage',
    title: 'Which ODR, layout, or visibility mismatch breaks this shared-library boundary?',
    question:
      'A header defines `Config` differently depending on a macro. Two shared libraries include it with different macro settings, and an application passes a `Config` between them. What is wrong, and why might no compiler diagnose it?',
    code: {
      language: 'cpp',
      caption: 'The same header is compiled with different configuration in two DSOs.',
      content: `// config.hpp
#ifdef FAST_RETRIES
struct Config { int retries = 1; int timeout = 50; };
#else
struct Config { int retries = 3; int timeout = 50; int backoff = 2; };
#endif

// libA.cpp: #define FAST_RETRIES before including config.hpp
// libB.cpp: includes config.hpp without FAST_RETRIES
void configure(const Config& c);`,
    },
    answer: md(
      'The program contains two incompatible definitions of the same type in different translation units/DSOs. That violates the ODR: the class has different size/layout and different meaning depending on configuration. A compiler only sees one translation unit at a time and may not diagnose the mismatch. The linker mainly sees symbols, not C++ type identity, and the dynamic loader does not validate struct layout.',
      '',
      'If `libA` constructs a `Config` with the smaller layout and `libB` reads `backoff`, the read is out of bounds or reads unrelated memory. Passing by value can be worse: caller and callee disagree on size, registers/stack layout, or copy behavior. Even if it appears to work, optimization and inlining can change the failure.',
      '',
      'Fix the design, not just the macro: make `Config` layout independent of per-consumer configuration, move the option into a runtime field or an opaque builder, or produce one compiled configuration per ABI. At a public boundary, use an opaque handle plus accessor functions or a C-compatible struct whose layout is explicitly fixed and versioned. Add a test that builds and links consumers with the intended configurations.',
    ),
    cContrast:
      'C has the same risk with conditional struct definitions, but C++ adds classes, inline functions, templates, and name mangling that make “same header, different TU” more dangerous. Rust avoids most C++ ODR hazards through crate metadata and coherence, but `#[repr(C)]`, features, and FFI still make configuration part of the boundary contract.',
    checklist: [
      'Does any public type layout depend on a macro or feature?',
      'Are all consumers built with one consistent ABI configuration?',
      'Can the boundary be opaque or C-layout instead?',
      'Will a consumer test catch layout/version drift?',
    ],
    followUps: [
      'Why does an ODR violation sometimes go undiagnosed until optimization or LTO?',
      'How would you version an opaque C handle while allowing new fields?',
    ],
    references: [
      { label: 'cppreference: definitions and ODR', url: 'https://en.cppreference.com/w/cpp/language/definition' },
    ],
    tags: ['odr', 'abi', 'linking', 'review'],
    difficulty: 3,
    minutes: 11,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Names ODR violation and layout mismatch.',
        'Explains why compile/link tools may not diagnose it.',
        'Proposes a boundary/layout fix, not just removing a warning.',
      ],
      redFlags: [
        'Assumes identical header text guarantees identical compiled types.',
        'Suggests passing the struct across the boundary by value.',
      ],
    },
    staffSignal: ['Recognizes configuration as part of an ABI contract', 'Proposes a design that prevents recurrence'],
  },
  {
    id: 'rust-crate-graph-read',
    phase: 1,
    track: 'rust',
    type: 'reading',
    level: 2,
    competency: 'build-tooling-abi',
    scope: 'module',
    artifact: 'answer',
    familyId: 'cargo-graph',
    title: 'How does Cargo resolve duplicate `rand` versions and semver compatibility?',
    question:
      'The reverse dependency tree shows `rand` is used both directly and through `json`. Why can two versions of the same crate coexist, and when does that become a problem?',
    code: {
      language: 'bash',
      caption: 'Reverse dependency tree for one crate.',
      content: `$ cargo tree -i rand
rand v0.8.5
├── app v0.1.0
└── json v2.0.1
    └── app v0.1.0`,
    },
    answer: md(
      '`cargo tree -i rand` answers “who depends on `rand`?” A direct dependency appears under `app`; `json` also depends on it. The important question is whether those edges resolve to the **same compatible version**. If `app` asks for `rand 0.8` and `json` asks for `rand 0.8.5`, Cargo can unify them. If one asks for `0.7` and another for `0.8`, Cargo may compile two majors because they are semver-incompatible.',
      '',
      'Two versions can coexist because Rust crate types are identified by package identity/version; each version gets its own code. That is often safe but increases binary size, compile time, and type incompatibility: a `rand::Rng` from 0.7 is not the same type as one from 0.8 and cannot be passed across the API. Proc-macro crates and global state can also surprise you when duplicated.',
      '',
      'Use the tree to find the direct owner, then inspect `Cargo.toml` requirements and feature unification. `cargo tree -d` shows duplicate versions. Fix by aligning semver ranges, upgrading the oldest consumer, or isolating the dependency behind your own abstraction. Do not add a `[patch]` without understanding what it changes for every consumer.',
    ),
    cContrast:
      'C dependency management often relies on system packages or vendored source and has no universal resolver; duplicate versions can collide at link time. Cargo resolves and compiles a graph, so duplicates are explicit and mostly safe, but type identity and binary size still make them a design concern.',
    checklist: [
      'Which direct dependencies pull this crate in?',
      'Are the version requirements semver-compatible?',
      'Does duplication affect public types, proc macros, or binary size?',
      'Can the graph be simplified instead of patched?',
    ],
    followUps: [
      'What does `cargo tree -d` show that `-i` does not?',
      'Why can two versions of a `rand` type not be substituted for each other?',
    ],
    references: [
      { label: 'Cargo Book: cargo tree', url: 'https://doc.rust-lang.org/cargo/commands/cargo-tree.html' },
    ],
    tags: ['cargo', 'dependencies', 'build', 'code-reading'],
    difficulty: 2,
    minutes: 8,
    standard: 'Cargo 1.80+',
    rubric: {
      mustHit: [
        'Explains reverse dependency edges.',
        'Distinguishes compatible unification from multiple major versions.',
        'Names a real consequence: type mismatch, binary size, compile time, or proc-macro duplication.',
      ],
      redFlags: [
        'Assumes Cargo always uses one version of a crate.',
        'Suggests patching before identifying the direct owner.',
      ],
    },
    staffSignal: ['Uses dependency evidence to simplify rather than mask a problem'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 2 — values, lifetimes, moves, views, Pin                      */
  /* ------------------------------------------------------------------ */
  {
    id: 'cpp-move-elision-predict',
    phase: 2,
    track: 'cpp',
    type: 'predict',
    level: 2,
    competency: 'language-semantics',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'move-and-elision',
    title: 'Which constructors and guaranteed copy elision run in this C++17 snippet?',
    question:
      'Assume the compiler performs standard copy elision where permitted. What constructors run for `a` and `b`, and why is `std::move(a)` not itself a move?',
    code: {
      language: 'cpp',
      caption: 'A factory return and an explicit move.',
      content: `struct T {
    T() { std::cout << "ctor "; }
    T(const T&) { std::cout << "copy "; }
    T(T&&) { std::cout << "move "; }
};

T make() { return T{}; }

int main() {
    T a = make();
    T b = std::move(a);
}`,
    },
    answer: md(
      'For `T a = make();`, the `T{}` temporary initializes the result object of `make`, and that result object initializes `a`. Since C++17, guaranteed copy elision means no copy/move constructor is required for that chain; the output is `ctor` only. The compiler is not “optimizing away” the copy at the language level here; the prvalue directly initializes the destination.',
      '',
      '`std::move(a)` is a cast to an rvalue expression; it performs no transfer. It makes `T(T&&)` eligible for `b`. Since `a` is a named local, `b` is move-constructed: output `move`. Afterward `a` is valid but unspecified; it still needs to be destructible and assignable, but its old resource/value cannot be assumed.',
      '',
      'A common mistake is believing `std::move` always moves. If the type has no move constructor, or a `const` object is moved, overload resolution may choose the copy constructor. The constructor selected by the expression’s value category is what matters.',
    ),
    cContrast:
      'C has no constructors or move semantics; a struct copy is a bitwise copy and the source remains usable. C++ distinguishes value categories and lets a type transfer resources while leaving the source valid but unspecified. Rust moves by default and makes the source unusable at compile time.',
    checklist: [
      'Is each expression an lvalue, prvalue, or xvalue?',
      'Which constructor is selected, and why?',
      'Is a copy elided by the language or by an optimizer?',
      'Is the moved-from object observed afterward?',
    ],
    followUps: [
      'What changes if `T` has a user-declared destructor?',
      'What does `return std::move(local);` do to elision?',
    ],
    references: [
      { label: 'cppreference: copy elision', url: 'https://en.cppreference.com/w/cpp/language/copy_elision' },
    ],
    tags: ['move', 'copy', 'value-categories', 'code-reading'],
    difficulty: 2,
    minutes: 9,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'States `ctor` for `a` due to guaranteed elision.',
        'States `move` for `b` and explains that `std::move` is a cast.',
        'Mentions the valid-but-unspecified moved-from state.',
      ],
      redFlags: [
        'Claims `std::move` performs the transfer itself.',
        'Counts an extra copy/move for the returned temporary under C++17.',
      ],
    },
    staffSignal: ['Separates language guarantees from optimizer behavior'],
  },
  {
    id: 'rust-borrow-split-read',
    phase: 2,
    track: 'rust',
    type: 'reading',
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'borrow-checking',
    title: 'How does `split_first_mut` return two disjoint mutable borrows from one slice?',
    question:
      'This safe function compiles and returns two `&mut` values. What makes that legal, and what would a hand-written index version fail to prove?',
    code: {
      language: 'rust',
      caption: 'Returning disjoint mutable regions from a slice.',
      content: `fn split_first<T>(xs: &mut [T]) -> (&mut T, &mut [T]) {
    let (first, rest) = xs.split_first_mut().unwrap();
    (first, rest)
}

fn main() {
    let mut xs = [10, 20, 30];
    let (head, tail) = split_first(&mut xs);
    *head += 1;
    tail[0] += 1;
}`,
    },
    answer: md(
      'The returned references point to **disjoint parts** of the same slice: `head` borrows element 0 and `tail` borrows elements 1..; they do not alias each other. `split_first_mut` is a safe standard-library method whose signature expresses that disjointness to the borrow checker. It may use `unsafe` internally, but its safe API contract guarantees the two returned regions do not overlap and remain valid for the input borrow.',
      '',
      'A hand-written version using `&mut xs[0]` and `&mut xs[1..]` may be rejected because the checker generally does not prove that two independently computed index/slice expressions are disjoint. The method gives it a structured split to reason about. This is the key idea: borrow checking is not “only one mutable reference exists anywhere”; it is “mutable references do not alias for the same data.”',
      '',
      'At the API level, the function also documents that the first element and the rest are independent for the caller. If a caller needs to mutate two arbitrary indices in a safe API, the API must encode the disjointness (split methods, indices, or a checked abstraction), not just assert it in prose.',
    ),
    cContrast:
      'C and C++ allow both references/pointers and rely on the caller to keep them disjoint; C++ iterator invalidation is a runtime contract. Rust makes the disjointness part of the borrow checker when the API expresses it, often by using a standard split method whose unsafe interior is already audited.',
    checklist: [
      'Do the returned borrows overlap in the data they access?',
      'Does the API signature encode that disjointness?',
      'Would an index-based rewrite be rejected or need a runtime check?',
      'Is the unsafe interior of the helper sound for all inputs?',
    ],
    followUps: [
      'Why can `split_at_mut` be implemented safely on top of `split_first_mut`?',
      'How would you design an API for mutating two arbitrary indices safely?',
    ],
    references: [
      { label: 'std: split_first_mut', url: 'https://doc.rust-lang.org/std/primitive.slice.html#method.split_first_mut' },
    ],
    tags: ['borrowing', 'lifetimes', 'unsafe', 'api-design'],
    difficulty: 3,
    minutes: 10,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Identifies disjoint regions as the reason both mutable borrows are valid.',
        'Explains that a safe method can hide an unsafe proof obligation.',
        'Relates the signature to API-level disjointness.',
      ],
      redFlags: [
        'Believes Rust permits only one mutable reference in the entire program.',
        'Assumes a safe function cannot contain unsafe code.',
      ],
    },
    staffSignal: ['Reasons about aliasing invariants, not just compiler rules'],
  },
  {
    id: 'cpp-view-lifetime-review',
    phase: 2,
    track: 'cpp',
    type: 'review',
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'module',
    artifact: 'diff',
    familyId: 'views-and-lifetimes',
    title: 'Which dangling `string_view` lifetime bug affects this label helper?',
    question:
      'A teammate proposes this helper to avoid copying labels. What is the defect, why can it compile, and how would you redesign the API for callers that already own storage?',
    code: {
      language: 'cpp',
      caption: 'A non-owning view returned from a local owning string.',
      content: `#include <string>
#include <string_view>

std::string_view current_label() {
    std::string label = "worker-";
    label += "42";
    return label;
}

void log_label(std::string_view label);`,
    },
    answer: md(
      '`current_label()` returns a view of a local `std::string`. When the function returns, `label` is destroyed, so the returned `string_view` points at freed storage. The type does not carry a lifetime; `string_view` is non-owning. The compiler may compile this and a warning/sanitizer may catch it, but it cannot reject every such flow. Using the result is undefined behavior.',
      '',
      'The API also has a design smell: a view-returning function can only safely return a view of storage that outlives the view. Options: (1) return an owning `std::string` when the function creates data; (2) take an output buffer or return a value; (3) if the data is owned elsewhere, return a view of that owner and make the owner explicit, with the caller guaranteeing its lifetime; (4) for a fixed compile-time label, return `std::string_view` over a static/constexpr string, but document why the storage is stable.',
      '',
      'For `log_label`, taking `std::string_view` is fine because the callee only observes during the call. The review question is not “is a view cheap?” but “what object keeps the bytes alive, and can it change or die before the last use?”',
    ),
    cContrast:
      'C might return a `const char*` to a local buffer or static buffer, with the same lifetime hazard and less length information. C++ `string_view` adds length but not ownership or lifetime. Rust’s `&str` adds a checked lifetime; safe Rust would reject returning a reference to a local. Go/Rust-style garbage collection is not present in either.',
    checklist: [
      'What owns the backing bytes?',
      'Does that owner outlive every possible use of the view?',
      'Can the owner reallocate or be mutated while the view is held?',
      'Does the API need ownership rather than a view?',
    ],
    followUps: [
      'When is returning `std::string_view` from a function still a good idea?',
      'How would you test this API with ASan or a debug STL?',
    ],
    references: [
      { label: 'cppreference: std::string_view', url: 'https://en.cppreference.com/w/cpp/string/basic_string_view' },
    ],
    tags: ['views', 'lifetimes', 'api-design', 'review'],
    difficulty: 3,
    minutes: 10,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Identifies dangling view of a destroyed local string.',
        'Explains that `string_view` is non-owning and may compile.',
        'Proposes an owning return or explicit stable owner.',
      ],
      redFlags: [
        'Suggests returning a pointer/reference to the local instead.',
        'Treats the issue as a warning to suppress rather than a lifetime defect.',
      ],
    },
    staffSignal: ['Reviews API lifetime contracts before implementation details'],
  },
  {
    id: 'rust-pin-self-ref-read',
    phase: 2,
    track: 'rust',
    type: 'reading',
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'pin-and-movement',
    title: 'How does moving a self-referential future after polling invalidate its internal pointer?',
    question:
      'A future stores a pointer to one of its own fields. Why is moving the future after it has been polled unsafe, and what exactly does `Pin<&mut T>` promise?',
    code: {
      language: 'rust',
      caption: 'The shape of a polled future. The compiler cannot check self-references in ordinary structs.',
      content: `// conceptual shape: the future owns a buffer and a field that points into it
struct ParserFuture {
    buffer: Vec<u8>,
    cursor: *const u8,
}

// poll receives a pinned mutable reference, not a plain &mut Self
fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output> {
    // once the future registers pointers into itself, it must not move
    unimplemented!()
}`,
    },
    answer: md(
      'If `cursor` points into `buffer` and the whole future is moved, `buffer`’s heap allocation may stay put for `Vec` today, but the type cannot rely on that in general: inline fields, `String` small-buffer optimizations, or other self-referential fields would leave `cursor` pointing at the old address. Moving would invalidate the self-reference without running any code to repair it.',
      '',
      '`Pin<&mut T>` prevents safe code from moving `T` **through that pinned reference** after it has been pinned. It does not make `T` immortal or forbid every move in the program. For `!Unpin` types, safe code cannot obtain `&mut T` from the pinned pointer and use `mem::replace`/`mem::swap` to move it. `Unpin` is an opt-out: types that do not care about address stability can be moved even when pinned.',
      '',
      '`Box::pin` allocates the value so its address is stable; stack pinning uses a pinned stack slot plus a borrow that prevents moving the slot. The unsafe code that creates self-references must uphold the Pin contract for every public safe API. `Pin` is not “no moves ever”; it is “no moves of this value through safe code once pinned.”',
    ),
    cContrast:
      'C++ move constructors are expected to repair internal pointers when an object moves. C has no move semantics; self-references are a manual lifetime hazard. Rust moves by bitwise copy by default and has no hook to repair internal pointers, so self-referential types opt out of movement with `Pin`.',
    checklist: [
      'Does this type contain references/pointers into itself?',
      'Has it been polled or otherwise made self-referential?',
      'Can safe code move it after pinning?',
      'Is `Unpin` justified, or is it merely convenient?',
    ],
    followUps: [
      'Why is `Pin<&mut T>` not just a `&mut T` with a comment?',
      'How does `Box::pin` differ from pinning on the stack?',
    ],
    references: [
      { label: 'Rust: Pin', url: 'https://doc.rust-lang.org/std/pin/index.html' },
    ],
    tags: ['pin', 'lifetimes', 'async', 'unsafe'],
    difficulty: 3,
    minutes: 11,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Explains address stability of self-referential fields.',
        'Limits the Pin guarantee to movement through pinned safe access.',
        'Distinguishes `Unpin` as an opt-out.',
      ],
      redFlags: [
        'Says Pin prevents all moves globally.',
        'Says `Vec` always guarantees stable element addresses after moves.',
      ],
    },
    staffSignal: ['Explains a safety abstraction in terms of who may do what'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 3 — abstraction, errors, API contracts                        */
  /* ------------------------------------------------------------------ */
  {
    id: 'cpp-exception-path-predict',
    phase: 3,
    track: 'cpp',
    type: 'predict',
    level: 2,
    competency: 'errors-safety',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'exception-safety',
    title: 'Which exception-safety guarantee does `update` provide when `at(99)` throws?',
    question:
      'The caller catches the exception and continues. What guarantee does `update` provide for the vector, and how would you make it strong?',
    code: {
      language: 'cpp',
      caption: 'A mutation followed by a throwing bounds-checked access.',
      content: `void update(std::vector<int>& values) {
    values.push_back(1);
    values.at(99) = 2;
}`,
    },
    answer: md(
      '`at(99)` throws `std::out_of_range` before assigning. `push_back(1)` has already happened, so if `push_back` succeeded and `at` throws, `values` has the new element. The function provides no rollback guarantee; the caller sees a partially modified vector. If `push_back` itself throws, the vector remains valid but the whole operation has no strong guarantee.',
      '',
      'The basic guarantee is “no leaks, no invariant violation; object remains usable.” The strong guarantee is “if the operation throws, the observable state is as if it never happened.” To get strong here, validate everything fallible before mutation (`if (values.size() <= 99) throw ...;`), or stage a new value and commit with a non-throwing swap. If the operation must be transactional across multiple containers, stage all fallible work first.',
      '',
      'This is not about memorizing exception classes. It is about where a function’s commit point is and which operations can fail after that point. A function that mutates before it validates cannot provide the strong guarantee without a rollback path that itself cannot throw.',
    ),
    cContrast:
      'C uses return codes/`errno`; callers must check after each call and undo partial work manually. C++ exceptions unwind but do not automatically roll back mutations. Rust’s `Result` makes the fallible step explicit, but the same commit-point question applies: `?` after a mutation leaves earlier changes in place.',
    checklist: [
      'Which operations can throw, and in what order?',
      'What is the commit point?',
      'What state is observable after each failure?',
      'Can rollback itself throw or fail?',
    ],
    followUps: [
      'How would copy-and-swap provide the strong guarantee here?',
      'Why is `push_back` not guaranteed `noexcept`?',
    ],
    references: [
      { label: 'cppreference: std::vector::at', url: 'https://en.cppreference.com/w/cpp/container/vector/at' },
    ],
    tags: ['exceptions', 'exception-safety', 'invariants', 'code-reading'],
    difficulty: 2,
    minutes: 8,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'States that the push remains if `at` throws.',
        'Distinguishes basic from strong guarantee.',
        'Proposes validation/staging/non-throwing commit.',
      ],
      redFlags: [
        'Believes catching the exception automatically rolls back the vector.',
        'Ignores a possible throw from `push_back`.',
      ],
    },
    staffSignal: ['Reasons about transactional boundaries under failure'],
  },
  {
    id: 'rust-error-model-design',
    phase: 3,
    track: 'rust',
    type: 'design',
    level: 3,
    competency: 'errors-safety',
    scope: 'module',
    artifact: 'design',
    familyId: 'error-models',
    title: 'How do typed error enums, boxed `dyn Error`, `#[non_exhaustive]`, and panics shape a Rust library API?',
    question:
      'You are writing a client library used by an application, a CLI, and a service. When should the API return a typed error, a boxed error, or panic, and what must stay stable for callers?',
    code: {
      language: 'rust',
      caption: 'The shape of a fallible boundary: callers need to match on causes.',
      content: `pub fn fetch(url: &str) -> Result<Response, ClientError> {
    let url = parse_url(url)?;
    let response = send(url)?;
    Ok(response)
}`,
    },
    answer: md(
      'A reusable library should expose a **typed, documented error enum** for failures callers can reasonably match on: invalid input, transport failure, timeout/cancellation, authentication, protocol/decoding failure. Each variant should carry the context needed to make a decision, while lower-level causes stay available without leaking implementation types everywhere. `thiserror` is a tool for this, not the design itself.',
      '',
      '`anyhow`/boxed `dyn Error` is appropriate at an application boundary where the caller mainly logs or reports, not in a library’s public API unless callers truly only need “some error.” Panic is for violated programmer invariants, not expected I/O, bad user input, or network failure. A panic in a library can be caught at an FFI/task boundary, but it is not an error contract.',
      '',
      'Stability matters: adding a variant to a public enum is semver-breaking for exhaustive matches. Options include `#[non_exhaustive]`, a struct with an error kind, or documented matching guidance. Preserve `source()` chains for diagnostics, avoid stringly typed errors, and define behavior at cancellation, timeout, and partial-response boundaries. The design question is not “enum or anyhow?” but “what decisions must each caller make?”',
    ),
    cContrast:
      'C returns codes and `errno`, with context easily lost. C++ chooses between exceptions and error types like `std::expected`; exceptions cross library boundaries only if every layer agrees on unwinding/ABI. Rust puts the fallible path in the type, but still leaves the hard design work: error taxonomy, context, compatibility, and boundary behavior.',
    checklist: [
      'Which failures can callers recover from or branch on?',
      'Which detail is necessary context versus implementation leakage?',
      'Is adding a new error variant a breaking change?',
      'What happens at panic, FFI, timeout, and cancellation boundaries?',
    ],
    followUps: [
      'When is a boxed error acceptable in a public API?',
      'How would you expose an error kind without making exhaustive matching brittle?',
    ],
    references: [
      { label: 'Rust API Guidelines: error types', url: 'https://rust-lang.github.io/api-guidelines/interoperability.html#error-types-are-meaningful-and-well-behaved-c-good-err' },
    ],
    tags: ['errors', 'api-design', 'semver', 'rust'],
    difficulty: 3,
    minutes: 12,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Separates recoverable library errors from programmer bugs/panics.',
        'Chooses typed errors for caller decisions and application-level boxing for reporting.',
        'Discusses API compatibility and context/source chains.',
      ],
      redFlags: [
        'Says panics are fine for network or user-input errors.',
        'Exposes every internal dependency error type directly.',
      ],
    },
    staffSignal: ['Designs error contracts around caller decisions and evolution'],
  },
  {
    id: 'shared-ffi-error-boundary',
    phase: 3,
    track: 'shared',
    type: 'design',
    level: 4,
    competency: 'system-design',
    scope: 'service',
    artifact: 'design',
    familyId: 'ffi-boundaries',
    title: 'How should C++/Rust errors and panics cross an `extern "C"` boundary?',
    question:
      'A core service in Rust must be callable from a C++ application and a C tool. Design the error boundary. How do errors cross, who owns messages, and what must never unwind across the boundary?',
    code: {
      language: 'c',
      caption: 'A C-compatible status envelope. The message lifetime is still a design decision.',
      content: `typedef struct {
    int code;
    const char *message;
} bl_status;

bl_status bl_submit(const char *payload, size_t len, bl_handle *out);`,
    },
    answer: md(
      'Make the C ABI the shared contract and keep the error model explicit. Return a `bl_status` by value with a stable integer code plus an optional human-readable message. Define a closed set of codes in a versioned header (`OK`, invalid argument, not found, conflict, unavailable, internal, cancelled), and reserve the right to add codes without changing the function signature. Rust maps its internal error enum to those codes at the boundary; C++ maps them to its own error type/exception only in the C++ wrapper.',
      '',
      'No exception or panic may cross the C ABI. In Rust, wrap the exported body in `catch_unwind` (or compile panic=abort for a hard process boundary) and translate a caught panic to an internal-error status; in C++, catch exceptions in the `extern "C"` wrapper and translate them. Never let an unwinder traverse foreign frames.',
      '',
      'Message ownership must be explicit: either the caller supplies a buffer (`char *buf, size_t cap`) that callee fills, or the library returns an allocated string with a matching `bl_string_free` using the **same allocator**. Returning a `const char*` to thread-local or interior storage is only valid if documented and never freed by the caller. Define whether the message is stable until the next call, thread-local, or caller-owned. On success/failure, specify whether `out` is written, partially written, or left untouched.',
      '',
      'At the C++ layer, provide a small RAII wrapper that owns handles and turns status codes into a typed exception or `expected`, while keeping the C ABI as the stable boundary. Add tests that call from C and C++, exercise every error code, and simulate panics/exceptions inside the implementation at the boundary.',
    ),
    cContrast:
      'C already uses status codes and raw buffers, with ownership by convention. C++ adds exceptions and RAII but those must stop at the C boundary. Rust adds `Result` and panics but its native ABI is unstable and unwinding across `extern "C"` is not allowed. A C-style status envelope is the lowest common contract.',
    checklist: [
      'Is the error code set stable, documented, and extensible?',
      'Can any exception or panic cross the C ABI?',
      'Who allocates/frees the message, and with which allocator?',
      'What is the output-parameter state on failure?',
    ],
    followUps: [
      'How would you version the status envelope if you later need structured details?',
      'Why is a thread-local error string dangerous for long-lived callers?',
    ],
    references: [
      { label: 'Rustonomicon: FFI and unwinding', url: 'https://doc.rust-lang.org/nomicon/ffi.html' },
      { label: 'C++ Core Guidelines: C-style interfaces', url: 'https://isocpp.github.io/CppCoreGuidelines/' },
    ],
    tags: ['ffi', 'errors', 'abi', 'api-design', 'systems'],
    difficulty: 4,
    minutes: 16,
    standard: 'C ABI; C++17/20; Rust 2021/2024',
    rubric: {
      mustHit: [
        'Uses a stable C-compatible status contract with documented codes.',
        'Stops exceptions/panics at the boundary.',
        'Defines message and output-parameter ownership explicitly.',
      ],
      redFlags: [
        'Lets Rust panic or C++ exception cross the C ABI.',
        'Returns an interior string pointer without a lifetime contract.',
        'Uses a different allocator to free across the boundary.',
      ],
    },
    staffSignal: ['Owns a cross-language contract end to end', 'Designs for versioning, failure, and caller capabilities'],
  },
  {
    id: 'cpp-type-erasure-tradeoff',
    phase: 3,
    track: 'cpp',
    type: 'review',
    level: 3,
    competency: 'abstraction-api',
    scope: 'module',
    artifact: 'diff',
    familyId: 'abstraction-cost',
    title: 'How do `std::function` type erasure and template callbacks differ in allocation and dispatch cost?',
    question:
      'A hot path stores a callback in `std::function<void(int)>`. What costs and design constraints does that introduce, and when would a template or another abstraction be better?',
    code: {
      language: 'cpp',
      caption: 'A type-erased callback in a per-event path.',
      content: `class Dispatcher {
public:
    using Handler = std::function<void(int)>;
    void on_event(Handler h) { handlers_.push_back(std::move(h)); }

    void dispatch(int value) {
        for (auto& h : handlers_) h(value);
    }
private:
    std::vector<Handler> handlers_;
};`,
    },
    answer: md(
      '`std::function` type-erases the callable: the concrete lambda type disappears behind a uniform wrapper. That enables heterogeneous storage and runtime registration, but it usually brings an indirect call, possible heap allocation when the callable is too large for small-buffer optimization, and a copy/move contract on captured state. `std::function` also requires the callable to be copy-constructible; a move-only capture will not fit.',
      '',
      'In a per-event hot path, first ask whether the callback set is actually dynamic. If handlers are known at compile time, a template or a variant of concrete handler types can preserve static dispatch and avoid allocation. If handlers are registered at runtime but called frequently, consider storing an interface pointer, a small function wrapper with inline storage, or a batch/event list processed by a single dispatch loop. If the set is closed, an enum/variant may make the alternatives explicit.',
      '',
      'For a staff review, name the cost you are buying: `std::function` is a reasonable default when flexibility and simple ownership matter more than the last few nanoseconds. It is a poor default when the design can be static, when callbacks are move-only, or when dispatch occurs in a latency-sensitive inner loop. Measure before optimizing, but do not pretend type erasure is free.',
    ),
    cContrast:
      'C uses function pointers plus `void *` context, which erases type safety and makes lifetime/ownership conventions manual. C++ `std::function` keeps the call type-safe and can own captures, at the cost of indirect dispatch and possible allocation. Rust’s `Box<dyn Fn>` is similar; generics preserve static dispatch but require a concrete type at each use site.',
    checklist: [
      'Is the callback set known at compile time or truly dynamic?',
      'Does the callable need to be copied, or only moved/borrowed?',
      'Is dispatch on a hot path, and has it been measured?',
      'Are lifetimes and ownership of captures obvious?',
    ],
    followUps: [
      'What makes a lambda too large for a small-buffer-optimized wrapper?',
      'How would you represent a move-only callback if `std::function` cannot?',
    ],
    references: [
      { label: 'cppreference: std::function', url: 'https://en.cppreference.com/w/cpp/utility/functional/function' },
    ],
    tags: ['dispatch', 'api-design', 'performance', 'review'],
    difficulty: 3,
    minutes: 11,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Names type erasure and indirect dispatch/allocation costs.',
        'Asks whether the callback set can be static or closed.',
        'Mentions copyability/lifetime of captures.',
      ],
      redFlags: [
        'Calls `std::function` zero-cost.',
        'Optimizes without identifying whether dispatch is hot.',
      ],
    },
    staffSignal: ['Connects abstraction choice to measured cost and API constraints'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 4 — generics, traits, compile time                            */
  /* ------------------------------------------------------------------ */
  {
    id: 'cpp-concept-error-read',
    phase: 4,
    track: 'cpp',
    type: 'reading',
    level: 3,
    competency: 'abstraction-api',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'constraints',
    title: 'Which member expression does this C++20 concept require on `Buf`?',
    question:
      'The compiler says `Buf` does not satisfy `Sized`. Explain what the concept actually checks, why the name is misleading, and how you would fix the contract.',
    code: {
      language: 'cpp',
      caption: 'A concept checks expressions, not semantic promises.',
      content: `template <typename T>
concept Sized = requires(T t) {
    t.size();
};

template <Sized T>
void log(const T& value) {
    std::cout << value.size() << '\\n';
}

struct Buf { int len(); };`,
    },
    answer: md(
      'The concept requires that for an lvalue `t` of type `T`, the expression `t.size()` is valid. It does **not** require that the result is convertible to an integer, that `size()` is `const`, that it means number of elements, or that it is cheap. It is a syntactic/expression constraint, not a semantic proof. `Buf` has `len()`, not `size()`, so it fails the constraint even if its length is conceptually what you want.',
      '',
      'The name `Sized` is also misleading because it collides with the standard `std::sized_range`/“has a size” idea and says nothing about the return type. A better concept states the real contract, e.g. `requires(const T& t) { { t.size() } -> std::convertible_to<std::size_t>; }`, or a named domain concept like `Loggable`. If a type uses `len()`, either add a domain adapter/concept or change the abstraction; do not add a fake `size()` that returns a wrong value.',
      '',
      'Concepts improve diagnostics and overload ordering, but they cannot enforce “size is the number of elements” or “calling this is O(1).” Those remain documentation, tests, and API review. Use concepts for the checkable part and keep the semantic contract explicit.',
    ),
    cContrast:
      'C macros/`void *` have no constraint checking. C++ templates historically failed at instantiation or used SFINAE tricks; concepts move a checkable part to the declaration. Rust trait bounds are similar: they declare required capabilities, but a trait can still have semantic contracts the compiler cannot prove.',
    checklist: [
      'Which expressions are actually required?',
      'Are return types, constness, and lifetimes part of the contract?',
      'Does the concept name claim more than it checks?',
      'Is an adapter or a better abstraction needed?',
    ],
    followUps: [
      'How does `requires` improve the diagnostic here?',
      'What semantic requirement must remain in documentation and tests?',
    ],
    references: [
      { label: 'cppreference: constraints and concepts', url: 'https://en.cppreference.com/w/cpp/language/constraints' },
    ],
    tags: ['concepts', 'templates', 'api-design', 'code-reading'],
    difficulty: 3,
    minutes: 10,
    standard: 'C++20/23',
    rubric: {
      mustHit: [
        'Explains that the concept checks the expression `t.size()`.',
        'Notes it does not check return type/semantics in this example.',
        'Suggests a better constraint or adapter.',
      ],
      redFlags: [
        'Claims concepts prove semantic behavior.',
        'Adds a dummy `size()` just to satisfy the concept.',
      ],
    },
    staffSignal: ['Separates machine-checkable constraints from semantic contracts'],
  },
  {
    id: 'rust-dyn-object-safety-read',
    phase: 4,
    track: 'rust',
    type: 'reading',
    level: 3,
    competency: 'abstraction-api',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'trait-design',
    title: 'Which method’s `Self` return type prevents `dyn Store`?',
    question:
      'The trait has two methods. Which one prevents `dyn Store`, why does Rust care, and what are two ways to keep dynamic dispatch?',
    code: {
      language: 'rust',
      caption: 'A trait with a method that returns `Self`.',
      content: `trait Store {
    fn get(&self, key: &str) -> Option<&str>;
    fn clone_box(&self) -> Self;
}

fn use_store(store: &dyn Store) {
    // ...
}`,
    },
    answer: md(
      '`clone_box(&self) -> Self` prevents the trait from being dyn-compatible (formerly called object-safe). When the concrete type is erased behind `dyn Store`, the caller does not know `Self`’s size, so it cannot allocate/return a value of type `Self` or construct a vtable entry whose return type depends on the erased type. `get` is fine because it returns a reference tied to `&self`.',
      '',
      'Dynamic dispatch needs every vtable-callable method to have a fixed ABI shape independent of the concrete implementor: no `Self` by value, no generic methods without `where Self: Sized`, and no associated functions without a receiver. Ways to keep `dyn Store`: return `Box<dyn Store>` from a separate `clone_store(&self) -> Box<dyn Store>` method (implemented for each concrete type), use an object-safe `Clone`-like supertrait design, or remove the cloning operation from the trait and let callers use `Arc<dyn Store>` where shared ownership is enough.',
      '',
      'The design question is whether `Store` should be a polymorphic value type at all. If values are cloned often, dynamic dispatch plus allocation may be the wrong abstraction; an enum of known stores or a `Clone` bound on a generic function can preserve static dispatch. Trait design is an API design decision, not just a syntax fix.',
    ),
    cContrast:
      'C++ virtual functions similarly cannot return an arbitrary concrete derived type by value through a base interface; they need pointers/values of a fixed base type or type erasure. Rust makes the restriction explicit as dyn-compatibility and checks it when you write `dyn Trait`. C has no comparable trait/vtable safety checking.',
    checklist: [
      'Which method mentions `Self` in a non-fixed position?',
      'Does the caller need ownership, borrowing, or only observation?',
      'Is dynamic dispatch actually needed?',
      'Can cloning be expressed without returning `Self`?',
    ],
    followUps: [
      'Why is `fn new() -> Self` also a problem for `dyn Trait`?',
      'When is an enum better than `dyn Trait` for a closed set of implementations?',
    ],
    references: [
      { label: 'Rust Reference: object safety', url: 'https://doc.rust-lang.org/reference/items/traits.html#object-safety' },
    ],
    tags: ['traits', 'dispatch', 'api-design', 'code-reading'],
    difficulty: 3,
    minutes: 10,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Identifies `clone_box(&self) -> Self` as the problem.',
        'Explains erased-size/return-type issue for vtable dispatch.',
        'Offers an object-safe clone pattern or alternative abstraction.',
      ],
      redFlags: [
        'Says `dyn Trait` can never clone.',
        'Suggests generic methods are always object-safe.',
      ],
    },
    staffSignal: ['Makes trait/API trade-offs explicit'],
  },
  {
    id: 'shared-compile-time-budget',
    phase: 4,
    track: 'shared',
    type: 'design',
    level: 3,
    competency: 'performance-low-level',
    scope: 'module',
    artifact: 'design',
    familyId: 'compile-time',
    title: 'How do templates, monomorphization, and headers drive C++/Rust build time?',
    question:
      'A C++/Rust library has a large generic public API and a build that keeps getting slower. What do you measure first, and which changes are safe?',
    answer: md(
      'Do not start by deleting templates or generics. Build a measurement: clean build vs incremental, per-target graph, compiler time, linker time, code size, and the number of generic instantiations/monomorphized copies. For C++, enable `-ftime-report` or Clang’s `-ftime-trace` and inspect heavy headers/template instantiations; for Rust, use `cargo build --timings`, `-Z time-passes` on nightly if available, and inspect macro expansion/monomorphization. Separate frontend parsing/template cost from codegen/link cost.',
      '',
      'Safe changes usually fall into four buckets: (1) reduce unnecessary coupling in public headers/manifests (forward declarations, split modules/crates, avoid including the world); (2) move heavyweight implementation out of templates/generics where it does not depend on type parameters; (3) reduce the number of distinct instantiation combinations and prefer dynamic dispatch at true API boundaries; (4) improve build mechanics (precompiled headers for C++, incremental/codegen units, faster linker, caching) without changing semantics.',
      '',
      'The staff part is defining the compatibility constraint: the generic API and its performance characteristics must remain. Add a benchmark/build-time check to CI, compare generated code size and runtime hot paths, and document which changes are source-compatible versus ABI-breaking. A 40% build reduction that doubles binary size or makes hot paths slower is not a win; make the trade-off visible.',
    ),
    cContrast:
      'C’s build cost is mostly preprocessing and independent compilation, with less template/monomorphization work. C++ trades compile time for inlined, statically specialized code; Rust does similar monomorphization. Both make generic code a build-time budget decision, not just a source-level style choice.',
    checklist: [
      'What dominates: parse, template/trait checking, codegen, link, or proc macros?',
      'How many instantiations/duplicated copies exist?',
      'Can non-dependent implementation move out of the generic layer?',
      'What API/runtime/ABI constraints must remain?',
    ],
    followUps: [
      'Why can moving a function into a `.cpp` break a template API?',
      'How would you prevent a future regression in CI?',
    ],
    references: [
      { label: 'Clang: -ftime-trace', url: 'https://clang.llvm.org/docs/TimeTrace.html' },
    ],
    tags: ['compile-time', 'templates', 'generics', 'performance', 'build'],
    difficulty: 3,
    minutes: 14,
    standard: 'C++20/23; Rust 2021/2024',
    rubric: {
      mustHit: [
        'Starts with measurement and separates build phases.',
        'Names concrete techniques: header/module coupling, moving non-dependent code, reducing instantiations, PCH/caching.',
        'Preserves API/ABI/runtime constraints and adds a regression check.',
      ],
      redFlags: [
        'Suggests deleting generics/templates without measuring.',
        'Optimizes only the local build and ignores CI/runtime effects.',
      ],
    },
    staffSignal: ['Turns a vague build complaint into an experiment with constraints and a regression guard'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 5 — low-level, UB, unsafe, performance                        */
  /* ------------------------------------------------------------------ */
  {
    id: 'cpp-aliasing-predict',
    phase: 5,
    track: 'cpp',
    type: 'predict',
    level: 3,
    competency: 'performance-low-level',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'aliasing-and-ub',
    title: 'Which strict-aliasing rule makes reading this `float` through `int*` undefined behavior?',
    question:
      'This code often “prints 0” in a debug build. Is it valid C++? What is the difference between copying bytes and accessing an object through an incompatible type?',
    code: {
      language: 'cpp',
      caption: 'Type-punning through a reinterpret cast.',
      content: `float f = 1.0f;
int* p = reinterpret_cast<int*>(&f);
*p = 0;
std::cout << f << '\\n';`,
    },
    answer: md(
      'No. Dereferencing `p` as an `int` when the object at that address is a `float` violates the type-access/aliasing rules (strict aliasing) and has undefined behavior. The cast itself is not the access; the write through `p` is. An optimizer is allowed to assume `int*` and `float*` do not alias, so the write may not affect the `float` value the compiler keeps in a register. The observed `0` is not a guarantee.',
      '',
      'If the goal is a bitwise representation, copy bytes with `std::memcpy` or use `std::bit_cast` (C++20) where applicable, and pay attention to object size/representation. `memcpy` is defined because it operates on bytes/`unsigned char`/`std::byte`, not through an incompatible typed lvalue. If the goal is type conversion, use `static_cast<float>(i)`. Do not use `reinterpret_cast<T*>` as a serialization or conversion primitive.',
      '',
      'The general rule: bytes being present does not create an object of another type, and accessing through an incompatible type is not made valid by “it works on my compiler.” This is why sanitizer/optimization differences are evidence, not proof.',
    ),
    cContrast:
      'C has effective-type/aliasing rules too; C++ inherits and formalizes object lifetime/type access. Rust removes C’s strict-aliasing rule for ordinary references, but unsafe code must still honor validity, alignment, provenance, and aliasing contracts. In all three, raw bytes and typed objects are not interchangeable without an explicit operation.',
    checklist: [
      'What is the actual type of the object being accessed?',
      'Is the goal conversion or representation copying?',
      'Is the access through an allowed character/byte type?',
      'Does optimization expose behavior that debug builds hid?',
    ],
    followUps: [
      'When is `std::bit_cast` valid, and what must be true about the types?',
      'How would you detect this with UBSan or compiler warnings?',
    ],
    references: [
      { label: 'cppreference: reinterpret_cast', url: 'https://en.cppreference.com/w/cpp/language/reinterpret_cast' },
      { label: 'cppreference: object representation', url: 'https://en.cppreference.com/w/cpp/types/byte' },
    ],
    tags: ['ub', 'aliasing', 'performance', 'code-reading'],
    difficulty: 3,
    minutes: 10,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Calls the typed access undefined behavior, not just implementation-specific.',
        'Explains optimizer aliasing assumptions or object lifetime.',
        'Offers `memcpy`/`bit_cast` for representation or a cast for conversion.',
      ],
      redFlags: [
        'Says it is fine because both are 32 bits.',
        'Treats debug output as proof the program is valid.',
      ],
    },
    staffSignal: ['Distinguishes observed behavior from language guarantees'],
  },
  {
    id: 'rust-unsound-safe-api-review',
    phase: 5,
    track: 'rust',
    type: 'review',
    level: 4,
    competency: 'errors-safety',
    scope: 'module',
    artifact: 'diff',
    familyId: 'unsafe-soundness',
    title: 'Which `get_unchecked(0)` precondition does this safe wrapper fail to check?',
    question:
      'The function is safe and the unsafe block is small. What contract must a safe function uphold, what happens when `xs` is empty, and how would you fix or redesign it?',
    code: {
      language: 'rust',
      caption: 'A safe API hiding an unchecked precondition.',
      content: `pub fn first<T>(xs: &[T]) -> &T {
    unsafe { xs.get_unchecked(0) }
}

fn main() {
    let empty: &[u8] = &[];
    let value = first(empty);
    println!("{value}");
}`,
    },
    answer: md(
      'A safe function must not permit safe callers to trigger undefined behavior. `get_unchecked(0)` requires index `< len`; an empty slice has no element 0, so the safe caller can trigger out-of-bounds access/UB without any `unsafe` block. The smallness of the unsafe block is irrelevant; the **safe API’s contract** is unsound.',
      '',
      'Fix by returning `Option<&T>` (`xs.first()`) or a reference only after checking `!xs.is_empty()` and panicking with a documented precondition. If the API truly requires non-empty input, encode it in a type (e.g., `NonEmptySlice` constructed by a checked function) rather than a comment. If you retain `unsafe`, put a `SAFETY` comment showing the invariant and prove every safe constructor preserves it.',
      '',
      'Staff-level review goes beyond the one line: search for other safe APIs that expose unchecked operations, panic contracts, raw pointers, or FFI invariants. Add Miri and property tests for empty/boundary inputs, but remember Miri only explores executed paths; soundness is a proof obligation for all inputs. Publicly, document the invariant and consider whether the abstraction should exist at all.',
    ),
    cContrast:
      'C/C++ would have the same out-of-bounds access, but there is no safe/unsafe boundary promising protection. Rust’s promise is that safe code cannot cause UB; a safe wrapper around unchecked operations must uphold that promise for every input. If it cannot, it must be `unsafe fn` or return a checked type.',
    checklist: [
      'What precondition does the unsafe operation require?',
      'Can safe code violate it directly or through a constructor?',
      'Does the API return `Option`, panic with a documented precondition, or use a checked type?',
      'Are there tests for empty, boundary, and adversarial inputs?',
    ],
    followUps: [
      'Why is “the caller promised it was non-empty” not enough for a safe function?',
      'How would you design a `NonEmptySlice` type without duplicating the slice?',
    ],
    references: [
      { label: 'Rustonomicon: what unsafe means', url: 'https://doc.rust-lang.org/nomicon/what-unsafe-does.html' },
    ],
    tags: ['unsafe', 'soundness', 'review', 'ub'],
    difficulty: 4,
    minutes: 12,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Calls the safe API unsound because safe callers can cause UB.',
        'Identifies empty slice/precondition violation.',
        'Fixes by checking/returning Option or encoding a non-empty invariant.',
      ],
      redFlags: [
        'Says the caller must not pass an empty slice, without changing the safe signature.',
        'Asserts Miri is sufficient proof of soundness.',
      ],
    },
    staffSignal: ['Audits the public safety contract, not only the unsafe block'],
  },
  {
    id: 'shared-perf-investigation-plan',
    phase: 5,
    track: 'shared',
    type: 'design',
    level: 3,
    competency: 'performance-low-level',
    scope: 'service',
    artifact: 'design',
    familyId: 'measurement',
    title: 'How do profiling tools separate CPU, allocation, lock, and layout regressions after a deploy?',
    question:
      'Latency and CPU are both up after a change. Describe a measurement plan that separates noise, workload change, algorithmic cost, allocation, locking, and code generation.',
    code: {
      language: 'bash',
      caption: 'A starting point, not a conclusion.',
      content: `$ perf stat -p 4242 -- sleep 10
$ perf record -F 99 -p 4242 -g -- sleep 10
$ perf report --stdio`,
    },
    answer: md(
      'First confirm the regression is real and comparable: same workload, same input distribution, same concurrency, same warmup, same build profile, same machine/CPU frequency behavior. Compare distributions, not one average: throughput, p50/p99, CPU time, context switches, page faults, allocations. If the benchmark is noisy, fix the measurement before touching code.',
      '',
      'Then localize with layered evidence. Use `perf stat` to see cycles/instructions/branches/cache misses and whether the process is CPU-bound; use `perf record`/flame graphs or `cargo flamegraph` to find hot stacks; inspect allocator traffic (`malloc`/`jemalloc`/`heaptrack`), lock contention, syscall counts, and thread migrations. Compare against the pre-refactor binary with the same tooling. If CPU is flat but latency is up, look at blocking, queueing, retries, or lock handoff; if instructions are up, look at algorithm or bounds/inlining; if cache misses/false sharing are up, look at layout/synchronization.',
      '',
      'Form one hypothesis at a time and change one variable. A release-only or load-dependent regression may be aliasing/UB, a data race, or a benchmark artifact; sanitizers and TSan are part of the plan, not an afterthought. The staff-level output is a reproducible benchmark, a ranked hypothesis list with evidence, a fix with before/after numbers, and a CI/perf regression guard.',
    ),
    cContrast:
      'C programmers often start with `gprof`/`perf` and manual timing; C++/Rust add inlining, templates/generics, smart-pointer ownership, and optimizer assumptions that can hide costs. Both languages reward measuring generated behavior, not counting source-level abstractions.',
    checklist: [
      'Is the benchmark workload and environment truly comparable?',
      'Is the process CPU-bound, memory-bound, lock-bound, or I/O-bound?',
      'What changed: instructions, cache behavior, allocations, locks, or codegen?',
      'What before/after evidence and regression guard will you leave behind?',
    ],
    followUps: [
      'What would make you suspect UB or a data race rather than an algorithm change?',
      'How would you benchmark a latency-sensitive service without overfitting to one machine?',
    ],
    references: [
      { label: 'perf: Linux profiling with performance counters', url: 'https://perfwiki.github.io/main/' },
    ],
    tags: ['performance', 'profiling', 'measurement', 'incident'],
    difficulty: 3,
    minutes: 15,
    standard: 'Tooling-agnostic',
    rubric: {
      mustHit: [
        'Validates the regression and comparable workload first.',
        'Separates CPU, memory/cache, allocation, locking, and codegen evidence.',
        'Ends with a measured fix and regression guard.',
      ],
      redFlags: [
        'Optimizes from a single profile or average without a baseline.',
        'Assumes C++/Rust abstractions are free or always expensive.',
      ],
    },
    staffSignal: ['Shapes an investigation with evidence and leaves a durable guard'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 6 — concurrency and async                                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'cpp-lock-order-review',
    phase: 6,
    track: 'cpp',
    type: 'review',
    level: 3,
    competency: 'concurrency-async',
    scope: 'module',
    artifact: 'diff',
    familyId: 'locking',
    title: 'Which lock-ordering inversion between two mutexes can deadlock?',
    question:
      'Two functions lock two account mutexes in opposite orders. Explain the deadlock interleaving, whether `scoped_lock` alone fixes it, and what invariant you would enforce.',
    code: {
      language: 'cpp',
      caption: 'Two operations taking the same locks in different orders.',
      content: `struct Account {
    std::mutex mu;
    int balance = 0;
};

void transfer(Account& from, Account& to, int amount) {
    std::scoped_lock lock(from.mu, to.mu);
    from.balance -= amount;
    to.balance += amount;
}

void audit(Account& a, Account& b) {
    std::lock_guard<std::mutex> first(b.mu);
    std::lock_guard<std::mutex> second(a.mu);
    // read both balances
}`,
    },
    answer: md(
      'Yes. `transfer(a, b)` acquires `a.mu` then `b.mu`; `audit(a, b)` acquires `b.mu` then `a.mu`. If each gets its first lock before asking for its second, each waits forever for the other: classic lock-order inversion. `scoped_lock` avoids this for one call only when both callers use the same deadlock-avoidance algorithm; `audit` uses two independent `lock_guard`s, so it can still invert the order. It may also deadlock with another `audit` call with reversed arguments if it ever takes both.',
      '',
      'The invariant should be a global lock ordering (e.g., lock by stable account id/address) or a rule that never holds two locks when not necessary. `std::scoped_lock` with both mutexes uses a deadlock-avoidance algorithm for that acquisition, but it cannot protect against code that acquires the same locks separately in another order. Better: one owner/lock for a transfer, or a lock hierarchy documented and enforced by helpers.',
      '',
      'Also check lock duration and exception behavior: if a callback runs under the lock and calls back into the API, or if a lock is held across I/O, you have contention and reentrancy risks even without deadlock. Staff review writes down the protected state, the lock(s), the order, and what happens on panic/exception. Add stress tests and TSan; do not rely only on code inspection.',
    ),
    cContrast:
      'C has no type-level ownership/lock guard; pthread mutex locking order is a convention. C++ makes locks RAII but not deadlock-free. Rust’s `Mutex` similarly prevents data races while still allowing deadlocks; `Send`/`Sync` do not enforce lock order. The design discipline is the same.',
    checklist: [
      'Which locks are acquired, and in what order?',
      'Is any lock held across a callback, await, I/O, or long work?',
      'Can two operations take the same pair in opposite order?',
      'What state does each lock protect, and what happens on panic?',
    ],
    followUps: [
      'Why is `std::scoped_lock` not a global deadlock solution?',
      'How would you design a transfer API that does not hold two account locks?',
    ],
    references: [
      { label: 'cppreference: std::scoped_lock', url: 'https://en.cppreference.com/w/cpp/thread/scoped_lock' },
    ],
    tags: ['concurrency', 'locking', 'deadlock', 'review'],
    difficulty: 3,
    minutes: 11,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Shows the opposite-order deadlock interleaving.',
        'Explains why `scoped_lock` in one function is insufficient.',
        'Proposes a lock-order invariant or ownership redesign.',
      ],
      redFlags: [
        'Says Rust/C++ mutexes prevent deadlocks automatically.',
        'Only adds a timeout and calls the deadlock solved.',
      ],
    },
    staffSignal: ['Finds liveness bugs that type systems do not prevent'],
  },
  {
    id: 'rust-cancellation-read',
    phase: 6,
    track: 'rust',
    type: 'predict',
    level: 4,
    competency: 'concurrency-async',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'cancellation',
    title: 'What partial state can `pending` hold when `select!` drops the `flush` future?',
    question:
      'The `flush` future is cancelled when a new job arrives. What state can `pending` be left in, and how would you make the operation cancellation-safe?',
    code: {
      language: 'rust',
      caption: 'A cancelled future can stop at an await point.',
      content: `async fn run(mut rx: Receiver<Job>, mut pending: Vec<Job>, mut flush: Interval) {
    loop {
        tokio::select! {
            _ = flush.tick() => {
                flush_jobs(&mut pending).await;
            }
            Some(job) = rx.recv() => {
                pending.push(job);
            }
        }
    }
}`,
    },
    answer: md(
      '`select!` polls branches and cancels the ones that lose. If `flush_jobs(&mut pending).await` has started and is suspended at an internal await, and a new job arrives, the timer branch’s future may be dropped while `flush_jobs` has partially drained/mutated `pending`. Rust drop runs destructors, but it does not roll back arbitrary partial work. Some jobs may be removed without being sent; errors/completion state may be lost. That is a cancellation-safety bug.',
      '',
      'Make the commit point explicit. A cancellation-safe design usually removes jobs from the queue only after they are committed/acked, or holds them in an in-flight batch that can be restored on cancellation. For example, drain into a local batch, flush with an API that either completes or leaves the batch intact, then remove/ack on success. If the operation cannot be made transactional, spawn it as an owned task with a clear lifecycle and use a cancellation token/structured concurrency rather than dropping it inside `select!`.',
      '',
      'Also note: `flush_jobs` is not in a `select!` branch future here; it runs inside a branch handler after `flush.tick()` resolves. The handler still belongs to the outer `run` future, so if the whole task is dropped/cancelled at that `.await`, the same partial-state question applies. The key is not memorizing `select!` semantics but identifying every await point where the future can be dropped and whether the state is transactional.',
    ),
    cContrast:
      'C++ coroutines can also be destroyed while suspended; the coroutine frame’s destructors run, but partial mutation of external objects is similarly not rolled back. Rust makes cancellation a normal drop of a future, which is why “cancellation-safe” is an API property. C++ does not standardize a runtime cancellation model, so the library/runtime defines it.',
    checklist: [
      'Where can this future be dropped?',
      'What external/shared state was mutated before that point?',
      'Can the operation commit atomically or restore its batch?',
      'What happens to in-flight work on timeout, shutdown, and error?',
    ],
    followUps: [
      'Why is dropping a future not the same as rolling back its work?',
      'How would a cancellation token differ from dropping the future?',
    ],
    references: [
      { label: 'Tokio: select! and cancellation safety', url: 'https://docs.rs/tokio/latest/tokio/macro.select.html' },
    ],
    tags: ['async', 'cancellation', 'invariants', 'code-reading'],
    difficulty: 4,
    minutes: 13,
    standard: 'Rust 2021/2024; Tokio',
    rubric: {
      mustHit: [
        'Identifies await points where the future can be dropped.',
        'Explains partial mutation is not automatically rolled back.',
        'Proposes a commit point, batch restore, or owned task/cancellation design.',
      ],
      redFlags: [
        'Assumes destructors undo partial business operations.',
        'Says cancellation-safe means simply “no panic.”',
      ],
    },
    staffSignal: ['Reasons about liveness and transactional state across suspension points'],
  },
  {
    id: 'shared-backpressure-design',
    phase: 6,
    track: 'shared',
    type: 'design',
    level: 4,
    competency: 'system-design',
    scope: 'service',
    artifact: 'design',
    familyId: 'queueing',
    title: 'Which bounded-queue policy should apply when producers outrun workers?',
    question:
      'Producers submit jobs faster than workers can process them. Design the queue contract: what happens when it is full, which latency is bounded, and what would you measure?',
    answer: md(
      'A bounded queue is a **contract**, not just a capacity number. Define whether submission blocks, returns `Full`/`Rejected`, drops with a policy, or spills to a slower tier. The choice depends on the caller: an interactive request should usually fail fast or shed load; a durable ingest path may need a WAL/disk spool; an internal batch producer can block, but only with a timeout and metrics.',
      '',
      'For an in-memory queue, expose `try_submit` plus `submit_with_timeout`, or an async `reserve`/permit so producers do not hold unbounded memory. Use a bounded channel/queue with a defined ordering and fairness policy. Separate admission control (rate/queue depth) from scheduling (which job runs next). If cancellation is possible, define whether a queued job can be removed and whether a partially started job is retried or abandoned.',
      '',
      'Bound the right latency: queue wait, execution time, and end-to-end deadline. A job with a 2-second end-to-end deadline should be rejected or expired if its queue wait would already exhaust it. High-priority classes need reserved capacity or weighted scheduling; otherwise a flood of low-priority work starves them. Keep payload ownership and lifetime explicit, especially if jobs are borrowed or zero-copy.',
      '',
      'Measure depth, enqueue-to-start latency, execution latency, rejection/timeout rate, resident memory, worker utilization, retries, and per-class starvation. Add load-shedding and a kill switch. In Rust, `Send` prevents data races but not unbounded queues or starvation; in C++, RAII locks and atomics do not give you a scheduling policy. The staff decision is the failure mode under overload, not the queue implementation.',
    ),
    cContrast:
      'C/C++ and Rust all let you build a queue; neither language chooses your overload policy. Rust’s type system helps express ownership/transfer and `Send`/`Sync`, while C++ gives finer control over allocation and lock-free techniques. Backpressure remains a system design and observability problem in both.',
    checklist: [
      'What happens to a producer when full: block, reject, drop, or spill?',
      'Which latency is bounded, and how does deadline propagation work?',
      'Is there fairness/reserved capacity between job classes?',
      'What is measured, and what is the overload kill switch?',
    ],
    followUps: [
      'When is a lock-free queue worse than a mutex-protected bounded queue?',
      'How would you make cancellation and retries interact safely?',
    ],
    references: [
      { label: 'Tokio: channels and backpressure', url: 'https://docs.rs/tokio/latest/tokio/sync/index.html' },
    ],
    tags: ['concurrency', 'backpressure', 'system-design', 'async'],
    difficulty: 4,
    minutes: 16,
    standard: 'Tooling-agnostic',
    rubric: {
      mustHit: [
        'Defines the full-queue behavior and its caller-visible contract.',
        'Bounds queue wait/end-to-end latency and addresses fairness/deadlines.',
        'Names observability and overload mitigation.',
      ],
      redFlags: [
        'Says “use an unbounded channel” without addressing memory/latency.',
        'Lists a queue implementation but no overload policy.',
      ],
    },
    staffSignal: ['Designs failure behavior and operability, not just data structures'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 7 — build, packages, FFI                                      */
  /* ------------------------------------------------------------------ */
  {
    id: 'cpp-cmake-consumer-read',
    phase: 7,
    track: 'cpp',
    type: 'reading',
    level: 3,
    competency: 'build-tooling-abi',
    scope: 'module',
    artifact: 'answer',
    familyId: 'cmake-usage',
    title: 'Which CMake `target_link_libraries` visibility keyword hides fmt’s include path?',
    question:
      'The library compiles and links. A consumer includes `geo/format.hpp`, which includes `<fmt/core.h>`, and compile fails. What is the CMake mistake, and what is the correct visibility keyword?',
    code: {
      language: 'cmake',
      caption: 'A public header depends on a library dependency.',
      content: `add_library(geo SHARED geo.cpp)
target_include_directories(geo PUBLIC include)
target_link_libraries(geo PRIVATE fmt::fmt)`,
    },
    answer: md(
      '`geo/format.hpp` is a public header, so consumers compile it and need `<fmt/core.h>` on their include path. `PRIVATE` puts fmt only on the library’s own compile/link usage requirements; it does not propagate the include directories to consumers. The consumer can link `geo` but cannot compile the header. Use `PUBLIC` if both `geo` and its consumers need fmt, or `INTERFACE` if only consumers need it (for example, a header-only library). If fmt is only used in `geo.cpp`, `PRIVATE` is correct and the public header must not include fmt.',
      '',
      'This is a usage-requirement bug, not a compiler bug. The rule: every dependency that appears in your public headers/API must be reflected in your target’s `PUBLIC`/`INTERFACE` usage requirements, or hidden behind an opaque/PIMPL boundary. Also consider generator expressions so build-tree and install-tree include paths differ correctly, and test the installed package from a separate consumer project.',
      '',
      'In Rust, Cargo handles most of this through crate dependencies, but a public API that re-exports a foreign type makes that dependency part of your API and semver surface. C++ requires you to make the build graph explicit; Cargo makes the crate graph explicit. Both reward treating the public boundary as a contract.',
    ),
    cContrast:
      'C has no target usage propagation in the language; Makefiles/CMake often leak global include flags. C++ target-based CMake models dependencies per target. Cargo resolves crates per package and propagates dependencies automatically, but public re-exports still create compatibility obligations.',
    checklist: [
      'Is the dependency used in a public header or only in the implementation?',
      'Is the usage requirement `PUBLIC`, `PRIVATE`, or `INTERFACE`?',
      'Does an installed consumer build, not just the build tree?',
      'Could an opaque boundary hide the dependency?',
    ],
    followUps: [
      'When would `INTERFACE` be correct for an include directory?',
      'Why might the build tree work while an installed package fails?',
    ],
    references: [
      { label: 'CMake: target_link_libraries usage requirements', url: 'https://cmake.org/cmake/help/latest/command/target_link_libraries.html' },
    ],
    tags: ['cmake', 'build', 'packaging', 'code-reading'],
    difficulty: 3,
    minutes: 10,
    standard: 'CMake 3.20+',
    rubric: {
      mustHit: [
        'Identifies the public header dependency on fmt.',
        'Explains PRIVATE vs PUBLIC/INTERFACE propagation.',
        'Suggests consumer/install test or opaque boundary.',
      ],
      redFlags: [
        'Adds a global `include_directories` as the fix.',
        'Changes visibility without checking whether the header needs fmt.',
      ],
    },
    staffSignal: ['Treats build interfaces as API contracts'],
  },
  {
    id: 'rust-feature-unification-predict',
    phase: 7,
    track: 'rust',
    type: 'predict',
    level: 3,
    competency: 'build-tooling-abi',
    scope: 'module',
    artifact: 'answer',
    familyId: 'cargo-features',
    title: 'How does Cargo feature unification of two TLS features enable both backends?',
    question:
      'A crate exposes mutually exclusive TLS implementations as features. A downstream application enables both directly and through another dependency. What goes wrong, and how should the features be designed?',
    code: {
      language: 'toml',
      caption: 'Features that look like alternatives but are unified across the graph.',
      content: `[features]
default = ["tls-native"]
tls-native = ["dep:native-tls"]
tls-rustls = ["dep:rustls"]

# downstream Cargo.toml in another crate:
# my-lib = { version = "1", default-features = false, features = ["tls-rustls"] }
# app also enables my-lib/tls-native`,
    },
    answer: md(
      'Cargo features are **additive and unified**: if any crate in the dependency graph enables `tls-native` for `my-lib`, it is enabled for all normal dependents of that build, even if another dependent asked only for `tls-rustls`. The crate now sees both. If its code says “exactly one of these must be active” or the two dependencies conflict, the build can fail, select an unexpected implementation, or compile both backends.',
      '',
      'Do not model mutually exclusive runtime choices as Cargo features that are assumed to be alternatives. Make features additive capabilities (`tls` enabling a default backend, `tls-rustls` adding support), or move the backend choice to a runtime builder/config. If only one implementation can exist, provide separate crates/types or use compile-time cfg with a single canonical selector, and ensure `default-features = false` builds are tested.',
      '',
      'Test the feature matrix in CI: no default features, each feature alone, all features together, and an application with multiple dependents. `cargo hack` or a small CI matrix helps. The core concept is that features describe what code is available, not a global configuration enum.',
    ),
    cContrast:
      'C/C++ preprocessor macros also unify globally within a translation unit and can conflict, but there is no standard resolver guaranteeing a consistent feature set across a dependency graph. Cargo’s unification makes additive features safe and non-additive features dangerous. CMake options/definitions are closer to arbitrary configuration than to additive capabilities.',
    checklist: [
      'Does enabling this feature add capability or select an exclusive mode?',
      'What happens when both features are enabled by different consumers?',
      'Is the choice better expressed at runtime?',
      'Are no-default and all-features builds tested?',
    ],
    followUps: [
      'Why can a feature that changes an existing public API be breaking?',
      'What does `default-features = false` actually disable?',
    ],
    references: [
      { label: 'Cargo Book: features', url: 'https://doc.rust-lang.org/cargo/reference/features.html' },
    ],
    tags: ['cargo', 'features', 'build', 'predict'],
    difficulty: 3,
    minutes: 10,
    standard: 'Cargo 1.80+',
    rubric: {
      mustHit: [
        'Explains feature unification across the dependency graph.',
        'Shows why mutually exclusive features break under unification.',
        'Suggests additive features, runtime selection, or separate crates and a matrix test.',
      ],
      redFlags: [
        'Assumes a dependent can turn off another dependent’s feature.',
        'Suggests cfg logic that silently picks one backend.',
      ],
    },
    staffSignal: ['Understands graph-wide build contracts and compatibility'],
  },
  {
    id: 'shared-ffi-ownership-review',
    phase: 7,
    track: 'shared',
    type: 'review',
    level: 4,
    competency: 'abstraction-api',
    scope: 'module',
    artifact: 'diff',
    familyId: 'ffi-boundaries',
    title: 'Which ownership and panic-safety traps affect this Rust wrapper around C `char*`?',
    question:
      'A C library returns an allocated name and provides a matching free function. Review the proposed Rust wrapper for ownership, null, UTF-8, panic, and error-handling hazards.',
    code: {
      language: 'c',
      caption: 'A C allocation contract; the wrapper must preserve it.',
      content: `char *make_name(void);
void free_name(char *p);

// Rust wrapper sketch:
// let ptr = make_name();
// let s = CStr::from_ptr(ptr).to_str().unwrap().to_owned();
// free_name(ptr);`,
    },
    answer: md(
      'The C contract says the caller owns the returned allocation and must release it with `free_name` (assuming `make_name` documents that). The Rust wrapper must preserve that pairing on every path, including errors and panics. `CStr::from_ptr(ptr)` requires a valid, non-null, NUL-terminated pointer; `to_str().unwrap()` panics on invalid UTF-8, and a panic before `free_name(ptr)` leaks the allocation. A null return is also not handled.',
      '',
      'Write a small RAII guard around the raw pointer that calls `free_name` on drop, then convert. Check null first and map it to an error/`Option`, not `unwrap`. Convert bytes explicitly: `CStr::to_str` only accepts valid UTF-8; choose an error or lossy conversion policy rather than panicking. If the foreign string may not be NUL-terminated, the API needs a length parameter or a documented sentinel; never scan past the allocation.',
      '',
      'At the boundary, catch panics and avoid unwinding into C. If the C++ side may throw, do not call it through a “Rust assumes no unwind” boundary; wrap it in a C++ `extern "C"` layer that catches and maps errors. Document the allocator: `free_name` must use the same allocator that produced the pointer. This is the kind of review where correctness is mostly about ownership and failure paths, not syntax.',
    ),
    cContrast:
      'C’s contract is API documentation plus convention: return pointer, null on failure, caller frees. C++ can use RAII and exceptions inside the boundary, but across C those must be translated. Rust can provide a safe RAII wrapper, but only if the FFI implementation and wrapper agree on allocation, nullability, encoding, and unwind behavior.',
    checklist: [
      'Who allocates, who frees, and with which allocator?',
      'Can the pointer be null or not NUL-terminated?',
      'What happens on invalid encoding or conversion failure?',
      'Can a panic/exception skip cleanup or cross the ABI?',
    ],
    followUps: [
      'How would you design a wrapper that never leaks if conversion fails?',
      'What changes if the C API returns a borrowed pointer instead of an owned one?',
    ],
    references: [
      { label: 'Rustonomicon: FFI', url: 'https://doc.rust-lang.org/nomicon/ffi.html' },
    ],
    tags: ['ffi', 'ownership', 'errors', 'review'],
    difficulty: 4,
    minutes: 13,
    standard: 'C ABI; Rust 2021/2024',
    rubric: {
      mustHit: [
        'Identifies caller ownership and free pairing.',
        'Checks null, NUL termination, encoding, and panic/cleanup path.',
        'Mentions allocator and unwind boundary.',
      ],
      redFlags: [
        'Uses `unwrap()` on foreign input without discussing error policy.',
        'Frees with a different allocator or assumes GC.',
        'Lets panic unwind across the C ABI.',
      ],
    },
    staffSignal: ['Reviews ownership and failure paths at a language boundary'],
  },

  /* ------------------------------------------------------------------ */
  /* Phase 8 — review, incidents, design, behavioral                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'cpp-staff-pr-review',
    phase: 8,
    track: 'cpp',
    type: 'review',
    level: 4,
    competency: 'debugging-testing',
    scope: 'service',
    artifact: 'diff',
    familyId: 'pr-review',
    title: 'Which ownership, iterator, locking, and lifetime bugs block this cache PR?',
    question:
      'A teammate adds this cache lookup to a service. What are the blocking correctness issues, what would you ask for in tests, and what design concerns would you raise separately from style?',
    code: {
      language: 'cpp',
      caption: 'A small PR with concurrency, ownership, and policy questions.',
      content: `class Cache {
public:
    std::shared_ptr<Entry> get(const Key& key) const {
        std::lock_guard<std::mutex> lock(mu_);
        auto it = entries_.find(key);
        if (it == entries_.end()) return nullptr;
        return it->second;
    }

    void put(const Key& key, std::shared_ptr<Entry> entry) {
        std::lock_guard<std::mutex> lock(mu_);
        entries_[key] = std::move(entry);
    }

private:
    mutable std::mutex mu_;
    std::unordered_map<Key, std::shared_ptr<Entry>> entries_;
};`,
    },
    answer: md(
      'First separate blocking correctness from design preferences. Correctness: confirm `mu_` is the only lock and that `Key`/`Entry` access is safe under it. Does `get` return a shared pointer that remains valid after eviction? That is a deliberate lifetime policy; if callers expect cache memory to be released after eviction, a returned `shared_ptr` extends it. Does `put` ever evict? If not, this is an unbounded cache and a memory-growth risk. Is `nullptr` the right miss API, or should callers distinguish “absent” from “cached null”? What happens if `Entry` construction or map insertion throws?',
      '',
      'Concurrency: `get` takes a lock for the map lookup only, which is good; ensure no callback runs while holding `mu_` and no lock-order inversion with other locks. Returning `shared_ptr` copies the control block under the lock; that is safe, but ask whether callers need shared ownership or only a snapshot/value. If entries are mutable after return, is that synchronization documented? A miss-then-put race can duplicate expensive work; consider single-flight if that matters. `std::shared_ptr<Entry>` by value into `put` is reasonable, but document whether null is allowed.',
      '',
      'Tests: concurrent get/put/erase with TSan or stress, eviction-bound behavior, duplicate-key racing, null entry, key lifetime, exceptions during insertion, and a long-running memory bound test. Separate PRs/decisions: cache policy (LRU/TTL/size), metrics, invalidation/coherence, and whether an interface should expose `optional<Entry>`/value rather than nullable shared ownership. Do not bury those in inline style comments.',
    ),
    cContrast:
      'C would use a mutex/atomic and manual reference counting or no ownership at all; use-after-free and leaks depend on discipline. C++ `shared_ptr` makes shared lifetime expressible but can silently extend it and create cycles. Rust would force `Arc`/`Mutex` choices into the types and reject data races, but would not decide eviction policy, single-flight, or whether shared ownership is the right API.',
    checklist: [
      'What invariant does the mutex protect, and is it held across callbacks/I/O?',
      'What is the eviction/ownership policy, and can memory grow without bound?',
      'What does a miss return, and does `nullptr` collide with valid cached state?',
      'What concurrency and failure tests would make this reviewable?',
    ],
    followUps: [
      'How would you add single-flight without holding the cache lock during computation?',
      'When is returning a value/snapshot better than `shared_ptr`?',
    ],
    references: [
      { label: 'C++ Core Guidelines: resource management', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-resource' },
    ],
    tags: ['review', 'concurrency', 'ownership', 'api-design', 'interview'],
    difficulty: 4,
    minutes: 16,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Identifies unbounded cache/eviction or ownership-lifetime policy questions.',
        'Reviews lock scope, missed single-flight race, and callback/exception hazards.',
        'Asks for concurrency/failure/eviction tests and separates policy from style.',
      ],
      redFlags: [
        'Only comments on formatting/naming and misses the cache policy.',
        'Assumes shared_ptr makes all concurrency safe.',
        'Demands changes without asking about intended cache semantics.',
      ],
    },
    staffSignal: ['Prioritizes correctness and operability, asks for evidence, separates blockers from follow-ups'],
  },
  {
    id: 'shared-incident-triage',
    phase: 8,
    track: 'shared',
    type: 'incident',
    level: 4,
    competency: 'debugging-testing',
    scope: 'service',
    artifact: 'design',
    familyId: 'incident-response',
    title: 'Which unbounded queue, leak, lock, and retry failures should you inspect first during an OOM incident?',
    question:
      'At 14:02 the service starts timing out and is then OOM-killed. Give a first-five-minutes plan: immediate mitigation, evidence preservation, hypotheses, and what you would write in the postmortem.',
    code: {
      language: 'text',
      caption: 'A small slice of the incident signals.',
      content: `14:02:11 WARN  pool saturated active=64 queued=12000
14:02:12 ERROR latency p99=8.4s
14:02:14 ERROR OOMKilled (container)
14:02:15 INFO  deploy app@sha-9f3c2 completed 90s ago
14:02:20 WARN  retries=41% upstream=payments`,
    },
    answer: md(
      'First stabilize, then understand. Confirm user impact and severity; if the latest deploy correlates, pause/roll back the rollout or shift traffic to a healthy version. Stop the retry storm/load if that is amplifying the failure: reduce concurrency, shed or queue new work within a bounded limit, or enable the kill switch. Do not start a broad rewrite or attach a debugger to a dying node before preserving evidence.',
      '',
      'Preserve the timeline: deploy diff/version, container limits, heap/allocator metrics, queue depth, thread/worker counts, upstream latency/error rate, retry rate, and the first OOM/timeout evidence. If possible, capture a heap profile or core dump from one affected instance before it is recycled; otherwise rely on metrics/logs/traces. Hypotheses to test: unbounded queue/retry amplification, leak or cache growth, blocking calls starving the runtime, lock contention, or a deployment/config regression. The timing of the deploy and retry spike are strong leads but not proof.',
      '',
      'Mitigate with the smallest reversible action; communicate status and next update time. After recovery, write a blameless postmortem: impact and duration, detection, contributing factors (technical and process), what went well, and concrete action items with owners and dates. Add a regression test/load test and an alert or guardrail for queue depth, memory, retries, and deploy health. The staff signal is not “I found the bug fast”; it is keeping the system recoverable while preserving enough evidence to prevent recurrence.',
    ),
    cContrast:
      'C++ and Rust both OOM or deadlock in production; language guarantees do not replace capacity limits or observability. Rust’s ownership may eliminate some leaks, but `Rc` cycles, unbounded channels, allocator growth, blocking tasks, and logic bugs remain. C++ adds UB/ABI/lifetime failure modes. Incident response is mostly systems design and evidence discipline.',
    checklist: [
      'What is the user impact, and what is the smallest reversible mitigation?',
      'What evidence is being lost if we restart first?',
      'What deployment/config/traffic change correlates with onset?',
      'Which follow-up actions prevent recurrence and how will they be verified?',
    ],
    followUps: [
      'What would make you roll back immediately versus investigate first?',
      'Which postmortem action would you prioritize if you could do only one?',
    ],
    references: [
      { label: 'Google SRE Book: postmortem culture', url: 'https://sre.google/sre-book/postmortem-culture/' },
    ],
    tags: ['incident', 'reliability', 'debugging', 'leadership', 'interview'],
    difficulty: 4,
    minutes: 16,
    standard: 'Tooling-agnostic',
    rubric: {
      mustHit: [
        'Mitigates/stabilizes first and preserves evidence.',
        'Forms testable hypotheses from deploy, retries, queue depth, memory, and concurrency.',
        'Produces a blameless postmortem with owned, verifiable prevention.',
      ],
      redFlags: [
        'Restarts everything immediately with no evidence preservation.',
        'Focuses only on assigning blame or finding one root cause without prevention.',
      ],
    },
    staffSignal: ['Leads under uncertainty', 'Balances mitigation, evidence, communication, and prevention'],
  },
  {
    id: 'shared-migration-plan',
    phase: 8,
    track: 'shared',
    type: 'design',
    level: 4,
    competency: 'system-design',
    scope: 'org',
    artifact: 'design',
    familyId: 'migration',
    title: 'Which C ABI, ownership, and rollback contracts keep a C++ to Rust migration incremental?',
    question:
      'You own a C++ module with a stable C API and three internal consumers. You have two engineers and one quarter. How do you scope, sequence, de-risk, and measure the migration?',
    answer: md(
      'Start by defining the outcome and non-goals: is the goal memory safety, build simplification, performance, or staffing? Migrate the smallest high-risk/high-value slice first, not the biggest module. Map consumers, call paths, ownership boundaries, error semantics, threading/async model, build integration, and any ABI promises. If the C API is already a clean boundary, keep it stable and replace the implementation behind it; that decouples rollout from consumer rewrites.',
      '',
      'Sequence the work in reversible stages: (1) add a thin Rust implementation behind the existing C ABI behind a feature flag or parallel run; (2) shadow-compare outputs/invariants on real or captured traffic; (3) flip a small percentage or one low-risk consumer; (4) migrate callers only when the boundary and ownership are proven. Keep the C++ implementation runnable until rollback is no longer needed. Avoid a flag day or a simultaneous rewrite of API, semantics, and deployment.',
      '',
      'De-risk the hard parts early: panic/exception boundaries, allocator ownership, thread-safety/`Send`/`Sync` mapping, error-code compatibility, performance, cross-platform toolchains, and build integration. Use differential tests, property tests, sanitizers, and production metrics (latency, errors, memory, crash rate). Define rollback criteria and owners.',
      '',
      'With two engineers and a quarter, staff-level scoping means saying what will not be done. A credible plan usually delivers one boundary/slice in production with evidence, not the whole module. Communicate a weekly risk/decision log, agreement with the three consumers on compatibility and support, and a follow-up roadmap. If the module cannot be isolated behind a stable boundary, reduce scope further or do a characterization/test harness first.',
    ),
    cContrast:
      'C++/Rust migration is not a syntax conversion: it is a boundary, ownership, error, concurrency, build, and team-contract migration. C’s ABI can be a stable seam; C++’s ABI and exceptions often make a direct swap harder. Rust’s safety guarantees do not automatically survive an unsafe/FFI boundary, so proof and ownership must be designed.',
    checklist: [
      'What outcome/non-goal defines success, and who are the consumers?',
      'Can the existing boundary stay stable while the implementation changes?',
      'What is the rollout, shadow/differential test, and rollback plan?',
      'Which risks and team agreements are front-loaded before coding?',
    ],
    followUps: [
      'What would make you recommend not migrating this module?',
      'Which single metric would tell you to stop or roll back?',
    ],
    references: [
      { label: 'Rustonomicon: FFI', url: 'https://doc.rust-lang.org/nomicon/ffi.html' },
    ],
    tags: ['migration', 'system-design', 'leadership', 'ffi', 'interview'],
    difficulty: 4,
    minutes: 18,
    standard: 'Tooling-agnostic',
    rubric: {
      mustHit: [
        'Starts with outcome, scope, consumers, and non-goals.',
        'Uses a stable boundary, incremental rollout, differential evidence, and rollback.',
        'Front-loads FFI/ownership/concurrency/build risks and team agreements.',
      ],
      redFlags: [
        'Proposes a big-bang rewrite in one quarter.',
        'Treats the migration as syntax translation only.',
        'Has no rollback or success metric.',
      ],
    },
    staffSignal: ['Scopes under constraints', 'Aligns teams around risk, rollout, and measurable outcomes'],
  },
  {
    id: 'shared-behavioral-conflict',
    phase: 8,
    track: 'shared',
    type: 'behavioral',
    level: 4,
    competency: 'leadership-communication',
    scope: 'org',
    artifact: 'story',
    familyId: 'behavioral',
    title: 'How do you resolve a technical disagreement over C++ and Rust ownership or API design?',
    question:
      'Describe a time you disagreed with a senior engineer or another team about a technical direction. What was at stake, how did you handle it, and what changed?',
    answer: md(
      'A strong answer is not “I was right and they were wrong.” It is a short, specific story with enough technical substance to show judgment. Use a compact STAR structure: situation (system/constraint/stakes), task (your responsibility and the decision needed), action (how you gathered evidence, framed trade-offs, listened, found a reversible experiment, and involved the right people), and result (what changed, how it was measured, what you learned).',
      '',
      'Staff-level signal lives in scope and method. Did you separate the goal from your preferred solution? Did you bring data, a prototype, a risk analysis, or a small experiment instead of arguing harder? Did you acknowledge the other side’s legitimate constraints (delivery date, compatibility, team ownership)? Did you escalate appropriately and disagree-and-commit when the decision went another way? Did you preserve the relationship and the system after the decision?',
      '',
      'Choose a real disagreement with consequences, not a trivial code-style debate. Be precise about your contribution without claiming sole credit. If the outcome was mixed or you were partly wrong, say so; that is stronger than a perfect hero story. A useful close is what you now do differently when you see the same pattern.',
    ),
    cContrast:
      'This is not a language question, but the story should still be technically grounded: name the invariant, compatibility risk, performance constraint, or ownership boundary. C++/Rust expertise matters most when it explains why the trade-off was real, not when it is used as a status signal.',
    checklist: [
      'Is the situation specific, and is the stakes clear?',
      'Did you use evidence/experiment rather than authority?',
      'Did you address the other side’s constraints and the decision process?',
      'Is the result measurable, and is there a learning or follow-up?',
    ],
    followUps: [
      'What would you do differently if the other team still disagreed?',
      'How did you make sure the decision was actually adopted?',
    ],
    references: [
      { label: 'Google SRE Book: managing incidents and culture', url: 'https://sre.google/sre-book/managing-incidents/' },
    ],
    tags: ['behavioral', 'leadership', 'communication', 'interview'],
    difficulty: 4,
    minutes: 10,
    standard: 'Tooling-agnostic',
    rubric: {
      mustHit: [
        'Uses a specific, consequential situation with clear stakes.',
        'Shows evidence, listening, and a decision process beyond “I convinced them.”',
        'States a concrete result and what was learned.',
      ],
      redFlags: [
        'Portrays the other side as irrational or the narrator as always right.',
        'Gives a vague team-level story with no individual action.',
        'Uses a trivial style disagreement as the example.',
      ],
    },
    staffSignal: ['Influences without authority', 'Reflects on judgment and relationships'],
  },
  {
    id: 'shared-system-design-queue',
    phase: 8,
    track: 'shared',
    type: 'design',
    level: 4,
    competency: 'system-design',
    scope: 'service',
    artifact: 'design',
    familyId: 'system-design',
    title: 'Which queue, leasing, fairness, and backpressure mechanisms design a 100k jobs/second scheduler?',
    question:
      'Design the core of a multi-tenant job scheduler. Cover API, data model, ordering/fairness, failure/retry, backpressure, observability, and a C++/Rust implementation view.',
    answer: md(
      'Clarify requirements first: job duration, at-most-once vs at-least-once, ordering per tenant/key, priority, deadline, payload size, retention, geographic scope, and whether jobs can be cancelled. A queue is a distributed system: choose explicit semantics before data structures. A good baseline is durable enqueue with a bounded in-memory scheduler, leased jobs with visibility timeouts, idempotency keys, and per-tenant quotas.',
      '',
      'API: `submit(job, idempotency_key, deadline, priority)` returns a durable id; `lease(worker_capabilities)` returns a job with a lease deadline; `ack/nack/retry` or lease expiry handles completion; `cancel` is best-effort with documented semantics. Payloads can live in object storage with only metadata in the queue. The data model partitions by tenant/shard; scheduling uses weighted fair queuing or deficit round-robin so one tenant cannot starve others. Per-key ordering needs a partition key and serialized ownership; global ordering is expensive and usually not required.',
      '',
      'Failure/retry: leases prevent a dead worker from holding work forever; retries use exponential backoff with jitter and max attempts; a dead-letter queue makes poison jobs visible. Idempotency is mandatory for at-least-once execution. Distinguish retryable vs permanent errors and protect downstream systems with bounded concurrency and circuit breakers. Backpressure: bound queue depth per tenant and globally; reject or spill to disk with explicit caller contracts; propagate deadlines so expired work is dropped before execution.',
      '',
      'Implementation: C++ could use sharded bounded queues, intrusive lists/arenas for metadata, and a lock-minimized scheduler; Rust could use `Arc`/ownership at task boundaries, bounded async channels, and careful `Send`/cancellation around leases, but neither language solves fairness, persistence, or overload. Measure enqueue/lease latency, queue depth, lease expiry/retries, per-tenant consumption, worker utilization, and end-to-end deadline misses. Test partition/slow-worker/rebalance scenarios and have a kill switch. Start simple, then optimize the hotspot the measurements identify.',
    ),
    cContrast:
      'C/C++ and Rust differ in ownership and concurrency mechanics, not in queueing theory. C++ gives control over allocation and lock-free primitives at higher correctness risk; Rust moves data-race prevention into the type system but still needs cancellation-safe state machines, bounded channels, and explicit failure semantics. System design is mostly language-independent.',
    checklist: [
      'What delivery/ordering/durability semantics are promised?',
      'How is fairness enforced across tenants and priorities?',
      'How are retries, idempotency, cancellation, and poison jobs handled?',
      'What bounds memory/latency, and what is measured?',
    ],
    followUps: [
      'When would an at-most-once design be acceptable?',
      'How would you add priority without starving low-priority tenants?',
    ],
    references: [
      { label: 'AWS: building a job queue', url: 'https://aws.amazon.com/builders-library/' },
    ],
    tags: ['system-design', 'queueing', 'concurrency', 'reliability', 'interview'],
    difficulty: 4,
    minutes: 20,
    standard: 'Tooling-agnostic',
    rubric: {
      mustHit: [
        'Clarifies semantics and constraints before choosing components.',
        'Defines leasing/retries/idempotency and tenant fairness.',
        'Bounds overload and names observability/failure tests.',
      ],
      redFlags: [
        'Starts with a lock-free queue before requirements.',
        'Promises exactly-once delivery without qualification.',
        'Ignores starvation, poison jobs, slow workers, or cancellation.',
      ],
    },
    staffSignal: ['Structures ambiguous design work', 'Connects semantics to operations and failure modes'],
  },
  {
    id: 'rust-staff-api-design',
    phase: 8,
    track: 'rust',
    type: 'design',
    level: 4,
    competency: 'abstraction-api',
    scope: 'service',
    artifact: 'design',
    familyId: 'public-api',
    title: 'Which Rust type, trait, error, and `Send` choices keep a public async API evolvable?',
    question:
      'Design the public API for an async Rust client used by many teams. How do you handle errors, cancellation, timeouts, retries, concurrency limits, trait boundaries, and semver?',
    answer: md(
      'Start with the caller’s mental model: a client is a cheap, cloneable handle to shared configuration/connection pooling; operations take `&self` and return a future. Make construction fallible and explicit (`Client::builder()...build()`), with sensible defaults but no hidden global runtime or process-wide state. Keep the runtime abstraction testable; do not require Tokio types in the public API unless that is a deliberate compatibility choice.',
      '',
      'Errors should be a typed `ClientError` enum/struct with a stable kind for matching (invalid argument, timeout, transport, status/API error, decode, cancelled) and enough context for logs. Do not expose internal dependency errors in the public signature. Use `Result<T, E>` everywhere for expected failures; reserve panics for violated invariants. Document retry behavior: retries are only safe for idempotent operations or with an idempotency key; timeouts must be end-to-end and cancellation-safe. Prefer explicit per-call options (`RequestOptions`) over global mutable settings.',
      '',
      'Concurrency: the client owns a bounded connection pool and permits; calls should not hold a lock across `.await`, and slow drains must not block unrelated work. Provide cancellation by dropping the future where safe, plus explicit cancellation tokens for operations that need to cancel server-side work. Document what happens after cancellation (server may still process; idempotency key is still needed). For extensibility, accept `impl Into<...>`/generic parameters at the edge and keep trait objects/internal generics out of the stable surface where they cause monomorphization or semver pain.',
      '',
      'Semver: public structs/enums are hard to change; use `#[non_exhaustive]` where appropriate, builder pattern for options, and sealed traits if you need extension points. Re-exporting a foreign crate type couples your semver to theirs. Test with a small consumer crate, feature matrix, MSRV, and docs/examples. The staff-level design is mostly about making failure, cancellation, and evolution predictable.',
    ),
    cContrast:
      'C++ clients often use PIMPL/opaque handles and virtual interfaces to hide implementation and stabilize ABI; errors are exceptions or status codes, and async uses callbacks/coroutines with runtime-specific lifetimes. Rust exposes ownership and `Result` in the API, but async cancellation, trait bounds, and semver still need deliberate design. Neither language chooses retry or timeout policy for you.',
    checklist: [
      'Is the client handle cheap, shareable, and explicit about runtime/config?',
      'Can callers match stable error categories without depending on internals?',
      'Are timeout, retry, cancellation, and concurrency limits documented and testable?',
      'What is public semver surface, and how are extension points sealed/versioned?',
    ],
    followUps: [
      'When would you expose a trait instead of a concrete client type?',
      'Why can a retry hide a non-idempotent write?',
    ],
    references: [
      { label: 'Rust API Guidelines', url: 'https://rust-lang.github.io/api-guidelines/' },
    ],
    tags: ['api-design', 'async', 'semver', 'system-design', 'interview'],
    difficulty: 4,
    minutes: 18,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Designs client construction, shared state, and runtime boundaries explicitly.',
        'Covers typed errors, timeout/retry idempotency, cancellation, and bounded concurrency.',
        'Addresses semver, extension points, and consumer tests.',
      ],
      redFlags: [
        'Proposes global mutable configuration with no isolation.',
        'Promises retries without idempotency.',
        'Exposes internal dependency errors/traits as stable public API.',
      ],
    },
    staffSignal: ['Designs APIs for evolution across many consuming teams'],
  },
];
