import type { Lab } from '../src/types';
import { md } from './format';

/**
 * Additional reading and review labs that close phase 0/1/4/5 breadth gaps
 * and reinforce diagnostic reading: start from the first failure, name the
 * rule, then repair the smallest contract violation.
 */
export const gapCodeLabs: Lab[] = [
  {
    id: 'lab-cpp-diagnostic-transcript',
    phase: 0,
    track: 'cpp',
    kind: 'reading',
    level: 3,
    competency: 'debugging-testing',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'diagnostic-reading',
    title: 'One missing include, four compiler errors',
    scenario:
      'A new C++ contributor writes a small struct with a `std::string` member. The build prints several errors; the first is `error: ‘string’ is not a member of ‘std’`, followed by complaints about `Job` and `operator<<`. They start rewriting the struct and the stream expression.',
    code: {
      language: 'cpp',
      caption: 'C++17/20 — the diagnostics point after the missing declaration.',
      content: `#include <iostream>

struct Job {
    std::string name;
    int priority;
};

int main() {
    Job j{"build", 2};
    std::cout << j.name << '\\n';
}`,
    },
    prompt: md(
      'Read the compiler transcript like an engineer: which error is the root cause, why do later errors appear, and what is the smallest correct fix? Explain what you would check before editing any later line, and what changes if `string` comes from a local header instead of the standard library.',
    ),
    hints: [
      'What does `std::string` require that `std::iostream` does not provide?',
      'Once a type declaration fails, how much does the compiler know about `Job`?',
    ],
    modelAnswer: md(
      '**Root cause:** `std::string` is declared in `<string>`, and the file only includes `<iostream>`. The first diagnostic is about `string` not being a member of `std`; add `#include <string>`. The errors about `Job` and `operator<<` are cascades: after the failed member declaration, the compiler has an incomplete/erroneous `Job`, so initialization and streaming expressions may also produce diagnostics.',
      '',
      '**Reading method:** open the first diagnostic, inspect the line and column, check whether the name is declared/included, make one minimal fix, and recompile. Do not rewrite the struct or stream expression based on later messages until the first error is gone. With headers, follow the include/instantiation notes to the real location; a missing declaration in a header can explode into many errors in every translation unit that includes it.',
      '',
      '**If `string` is a local type:** check whether the header is included, whether the type is in the expected namespace (`std` vs project namespace), and whether the include path is available to this target. For a header-only public dependency, make sure the include is public/visible to consumers as well as the current target. The fix is still to resolve the declaration first, not to replace `std::string` with something else to silence errors.',
      '',
      '**Verification:** recompile after adding `<string>`; confirm the cascade disappears, and add a tiny compile check in CI. A missing include is a compile-time contract problem, not a runtime bug.',
    ),
    checklist: [
      'Is the first error a missing declaration/include or a syntax error?',
      'Which later errors depend on the failed declaration?',
      'Does the fix belong in the file, a header, or the target include paths?',
      'Did recompiling after the minimal fix remove the cascade?',
    ],
    references: [
      { label: 'cppreference: standard library headers', url: 'https://en.cppreference.com/w/cpp/header' },
      { label: 'cppreference: translation phases', url: 'https://en.cppreference.com/w/cpp/language/translation_phases' },
    ],
    tags: ['diagnostics', 'headers', 'build', 'reading', 'debugging'],
    minutes: 12,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Identifies the missing #include <string> as the root cause.',
        'Explains later errors about Job/operator<< as cascades of the failed declaration.',
        'Recommends a minimal fix and recompile, plus include-path/namespace checks for local types.',
      ],
      redFlags: [
        'Rewrites the struct or stream expression before fixing the first error.',
        'Says iostream always provides std::string.',
      ],
    },
    staffSignal: ['Uses the first diagnostic and declaration graph to avoid chasing cascading errors'],
  },
  {
    id: 'lab-rust-closure-fnmut-read',
    phase: 0,
    track: 'rust',
    kind: 'reading',
    level: 3,
    competency: 'debugging-testing',
    scope: 'snippet',
    artifact: 'diff',
    familyId: 'diagnostic-reading',
    title: 'The closure that needs to mutate',
    scenario:
      'A helper applies a callback twice. The caller passes a closure that increments a local counter, and rustc rejects the call with errors about borrowing `count` as mutable. The author tries adding and removing `mut` in several places without changing the helper’s bound.',
    code: {
      language: 'rust',
      caption: 'Rust 2021/2024 — the bound selects which closure traits are allowed.',
      content: `fn apply_twice<F: Fn()>(f: F) {
    f();
    f();
}

fn main() {
    let mut count = 0;
    apply_twice(|| count += 1);
    println!("{count}");
}`,
    },
    prompt: md(
      'Read the compiler error and the helper signature. Why does the closure fail to satisfy `F: Fn()` even though `count` is declared `mut`? What is the smallest fix that preserves the helper’s intent, and when would you instead use interior mutability or return a value?',
    ),
    hints: [
      'Which closure trait allows mutation of captured state: Fn, FnMut, or FnOnce?',
      'Does `let mut count` make the closure implement Fn, or does it only permit mutation?',
    ],
    modelAnswer: md(
      '**The closure mutates its captured `count` by exclusive borrow.** A closure that mutates captured state implements `FnMut`, not `Fn`. `Fn` promises callers that the closure can be called through a shared reference without mutating captured state. Declaring `let mut count` permits the mutation, but does not change which trait the closure implements.',
      '',
      '**Smallest fix:** change the helper bound to `F: FnMut()` and make the parameter binding mutable (`mut f: F`) so it can be called repeatedly:',
      '',
      '```rust\nfn apply_twice<F: FnMut()>(mut f: F) {\n    f();\n    f();\n}\n```',
      '',
      'Then `main` compiles as written. This keeps the callback ownership and repeated-call contract. If a caller truly needs `Fn` (shared callable, callable concurrently from multiple threads), the closure cannot mutate a plain captured variable; use interior mutability (for example `Cell`/`Atomic*`) or redesign the API to accept/return a value instead of mutating captured state. If the helper needed to consume the closure after one call it would use `FnOnce`, so choose the weakest bound that supports the implementation: `FnMut` here because the body calls `f()` twice and permits state change.',
      '',
      '**Read the trait bound as part of the API contract:** `Fn` restricts closures; `FnMut` allows exclusive mutable calling but not concurrent shared calling; `FnOnce` consumes. The compiler error points at the closure call site, but the root cause is the helper’s over-restrictive bound.',
    ),
    checklist: [
      'Which closure trait does the closure actually implement?',
      'Is the helper bound too strong for the intended callers?',
      'Does the helper need to call the closure multiple times, once, or concurrently?',
      'Would interior mutability or returning a value be clearer than captured mutation?',
    ],
    references: [
      { label: 'Rust Book: closures and Fn traits', url: 'https://doc.rust-lang.org/book/ch13-01-closures.html' },
      { label: 'std::ops::FnMut', url: 'https://doc.rust-lang.org/std/ops/trait.FnMut.html' },
    ],
    tags: ['diagnostics', 'closures', 'borrowing', 'traits', 'reading'],
    minutes: 12,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Explains that a closure mutating captured state implements FnMut, not Fn.',
        'Fixes the helper bound to F: FnMut() with a mutable binding so it can be called twice.',
        'Mentions when Fn/interior mutability or returning values would be the right design.',
      ],
      redFlags: [
        'Says declaring let mut count makes the closure implement Fn.',
        'Changes the closure to move/copy the captured variable without addressing the bound.',
      ],
    },
    staffSignal: ['Reads closure trait bounds as API contracts and chooses the weakest sufficient bound'],
  },
  {
    id: 'lab-rust-module-path-read',
    phase: 1,
    track: 'rust',
    kind: 'reading',
    level: 2,
    competency: 'build-tooling-abi',
    scope: 'module',
    artifact: 'diff',
    familyId: 'modules-crates',
    title: 'The module that is declared but not visible',
    scenario:
      'A small binary crate declares a `network` module, which contains a private `packet` submodule. Code in `main.rs` tries to name `Header` through that submodule and rustc reports that the module is private. The code is in the same crate; the author asks why privacy blocks it.',
    code: {
      language: 'rust',
      caption: 'src/main.rs and src/network.rs — no Cargo dependency issue here.',
      content: `// src/main.rs
mod network;

fn main() {
    let header = network::packet::Header { id: 7 };
    println!("{:?}", header.id);
}

// src/network.rs
mod packet {
    #[derive(Debug)]
    pub struct Header {
        pub id: u32,
    }
}`,
    },
    prompt: md(
      'Which path component is not visible from `main.rs`, and why? Give the minimal visibility fix, then explain the difference between making the submodule `pub` and re-exporting `Header`. What is the idiomatic file layout if `packet` grows into its own file?',
    ),
    hints: [
      'Privacy is checked along the whole path from the crate root, not only on the struct.',
      'A `pub` item inside a private module is still unreachable through that module path.',
    ],
    modelAnswer: md(
      '**The parent module `network::packet` is private.** Although `Header` and its `id` field are `pub`, `packet` was declared with plain `mod packet` inside `network.rs`. A child module is private to its parent by default, and privacy is checked along the entire path from the crate root: `main.rs` cannot name `network::packet` because `network::packet` is not visible outside `network`.',
      '',
      '**Minimal fix:** make the submodule public in `network.rs` (`pub mod packet { ... }`) and keep `pub struct Header` plus `pub id`. That exposes the path `network::packet::Header` to the crate root. Alternatively—and often better for API design—keep `packet` private and **re-export** the intended public type from `network`: `pub use packet::Header;`. Then callers use `network::Header`, and you can reorganize internal modules without breaking them.',
      '',
      '**File layout:** as `packet` grows, move it to `src/network/packet.rs` (or `src/network/packet/mod.rs`) and declare `pub mod packet;` (or private `mod packet;` plus `pub use packet::Header;`) in `src/network.rs`. Rust modules are a tree; files do not automatically share names like C headers. Every item must be reachable through a visible path from the module where it is used. This is a compile-time privacy rule, not a linker visibility issue.',
      '',
      '**Tests:** a unit test inside `network` can see private items; an integration test in `tests/` is an external crate and must use the public path/re-export. That distinction is a useful check that the public API is actually usable.',
    ),
    checklist: [
      'Is every module in the path visible from the use site?',
      'Are item and field visibilities correct, not just the module?',
      'Is the submodule part of the intended public API, or should a re-export hide it?',
      'Does an integration test outside the crate compile against the public path?',
    ],
    references: [
      { label: 'Rust Book: modules and paths', url: 'https://doc.rust-lang.org/book/ch07-02-defining-modules-to-control-scope-and-privacy.html' },
      { label: 'Rust Book: use and re-exports', url: 'https://doc.rust-lang.org/book/ch07-04-bringing-paths-into-scope-with-the-use-keyword.html' },
    ],
    tags: ['modules', 'privacy', 'crates', 'reading', 'build'],
    minutes: 11,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Identifies the private network::packet module as the blocked path component.',
        'Explains privacy is checked along the full path, even when Header itself is pub.',
        'Offers pub mod or a re-export (pub use) and mentions the corresponding file layout.',
      ],
      redFlags: [
        'Says the struct needs to be pub again when it already is.',
        'Claims Rust privacy is checked only on the final item rather than the path.',
      ],
    },
    staffSignal: ['Designs module visibility and re-exports so internal structure can change without breaking callers'],
  },
  {
    id: 'lab-rust-trait-bound-read',
    phase: 4,
    track: 'rust',
    kind: 'reading',
    level: 3,
    competency: 'abstraction-api',
    scope: 'snippet',
    artifact: 'diff',
    familyId: 'generics-monomorphization',
    title: 'The generic function that needs a comparison contract',
    scenario:
      'A generic helper returns the largest item in a slice. The implementation looks reasonable, but rustc rejects the comparison with `binary operation > cannot be applied to type &T`. The author wants to know whether this is a syntax issue or a missing capability in the function’s contract.',
    code: {
      language: 'rust',
      caption: 'Rust 2021/2024 — constraints are part of a generic function’s public contract.',
      content: `fn largest<T>(items: &[T]) -> &T {
    let mut best = &items[0];
    for item in &items[1..] {
        if item > best {
            best = item;
        }
    }
    best
}`,
    },
    prompt: md(
      'Why does the compiler reject `item > best`? Give the smallest fix to the signature, explain the difference between `PartialOrd` and `Ord` here, and identify the separate bug/contract question for an empty slice. What would you document and test?',
    ),
    hints: [
      'What trait supplies `>` for `T`?',
      'The body indexes `items[0]`; is the function total for every slice?',
      'Returning `&T` ties the output lifetime to the input slice.',
    ],
    modelAnswer: md(
      '**This is a missing trait bound, not a syntax fix.** The operator `>` is supplied by `PartialOrd` (which builds on `PartialEq`). `T` is currently completely unconstrained, so the compiler cannot know that values of `T` can be compared. The smallest fix is to add `T: PartialOrd` to the function’s generic parameters: `fn largest<T: PartialOrd>(items: &[T]) -> &T`.',
      '',
      '**PartialOrd vs Ord:** `PartialOrd` permits types where some values are incomparable (for example floating-point `NaN`), so `>` can return false for both directions. `Ord` requires a total order (plus `Eq`/`PartialOrd`), which is stronger and lets algorithms rely on transitivity/totality. Use `PartialOrd` if the function should accept floats; use `Ord` if the algorithm’s correctness depends on a total order. Whatever you choose, the bound becomes part of the public API contract and should be documented.',
      '',
      '**Empty-slice contract:** the body indexes `items[0]`, which panics for an empty slice. That is a separate correctness/contract issue the type system does not prevent. Options: return `Option<&T>` and return `None` for empty input, or document a non-empty precondition (possibly a debug assertion) if the API requires it. Returning `Option<&T>` is the safer general API; returning `&T` only makes sense for a non-empty guaranteed input and must be documented. The lifetime of the returned reference is elided to the input slice’s lifetime, so callers cannot use it after the slice is gone.',
      '',
      '**Tests:** empty slice (panic vs `None` depending on contract), single element, distinct values, duplicates, and float/NaN behavior if using `PartialOrd`. Also consider `Iterator::max` or `max_by` as established library alternatives. The C++ analogue is a template that requires `operator>` (or a `std::totally_ordered` concept), but concepts/templates also need explicit documentation of semantic ordering expectations.',
    ),
    checklist: [
      'Does the generic function name every capability its body requires?',
      'Is PartialOrd sufficient, or does correctness need total Ord?',
      'What happens for empty input, and is that in the return type or documented precondition?',
      'Is the return lifetime tied to the input slice?',
    ],
    references: [
      { label: 'Rust Book: generic data types and trait bounds', url: 'https://doc.rust-lang.org/book/ch10-01-syntax.html' },
      { label: 'std::cmp::PartialOrd', url: 'https://doc.rust-lang.org/std/cmp/trait.PartialOrd.html' },
      { label: 'std::cmp::Ord', url: 'https://doc.rust-lang.org/std/cmp/trait.Ord.html' },
    ],
    tags: ['generics', 'traits', 'diagnostics', 'reading', 'api-design'],
    minutes: 13,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Diagnoses a missing trait bound rather than a syntax error.',
        'Adds T: PartialOrd (or Ord with justification) and explains why the bound is part of the API.',
        'Raises the empty-slice panic and proposes Option<&T> or a documented non-empty contract.',
      ],
      redFlags: [
        'Suggests adding a runtime type check or ignoring the bound because the body “looks fine.”',
        'Fixes the comparison without noticing the empty-slice panic.',
      ],
    },
    staffSignal: ['Treats generic bounds as explicit capability contracts and covers empty-input boundaries'],
  },
  {
    id: 'lab-cpp-aliasing-review',
    phase: 5,
    track: 'cpp',
    kind: 'review',
    level: 3,
    competency: 'errors-safety',
    scope: 'snippet',
    artifact: 'diff',
    familyId: 'aliasing',
    title: 'The type pun that worked until optimization',
    scenario:
      'A utility converts a `uint32_t` bit pattern to a `float`. It has passed tests for weeks, but a release build with higher optimization occasionally returns a different value. Review the conversion and propose a standard-safe replacement.',
    code: {
      language: 'cpp',
      content: `#include <cstdint>

float bits_to_float(std::uint32_t bits) {
    return *reinterpret_cast<float*>(&bits);
}`,
      caption: 'C++17/20 — assume IEEE-754 float is 32 bits on this target.',
    },
    prompt: md(
      'Does this violate the C++ object model? Explain the strict-aliasing issue and why it can “work” in debug builds. Which replacement would you choose for C++17 vs C++20, and how would you review/test the change? Compare the safe Rust equivalent.',
    ),
    hints: [
      'The compiler may assume a `float*` and a `uint32_t*` do not alias.',
      'C++20 has std::bit_cast; before that, std::memcpy is the standard value-punning tool.',
    ],
    modelAnswer: md(
      '**Yes.** Dereferencing a `float*` that actually points to a `uint32_t` object accesses that object through an incompatible glvalue type. That is a strict-aliasing violation and undefined behavior. The same issue applies to alignment/lifetime assumptions in more complex variants. At low optimization, the compiler often simply emits a load into a register and the test appears to work; with optimization, the optimizer is allowed to assume the two types do not refer to the same object and can reorder, fold, or eliminate the access unexpectedly. Failing tests under `-O2`/LTO do not prove the debug result was guaranteed.',
      '',
      '**Standard-safe replacements:**',
      '',
      '- **C++20:** `return std::bit_cast<float>(bits);` — requires `sizeof(float) == sizeof(uint32_t)` and trivially copyable types; it expresses the bit-preserving conversion to the compiler and avoids aliasing UB.',
      '- **C++17:** `float result; std::memcpy(&result, &bits, sizeof(result)); return result;` — `std::memcpy` (or `std::byte` copy for object representation) is the standard way to copy bytes between trivially copyable objects without type-punning UB. Make sure `sizeof(float) == sizeof(bits)` with a `static_assert`, and include `<cstring>`/`<bit>`.',
      '',
      '**Review/tests:** check IEEE-754 assumptions and `sizeof(float)` with `static_assert`; test known bit patterns (0.0, -0.0, 1.0, NaN/Infinity payloads as practical), round-trip with `float_to_bits`, and compile with UBSan/optimization in CI. Add `-Wstrict-aliasing` checks if useful, but do not rely on warnings catching all optimizer-dependent UB. In Rust, the safe equivalent is `f32::from_bits(bits)` (and `to_bits`), which is defined bit-preserving and has no aliasing unsafe code.',
    ),
    checklist: [
      'Are the same bytes accessed through an incompatible glvalue type?',
      'Do types/sizes/alignment match, and is there a static assertion for format assumptions?',
      'Is std::bit_cast or std::memcpy the cleanest standard-safe replacement?',
      'Are optimization, sanitizer, and known-bit-pattern tests included?',
    ],
    references: [
      { label: 'cppreference: reinterpret_cast and aliasing', url: 'https://en.cppreference.com/w/cpp/language/reinterpret_cast' },
      { label: 'cppreference: std::bit_cast', url: 'https://en.cppreference.com/w/cpp/numeric/bit_cast' },
      { label: 'cppreference: std::memcpy', url: 'https://en.cppreference.com/w/cpp/string/byte/memcpy' },
    ],
    tags: ['ub', 'aliasing', 'review', 'performance', 'reading'],
    minutes: 14,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Identifies strict-aliasing UB and explains why debug builds can appear correct.',
        'Replaces the cast with std::bit_cast (C++20) or std::memcpy (C++17) plus a size static_assert.',
        'Adds tests for known bit patterns, round-trip behavior, and optimization/sanitizer coverage.',
      ],
      redFlags: [
        'Says the cast is fine because both types are 32 bits and alignment matches.',
        'Suggests disabling optimization or adding a compiler flag as the fix.',
      ],
    },
    staffSignal: ['Audits byte/type punning against the object model and verifies format assumptions in tests'],
  },
];
