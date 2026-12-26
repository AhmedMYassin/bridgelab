import type { Card } from '../src/types';
import { md } from './format';

/**
 * Debug-oriented cards: read a diagnostic or failure symptom, find the root
 * cause, and explain the mechanism. They complement the concept bank by
 * training the transfer from language rules to real code reading.
 */
export const debugCards: Card[] = [
  {
    id: 'cpp-first-diagnostic-triage',
    phase: 0,
    track: 'cpp',
    type: 'debug',
    title: 'How do you identify the root error in a C++ compiler transcript?',
    question: md(
      'This program produces two compiler errors. Which one do you fix first, and why should you not start editing near the last error?',
      '',
      '```text',
      'main.cpp:7:5: error: expected \';\' before \'return\'',
      '    7 |     return 0;',
      '      |     ^',
      '      |     ;',
      'main.cpp:8:1: error: expected \'}\' at end of input',
      '    8 | }',
      '      | ^',
      '```',
    ),
    code: {
      language: 'cpp',
      content: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs{1, 2, 3};
    std::cout << xs.size() << "\\n"
    return 0;
}`,
      caption: 'C++17/20',
    },
    answer: md(
      '**Fix the first error at line 6**, the missing semicolon after the `std::cout` statement. The compiler expected the statement to end before it could parse `return 0;`. Because the statement never terminated, the parser reaches end of input while the function brace is still open, producing the second error about `}`. That second message is a **cascade**, not evidence that the closing brace is missing.',
      '',
      '**Reading method:** read from the top, locate the first error’s source line and column, inspect the preceding token/line, make the smallest fix, and recompile before chasing later messages. Error recovery in parsers often emits follow-on errors whose line numbers point after the real mistake. If the first error is in a header or macro expansion, follow the `included from` / `required from` notes to the actual instantiation.',
      '',
      'The corrected line is `std::cout << xs.size() << "\\n";`. The C contrast is useful: C compilers also cascade after a missing semicolon, so the same “first root cause, then recompile” habit transfers directly.',
    ),
    cContrast:
      'C compilers exhibit the same statement-boundary cascade. The toolchain differs, but reading the first diagnostic and treating the last as a possible consequence is language-independent.',
    checklist: [
      'What is the first error, and where does it point?',
      'Does the message suggest a missing token immediately before the reported position?',
      'Can I make one minimal fix and recompile before investigating other errors?',
      'Are any later errors plausibly caused by the first?',
    ],
    followUps: [
      'When would you investigate a later error first? (Hint: duplicate definitions or unrelated files.)',
      'How do macro expansions or headers change the “first useful location”?',
    ],
    references: [
      { label: 'cppreference: translation phases', url: 'https://en.cppreference.com/w/cpp/language/translation_phases' },
    ],
    tags: ['debug', 'diagnostics', 'build', 'tooling'],
    difficulty: 3,
    minutes: 10,
    level: 3,
    competency: 'debugging-testing',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'diagnostic-reading',
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Identifies the missing semicolon after the std::cout statement as the root cause.',
        'Explains the end-of-input brace error as a cascade of the first error.',
        'Recommends fixing the first error and recompiling before chasing later diagnostics.',
      ],
      redFlags: [
        'Starts by adding a closing brace or editing line 7 based on the last error.',
        'Treats every compiler message as an independent bug.',
      ],
    },
    staffSignal: ['Triages compiler output by root cause and cascade before editing code'],
  },
  {
    id: 'rust-first-diagnostic-triage',
    phase: 0,
    track: 'rust',
    type: 'debug',
    title: 'How does Rust name resolution explain an undeclared type `Path` error?',
    question: md(
      'A Rust program fails with the transcript below. What is the root cause, what is the compiler suggesting, and why should you fix that before changing the type to `String`?',
      '',
      '```text',
      'error[E0433]: failed to resolve: use of undeclared type `Path`',
      ' --> src/main.rs:2:13',
      '  |',
      '2 |     let p = Path::new("config.toml");',
      '  |             ^^^^ use of undeclared type `Path`',
      '  |',
      'help: consider importing this struct',
      '  |',
      '1 | use std::path::Path;',
      '  |',
      '```',
    ),
    code: {
      language: 'rust',
      content: `fn main() {
    let p = Path::new("config.toml");
    println!("{}", p.display());
}`,
      caption: 'Rust 2021/2024',
    },
    answer: md(
      '**The root cause is a missing import.** `Path` lives in `std::path`, and unlike C headers there is no textual inclusion. Rust names must be brought into scope with `use` (or referred to by a full path). The compiler’s `help` line shows the exact import: `use std::path::Path;`.',
      '',
      '**Why the suggested fix works:** adding `use std::path::Path;` at the top makes the type name resolvable, so the method call `Path::new(...)` and the later `p.display()` can be type-checked normally. Changing `Path` to `String` would be a different program with different semantics (`Path` is an OS-path view/type, not just a UTF-8 string).',
      '',
      '**Reading E0433:** first check whether the item is in scope, misspelled, or behind a module path. The `-->` location shows where the unresolved path is written, and the help note often contains the right `use`. After fixing the import, recompile because later type errors may have been blocked behind this resolution failure. In larger projects, E0433 can also mean a `mod` declaration or `pub` visibility is missing, or a dependency is not in `Cargo.toml`; the first unresolved name tells you which layer to inspect.',
    ),
    cContrast:
      'C requires an `#include` or a declaration before use, and a missing declaration is a compile error at the use site. Rust replaces textual includes with `use` and module paths; the name-resolution error is the same “not declared in this scope” idea.',
    checklist: [
      'Is the name actually in scope, or only in a known module/std path?',
      'Does the diagnostic help line provide the correct `use` path?',
      'Is this a typo, missing import, private module item, or missing dependency?',
      'After fixing resolution, re-run to see the real type/borrow errors.',
    ],
    followUps: [
      'What error appears if `mod network;` is missing from `main.rs`?',
      'How does `use crate::...` differ from `use std::...`?',
    ],
    references: [
      { label: 'Rust Book: paths for referring to an item', url: 'https://doc.rust-lang.org/book/ch07-03-paths-for-referring-to-an-item-in-the-module-tree.html' },
      { label: 'Rust error index: E0433', url: 'https://doc.rust-lang.org/error_codes/E0433.html' },
    ],
    tags: ['debug', 'diagnostics', 'modules', 'rustc'],
    difficulty: 3,
    minutes: 10,
    level: 3,
    competency: 'debugging-testing',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'diagnostic-reading',
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Identifies the missing `use std::path::Path;` import as the root cause.',
        'Explains that Rust resolves names through modules/use rather than C-style headers.',
        'Warns against changing the type without understanding the semantic difference.',
      ],
      redFlags: [
        'Replaces Path with String just to silence the error.',
        'Treats E0433 as a runtime error or says Rust has no module resolution.',
      ],
    },
    staffSignal: ['Resolves compiler diagnostics from the name-resolution model instead of trial-and-error edits'],
  },
  {
    id: 'cpp-moved-from-debug',
    phase: 2,
    track: 'cpp',
    type: 'debug',
    title: '“But it still compiles”: is reading a moved-from string a bug?',
    question: md(
      'This code compiles and may “work” in a test build. What does the C++ standard guarantee about `name` after it is passed to `consume`? Is calling `name.size()` undefined behavior? What should the fix be?',
    ),
    code: {
      language: 'cpp',
      content: `#include <iostream>
#include <string>
#include <utility>

std::string consume(std::string s) {
    s += "!";
    return s;
}

int main() {
    std::string name = "bridge";
    std::string out = consume(std::move(name));
    std::cout << out << ' ' << name.size() << '\\n';
}`,
      caption: 'C++17/20',
    },
    answer: md(
      '**`std::move(name)` only casts `name` to an rvalue expression.** The by-value parameter `s` is initialized by the move constructor of `std::string`, which transfers the buffer to `s` and leaves `name` in a **valid but unspecified state**. The standard does not promise that `name` is empty, and it is not a compile error to inspect it later because C++ does not track moved-from use.',
      '',
      '**Is it undefined behavior?** No. The object is still alive and valid, so operations with no preconditions (destruction, assignment, `size()`, `empty()`) are allowed. The bug is relying on the *value* or contents of a moved-from object; different standard-library implementations and optimization levels may produce different results. The standard-library container guarantees are valid-but-unspecified, so code that prints `name.size()` is non-portable behavior at best and misleading at worst.',
      '',
      '**Fix:** if the caller still needs the text, copy it before moving (`consume(name)` or pass by const reference if no ownership transfer is needed), or reorder the code to avoid reading `name` after the move. If a custom type wants a stronger moved-from contract (for example, always empty), it must document and implement that contract explicitly; callers still should not assume it for standard types.',
    ),
    cContrast:
      'C has no language-level move operation: copying structs is a bitwise copy unless you write a function. C++ adds move constructors and overload resolution, so “moved-from” becomes a state you must understand rather than a null pointer convention.',
    checklist: [
      'Does any code read or rely on the value of a moved-from object?',
      'Would a copy, const reference, or ownership transfer express the intent better?',
      'Is this a standard-library type or a custom type with a documented moved-from state?',
      'Can the code be reordered so the object is used before the move?',
    ],
    followUps: [
      'What does a move constructor typically do to a `std::string` or `std::vector`?',
      'How would you design a custom type with a documented moved-from state?',
    ],
    references: [
      { label: 'cppreference: std::move', url: 'https://en.cppreference.com/w/cpp/utility/move' },
      { label: 'C++ Core Guidelines: move semantics', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-move' },
    ],
    tags: ['debug', 'move', 'lifetimes', 'semantics'],
    difficulty: 3,
    minutes: 10,
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'move-semantics',
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Explains moved-from state as valid but unspecified, not guaranteed empty.',
        'Distinguishes valid operations on a moved-from object from relying on its value.',
        'Fixes the design by copying/borrowing before the move or not using the source afterward.',
      ],
      redFlags: [
        'Says std::move guarantees the source string becomes empty.',
        'Claims any call on a moved-from object is undefined behavior.',
      ],
    },
    staffSignal: ['Separates object validity from unspecified value and removes reliance on moved-from state'],
  },
  {
    id: 'rust-move-in-loop-debug',
    phase: 2,
    track: 'rust',
    type: 'debug',
    title: 'Use of moved value in a loop: what actually moved and how should you fix it?',
    question: md(
      'The compiler rejects this loop with `use of moved value: label` (E0382). Which iteration triggers the error conceptually, why does the compiler complain about the loop rather than the first use, and what are the ownership-correct fixes?',
    ),
    code: {
      language: 'rust',
      content: `fn main() {
    let label = String::from("job");
    let mut jobs = Vec::new();

    for i in 0..3 {
        jobs.push((i, label));
    }

    for (id, name) in &jobs {
        println!("{id}: {name}");
    }
}`,
      caption: 'Rust 2021/2024',
    },
    answer: md(
      '**`label` is moved on the first iteration.** `String` is not `Copy`, so evaluating `(i, label)` moves the owned `String` into the tuple and then into the `Vec`. On the next iteration the loop body would need to use `label` again, but its value has already been moved out; the compiler reports E0382 at the use inside the loop because the loop can execute more than once.',
      '',
      '**How to fix depends on ownership intent:**',
      '',
      '- If every job should own an independent label, clone inside the loop: `jobs.push((i, label.clone()));`. This allocates per job, which is correct but may be unnecessary.',
      '- If all jobs can share one immutable label, store a shared handle such as `Arc<str>`/`Rc<str>` (cloned cheaply) or borrow `&label` in a `Vec<(i32, &str)>` that does not outlive `label`.',
      '- If the job only needs to read the label later, do not move the `String` into each tuple at all; derive or store what is actually needed.',
      '',
      'Adding `mut` to `label` does not help; mutability is unrelated to move semantics. Thinking about whether each job needs ownership versus a borrow is the real fix, not silencing E0382.',
    ),
    cContrast:
      'C would copy a pointer or let you double-free/alias the same buffer without complaint. Rust makes the ownership transfer explicit; the error is the compiler preventing use of a value whose ownership you gave away.',
    checklist: [
      'Is the moved type Copy, or does it own a resource?',
      'Does each iteration need its own owned value, a shared handle, or a borrow?',
      'Does cloning introduce avoidable allocations on this path?',
      'Would the borrow live long enough if stored in the collection?',
    ],
    followUps: [
      'What changes if `label` is `&str` instead of `String`?',
      'When would `Arc<str>` be better than cloning a `String` for each job?',
    ],
    references: [
      { label: 'Rust Book: ownership and moves', url: 'https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html' },
      { label: 'Rust error index: E0382', url: 'https://doc.rust-lang.org/error_codes/E0382.html' },
    ],
    tags: ['debug', 'ownership', 'move', 'borrowing'],
    difficulty: 3,
    minutes: 10,
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'ownership-moves',
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Explains that String is non-Copy and is moved on the first iteration.',
        'Shows the compiler rejects reuse because the loop can run again.',
        'Chooses a fix based on ownership intent: clone per item, share via Arc/Rc, or borrow.',
      ],
      redFlags: [
        'Suggests adding mut to label as the fix.',
        'Says String is Copy or that the error is only a warning.',
      ],
    },
    staffSignal: ['Chooses clone versus borrow versus shared ownership from allocation and lifetime intent'],
  },
  {
    id: 'cpp-virtual-dtor-debug',
    phase: 3,
    track: 'cpp',
    type: 'debug',
    title: 'It prints “derived” but never runs derived cleanup: why?',
    question: md(
      'The program compiles and `p->run()` prints `derived`, but `Derived`’s destructor never prints cleanup. What is wrong with `Base`, what does `unique_ptr<Base>` do at destruction, and how do you fix it?',
    ),
    code: {
      language: 'cpp',
      content: `#include <iostream>
#include <memory>
#include <string>

struct Base {
    ~Base() = default;
    virtual void run() const { std::cout << "base\\n"; }
};

struct Derived : Base {
    std::string payload = "important";
    ~Derived() override { std::cout << "derived cleanup\\n"; }
    void run() const override { std::cout << "derived\\n"; }
};

int main() {
    std::unique_ptr<Base> p = std::make_unique<Derived>();
    p->run();
}`,
      caption: 'C++17/20',
    },
    answer: md(
      '**`Base`’s destructor is not virtual**, yet the object is deleted through a `Base*` (the `unique_ptr<Base>` deleter uses `delete base_ptr`). Deleting a derived object through a base pointer whose destructor is non-virtual is **undefined behavior**. In practice, the base destructor runs but the derived destructor and derived members (the `std::string payload`) are not properly destroyed, leaking or corrupting resources.',
      '',
      '**Fix:** make the base destructor virtual: `virtual ~Base() = default;`. Then `delete base_ptr` dispatches to `~Derived`, destroying `Derived` and its members before `Base`. Keep destructors `noexcept` (the default). If the class is not meant to be deleted polymorphically at all, an alternative design is a protected non-virtual destructor and no owning base pointer, but any public polymorphic ownership requires the virtual destructor.',
      '',
      'The compiler generally cannot diagnose this because it only sees a `Base*` delete and does not know every derived type. `run()` worked because it was virtual; destruction is a separate virtual-dispatch requirement.',
    ),
    cContrast:
      'C has no destructors or virtual dispatch, so a cleanup function pointer must be stored or known statically. C++ ties cleanup to virtual dispatch when deleting through base pointers, which adds a layout/lifetime contract.',
    checklist: [
      'Is any polymorphic object deleted or owned through a base pointer?',
      'Does the base have a virtual destructor (or a deliberately non-deletable design)?',
      'Are derived members/resources released on base-pointer deletion?',
      'Would a sanitizer or destructor trace catch the missing derived cleanup?',
    ],
    followUps: [
      'Why does `std::unique_ptr<Base>` still call `delete` on the base pointer?',
      'What happens if a class has a virtual function but never owns/deletes polymorphically?',
    ],
    references: [
      { label: 'cppreference: destructor (virtual destructors)', url: 'https://en.cppreference.com/w/cpp/language/destructor' },
      { label: 'C++ Core Guidelines: polymorphic bases need virtual destructors', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#C35-a-base-class-destructor-should-be-public-and-virtual-or-protected-and-non-virtual' },
    ],
    tags: ['debug', 'dispatch', 'lifetimes', 'raii'],
    difficulty: 3,
    minutes: 11,
    level: 3,
    competency: 'abstraction-api',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'dynamic-dispatch',
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Identifies the non-virtual Base destructor as the cause.',
        'Explains deletion through Base* is UB and skips Derived cleanup/member destruction.',
        'Fixes with a virtual destructor (or removes polymorphic ownership).',
      ],
      redFlags: [
        'Blames unique_ptr or says the compiler should catch every missing virtual destructor.',
        'Suggests casting to Derived only at the call site as a complete fix.',
      ],
    },
    staffSignal: ['Treats polymorphic deletion as a lifetime contract enforced by the base class'],
  },
  {
    id: 'cpp-asan-iterator-invalidation-debug',
    phase: 5,
    track: 'cpp',
    type: 'debug',
    title: 'ASan reports heap-use-after-free after push_back: which reference died?',
    question: md(
      'With AddressSanitizer, this program reports a **heap-use-after-free** at the `std::cout` line. Explain why the reference `first` became invalid, why the compiler accepted it, and give a fix that survives further growth.',
    ),
    code: {
      language: 'cpp',
      content: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3};
    int& first = v[0];
    for (int i = 4; i < 20; ++i) {
        v.push_back(i);
    }
    std::cout << first << '\\n';
}`,
      caption: 'C++17/20; compiled with -fsanitize=address',
    },
    answer: md(
      '**`first` is a reference to the vector’s element inside its heap buffer.** When `push_back` grows beyond the current capacity, the vector allocates a new larger buffer, moves/copies the elements, and frees the old buffer. Any references, pointers, or iterators into the old buffer become dangling. Reading `first` afterward accesses freed memory: undefined behavior, which ASan reports as heap-use-after-free. The compiler cannot reject this because `int&` carries no lifetime or validity token tied to the vector’s storage.',
      '',
      '**Fixes:** copy the value if only the value is needed (`int first = v[0];`), or reacquire `v[0]` after all mutations. If a reference must stay valid while appending, reserve enough capacity up front—but that is only a precondition on the maximum size; exceeding the reserved capacity reallocates and invalidates it again. Do not hold references/iterators across operations that may invalidate them unless the container and operation guarantee stability (for example, `std::deque` has different guarantees, while `std::vector` invalidates on reallocation).',
      '',
      '**Why ASan helps:** this is silent memory corruption in an ordinary build and often “appears to work.” Sanitizer instrumentation tracks freed heap regions and catches the later access. In Rust, borrowing `v[0]` while calling `push_back` would be rejected at compile time for the same underlying reason.',
    ),
    cContrast:
      'C dynamic arrays via realloc have the same hazard if you keep a pointer into the old allocation. C++ vector adds automatic reallocation behind a value type, and Rust adds a compile-time borrow check that prevents holding the shared borrow across the mutating call.',
    checklist: [
      'Which container operation can reallocate or erase storage?',
      'Does any reference/pointer/iterator outlive that operation?',
      'Would copying the value or reacquiring after mutation remove the hazard?',
      'If reserving, is the capacity bound guaranteed not to be exceeded?',
    ],
    followUps: [
      'When does `std::vector::reserve` prevent invalidation permanently?',
      'Which C++ containers have pointer/reference stability rules that differ from vector?',
    ],
    references: [
      { label: 'cppreference: std::vector (iterator invalidation)', url: 'https://en.cppreference.com/w/cpp/container/vector' },
      { label: 'AddressSanitizer documentation', url: 'https://clang.llvm.org/docs/AddressSanitizer.html' },
    ],
    tags: ['debug', 'ub', 'lifetimes', 'tooling', 'sanitizers'],
    difficulty: 3,
    minutes: 12,
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'diff',
    familyId: 'views-lifetimes',
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Explains that vector reallocation frees the old buffer and invalidates the reference.',
        'Names the later access as use-after-free/UB and explains why compilation still succeeds.',
        'Fixes by copying, reacquiring, or reserving with an explicit capacity guarantee.',
      ],
      redFlags: [
        'Says reserve makes a reference valid for unlimited future growth.',
        'Claims the program is only wrong if ASan is enabled or says the compiler should catch it.',
      ],
    },
    staffSignal: ['Connects container invalidation rules to sanitizer evidence and fixes the lifetime contract'],
  },
  {
    id: 'rust-miri-aliasing-debug',
    phase: 5,
    track: 'rust',
    type: 'debug',
    title: 'Miri flags two `&mut` to the same byte: what is unsound?',
    question: md(
      'This function compiles, but under Miri a non-empty call reports undefined behavior because two `&mut u8` references alias the same byte. Why is the function unsound as a safe API even if a test only checks the returned values?',
    ),
    code: {
      language: 'rust',
      content: `pub fn duplicate_first(bytes: &mut [u8]) -> (&mut u8, &mut u8) {
    let ptr = bytes.as_mut_ptr();
    unsafe { (&mut *ptr, &mut *ptr) }
}`,
      caption: 'Rust 2021/2024',
    },
    answer: md(
      '**Two live `&mut` references to the same byte violate Rust’s aliasing contract.** A `&mut T` promises unique, exclusive access for its lifetime. Constructing two `&mut u8` from the same raw pointer means callers can use both simultaneously (for example through the tuple) and mutate through aliases, which is undefined behavior under Rust’s abstract machine. Miri detects the invalid aliasing even though the raw-pointer operations inside `unsafe` compile.',
      '',
      '**Why the safe API is unsound:** the function is safe, so any safe caller can call it with a non-empty slice and receive the invalid pair. There is no precondition callers must satisfy. The `unsafe` block requires the programmer to prove uniqueness; duplicating a raw pointer into two mutable references does not provide that proof.',
      '',
      '**Fixes:** return two disjoint slices with `bytes.split_at_mut(1)` (for the first byte and the rest), return indices instead of references, return a single `&mut u8`, or return two `&mut` references only when they point to distinct elements. If both returned values are actually the same location, the type must use shared references or interior mutability instead. Remove `unsafe` entirely. Tests should cover empty, one-byte, and multi-byte inputs; Miri is useful evidence, not a substitute for the aliasing proof.',
    ),
    cContrast:
      'C permits two pointers to the same object (strict aliasing is about types, not uniqueness). Rust `&mut` additionally promises no aliasing; breaking that promise is UB even if the generated machine code happens to work.',
    checklist: [
      'Can two live `&mut` references point to the same place?',
      'Can safe callers violate the precondition?',
      'Is the fix split_at_mut, indices, a single reference, or shared/interior mutability?',
      'Does the API avoid unnecessary unsafe code?',
    ],
    followUps: [
      'Why does `split_at_mut` work safely without handing out overlapping mutable slices?',
      'When is a raw pointer returned from a safe API still unsound?',
    ],
    references: [
      { label: 'Rustonomicon: what unsafe means', url: 'https://doc.rust-lang.org/nomicon/what-unsafe-does.html' },
      { label: 'Miri repository and documentation', url: 'https://github.com/rust-lang/miri' },
      { label: 'std: slice::split_at_mut', url: 'https://doc.rust-lang.org/std/primitive.slice.html#method.split_at_mut' },
    ],
    tags: ['debug', 'unsafe', 'soundness', 'ub', 'aliasing', 'tooling'],
    difficulty: 4,
    minutes: 14,
    level: 4,
    competency: 'errors-safety',
    scope: 'module',
    artifact: 'diff',
    familyId: 'unsafe-soundness',
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Explains that two live &mut references to the same byte violate exclusivity and are UB.',
        'Calls the safe function unsound because safe callers can trigger UB.',
        'Fixes with split_at_mut, indices, one reference, or shared/interior mutability without unsafe.',
      ],
      redFlags: [
        'Dismisses the Miri finding because normal tests and release builds pass.',
        'Returns raw pointers from the safe function as a complete fix without a safety contract.',
      ],
    },
    staffSignal: ['Upholds aliasing invariants at safe API boundaries and uses Miri as evidence, not proof'],
  },
  {
    id: 'cpp-tsan-counter-debug',
    phase: 6,
    track: 'cpp',
    type: 'debug',
    title: 'ThreadSanitizer reports a race on `++counter`: why doesn’t `join()` fix it?',
    question: md(
      'This program joins all four threads before printing the final counter, yet ThreadSanitizer reports a data race on `counter`. Explain what interleaving is unsafe, why `join()` does not prevent it, and compare the smallest fixes.',
    ),
    code: {
      language: 'cpp',
      content: `#include <iostream>
#include <thread>
#include <vector>

long counter = 0;

void work() {
    for (int i = 0; i < 100000; ++i) {
        ++counter;
    }
}

int main() {
    std::vector<std::thread> threads;
    for (int i = 0; i < 4; ++i) {
        threads.emplace_back(work);
    }
    for (auto& t : threads) {
        t.join();
    }
    std::cout << counter << '\\n';
}`,
      caption: 'C++17/20; compiled with -fsanitize=thread',
    },
    answer: md(
      '**`++counter` is a non-atomic read-modify-write.** Two threads can both read the same old value, both compute `old + 1`, and both write it back, losing an increment. If the accesses are not ordered by synchronization, they are conflicting accesses with at least one write: a **data race**, which is undefined behavior in C++, not merely a wrong final number.',
      '',
      '**Why `join()` does not help:** `join()` establishes ordering only between the completed worker’s actions and the code after `join()` in the joining thread. It does not order the workers against each other while they are running. All four increments happen concurrently before any join returns.',
      '',
      '**Fixes:** protect every read-modify-write with a mutex covering the whole counter access, or make the counter atomic: `std::atomic<long> counter{0};` and use `counter.fetch_add(1, std::memory_order_relaxed)` (or simply `++counter` with a valid memory order). Since the only final observation happens after joins and the increments are independent, relaxed RMW is sufficient for the count itself; `seq_cst` is the simplest safe default if you do not want to reason about ordering. `volatile` is not a fix because it does not provide atomicity or synchronization.',
      '',
      'ThreadSanitizer reports the conflicting stack/access pair and the happens-before relationship. Treat the report as proof of a real concurrency contract violation, not noise.',
    ),
    cContrast:
      'C has the same unsynchronized `++` data race and UB. C11/C++11 atomics make the operation indivisible and give explicit memory-order choices; Rust forbids the non-atomic shared mutation in safe code and exposes atomic types for this purpose.',
    checklist: [
      'Are all conflicting accesses to the shared variable atomic or protected by one protocol?',
      'Does join/scope exit synchronize workers with each other or only with the joining thread?',
      'Does the fix protect the whole compound operation, not just individual reads/writes?',
      'Is the chosen memory ordering justified by what data is published?',
    ],
    followUps: [
      'What ordering does `join()` establish, and for which actions?',
      'When would a mutex be better than an atomic counter?',
    ],
    references: [
      { label: 'ThreadSanitizer documentation', url: 'https://clang.llvm.org/docs/ThreadSanitizer.html' },
      { label: 'cppreference: std::atomic', url: 'https://en.cppreference.com/w/cpp/atomic/atomic' },
    ],
    tags: ['debug', 'concurrency', 'data-races', 'atomics', 'tooling'],
    difficulty: 3,
    minutes: 11,
    level: 3,
    competency: 'concurrency-async',
    scope: 'snippet',
    artifact: 'diff',
    familyId: 'data-races',
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Classifies the non-atomic increments as a data race and UB.',
        'Explains join() orders completion with the main thread but not concurrent workers with each other.',
        'Fixes with a mutex or atomic RMW and states ordering requirements.',
      ],
      redFlags: [
        'Says join() makes increments safe or suggests volatile.',
        'Treats the bug only as a lost update without mentioning undefined behavior.',
      ],
    },
    staffSignal: ['Reads sanitizer evidence in terms of happens-before and repairs the whole shared invariant'],
  },
  {
    id: 'rust-send-future-debug',
    phase: 6,
    track: 'rust',
    type: 'debug',
    title: '“Future cannot be sent between threads safely”: what crossed the await point?',
    question: md(
      '`tokio::spawn(work())` fails with E0277 (`future cannot be sent between threads safely`) because `Rc<String>` is not `Send`. Why does the compiler blame the await point, and what are the valid fixes?',
    ),
    code: {
      language: 'rust',
      content: `use std::rc::Rc;

async fn pause() {
    // a suspension point in a real runtime
}

async fn work() {
    let shared = Rc::new(String::from("state"));
    pause().await;
    println!("{shared}");
}

fn spawn_work() {
    tokio::spawn(work());
}`,
      caption: 'Rust 2021/2024',
    },
    answer: md(
      '**The future returned by `work()` stores its local state across suspension points.** `shared` is created before `pause().await` and used afterward, so the generated future contains the `Rc<String>` while it may be suspended. `tokio::spawn` requires a `Send` future because the runtime may move the task between worker threads. `Rc<T>` is `!Send` because its reference count is non-atomic; moving it to another thread and cloning/dropping there would cause data races on the count.',
      '',
      '**Why the diagnostic points at the await:** the borrow/state checker reports that the value is held across an await point, which makes the whole future `!Send`. The `Rc` is not crossing the await by itself; the *future’s stored state* lives across it.',
      '',
      '**Valid fixes:**',
      '',
      '- If the value truly needs shared ownership across threads, use `Arc<String>`/`Arc<str>` (atomic reference count).',
      '- If `shared` is only needed before or after the await, shorten its scope so it is not stored across the suspension point.',
      '- If the task must stay on one thread, use a current-thread runtime and `spawn_local` (or avoid moving the task across threads) rather than forcing `Send`.',
      '',
      'Do not “fix” this by wrapping `Rc` in `unsafe impl Send`; that would remove the compiler’s protection and make the non-atomic count vulnerable to races. Also check whether any other `!Send` values (sync mutex guards, raw pointers, `RefCell`) are held across awaits.',
    ),
    cContrast:
      'C++ has no `Send` trait; moving a future/coroutine across threads is unchecked and easier to get wrong. Rust encodes thread-transferability in types and propagates it structurally into future state.',
    checklist: [
      'Which local values live across an await point?',
      'Is a non-Send type (Rc, RefCell, raw pointer, sync guard) stored in the future?',
      'Does the value need cross-thread sharing (Arc) or merely a shorter scope?',
      'Should this task run on a current-thread runtime instead?',
    ],
    followUps: [
      'Why is `Rc<T>` !Send but `Arc<T>` Send when T: Send + Sync?',
      'What other values make a future !Send if held across an await?',
    ],
    references: [
      { label: 'std::marker::Send', url: 'https://doc.rust-lang.org/std/marker/trait.Send.html' },
      { label: 'Tokio tutorial: spawning', url: 'https://tokio.rs/tokio/tutorial/spawning' },
    ],
    tags: ['debug', 'async', 'concurrency', 'send-sync', 'lifetimes'],
    difficulty: 3,
    minutes: 12,
    level: 3,
    competency: 'concurrency-async',
    scope: 'module',
    artifact: 'diff',
    familyId: 'async-send',
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Explains that the future stores Rc across the await, making the future !Send.',
        'Explains why Rc is !Send due to non-atomic reference counting.',
        'Fixes with Arc, shortened scope, or a current-thread runtime/spawn_local.',
      ],
      redFlags: [
        'Suggests unsafe impl Send for Rc or ignores the cross-thread hazard.',
        'Says the await point itself is the bug rather than the value live across it.',
      ],
    },
    staffSignal: ['Reads Send bounds from future state and chooses sharing/runtime strategy deliberately'],
  },
  {
    id: 'shared-linker-mangled-symbol-debug',
    phase: 7,
    track: 'shared',
    type: 'debug',
    title: '“Undefined reference to bridge_compute”: what does `extern "C"` actually export?',
    question: md(
      'A Rust function is marked `pub extern "C"` and the C++ caller declares it `extern "C"`, yet the linker says `undefined reference to bridge_compute`. Inspect the Rust side: what is missing, and how would you verify the exported symbol?',
    ),
    code: {
      language: 'text',
      content: `// Rust side (current code)
pub extern "C" fn bridge_compute(x: u32) -> u32 {
    x + 1
}

// C++ side
extern "C" std::uint32_t bridge_compute(std::uint32_t x);

// Linker output
undefined reference to \`bridge_compute'`,
      caption: 'Rust 2021/2024; C ABI',
    },
    answer: md(
      '**`extern "C"` chooses the C ABI/calling convention for the Rust function, but it does not stop Rust from mangling the exported symbol name.** The Rust library currently exports a toolchain-mangled symbol, while the C++ caller expects the exact C symbol `bridge_compute`. The linker cannot find that unmangled name.',
      '',
      '**Fix:** on Rust 2021, add `#[no_mangle]`; on Rust 2024, unsafe attributes require `#[unsafe(no_mangle)]`. Either way (or with `#[unsafe(export_name = "bridge_compute")]`), the Rust function exports the exact symbol name under the C ABI:',
      '',
      '```rust\n// Rust 2021\n#[no_mangle]\npub extern "C" fn bridge_compute(x: u32) -> u32 {\n    x + 1\n}\n\n// Rust 2024\n#[unsafe(no_mangle)]\npub extern "C" fn bridge_compute(x: u32) -> u32 {\n    x + 1\n}\n```',
      '',
      'The C++ declaration also needs `extern "C"` so it does not mangle its reference; wrap a C header in `#ifdef __cplusplus extern "C" { #endif` if both languages include it. **Verify with `nm -g` / `objdump -T`** on the Rust artifact to confirm the unmangled symbol is exported, and check that struct layouts/ownership/error handling satisfy the FFI contract. On macOS/Windows exported symbol visibility and calling conventions may need additional attributes, and Rust `extern "C"` is a C ABI boundary only—not a guarantee of layout safety for Rust types.',
    ),
    cContrast:
      'C already exports unmangled names under the platform C ABI. C++ mangles names and needs `extern "C"` on declarations/definitions to expose a C symbol; Rust needs `extern "C"` plus `#[no_mangle]` (or an export attribute) to do the same.',
    checklist: [
      'Does the Rust side export an unmangled C symbol?',
      'Does the C++ side declare it with `extern "C"`?',
      'Did you inspect the actual exported symbol table?',
      'Are layouts, ownership, and unwinding rules safe beyond the symbol match?',
    ],
    followUps: [
      'What extra issues appear when the caller is C++ rather than C?',
      'How would you export a Rust struct or callback across this boundary safely?',
    ],
    references: [
      { label: 'Rustonomicon: FFI', url: 'https://doc.rust-lang.org/nomicon/ffi.html' },
      { label: 'Rust reference: external blocks and linkage', url: 'https://doc.rust-lang.org/reference/items/external-blocks.html' },
    ],
    tags: ['debug', 'ffi', 'abi', 'linking', 'build'],
    difficulty: 3,
    minutes: 12,
    level: 3,
    competency: 'build-tooling-abi',
    scope: 'service',
    artifact: 'command',
    familyId: 'linkage-ffi',
    standard: 'Rust 2021/2024; C ABI',
    rubric: {
      mustHit: [
        'Explains extern "C" selects the ABI but does not prevent Rust name mangling.',
        'Fixes by exporting an unmangled symbol (no_mangle/export_name, with the Rust 2024 unsafe attribute form where needed) and using extern "C" on both sides.',
        'Verifies the exported symbol with nm/objdump and checks the broader FFI contract.',
      ],
      redFlags: [
        'Claims extern "C" alone always exports an unmangled Rust symbol.',
        'Concludes the Rust code is not being compiled because the linker says undefined reference.',
      ],
    },
    staffSignal: ['Verifies the actual binary symbol contract across language boundaries'],
  },
  {
    id: 'shared-flaky-test-debug',
    phase: 8,
    track: 'shared',
    type: 'debug',
    title: 'Which data race, test pollution, or timing bug causes a flaky test that passes single-threaded?',
    question: `A CI job has failed twice in the last ten runs with a different result for one transfer test. Running with one test thread always passes, and rerunning the failed job usually goes green. What categories of bug should you suspect, and what is a disciplined debug plan?

\`\`\`text
run 3: 199 passed, 1 failed
  expected balance 120, got 110 at concurrent_transfer_test.rs:88
run 7: 200 passed, 0 failed
CI with --test-threads=1: passed on 5/5 runs
\`\`\``,
    code: {
      language: 'text',
      content: `// Test harness behavior
- tests share a process (and possibly a global/static/store)
- async runtime and worker threads schedule nondeterministically
- the failing assertion checks a balance after concurrent transfers
- the suite passes when tests run serially`,
      caption: 'Flaky test symptoms',
    },
    answer: md(
      '**Treat a flaky failure as a real defect until proven otherwise.** “Passes when serialized” is a strong clue: either tests interfere through shared state or the production code has a concurrency/timing bug. Categories to suspect:',
      '',
      '1. **Data race / unsynchronized shared state** in the code under test (use TSan or Rust concurrency tools/loom-style tests where practical).',
      '2. **Test pollution/order dependence:** global variables, re-used database/file/temp directory, shared async runtime state, or tests running in parallel against the same key.',
      '3. **Async ordering/timing assumptions:** sleeps used as synchronization, wall-clock timeouts, unbounded channels, or futures cancelled at different points.',
      '4. **Unseeded randomness, time, locale, environment, or external service nondeterminism.**',
      '',
      '**Debug plan:** reproduce outside CI with a loop and stress schedule; record seed/thread count/test order; run with sanitizers and verbose logs around the failure; isolate the failing test, then run it alongside the rest to identify shared resources. Determine whether serial execution fixes the production operation or only hides inter-test interference. Fix the root synchronization/ownership/shared-state issue and add a regression test that fails reliably before the fix. Remove retries/ignores; a rerun that goes green is not evidence that the defect is gone.',
      '',
      '**Reading the number:** expected 120 vs got 110 suggests a lost update or a test assertion observing mid-flight state, but do not assume; verify with logs/traces and a happens-before argument.',
    ),
    cContrast:
      'C/C++ and Rust share the scheduling and shared-resource reasoning; Rust rules out data races in safe code but not logical race conditions, test pollution, or async ordering bugs. C++ can additionally have unsynchronized data races that need sanitizer evidence.',
    checklist: [
      'Is the failure nondeterministic in code, test harness, or environment?',
      'What shared state/resources exist between tests and threads?',
      'Can you reproduce with an explicit stress loop and capture logs/seeds?',
      'Does the fix establish a real synchronization/ownership invariant, not just serial execution or retries?',
    ],
    followUps: [
      'When does running tests single-threaded hide a production bug?',
      'How would you make the test deterministic without masking the race?',
    ],
    references: [
      { label: 'Google Testing Blog: test flakiness', url: 'https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html' },
      { label: 'ThreadSanitizer documentation', url: 'https://clang.llvm.org/docs/ThreadSanitizer.html' },
    ],
    tags: ['debug', 'debugging', 'concurrency', 'testing', 'review'],
    difficulty: 4,
    minutes: 14,
    level: 4,
    competency: 'debugging-testing',
    scope: 'service',
    artifact: 'answer',
    familyId: 'debugging-method',
    standard: 'Tooling-agnostic',
    rubric: {
      mustHit: [
        'Treats the flaky failure as a real defect involving timing/shared state/race/order dependence.',
        'Uses single-threaded passing as a clue about shared test state or concurrency, not proof of a fix.',
        'Proposes a reproduce/stress/instrument/sanitize plan and a deterministic regression test.',
      ],
      redFlags: [
        'Suggests rerunning until green, adding sleeps, or ignoring the test.',
        'Claims Rust cannot have flaky tests because safe Rust has no data races.',
      ],
    },
    staffSignal: ['Turns flaky symptoms into a reproducible evidence-backed investigation instead of retries'],
  },
  {
    id: 'cpp-heap-corruption-debug',
    phase: 8,
    track: 'cpp',
    type: 'debug',
    title: '“free(): double free detected”: which special member operation is missing?',
    question: md(
      'This class has a correct-looking destructor and copy constructor, yet assigning one `Buffer` to another and then destroying both crashes with `free(): double free detected` or an ASan double-free report. Which operation did the compiler generate for you, and why is it wrong?',
    ),
    code: {
      language: 'cpp',
      content: `#include <cstddef>
#include <cstring>

class Buffer {
public:
    explicit Buffer(std::size_t n) : data_(new char[n]), size_(n) {}
    ~Buffer() { delete[] data_; }

    Buffer(const Buffer& other)
        : data_(new char[other.size_]), size_(other.size_) {
        std::memcpy(data_, other.data_, size_);
    }

private:
    char* data_;
    std::size_t size_;
};

int main() {
    Buffer a(16);
    Buffer b(16);
    b = a;  // shallow copy assignment: copies the pointer
}`,
      caption: 'C++17/20',
    },
    answer: md(
      '**The compiler implicitly declares a copy-assignment operator** because you declared a copy constructor but not `operator=`. That implicit member performs a shallow memberwise copy: `b.data_ = a.data_` (and `b.size_ = a.size_`). Both objects now own the same heap allocation. At scope exit, `~Buffer` runs twice on the same pointer, causing a double free and heap corruption/undefined behavior. The existing `b.data_` buffer is also leaked.',
      '',
      '**The class violates the Rule of Five.** Providing a destructor and copy constructor while relying on the implicit copy assignment is inconsistent ownership. Either declare all five operations correctly (copy ctor, copy assignment with copy-and-swap or self-assignment safety, move ctor, move assignment, destructor) and mark moves `noexcept`, or—much better—use the **Rule of Zero**: store `std::vector<char>` or `std::unique_ptr<char[]>` and let the standard library manage special members. Copying then deep-copies automatically, moving transfers ownership, and assignment is correct.',
      '',
      '**Debugging note:** the crash may surface at destruction, far from the `b = a` line. ASan reports the double-free stack and the address; look for ownership copies/assignments and raw owning pointers. In Rust, the equivalent move/ownership rules prevent this implicitly by making copies explicit via `Clone` and forbidding aliased `Box` ownership.',
    ),
    cContrast:
      'C has no compiler-generated copy operations, so shallow copies are explicit struct assignments and you must remember to manage pointers yourself. C++’s implicit special member generation makes omission especially dangerous; Rust’s move semantics prevent two owning handles to the same Box by default.',
    checklist: [
      'Does the type own a raw resource, and which special members are user-declared?',
      'Does an implicitly generated copy/move shallow-copy an owning pointer?',
      'Can the Rule of Zero replace the raw resource with a standard owning type?',
      'If writing special members, are all five mutually consistent and move-noexcept?',
    ],
    followUps: [
      'Why does declaring a destructor suppress implicit move operations?',
      'How does copy-and-swap make copy assignment strong-exception-safe?',
    ],
    references: [
      { label: 'cppreference: rule of three/five/zero', url: 'https://en.cppreference.com/w/cpp/language/rule_of_three' },
      { label: 'C++ Core Guidelines: ownership', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-ownership' },
      { label: 'AddressSanitizer documentation', url: 'https://clang.llvm.org/docs/AddressSanitizer.html' },
    ],
    tags: ['debug', 'raii', 'ownership', 'ub', 'tooling'],
    difficulty: 4,
    minutes: 14,
    level: 4,
    competency: 'debugging-testing',
    scope: 'module',
    artifact: 'diff',
    familyId: 'special-member-functions',
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Identifies the implicitly generated shallow copy-assignment operator copying data_.',
        'Explains double free/leak and heap corruption as a consequence of two owners of one allocation.',
        'Fixes with Rule of Zero (vector/unique_ptr) or a complete consistent Rule of Five.',
      ],
      redFlags: [
        'Adds only a destructor or disables only the copy constructor while leaving assignment implicit.',
        'Says the bug is only in the destructor or blames the allocator.',
      ],
    },
    staffSignal: ['Turns a late heap-corruption crash into the missing ownership operation and prefers Rule of Zero'],
  },
];
