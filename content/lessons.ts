import type { RoadmapLesson } from '../src/types';

/**
 * Structured lessons attached to roadmap modules. The first lesson starts at the
 * very beginning and follows the six teaching levels used across BridgeLab.
 */
export const roadmapLessons: RoadmapLesson[] = [
  {
    id: 'cpp-m1-l1-values-types-memory',
    moduleId: 'cpp-m1-programming-fundamentals',
    track: 'cpp',
    number: 1,
    title: "Values, Types, Initialization, and Integer Representation",
    summary:
      "Start from the ground up: what a value is, how types and bits define it, why uninitialized reads are dangerous, and how C++ and Rust handle integer overflow.",
    minutes: 35,
    sections: [
      {
        id: "level-1-intuition",
        label: "Level 1 · Explain like I am 10",
        title: "Memory is a row of lockers",
        body: `
Imagine computer memory as a giant row of numbered lockers. Each locker holds one **byte**, which is eight tiny switches that can each be on or off.

A **variable** is a name for one or more lockers. A **type** tells everyone:

1. how many lockers are used,
2. how the switches should be interpreted,
3. which operations make sense on the value.

Examples:

- \`uint8_t\` is one locker holding a number from \`0\` to \`255\`.
- \`int32_t\` is four lockers holding a signed number.
- \`float\` is four lockers holding an approximation of a real number.

**Initialization** means putting a value into the locker when you create it. If you create a local locker and never put anything in it, it can contain old junk.

In C++, this is legal but dangerous:

\`\`\`cpp
int x; // x may contain old junk
std::cout << x; // undefined behavior
\`\`\`

Rust refuses to let you read a variable that has never been initialized.
`,
      },
      {
        id: "level-2-professional",
        label: "Level 2 · Professional engineering",
        title: "Objects, initialization, mutability, and overflow",
        body: `
## C++ object model basics

An **object** in C++ is a region of storage with a type. A variable declaration generally introduces an object.

- **Declaration:** tells the compiler a name and type exist.
- **Definition:** provides storage or a function body.
- **Initialization:** gives an object its first value when it is created.
- **Assignment:** overwrites an existing object later.

\`\`\`cpp
int a = 10; // definition + initialization
a = 20;     // assignment
\`\`\`

## Initialization forms

\`\`\`cpp
int x;        // default-initialization: indeterminate for local int
int y{};      // value-initialization: y becomes 0
int z = 5;    // copy-initialization
int w{5};     // direct-list-initialization
\`\`\`

For a local fundamental type, \`int x;\` leaves the value **indeterminate**. Reading it is undefined behavior. Using \`{}\` is one of the simplest modern C++ safety habits.

## Fixed-width types

C++ does not guarantee that \`int\` is exactly 32 bits; it guarantees minimum ranges. Use \`<cstdint>\` types when exact width matters.

\`\`\`cpp
#include <cstdint>

std::uint8_t  a;
std::uint32_t b;
std::int64_t  c;
\`\`\`

Rust has explicit fixed-width types built in:

\`\`\`rust
let a: u8 = 10;
let b: u32 = 20;
let c: i64 = -30;
\`\`\`

## Signed versus unsigned

- Unsigned integers use all bits for magnitude and wrap modulo \`2^N\`.
- Signed integers use a sign representation; modern platforms use two's complement.
- In C++, signed integer overflow is **undefined behavior**.
- In Rust, debug builds panic on overflow; release builds wrap unless overflow checks are enabled.
- Rust provides explicit methods: \`checked_add\`, \`wrapping_add\`, and \`saturating_add\`.

## Mutability and shadowing in Rust

Rust bindings are immutable by default. Mutation requires \`mut\`:

\`\`\`rust
let mut x = 5;
x = 6;
\`\`\`

Shadowing creates a new binding instead of mutating the old one:

\`\`\`rust
let x = 5;
let x = x + 1; // new binding; old x is shadowed
\`\`\`

That is different from mutation: the original binding is no longer reachable by that name.
`,
      },
      {
        id: "level-3-foundations",
        label: "Level 3 · Math and CS foundations",
        title: "Bits, ranges, wrap-around, floating point, and layout",
        body: `
## Bits and bytes

A byte is 8 bits, so one byte has:

\\[
2^8 = 256
\\]

distinct bit patterns.

An unsigned integer with \\(N\\) bits represents:

\\[
0 \\le x \\le 2^N - 1
\\]

| Type | Bits | Unsigned range | Signed range |
|---|---:|---:|---:|
| \`u8\` / \`uint8_t\` | 8 | 0 … 255 | -128 … 127 |
| \`u16\` | 16 | 0 … 65,535 | -32,768 … 32,767 |
| \`u32\` | 32 | 0 … 4,294,967,295 | -2,147,483,648 … 2,147,483,647 |
| \`u64\` | 64 | 0 … 18,446,744,073,709,551,615 | about ±9.22 × 10¹⁸ |

## Unsigned modular arithmetic

Unsigned arithmetic behaves modulo \\(2^N\\):

\\[
(a + b) \\bmod 2^N
\\]

For an 8-bit unsigned integer:

\\[
255 + 1 = 256 \\equiv 0 \\pmod{256}
\\]

\\[
250 + 10 = 260 \\equiv 4 \\pmod{256}
\\]

## Two's complement signed integers

With \\(N\\) bits, signed two's complement represents:

\\[
-2^{N-1} \\le x \\le 2^{N-1} - 1
\\]

For 8 bits:

\\[
-128 \\le x \\le 127
\\]

Adding one to \`127\` overflows. In C++ that is undefined behavior, not guaranteed wrap-around.

## Floating point

A 32-bit IEEE-754 \`float\` has one sign bit, eight exponent bits, and 23 fraction bits:

\\[
(-1)^s \\times \\left(1 + \\frac{m}{2^{23}}\\right) \\times 2^{e-127}
\\]

Many decimal fractions cannot be represented exactly in binary, so values like \`0.1\` are approximations. Do not compare floating-point values with \`==\` for exact equality unless you are doing bit-level work.

## Layout and padding

A struct may contain padding so each member is correctly aligned:

\`\`\`cpp
struct Example {
    char c;
    int i;
};
\`\`\`

On a typical 64-bit system, \`sizeof(Example)\` is 8 because three bytes of padding follow \`char c\` so \`int i\` starts at a 4-byte-aligned address. Rust optimizes layouts by default; \`#[repr(C)]\` requests C-compatible layout.
`,
      },
      {
        id: "level-4-code",
        label: "Level 4 · Practical coding",
        title: "Walking through unsigned wrap-around in C++ and Rust",
        body: `
## Example 1 — C++ unsigned counter

**Problem:** A 1-byte sensor counter increments 10 times starting at 250. What value does it hold?

**Approach:** Use \`std::uint8_t\`, perform modulo-256 arithmetic explicitly, and print as an integer because \`uint8_t\` often behaves like \`char\` when streamed.

\`\`\`cpp
#include <cstdint>
#include <iostream>

int main() {
    std::uint8_t counter{250};

    for (int i = 0; i < 10; ++i) {
        counter = static_cast<std::uint8_t>(counter + 1);
    }

    std::cout << static_cast<int>(counter) << '\\n';
    return 0;
}
\`\`\`

**Line by line:**

1. \`#include <cstdint>\` provides fixed-width integer types.
2. \`#include <iostream>\` provides console output.
3. \`std::uint8_t counter{250};\` creates an 8-bit unsigned object initialized to 250.
4. The loop runs ten times.
5. \`counter + 1\` promotes \`counter\` to \`int\`, producing 256 on the final wrap.
6. \`static_cast<std::uint8_t>(...)\` narrows back modulo 256.
7. \`static_cast<int>(counter)\` makes \`cout\` print a number rather than a character.
8. Output: \`4\`.

**Memory:** \`counter\` occupies one byte. The expression \`counter + 1\` is evaluated temporarily as an \`int\`, then converted back to 8 bits.

**Common mistakes:**

- Streaming \`uint8_t\` directly and seeing a character.
- Relying on signed overflow, which is undefined behavior.
- Assuming \`int\` is always 32 bits on every platform.

## Example 2 — Rust overflow behavior

**Problem:** Implement the same 8-bit counter in Rust and understand debug versus release arithmetic.

**Approach:** Use \`wrapping_add\` so wrap-around is explicit.

\`\`\`rust
fn main() {
    let mut counter: u8 = 250;

    for _ in 0..10 {
        counter = counter.wrapping_add(1);
    }

    println!("{counter}");
}
\`\`\`

**Line by line:**

1. \`let mut counter: u8 = 250;\` creates a mutable 8-bit unsigned variable.
2. \`for _ in 0..10\` loops ten times; \`_\` ignores the index.
3. \`counter.wrapping_add(1)\` performs explicit modulo-256 addition.
4. The result is assigned back to \`counter\`.
5. \`println!("{counter}")\` prints \`4\`.

If we wrote \`counter += 1\` instead, debug mode panics on overflow, while release mode generally wraps unless overflow checks are configured.

**Common mistakes:**

- Assuming debug and release overflow behavior are identical.
- Using \`wrapping_*\` when validation requires \`checked_*\`.
- Forgetting that \`usize\` width depends on the target.
`,
      },
      {
        id: "level-5-interview",
        label: "Level 5 · Interview preparation",
        title: "Questions, follow-ups, and misconceptions",
        body: `
## Common interview questions

1. **What is the difference between initialization and assignment in C++?**
   - Tests whether you understand object creation versus overwriting an existing object.
2. **Is \`int\` always 32 bits?**
   - Tests portability awareness and knowledge of \`<cstdint>\`.
3. **What happens on signed integer overflow in C++?**
   - Undefined behavior, not guaranteed wrap-around.
4. **What happens on unsigned integer overflow?**
   - Well-defined modular arithmetic modulo \\(2^N\\).
5. **Why can \`std::uint8_t\` print strangely with \`std::cout\`?**
   - It is typically an alias for \`unsigned char\`, so streaming may treat it as a character.
6. **What is the difference between shadowing and mutability in Rust?**
   - Shadowing creates a new binding; mutation changes an existing mutable binding.
7. **Compare \`checked_add\`, \`wrapping_add\`, and \`saturating_add\`.**
   - \`checked_add\` returns \`Option<T>\`, \`wrapping_add\` wraps, and \`saturating_add\` clamps to the type range.

## Tricky follow-ups

- What is the type of \`std::uint8_t x = 255; auto y = x + 1;\`?
  - Usually \`int\` due to integral promotion, with value 256.
- What does \`int x; std::cout << x;\` do?
  - Undefined behavior: reading an indeterminate value.
- Why is \`let x: u8 = 256;\` a compile-time error while \`let x: u8 = 255; x + 1\` can panic at runtime?
  - The literal range is statically known; runtime arithmetic depends on values.

## Common misconceptions

- “Unsigned is always safer.” Not when subtracting below zero; it wraps to a huge number.
- “\`std::move\` moves memory.” It is a cast that enables move overload selection.
- “Rust never overflows.” Defaults differ between debug and release; use explicit methods for intent.
- “\`float\` represents all decimals.” It is a finite binary approximation.
`,
      },
      {
        id: "level-6-production",
        label: "Level 6 · Real-world engineering",
        title: "Where these rules matter in production",
        body: `
- **Network protocols** often use unsigned wrapping counters for sequence numbers. The wrap is intentional protocol behavior.
- **Financial systems** avoid binary floating point for money; use integer minor units or decimal types.
- **Cross-platform code** uses fixed-width types and static assertions when layout or binary interfaces matter.
- **Security-sensitive parsing** uses checked conversions and bounds checks to avoid overflow vulnerabilities.
- **Performance:** smaller types reduce cache footprint, but promotions and narrowing conversions can hide overflow risks.
- **Debugging:** UBSan catches signed overflow and invalid shifts in C++; Rust overflow checks and explicit arithmetic methods encode intent.
- **Maintenance:** make overflow policy explicit in the type and API so a future caller cannot accidentally change the contract.
`,
      },
    ],
    exercises: [
      {
        title: "Short knowledge check",
        items: [
          "Why is `int x; std::cout << x;` different from `int x{}; std::cout << x;`?",
          "What are the exact ranges of `u8`, `i8`, and `i32`?",
          "Why is signed overflow undefined behavior in C++ while unsigned overflow is well-defined?",
          "Explain the difference between Rust shadowing and mutability.",
          "Why might `std::uint8_t` print as a character with `std::cout`?",
        ],
      },
      {
        title: "C++ coding exercises",
        items: [
          "Write a C++17 program that safely adds two `std::uint32_t` values and detects overflow without relying on undefined behavior. Test boundary values.",
          "Write a C++17 program that demonstrates an uninitialized local read hazard, then fix it with value-initialization using `{}`. Explain why the fix works.",
        ],
      },
      {
        title: "Rust coding exercises",
        items: [
          "Write a Rust program that parses a decimal string into `u16` and reports invalid input and overflow.",
          "Write a Rust function that adds 10 to a `u8` using checked, wrapping, and saturating arithmetic. Print results for inputs `0`, `250`, and `255`.",
        ],
      },
      {
        title: "Interview question",
        items: [
          "A colleague stores packet sequence numbers in `u8` and says overflow is impossible because only 100 packets are sent. Explain why that reasoning may fail in production and how you would make the arithmetic contract explicit.",
        ],
      },
      {
        title: "Real-world scenario",
        items: [
          "A telemetry device sends a 1-byte unsigned counter with every reading. Describe the counter type, wraparound comparison logic, tests, and C++/Rust mistakes you would guard against.",
        ],
      },
    ],
  },
];

export const lessonsById = new Map(roadmapLessons.map((lesson) => [lesson.id, lesson]));
