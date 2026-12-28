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
        label: "Level 1 · Foundation",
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
  {
    id: 'cpp-m2-l1-vtables-object-layout',
    moduleId: 'cpp-m2-object-oriented-programming',
    track: 'cpp',
    number: 2,
    title: 'Polymorphism, Vtables, Object Layout, and Slicing',
    summary:
      'How virtual dispatch works under the hood, why vptrs live inside objects, how object slicing destroys invariants, and when to prefer composition or static dispatch.',
    minutes: 35,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'A remote control for different machines',
        body: `Think of a base class interface like a universal remote control with a \`stop()\` button. A motor controller, a lidar driver, and a simulator all plug into the same remote, yet each executes its own \`stop()\` sequence.

Without \`virtual\`, the compiler looks only at the label on the wire (the static type) and calls the base implementation. With \`virtual\`, each object carries a tiny lookup card pointing to its real type's behavior.`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'Vptr, vtable, virtual destructors, and slicing',
        body: `Under the Itanium C++ ABI, a class with at least one \`virtual\` function gains a hidden **vptr** (typically the first 8 bytes on 64-bit targets) pointing to a per-class **vtable** in read-only memory.

- **Dynamic dispatch:** \`obj->step()\` loads \`obj->vptr\`, indexes the slot for \`step\`, and performs an indirect call.
- **Virtual destructor:** Deleting a \`Derived\` via \`Base*\` without \`virtual ~Base()\` is **undefined behavior**—the derived destructor never runs.
- **Object slicing:** Passing \`Derived\` by value into \`Base\` copies only the \`Base\` subobject and resets the vptr to \`Base\`.`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Memory layout, alignment, and indirect branch cost',
        body: `A non-polymorphic \`struct { int id; }\` has \`sizeof == 4\`. Adding one \`virtual\` function adds a pointer-sized \`vptr\` (8 bytes on x86_64/ARM64) plus tail padding to align to 8 bytes, making \`sizeof == 16\`.

Every virtual call adds:
1. One pointer chase (\`this -> vptr -> vtable[slot]\`).
2. An indirect branch that can mispredict if heterogeneous types alternate unpredictably in a hot loop.
3. A barrier to inlining unless devirtualization proves the concrete type (\`final\`).`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Safe polymorphic ownership in modern C++',
        body: `\`\`\`cpp
#include <memory>
#include <vector>

struct Sensor {
  virtual ~Sensor() = default;
  virtual double read() const = 0;
};

struct Imu final : Sensor {
  double read() const override { return 9.81; }
};

void poll(const std::vector<std::unique_ptr<Sensor>>& sensors) {
  for (const auto& s : sensors) {
    (void)s->read();
  }
}
\`\`\`
Notice \`final\` on \`Imu\`, \`override\` on \`read\`, \`virtual ~Sensor() = default\`, and \`std::unique_ptr<Sensor>\` to prevent slicing.`,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'Common traps and follow-ups',
        body: `- **Why is calling a virtual function inside a constructor/destructor dangerous?** During \`Base::Base()\`, the object's dynamic type is \`Base\`, so virtual dispatch resolves to \`Base::f()\`, not \`Derived::f()\` (and pure virtual calls abort/UB).
- **Virtual vs CRTP / \`std::variant\`:** Use \`virtual\` at plugin/ABI boundaries; use \`std::variant\` or templates in hot loops where the type set is closed or static.`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Production trade-offs in robotics and HPC',
        body: `In a 10 kHz motor control loop or particle simulation, pointer chasing through \`std::vector<std::unique_ptr<Entity>>\` destroys L1 cache locality and defeats SIMD auto-vectorization. Staff engineers reserve virtual dispatch for coarse-grained subsystem boundaries (HAL drivers, transport plugins) and use contiguous typed arrays or \`std::variant\` for hot per-element processing.`,
      },
    ],
    exercises: [
      {
        title: 'C++ internals & layout',
        items: [
          'Compare `sizeof` and `alignof` of a struct before and after adding a `virtual` destructor.',
          'Refactor a `std::vector<Base>` slicing bug into `std::vector<std::unique_ptr<Base>>` and verify with ASan.',
        ],
      },
    ],
  },
  {
    id: 'cpp-m3-l1-raii-moves-ownership',
    moduleId: 'cpp-m3-memory-management',
    track: 'cpp',
    number: 3,
    title: 'RAII, Move Semantics, and Smart Pointer Internals',
    summary:
      'Resource acquisition is initialization, what std::move actually emits, Rule of Zero/Five, and unique_ptr vs shared_ptr control blocks.',
    minutes: 40,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'Tie every resource to a scope',
        body: `If you borrow a lab badge when entering a building and automatically drop it in a return slot when exiting the door, you can never forget to return it—even if an alarm goes off and you leave through the emergency exit.

**RAII** ties resource lifetime (heap memory, file descriptors, mutex locks, DMA buffers) to object lifetime. Constructors acquire; destructors release deterministically.`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'std::move, rvalue references, and Rule of Zero',
        body: `\`std::move(x)\` emits **zero instructions**—it is a \`static_cast<T&&>(x)\` that enables overload resolution to pick a move constructor or move assignment operator.

- **\`std::unique_ptr<T>\`:** Zero-overhead exclusive owner (same size as \`T*\` with default deleter).
- **\`std::shared_ptr<T>\`:** Two pointers (object + control block with atomic refcounts). Always prefer \`std::make_shared\` to coalesce object + control block into one allocation.
- **Rule of Zero:** Compose RAII members so the compiler generates correct special members automatically.`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Atomic refcount cost and cache-line bouncing',
        body: `Copying a \`std::shared_ptr\` executes an atomic \`fetch_add\` (\`LOCK XADD\` on x86_64, \`LDADDAL\` on ARM64) on the shared control block. Across multiple threads reading the same \`shared_ptr\`, that single cache line bounces between cores even when the pointed-to data is read-only.

Passing \`const T&\` or \`T*\` to non-owning observers avoids touching the atomic refcount completely.`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Custom RAII handle and noexcept moves',
        body: `\`\`\`cpp
#include <utility>

class FdHandle {
  int fd_{-1};
public:
  explicit FdHandle(int fd) noexcept : fd_(fd) {}
  ~FdHandle() { if (fd_ >= 0) ::close(fd_); }

  FdHandle(const FdHandle&) = delete;
  FdHandle& operator=(const FdHandle&) = delete;

  FdHandle(FdHandle&& other) noexcept : fd_(std::exchange(other.fd_, -1)) {}
  FdHandle& operator=(FdHandle&& other) noexcept {
    if (this != &other) {
      if (fd_ >= 0) ::close(fd_);
      fd_ = std::exchange(other.fd_, -1);
    }
    return *this;
  }
};
\`\`\`
Marking move operations \`noexcept\` allows \`std::vector\` to move instead of copying during reallocation.`,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'Deep follow-ups on ownership',
        body: `- **Why does \`std::vector::push_back\` copy instead of move if your move constructor isn't \`noexcept\`?** To preserve the **strong exception guarantee**: if moving mid-reallocation threw, the old buffer would already be half-moved-from.
- **How does \`std::weak_ptr\` break cycles without leaking the control block?** Strong count reaching 0 destroys \`T\`, but the control block itself stays allocated until weak count also reaches 0 (a pitfall with \`make_shared\` if \`T\` is huge).`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Real-time and embedded ownership rules',
        body: `In real-time robotics and embedded systems, \`std::shared_ptr\` is often banned on hot paths because atomic refcount updates are non-deterministic and the final decrement can trigger \`delete\` (and a heap syscall) on an arbitrary thread. Prefer \`std::unique_ptr\` with explicit ownership transfer or fixed-pool handles.`,
      },
    ],
    exercises: [
      {
        title: 'Ownership & move semantics',
        items: [
          'Wrap a POSIX file descriptor or `FILE*` in a move-only RAII class with `noexcept` move operations.',
          'Benchmark passing `std::shared_ptr<T>` by value vs `const T&` across 4 threads.',
        ],
      },
    ],
  },
  {
    id: 'cpp-m5-l1-templates-concepts',
    moduleId: 'cpp-m5-templates-generic-programming',
    track: 'cpp',
    number: 5,
    title: 'Templates, Monomorphization, and C++20 Concepts',
    summary:
      'Two-phase name lookup, compile-time instantiation, code bloat vs inlining, and replacing SFINAE with readable C++20 concepts.',
    minutes: 35,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'Blueprints stamped at compile time',
        body: `A template is not machine code—it is a blueprint. Whenever you use \`RingBuffer<float, 64>\` or \`RingBuffer<ImuSample, 256>\`, the compiler stamps out a specialized class tailored to that exact type and size, as if you had hand-written both.`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'Instantiation, concepts, and header visibility',
        body: `Because the compiler must see the full template definition to instantiate it for a caller's type, templates normally live in headers.

**C++20 Concepts** replace cryptic SFINAE (\`std::enable_if\`) with named interface contracts checked at the call boundary:
- Clearer diagnostics when a type fails a constraint.
- Overload resolution via **subsumption** (more constrained templates win cleanly).`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Code size vs instruction-cache (I-cache) pressure',
        body: `Monomorphization eliminates indirect calls and enables aggressive inlining and SIMD. The trade-off is **code bloat**: instantiating a large template for 20 types duplicates machine code, increasing binary size and potentially causing **I-cache misses** on embedded MCUs with 16–32 KiB instruction caches.

**Factoring trick:** Keep type-independent logic in a non-templated \`detail::RingBufferBase\` and keep only thin typed wrappers in the template.`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Constraining a generic math kernel with concepts',
        body: `\`\`\`cpp
#include <concepts>
#include <span>

template <typename T>
concept Numeric = std::integral<T> || std::floating_point<T>;

template <Numeric T>
T dot_product(std::span<const T> a, std::span<const T> b) {
  T acc{};
  for (std::size_t i = 0; i < a.size(); ++i) {
    acc += a[i] * b[i];
  }
  return acc;
}
\`\`\``,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'Templates vs virtual dispatch',
        body: `- **When do templates beat \`virtual\`?** When types are known at compile time and per-element call overhead or inlining matters (iterators, linear algebra, allocators).
- **Why can't a \`virtual\` function be a template?** A vtable has a fixed size per class known when compiling the class; an unbounded set of template instantiations cannot fit in a fixed vtable.`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Managing compile times and binary size',
        body: `In large C++ robotics/HPC repos, unguarded header templates explode build times. Use **explicit template instantiation** (\`extern template class Matrix<double, 4, 4>;\` in headers, instantiated once in a \`.cpp\`) for hot fixed types to cut compile times without losing optimization.`,
      },
    ],
    exercises: [
      {
        title: 'Concepts & factoring',
        items: [
          'Define a C++20 concept for a fixed-size sensor message and constrain a serialization helper.',
          'Factor a templated buffer class into a type-erased `void*` core + thin typed wrapper to reduce binary size.',
        ],
      },
    ],
  },
  {
    id: 'cpp-m8-l1-atomics-memory-ordering',
    moduleId: 'cpp-m8-multithreading-concurrency',
    track: 'cpp',
    number: 8,
    title: 'Memory Model, Atomics, and Happens-Before Reasoning',
    summary:
      'Why CPUs and compilers reorder memory accesses, data races vs race conditions, acquire/release synchronization, and false sharing.',
    minutes: 45,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'Mailboxes and sticky notes',
        body: `Imagine writing a letter (payload) and then putting a flag up on your mailbox (\`ready = true\`). If a mischievous assistant puts the flag up *before* you finish writing the letter, your neighbor reads half-written paper.

CPUs and compilers reorder independent reads and writes all the time for speed. **Memory ordering** is how you tell both the compiler and CPU: "make sure everything written before this flag is visible to whoever sees the flag."`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'Data races, acquire/release, and seq_cst',
        body: `- **Data race (UB):** Two threads access the same non-atomic location concurrently, at least one is a write, with no happens-before edge.
- **\`memory_order_relaxed\`:** Atomicity only (good for stats counters); no cross-thread ordering.
- **\`release\` / \`acquire\`:** A \`store(release)\` **synchronizes-with** a \`load(acquire)\` that reads that stored value, creating a **happens-before** edge for all prior writes.
- **\`seq_cst\`:** Default; adds a single total modification order across all \`seq_cst\` atomics (costs a fence on x86 writes / ARMv8).`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Store buffers, MESI coherence, and false sharing',
        body: `Hardware doesn't execute memory operations in program order:
- **x86_64 (TSO):** Allows Store-Load reordering (via store buffers), so \`seq_cst\` stores emit \`MFENCE\` or \`XCHG\`, while \`acquire\`/\`release\` are free in hardware (compiler barrier only).
- **ARM64 (weakly ordered):** Allows Load-Load, Load-Store, Store-Store, Store-Load reordering; \`acquire\`/\`release\` emit \`LDAR\`/\`STLR\`.
- **False sharing:** Two threads writing adjacent variables on the same 64-byte cache line force MESI invalidations on every write.`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Lock-free publication with acquire/release',
        body: `\`\`\`cpp
#include <atomic>

struct alignas(64) PaddedIndex {
  std::atomic<std::size_t> value{0};
};

// Producer publishes data before advancing head with release:
// buffer[head] = item;
// head.value.store(next_head, std::memory_order_release);
//
// Consumer reads head with acquire before reading buffer[idx]:
// std::size_t h = head.value.load(std::memory_order_acquire);
\`\`\``,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'Staff-level memory model questions',
        body: `- **Does \`std::atomic<T>::is_lock_free()\` always return true?** No—oversized structs use an internal mutex lock. Always \`static_assert(std::atomic<T>::is_always_lock_free)\` in lock-free code.
- **Why does Dekker's algorithm fail with \`acquire\`/\`release\`?** It relies on Store-Load ordering between two different atomics, which requires \`memory_order_seq_cst\`.`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Debugging concurrency in production',
        body: `Never ship lock-free code without **ThreadSanitizer (TSan)** stress tests and ` + "`perf c2c`" + ` cache-contention profiling. In robotics and HPC, prefer a well-tested SPSC ring buffer or sharded mutexes over ad-hoc atomics unless profiling proves lock contention is the bottleneck.`,
      },
    ],
    exercises: [
      {
        title: 'Memory ordering & contention',
        items: [
          'Benchmark false sharing with 2 threads incrementing adjacent `std::atomic<uint64_t>` counters vs `alignas(64)` padded counters.',
          'Run ThreadSanitizer (`-fsanitize=thread`) on a deliberate data-race snippet and interpret the report.',
        ],
      },
    ],
  },
  {
    id: 'cpp-m10-l1-cache-layout-simd',
    moduleId: 'cpp-m10-performance-engineering',
    track: 'cpp',
    number: 10,
    title: 'CPU Caches, AoS vs SoA, SIMD, and Profiling',
    summary:
      'Cache lines, hardware prefetchers, Structure-of-Arrays for vectorization, branchless code, and evidence-driven profiling with perf.',
    minutes: 40,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'Fetching a whole shelf instead of one book',
        body: `Walking to the warehouse (RAM) takes 100× longer than grabbing a book from your desk (L1 cache). Whenever the CPU needs 4 bytes from RAM, it brings home a whole 64-byte **cache line**. If your next 15 numbers sit right next to it, they're free; if they're scattered across the heap, you wait on RAM every time.`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'AoS vs SoA and hardware prefetching',
        body: `- **Array of Structs (AoS):** \`struct Point { float x, y, z; uint32_t id; };\` — if a kernel only sums \`x\`, 75% of every cache line is wasted bandwidth.
- **Structure of Arrays (SoA):** Parallel contiguous arrays \`float x[], y[], z[]\` — 100% cache-line utilization and trivial SIMD loads (\`vmovups\`).
- **Branch prediction:** Unpredictable \`if\` statements inside hot loops flush the pipeline; conditional moves (\`cmov\`) or branchless masks keep throughput flat.`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Memory latency ladder and roofline thinking',
        body: `Typical modern server/desktop latencies:
- L1d hit: ~1 ns (4 cycles)
- L2 hit: ~4 ns
- L3 hit: ~15–20 ns
- Local DRAM: ~60–100 ns (NUMA remote DRAM: ~120–200 ns)

If your kernel does 2 FLOPs per 16 bytes loaded, you are **memory-bandwidth bound**—optimizing arithmetic won't help until you shrink or pack the data layout.`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Vectorizable SoA loop with __restrict',
        body: `\`\`\`cpp
#include <cstddef>

void scale_x(float* __restrict x, const float* __restrict scale, std::size_t n) {
  for (std::size_t i = 0; i < n; ++i) {
    x[i] *= scale[i];
  }
}
\`\`\`
\`__restrict\` promises the compiler that \`x\` and \`scale\` do not alias, unlocking AVX2/NEON vectorization without runtime overlap checks.`,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'Benchmarking pitfalls',
        body: `- **Why is a naive microbenchmark misleading?** Dead-code elimination, constant folding, cold caches, CPU frequency scaling (turbo boost), and allocator warm-up skew results.
- **How do you validate a speedup?** Pair wall-clock benchmarks (\`DoNotOptimize\`) with hardware counters (\`perf stat -e cache-misses,instructions,cycles\`).`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Point clouds and HPC kernels',
        body: `In LiDAR perception and HPC physics, converting \`std::vector<Point>\` to SoA with 32/64-byte alignment routinely yields 3–8× speedups before touching intrinsics, simply by saturating L1/L2 prefetchers and letting the compiler emit packed SIMD.`,
      },
    ],
    exercises: [
      {
        title: 'Layout & profiling',
        items: [
          'Benchmark AoS vs SoA over 1M points and inspect `perf stat` cache-miss counters.',
          'Replace a data-dependent branch in a hot filter loop with branchless arithmetic and compare IPC.',
        ],
      },
    ],
  },
  {
    id: 'cpp-m13-l1-staff-embedded-robotics-hpc',
    moduleId: 'cpp-m13-staff-embedded-robotics-hpc',
    track: 'cpp',
    number: 13,
    title: 'Staff Systems: Freestanding, MMIO/DMA, Zero-Copy IPC & HPC',
    summary:
      'Production patterns for Staff Embedded, Robotics, and HPC engineers: deterministic arenas, volatile vs atomics, SPSC rings, and lock-free reclamation.',
    minutes: 50,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'Determinism when failure is physical',
        body: `When a web server pauses 50 ms for allocation or garbage collection, a user waits. When a 1 kHz robotics arm controller or ECU pauses 50 ms, hardware misses 50 control ticks. Staff systems engineering is about **bounding worst-case latency** and **eliminating hidden work**.`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'Freestanding C++, MMIO, and DMA coherency',
        body: `- **Freestanding C++:** Compile with \`-fno-exceptions -fno-rtti\`; pre-allocate all buffers at boot; use placement \`new\` or fixed-capacity containers.
- **MMIO vs Synchronization:** \`volatile\` prevents compiler elision/reordering for hardware registers, **not** data races between threads.
- **DMA Coherency:** On non-coherent ARM/RISC-V cores, clean D-cache before TX DMA and invalidate D-cache after RX DMA.`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Priority inversion, WCET, and lock-free reclamation',
        body: `- **Priority inversion:** A low-priority thread holds a mutex needed by a high-priority RT thread while a medium-priority thread preempts the low one. Fix with **priority inheritance** (\`PTHREAD_PRIO_INHERIT\`) or **lock-free SPSC rings**.
- **ABA & Reclamation:** CAS-based lock-free structures need **Hazard Pointers** (bounded memory) or **Epoch-Based Reclamation** (low read overhead) so freed nodes aren't reused while a reader still holds a pointer.`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Wait-free SPSC ring buffer skeleton',
        body: `\`\`\`cpp
#include <atomic>
#include <array>
#include <cstddef>

template <typename T, std::size_t N>
class SpscRing {
  static_assert((N & (N - 1)) == 0, "N must be power of two");
  alignas(64) std::atomic<std::size_t> head_{0};
  alignas(64) std::atomic<std::size_t> tail_{0};
  std::array<T, N> buf_{};
public:
  bool push(const T& v) noexcept {
    const auto h = head_.load(std::memory_order_relaxed);
    const auto next = (h + 1) & (N - 1);
    if (next == tail_.load(std::memory_order_acquire)) return false;
    buf_[h] = v;
    head_.store(next, std::memory_order_release);
    return true;
  }
};
\`\`\``,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'Defending Staff-level trade-offs',
        body: `- **Zero-copy IPC:** Put payloads in a \`shm_open\`/\`mmap\` pool and pass 16-byte descriptors (offset, len, generation) over an SPSC ring—never serialize megabyte images over sockets on the same host.
- **NUMA:** Pin worker threads and allocate memory on the same NUMA node (\`mbind\` / first-touch policy) to halve memory latency.`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Observability without perturbing the RT path',
        body: `Never \`printf\` or allocate in a real-time loop. Write fixed-size binary trace events into a per-thread lock-free ring buffer and let a low-priority background thread flush them to disk or Prometheus/telemetry.`,
      },
    ],
    exercises: [
      {
        title: 'Staff systems design',
        items: [
          'Complete the `pop()` method of `SpscRing` with matching acquire/release ordering and test with TSan.',
          'Sketch a zero-copy shared-memory image transport between a camera driver process and an inference process.',
        ],
      },
    ],
  },
  {
    id: 'rust-m2-l1-ownership-borrowing',
    moduleId: 'rust-m2-ownership',
    track: 'rust',
    number: 2,
    title: 'Ownership, Borrowing, NLL, and Aliasing XOR Mutability',
    summary:
      'Why Rust enforces Aliasing XOR Mutability at compile time, how Non-Lexical Lifetimes (NLL) work, and how this prevents iterator invalidation and data races.',
    minutes: 35,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'One writer OR many readers',
        body: `Imagine a shared whiteboard in an engineering room. Any number of people can read it at the same time (\`&T\`), as long as nobody is erasing and rewriting it. If someone needs to rewrite it (\`&mut T\`), they must have exclusive access until they finish.

That single rule—**Aliasing XOR Mutability**—eliminates use-after-free, iterator invalidation, and data races in safe Rust.`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'Moves, borrows, and Non-Lexical Lifetimes',
        body: `- **Move semantics:** Assigning \`let b = a;\` for non-\`Copy\` types performs a shallow bitwise copy and marks \`a\` uninitialized at compile time—no moved-from zombie state like C++.
- **NLL:** A borrow's lifetime ends at its **last use**, not at the closing brace \`}\` of the block.
- **Reborrowing:** Passing \`&mut *r\` temporarily narrows a mutable reference without moving it.`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Why Aliasing XOR Mutability unlocks LLVM optimizations',
        body: `Because \`&mut T\` is guaranteed **not to alias** any other active reference, rustc emits \`noalias\` metadata to LLVM—the same guarantee C programmers manually promise with \`restrict\`, except Rust verifies it statically for every function.`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Splitting borrows across struct fields',
        body: `\`\`\`rust
struct RobotState {
    pose: [f64; 3],
    velocities: [f64; 3],
}

fn integrate(state: &mut RobotState, dt: f64) {
    // Disjoint field borrows compile cleanly:
    let pose = &mut state.pose;
    let vel = &state.velocities;
    for i in 0..3 {
        pose[i] += vel[i] * dt;
    }
}
\`\`\``,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'How Rust stops iterator invalidation',
        body: `In C++, \`for (auto& x : vec) { vec.push_back(x); }\` compiles and causes UB if \`vec\` reallocates. In Rust, \`for x in &vec\` holds \`&vec\` for the loop's duration, so calling \`vec.push(...)\` (which needs \`&mut vec\`) is a compile-time error.`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Structuring APIs to avoid borrow-checker friction',
        body: `When methods take \`&mut self\`, the borrow checker locks the *entire* struct. In large robotics/simulation structs, split state into disjoint sub-structs or pass field slices (\`&mut self.pose, &self.vel\`) to free functions so borrows stay granular.`,
      },
    ],
    exercises: [
      {
        title: 'Ownership & borrowing',
        items: [
          'Fix a self-referential or whole-struct borrow conflict by splitting a struct into disjoint sub-components.',
          'Explain why `slice::split_at_mut` requires `unsafe` internally even though its public API is 100% safe.',
        ],
      },
    ],
  },
  {
    id: 'rust-m6-l1-memory-pin-unsafe',
    moduleId: 'rust-m6-memory-runtime',
    track: 'rust',
    number: 6,
    title: 'Memory Layout, Pin, Unsafe Soundness, and Drop',
    summary:
      'repr(C) vs repr(Rust), niche optimization, why Pin exists for self-referential futures and DMA, and writing sound unsafe abstractions.',
    minutes: 45,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'Bolting a machine to the floor',
        body: `Normally, Rust values are free to move to a new memory address whenever you pass or return them. That breaks if a value holds a pointer to *inside itself* (like an async state machine) or if hardware DMA is actively writing to that address. **\`Pin<P>\`** is a type-level bolt that promises: "this value will not move in memory before it is dropped."`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'Layout, niches, and Unsafe invariants',
        body: `- **\`#[repr(Rust)]\`:** Compiler may reorder fields to minimize padding and pack **niches** (e.g., \`sizeof::<Option<&T>>() == 8\`, using \`0\` for \`None\`).
- **\`#[repr(C)]\`:** Preserves C field order and alignment for FFI/DMA descriptors.
- **\`unsafe\`:** Does *not* turn off the borrow checker. It unlocks 5 superpowers (raw pointer deref, calling \`unsafe fn\`, \`static mut\`, unsafe traits, union field reads) where *you* uphold soundness.`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Drop check, MaybeUninit, and aliasing rules',
        body: `In \`unsafe\` Rust, dereferencing a raw pointer must still obey **Stacked Borrows / Tree Borrows**: never create two active \`&mut T\` to the same memory, and never materialize \`&T\` to uninitialized bytes (use \`MaybeUninit<T>\` instead of \`mem::zeroed\` for references/non-null types).`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Initializing a buffer safely with MaybeUninit',
        body: `\`\`\`rust
use std::mem::MaybeUninit;

pub fn make_zeroed_array<const N: usize>() -> [u32; N] {
    let mut buf: [MaybeUninit<u32>; N] = [const { MaybeUninit::uninit() }; N];
    for slot in &mut buf {
        slot.write(0);
    }
    // SAFETY: Every element was initialized in the loop above.
    buf.map(|slot| unsafe { slot.assume_init() })
}
\`\`\``,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'Soundness and Pin follow-ups',
        body: `- **What does \`Unpin\` mean?** Most types implement \`Unpin\` automatically, meaning moving them is safe even when wrapped in \`Pin\`. Self-referential futures implement \`!Unpin\`.
- **What makes a safe wrapper over \`unsafe\` unsound?** If *any* sequence of safe calls by a user (including panics or weird Drop order) can trigger UB.`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Auditing unsafe with Miri',
        body: `Run \`cargo +nightly miri test\` in CI on every crate containing \`unsafe\`. Miri interprets MIR and catches uninitialized reads, out-of-bounds pointer arithmetic, and Stacked Borrows aliasing violations that normal tests silently pass.`,
      },
    ],
    exercises: [
      {
        title: 'Layout & unsafe soundness',
        items: [
          'Verify `Option<NonZeroU32>` and `Option<&u32>` sizes using `std::mem::size_of`.',
          'Write a small `MaybeUninit` initialization helper and verify it under `cargo miri test`.',
        ],
      },
    ],
  },
  {
    id: 'rust-m7-l1-concurrency-async',
    moduleId: 'rust-m7-concurrency',
    track: 'rust',
    number: 7,
    title: 'Send, Sync, Atomics, and Cancellation-Safe Async',
    summary:
      'How Send and Sync prevent data races at compile time, blocking vs async executors, and designing cancellation-safe futures.',
    minutes: 40,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'Shipping boxes vs sharing a desk',
        body: `**\`Send\`** means it is safe to ship a value in a box to another thread. **\`Sync\`** means it is safe for two threads to look at the value at the same time (\`&T\` is \`Send\`). \`Rc<T>\` is neither because its reference count isn't atomic; \`Arc<T>\` is both (when \`T: Send + Sync\`).`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'State-machine futures and cooperative yielding',
        body: `\`async fn\` compiles into an anonymous \`enum\` implementing \`Future\`, where each \`.await\` is a state variant. Polling advances the state machine until it returns \`Poll::Ready(T)\` or \`Poll::Pending\`.

**Golden rule:** Never block an async worker thread (with \`std::thread::sleep\`, heavy CPU loops, or \`std::sync::Mutex\` held across \`.await\`); offload blocking work to \`spawn_blocking\`.`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Zero-allocation futures vs stackful coroutines',
        body: `Unlike OS threads (2–8 MiB virtual stack each) or Go goroutines (growable heap stacks), Rust futures are **stackless**: their exact size is known at compile time (` + "`size_of_val(&fut)`" + `), enabling millions of concurrent tasks or \`#![no_std]\` async on a microcontroller with 64 KiB RAM.`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Bounded channels and graceful shutdown',
        body: `\`\`\`rust
use tokio::sync::mpsc;

async fn worker(mut rx: mpsc::Receiver<u64>) {
    while let Some(job) = rx.recv().await {
        // Process job; loop exits cleanly when all Senders drop.
        let _ = job;
    }
}
\`\`\``,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'Cancellation safety in select!',
        body: `Dropping a future at any \`.await\` cancels it. In \`tokio::select!\`, if branch A completes, branch B is **dropped**. If branch B had already read half a frame into a local buffer before \`.await\`, that partial data is lost—use cancellation-safe primitives (\`mpsc::Receiver::recv\`, \`Lines::next_line\`) or store partial buffers outside the dropped future.`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Backpressure and tail latency',
        body: `Unbounded channels hide overload until OOM. Always use **bounded** channels (\`mpsc::channel(cap)\`) with explicit backpressure policies (await, \`try_send\` + drop-oldest for sensor telemetry, or reject) and monitor queue depth.`,
      },
    ],
    exercises: [
      {
        title: 'Concurrency & async',
        items: [
          'Explain why holding a `std::sync::MutexGuard` across an `.await` can deadlock a multi-threaded executor.',
          'Implement a bounded worker pipeline with graceful drain on shutdown.',
        ],
      },
    ],
  },
  {
    id: 'rust-m9-l1-systems-ffi',
    moduleId: 'rust-m9-systems-programming',
    track: 'rust',
    number: 9,
    title: 'Systems Programming, FFI, and C++ Interoperability',
    summary:
      'Sound C ABI boundaries, #[repr(C)], opaque handles, panic-across-FFI hazards, and modern C++/Rust integration with cxx and bindgen.',
    minutes: 40,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'Customs checkpoint between two countries',
        body: `Inside Rust, the compiler checks lifetimes and types. Inside C++, C++ rules apply. The **FFI boundary** is the customs checkpoint where neither compiler can verify the other side—every pointer, length, and error code must be explicitly declared and checked.`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'The four FFI invariants',
        body: `1. **Layout:** Use \`#[repr(C)]\` for shared POD structs or \`cxx\` for C++ types.
2. **Ownership:** Never \`free\` in C what Rust allocated with \`Box\` (or vice versa); pair \`foo_new\` / \`foo_free\`.
3. **Panics & Exceptions:** Unwinding across \`extern "C"\` is UB—wrap bodies in \`catch_unwind\` or use \`cxx\`.
4. **Aliasing:** Never construct \`&mut T\` from a raw pointer if C/C++ still holds an active pointer to it.`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'ABI, calling conventions, and symbol mangling',
        body: `Rust mangles symbols like C++ and has an unstable ABI (\`repr(Rust)\`). \`#[no_mangle] pub extern "C"\` disables mangling and selects the platform C calling convention (System V AMD64 / AAPCS64), allowing \`dlopen\`, CMake targets, or C++ callers to link cleanly.`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Panic-safe C-callable Rust entrypoint',
        body: `\`\`\`rust
use std::panic::catch_unwind;

#[no_mangle]
pub extern "C" fn process_frame(ptr: *const u8, len: usize) -> i32 {
    if ptr.is_null() {
        return -1;
    }
    let res = catch_unwind(|| {
        // SAFETY: Caller guarantees ptr is valid for len bytes for this call.
        let bytes = unsafe { std::slice::from_raw_parts(ptr, len) };
        bytes.len() as i32
    });
    res.unwrap_or(-2)
}
\`\`\``,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'cxx vs bindgen vs cbindgen',
        body: `- **\`bindgen\`:** Generates raw \`unsafe\` Rust bindings from C/C++ headers.
- **\`cbindgen\`:** Generates C/C++ headers from Rust \`#[no_mangle] extern "C"\` APIs.
- **\`cxx\`:** Generates static-checked, zero-overhead C++/Rust bridges with safe shared structs, slices, and \`UniquePtr\`/\`Result\` mapping.`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Integrating Rust into CMake robotics repos',
        body: `Use **Corrosion** (CMake) to build Rust crates as static libraries linked into C++ ROS 2 nodes or firmware images, keeping a single \`cmake --build\` developer workflow and running ASan/UBSan + Miri in CI.`,
      },
    ],
    exercises: [
      {
        title: 'FFI & interop',
        items: [
          'Export a `#[no_mangle] extern "C"` Rust function, inspect symbols with `nm -D`, and call it from a C++ test.',
          'Design an opaque handle API (`create`/`step`/`destroy`) with explicit null and panic safety.',
        ],
      },
    ],
  },
  {
    id: 'rust-m12-l1-staff-embedded-robotics-hpc',
    moduleId: 'rust-m12-staff-embedded-robotics-hpc',
    track: 'rust',
    number: 12,
    title: 'Staff Rust: #![no_std], RTIC/Embassy, Zero-Copy & HPC',
    summary:
      'Bare-metal #![no_std] firmware, ownership-safe DMA, RTIC vs Embassy, zero-copy SPSC rings, SoA/SIMD, and leading Rust adoption in C++ orgs.',
    minutes: 50,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'Safety without an operating system',
        body: `In \`#![no_std]\`, there is no OS, no heap allocator, and no \`println!\`. Yet Rust's borrow checker, zero-cost generics, and type-state pattern still run at compile time—turning hardware pin conflicts and DMA use-after-free bugs into compiler errors.`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'RTIC, Embassy, and peripheral ownership',
        body: `- **PACs & \`embedded-hal\`:** Peripheral Access Crates wrap MMIO registers; HAL traits let drivers stay portable across STM32, nRF, and RP2040.
- **RTIC:** Hardware-interrupt-driven tasks using Stack Resource Policy (priority ceilings) for deadlock-free sharing.
- **Embassy:** Zero-alloc \`async\`/\`await\` executors with multi-priority interrupt-mode executors for clean I/O state machines.`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Static memory budgets and DMA ownership',
        body: `With \`panic = "abort"\` and no \`alloc\`, every byte of RAM is accounted for in \`.bss\` and \`.data\` at link time. Passing ownership (or \`Pin<&'static mut [u8]>\`) into a DMA \`Transfer\` makes it **impossible** in safe Rust to read or drop the buffer before the hardware finishes.`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Type-state GPIO & DMA transfer pattern',
        body: `\`\`\`rust
#![no_std]

pub struct DmaBuffer<const N: usize>([u8; N]);

pub struct ActiveTransfer<const N: usize> {
    buf: DmaBuffer<N>,
}

impl<const N: usize> ActiveTransfer<N> {
    pub fn wait(self) -> DmaBuffer<N> {
        // Poll hardware completion flag, then return buffer ownership:
        self.buf
    }
}
\`\`\``,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'Staff-level Embedded, Robotics & HPC questions',
        body: `- **How does Rust help HPC?** \`noalias\` on \`&mut [f32]\` unlocks LLVM SIMD auto-vectorization; \`rayon\` provides work-stealing data parallelism without data races; SoA layouts maximize cache-line density.
- **How do you adopt Rust in a legacy C++ robotics stack?** Start with isolated parsers, codecs, or safety-critical nodes behind \`cxx\`, never big-bang rewrites.`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Production readiness checklist',
        body: `Before shipping \`#![no_std]\` or robotics Rust to hardware: audit \`size\` / \`cargo-bloat\` for flash/RAM budgets, verify \`panic-halt\`/\`defmt\` logging, test FFI boundaries under ASan/Miri, and profile p99.99 control-loop jitter on target hardware.`,
      },
    ],
    exercises: [
      {
        title: 'Staff Rust systems',
        items: [
          'Design a `#![no_std]` SPSC ring buffer using `MaybeUninit` and `CachePadded<AtomicUsize>`.',
          'Outline a 90-day RFC for introducing Rust via `cxx` into an existing C++20/CMake robotics codebase.',
        ],
      },
    ],
  },
  {
    id: 'rust-m5-l1-advanced-type-system',
    moduleId: 'rust-m5-advanced-type-system',
    track: 'rust',
    number: 5,
    title: 'Advanced Type System: GATs, HRTBs, Variance, PhantomData, Coherence, and Typestate',
    summary: 'A six-level deep dive into Rust type-system mechanics: GAT lending iterators, higher-ranked trait bounds, variance and PhantomData, coherence/orphan rules, typestate with ZSTs, and dyn Trait layout.',
    minutes: 45,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'Lifetimes, types, and promises the compiler can check',
        body: `A lifetime is an interval on a timeline: \`'long\` outlives \`'short\` when its interval contains \`'short\`. Rust uses those intervals to prove that no reference points to a dropped value. A **generic** function works for many types; a **trait bound** states what operations are allowed; an **associated type** names a type that each implementation chooses (like \`Iterator::Item\`).

Think of advanced type-system features as stronger contracts:

- A **GAT** is an associated type that depends on a lifetime or generic parameter, so an iterator can lend a borrow of itself for one call.
- An **HRTB** says a closure works for *every* lifetime, not just one lifetime picked by the caller.
- **Variance** says whether a longer lifetime or a more general type can be used where a shorter/more specific one is expected.
- **PhantomData** records a relationship in the type without storing a value, telling the compiler how to check variance and dropping.
- **Typestate** puts protocol state in the type, so invalid actions fail to compile.`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'GATs, HRTBs, variance, coherence, and typestate in practice',
        body: `## GATs: lending abstractions

\`Iterator::Item\` is fixed for the whole iterator, so \`next(&mut self)\` cannot return a reference tied to that one borrow by default. A GAT parameterizes the associated type by a lifetime:

\`\`\`rust
trait LendingIterator {
    type Item<'a> where Self: 'a;
    fn next(&mut self) -> Option<Self::Item<'_>>;
}
\`\`\`

This powers lending iterators, pointer families, and streaming traits. The cost is more complex inference and less compatibility with standard \`for\` loops and adapters.

## HRTBs: for every lifetime

\`for<'a> Fn(&'a str) -> &'a str\` means the callable accepts any lifetime and returns a reference tied to that input. A plain \`fn f<'a, F: Fn(&'a str) -> &'a str>(f: F)\` only works for one caller-chosen lifetime, so it cannot be called with ephemeral borrows created inside \`f\`. Elided \`Fn(&str) -> &str\` bounds often imply an HRTB, but explicit \`for<'a>\` clarifies relationships across inputs and outputs.

## Variance and PhantomData

Subtyping for lifetimes follows \`'long: 'short\`:

- \`&'a T\` is **covariant** in \`'a\` and in \`T\`: a longer-lived shared reference fits where a shorter one is expected.
- \`&mut T\` is covariant in \`'a\` but **invariant** in \`T\`: shortening the pointee type's lifetime would let safe code write a short-lived value and later read it as long-lived.
- \`fn(T) -> U\` is **contravariant** in \`T\` and covariant in \`U\`: a function accepting a shorter-lived argument can handle any longer-lived input.
- \`Cell<T>\`, \`RefCell<T>\`, and \`UnsafeCell<T>\` are invariant in \`T\` because interior mutation can write values through shared references.

\`PhantomData<T>\` acts as if the type owns a \`T\` (covariant, participates in drop-check). \`PhantomData<&'a mut T>\` marks an invariant \`T\`; \`PhantomData<fn(T)>\` is contravariant without implying ownership; \`PhantomData<fn() -> T>\` is covariant without ownership.

## Coherence, orphan rule, and newtypes

Coherence guarantees one unambiguous impl per trait/type pair. The **orphan rule** allows \`impl Trait for Type\` only when the trait or the type is local (modulo generic coverage rules). You cannot write \`impl Display for Vec<u8>\` in a downstream crate because both \`Display\` and \`Vec\` are foreign. A local newtype wrapper (\`struct Wrapper(Vec<u8>)\`) gives you a local type and zero runtime cost with \`#[repr(transparent)]\`. Public blanket impls are semver-sensitive because they block downstream concrete impls.

## Typestate and ZSTs

Encode state in a type parameter (\`Connection<Connected>\`) and implement methods only for valid states. Marker types such as \`struct Connected;\` are zero-sized (ZSTs), so state checks disappear at runtime.

\`\`\`rust
use std::marker::PhantomData;
struct Closed; struct Open;
struct Connection<S> { fd: i32, _state: PhantomData<S> }
impl Connection<Closed> {
    fn open(self) -> Connection<Open> { Connection { fd: self.fd, _state: PhantomData } }
}
impl Connection<Open> {
    fn write(&self, _bytes: &[u8]) {}
}
\`\`\`

## dyn Trait and object safety

\`&dyn Trait\`, \`Box<dyn Trait>\`, and \`Arc<dyn Trait>\` are **fat pointers**: one word points to the concrete value, one word points to a vtable containing drop/size/align and method pointers. A trait is dyn-compatible (object-safe) only if dispatchable methods avoid generics, \`Self\` by value, and unspecified associated types; \`where Self: Sized\` methods are excluded from the vtable. Use \`dyn Trait\` for open sets and heterogenous collections; \`enum_dispatch\` or generics can avoid vtable indirection for closed hot-path sets.`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Subtyping lattices, universal quantification, and erasure cost models',
        body: `## Subtyping as a partial order

Write \`A <: B\` when a value of type \`A\` can be used where \`B\` is expected. Lifetimes are ordered by outliving: \`'static <: 'long <: 'short\`. Reference constructors transform this order depending on whether they read, write, or consume:

- Covariant \`F\`: \`A <: B\` implies \`F<A> <: F<B>\`.
- Contravariant \`F\`: \`A <: B\` implies \`F<B> <: F<A>\`.
- Invariant \`F\`: neither direction holds unless \`A\` and \`B\` are identical.

Function types mix both: \`fn(A) -> B\` is contravariant in \`A\` because a function that accepts *any* \`A\` can serve where a more specific input is supplied, and covariant in \`B\` because callers rely on the return type. Mutable references combine covariance in the lifetime with invariance in the referent due to both read and write capabilities. Interior mutability forces invariance because a shared handle can produce \`&mut T\`.

## HRTBs as universal quantification

A bound \`for<'a> F: Trait<&'a T>\` is the type-level statement \`∀'a. F: Trait<&'a T>\`. A function \`fn f<'a, F: Trait<&'a T>>(x: F)\` is instead \`∀F. ∃'a\` chosen by the caller—much weaker. Higher-ranked subtyping lets a closure that works for all lifetimes coerce to any particular instantiation, which is why closures implementing \`for<'a> Fn(&'a str) -> &'a str\` can be passed to functions that borrow local data.

## GATs as type-level functions

A GAT is a type constructor inside a trait: \`type Item<'a>: Trait\` maps a lifetime to a type, subject to well-formedness (\`where Self: 'a\`). Standard \`Iterator\` uses a constant type family, which cannot express a result that depends on the borrow of \`self\`; a GAT makes the family explicit. This is the same reason type families appear in Haskell and associated types appear in C++ traits: they keep trait implementations unambiguous without extra type parameters everywhere.

## Coherence as global uniqueness

For any \`(Trait, Type)\` pair, the compiler must prove at most one impl exists. Coherence is a global uniqueness constraint over the crate graph, enforced locally by the orphan rule. This is a modularity trade-off: it prevents downstream crates from introducing conflicting impls and enables parallel compilation, at the cost of needing newtypes.

## Dynamic dispatch layout and cost

A fat pointer has size \`2 * sizeof::<usize>()\` on 64-bit targets: \`(data_ptr, vtable_ptr)\`. Each vtable call is an indirect branch through a table entry, blocking inlining and forcing the concrete type to be indirectly addressed; the vtable itself is static rodata. Monomorphized generics duplicate code per type (\`k\` instantiations) but allow inlining and constant propagation. Typestate checks are erased completely because ZST markers occupy zero bytes and branches are resolved during type checking.`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Lending iterator, HRTB helper, and typestate protocol',
        body: `## A lending iterator with GATs

\`\`\`rust
trait LendingIterator {
    type Item<'a> where Self: 'a;
    fn next(&mut self) -> Option<Self::Item<'_>>;
}

struct ChunksMut<'a, T> { data: &'a mut [T], n: usize }

impl<'a, T> LendingIterator for ChunksMut<'a, T> {
    type Item<'b> = &'b mut [T] where Self: 'b;
    fn next(&mut self) -> Option<Self::Item<'_>> {
        if self.data.is_empty() { return None; }
        let take = self.n.min(self.data.len());
        let rest = std::mem::take(&mut self.data);
        let (head, tail) = rest.split_at_mut(take);
        self.data = tail;
        Some(head)
    }
}
\`\`\`

The item borrows from \`self\` for just that call, so you process each chunk before calling \`next\` again rather than collecting items into a \`Vec\`.

## HRTB closure

\`\`\`rust
fn map_local<F>(input: &str, f: F) -> String
where
    F: for<'a> Fn(&'a str) -> &'a str,
{
    let owned = String::from(input);
    f(&owned).to_owned()
}
\`\`\`

Using \`for<'a>\` lets \`f\` accept a borrow of \`owned\` whose lifetime is local to \`map_local\`; a single caller-chosen lifetime could not name that local borrow.

## Typestate protocol

\`\`\`rust
struct Idle;
struct Running;
struct Job<S> { id: u64, _state: std::marker::PhantomData<S> }

impl Job<Idle> {
    fn start(self) -> Job<Running> {
        Job { id: self.id, _state: std::marker::PhantomData }
    }
}
impl Job<Running> {
    fn poll(&self) -> bool { true }
    fn stop(self) -> Job<Idle> {
        Job { id: self.id, _state: std::marker::PhantomData }
    }
}
\`\`\`

Calling \`poll\` on a \`Job<Idle>\` is a compile error, not a runtime error. The \`PhantomData\` markers add no bytes to the struct.

## Variance check

\`\`\`rust
use std::marker::PhantomData;
struct Invariant<T> { _marker: PhantomData<fn(T) -> T> } // both covariant and contravariant -> invariant
\`\`\`

Use \`trybuild\` compile-fail tests to lock in variance and typestate guarantees so future refactors cannot weaken them silently.`,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'Staff-level questions and crisp answers',
        body: `- **Why can't \`Iterator\` lend items?** \`Item\` is a single type independent of the \`next\` borrow; returning \`&mut\` into \`self\` needs a type parameterized by the borrow lifetime, which is what a GAT provides. Standard \`Iterator\` works best with owned or externally-borrowed items.
- **Why do closures need HRTBs?** The closure must accept any ephemeral lifetime the caller supplies, not a lifetime chosen at the call site. \`for<'a> Fn(&'a str) -> &'a str\` is universal quantification; a named lifetime in a \`where\` clause is a single caller-chosen instantiation.
- **Why is \`&mut T\` invariant in \`T\`?** Covariance would let code store a shorter-lived value through \`&mut &'long T\` read as \`&'short T\`, then observe the short-lived reference where a longer lifetime is required—a dangling-reference soundness hole. \`Cell<T>\` is invariant for the same write-through-shared-reference reason.
- **What does \`PhantomData<T>\` do?** It tells the compiler the type logically owns a \`T\`, setting variance, drop-check behavior, and auto-trait inference without storing a value. Choose \`PhantomData<fn(T)>\` for contravariance without ownership and \`PhantomData<&'a mut T>\` to force invariance.
- **Why the orphan rule?** Coherence must be globally verifiable and future-proof: if downstream crates could impl foreign traits for foreign types, two crates could add overlapping impls and break each other. Newtypes make the type local with zero runtime overhead.
- **dyn Trait vs enum_dispatch:** \`dyn Trait\` is a two-word fat pointer with vtable indirection, supporting open sets and separate compilation. \`enum_dispatch\`/enums match on a closed set, avoid vtable calls and heap allocations, and let the compiler inline, at the cost of requiring all variants in one enum.
- **Typestate trade-off:** invalid transitions become compile errors with zero runtime storage for ZST states, but fallible/dynamic transitions need error types or runtime enums, and state combinatorics can bloat generic code.`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Using advanced types without making APIs unmaintainable',
        body: `In production Rust—embedded HALs, async runtimes, serialization frameworks, and zero-copy parsers—advanced type features pay off when they eliminate invalid states or allocations:

- **Embedded/DMA:** typestate markers separate pin configuration, DMA active transfers, and buffer ownership so hardware misuse cannot compile; zero-sized states keep footprint minimal.
- **Serialization/parsers:** GAT-based lending iterators and HRTB bounds power zero-copy decoding and visitor patterns without collecting intermediate allocations.
- **API design:** prefer simple \`Iterator\` and concrete types until borrowing/state/extension needs justify GATs, HRTBs, or typestates. Seal marker traits, keep state types private where possible, document variance contracts, and add \`trybuild\` compile-fail tests. Avoid public blanket impls and unstable \`specialization\`; version public traits carefully. Check object safety before exposing \`dyn Trait\` in public APIs, and profile whether vtable dispatch or \`Box<dyn Trait>\` allocations matter on hot paths before introducing \`enum_dispatch\`.`,
      },
    ],
    exercises: [
      {
        title: 'Deep-dive practice',
        items: [
          'Implement a lending iterator with GATs and explain why `Vec` cannot collect its items while it stays borrowed.',
          "Write a higher-ranked helper `for<'a> Fn(&'a str) -> &'a str` and explain why an explicit lifetime parameter fails.",
          'Model a socket or DMA protocol with typestate markers, `PhantomData`, and compile-fail tests for invalid transitions.',
        ],
      },
    ],
  },
  {
    id: 'cpp-m9-l1-os-virtual-memory-abi',
    moduleId: 'cpp-m9-systems-programming',
    track: 'cpp',
    number: 9,
    title: 'Virtual Memory, Page Tables, TLB, Linux I/O, ELF/ABI, and Allocator Internals',
    summary: 'A six-level tour of Linux systems internals: virtual address translation, page faults and COW mmap, huge pages and TLB shootdowns, epoll vs io_uring, ELF linking/PLT/GOT/visibility/ODR, and allocator fragmentation.',
    minutes: 50,
    sections: [
      {
        id: 'level-1-intuition',
        label: 'Level 1 · Foundation',
        title: 'Virtual addresses, page tables, and the shipping manifest of a binary',
        body: `A process never touches physical RAM directly. It uses **virtual addresses**; the CPU's memory-management unit (MMU) translates each virtual page to a physical frame using **page tables**, with a small **TLB** caching recent translations so most accesses avoid the page-table walk.

A program's first touch of a page can trigger a **page fault**: the kernel makes the mapping valid and backs it with a physical page (minor) or reads it from storage (major). \`mmap\` maps files or anonymous memory lazily, and \`MAP_PRIVATE\` uses copy-on-write so reads share pages until a write copies.

On Linux, programs ask the kernel for services with syscalls. \`epoll\` reports which file descriptors are ready; \`io_uring\` submits operations and later reports completions. A compiled binary is an **ELF** file whose code and data are linked statically or dynamically; shared libraries make calls through PLT/GOT indirection, and ABI/ODR consistency keeps separately compiled pieces from corrupting each other.`,
      },
      {
        id: 'level-2-professional',
        label: 'Level 2 · Professional engineering',
        title: 'Memory translation, I/O models, ELF linking, and allocator behavior',
        body: `## Virtual memory and page faults

- Pages are typically 4 KiB on x86_64 (16/64 KiB possible on ARM64); page tables are multi-level radix trees. A page-table entry stores the physical frame plus permission bits (present, user, writable, NX).
- **Minor fault:** page is resident/zero/page-cache or needs COW/PTE setup; no disk I/O. **Major fault:** data must be fetched from backing storage. Major faults dominate cold-start latency; minor faults still trap to the kernel and cost time. RSS measures resident physical pages; VSZ measures virtual address space.
- \`mmap\` modes: \`MAP_PRIVATE\` (COW copy on write; file mappings share page cache until written) vs \`MAP_SHARED\` (writes visible to file/other mappings; use \`msync\`). \`fork()\` uses COW for writable pages. Truncating a mapped file can deliver \`SIGBUS\`.
- **Huge pages:** 2 MiB (or 1 GiB) pages cover far more memory per TLB entry and remove a page-table level. Transparent Huge Pages (\`madvise(MADV_HUGEPAGE)\`) are best-effort; \`MAP_HUGETLB\`/hugetlbfs reservations are explicit and deterministic. Costs include internal fragmentation and compaction/zeroing latency.
- **TLB shootdown:** when one CPU changes a page-table mapping, other CPUs may hold stale TLB entries; the kernel sends IPIs to invalidate them. Frequent \`munmap\`/\`mprotect\`/migration in multi-threaded programs increases shootdown cost.

## Linux I/O: epoll vs io_uring

\`epoll\` is readiness-based: it tells you an FD can read/write without blocking, and you still issue syscalls per operation; it does not provide async disk file I/O. \`io_uring\` is completion-based: submissions and completions travel through shared ring buffers, batching operations and supporting async files, sockets, timeouts, and zero-copy registered buffers. \`io_uring\` requires careful buffer lifetime management until completion and may be restricted by seccomp in containers.

## ELF, linking, and ABI

- **Static linking** copies objects into the executable: no runtime loader/PLT indirection, but larger binaries and relink-to-update. **Dynamic linking** maps shared objects at runtime through the dynamic loader; external calls go via **PLT** stubs and **GOT** slots (lazy or eager binding).
- \`-fvisibility=hidden\` plus explicit default-visibility exports shrinks dynamic symbol tables, speeds loading, avoids symbol interposition, and enables internal-call optimization; common in shared libraries.
- **ODR** requires identical definitions of inline functions/templates/types across the program. Separate DSOs built with different flags, standard libraries, or \`_GLIBCXX_USE_CXX11_ABI\` settings can violate ODR/ABI and produce UB. Keep shared-library boundaries C-ABI/opaque handles or ensure identical toolchains; use version scripts and ABI checkers.

## Allocators

General-purpose allocators (\`jemalloc\`, \`tcmalloc\`, \`mimalloc\`) use thread-local caches, size classes, and slab/arena runs to cut lock contention. **Internal fragmentation** is unused space inside a rounded-up allocation; **external fragmentation** is free memory scattered so a larger contiguous request cannot be satisfied. Arena/bump allocators (e.g. \`std::pmr::monotonic_buffer_resource\`) are fast for request-scoped data but free everything at once; pools/slabs suit fixed-size objects. Measure with \`jemalloc\` stats, \`mallinfo2\`, \`heaptrack\`, DHAT, RSS tracking, and tail-latency benchmarks.`,
      },
      {
        id: 'level-3-foundations',
        label: 'Level 3 · Math and CS foundations',
        title: 'Quantifying translation reach, page-table sparsity, and fragmentation',
        body: `## TLB reach and page-table depth

If a TLB has \`N\` entries and pages are \`S\` bytes, its reach is \`N × S\`. Doubling page size to 2 MiB increases reach by 512× (relative to 4 KiB) and removes 9 low-order index bits from the page-table walk on x86_64. A 64-entry L1 dTLB covers only 256 KiB with 4 KiB pages versus 128 MiB with 2 MiB pages.

Multi-level page tables are sparse radix trees: only populated regions allocate lower-level tables. A 48-bit x86_64 virtual address with 4 KiB pages uses 12 offset bits and four 9-bit levels (plus 5-level paging extends address space). Walking a deeper tree costs multiple memory accesses, partially cached by page-walk caches and the TLB.

## Fault probability and memory layout

First-touch faults scale with the number of distinct pages touched, not bytes logically requested. Allocating 1 GiB lazily and touching one byte per 4 KiB page causes 262,144 minor faults; sequential writes in page-sized strides still fault each page once. Prefaulting (\`MAP_POPULATE\`), huge pages, reuse pools, and \`madvise\` change fault counts at the cost of memory RSS and latency trade-offs.

## Shootdown complexity

Invalidating a PTE on a system with \`C\` CPUs may require up to \`C − 1\` IPIs; a workload doing \`M\` mapping changes per second can generate \`O(M × C)\` cross-CPU interrupts. Batched range flushes/PCID and minimizing mapping churn reduce this overhead. This is why per-thread arenas/pools that avoid \`mmap\`/\`munmap\` often scale better than constantly mapping buffers.

## ELF indirection and allocation fragmentation

A PLT/GOT call adds one/two extra memory indirections and an indirect branch until the GOT slot is resolved (lazy binding patches it on first call). Interposition can prevent inlining/binding internal calls. Internal fragmentation for a size class \`c\` and request \`r\` is \`c − r\` (plus alignment padding); external fragmentation is the fraction of free memory in holes too small for the requested size, often estimated by free-list/bin histograms or by comparing live bytes to RSS and page counts.`,
      },
      {
        id: 'level-4-coding',
        label: 'Level 4 · Practical coding',
        title: 'Linux memory mapping, I/O, ELF inspection, and allocator tools',
        body: `## Mapping memory and hints

\`\`\`cpp
#include <sys/mman.h>
#include <unistd.h>

void* region = mmap(nullptr, len, PROT_READ | PROT_WRITE,
                    MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
if (region == MAP_FAILED) { /* handle errno */ }

// Prefault or hint huge pages; touch pages before a latency-critical phase:
madvise(region, len, MADV_HUGEPAGE);
volatile char* p = static_cast<volatile char*>(region);
for (std::size_t off = 0; off < len; off += 4096) p[off] = 0;
// Equivalent for files: open + mmap(..., MAP_PRIVATE, fd, 0), check SIGBUS risks
\`\`\`

## Readiness vs completion I/O

\`\`\`cpp
// epoll sketch: register fd, loop epoll_wait, then read/write on ready fds.
// io_uring sketch: prepare SQE (read/write/accept), io_uring_submit,
// reap CQEs, and keep buffers alive until completion.
\`\`\`

## Inspecting ELF and symbols

\`\`\`bash
readelf -h -d -s -r ./app        # headers, dynamic section, symbols, relocations
nm -D libfoo.so | head           # dynamic symbols (exports/imports)
objdump -d ./app | grep -A6 '<puts@plt>'
LD_DEBUG=bindings ./app          # observe dynamic symbol resolution
perf stat -e minor-faults,major-faults,dTLB-load-misses ./app
\`\`\`

## Sharing a C++ API safely across DSOs

\`\`\`cpp
// Export only the C ABI surface; hide internal symbols by default.
extern "C" __attribute__((visibility("default")))
int bridgelab_process(const Config* cfg, Result* out);
// Build: g++ -fPIC -fvisibility=hidden -shared -Wl,-z,relro,-z,now
\`\`\`

## Allocator experiment

\`\`\`cpp
std::pmr::monotonic_buffer_resource arena(1 << 20);
std::pmr::vector<int> v(&arena); // bump allocations, free all at once

// Compare with default allocator; use mallinfo2 / jemalloc stats / heaptrack
// and measure peak RSS, fragmentation ratio, p99 latency, and allocation count.
\`\`\``,
      },
      {
        id: 'level-5-interview',
        label: 'Level 5 · Interview preparation',
        title: 'Staff-level systems questions and trade-offs',
        body: `- **Walk through a virtual memory access.** Virtual page number indexes multi-level page tables; TLB caches the translation; a TLB miss triggers a hardware walk; a non-present PTE traps to the kernel. Minor fault resolves zero/COW/page-cache without I/O; major fault reads backing storage. RSS counts resident pages, VSZ counts the virtual range.
- **When do huge pages help, and what is the catch?** Large sequential/random working sets and databases/HPC arrays benefit from reduced TLB misses/page-table walks. The catch is 2 MiB internal fragmentation, compaction/zeroing latency, THP variability, and limited hugetlb pools; measure with \`perf stat\` dTLB events.
- **What is a TLB shootdown?** Cross-CPU IPI invalidation after a PTE change on a shared address space. It scales poorly with frequent \`munmap\`/\`mprotect\` churn and high core counts; reuse buffers/pools and batch mapping changes.
- **Static vs dynamic linking?** Static inlines/copies code at link time, self-contained, larger binary, relink to update. Dynamic maps \`.so\` at load, supports independent updates/plugins, but adds loader/PLT/GOT indirection, symbol interposition risk, and ABI/version compatibility requirements.
- **Why \`-fvisibility=hidden\`?** Reduces exported symbols and relocation/load overhead, prevents accidental interposition, and lets the compiler bind internal calls directly. Export only a small \`default\`-visibility API.
- **What is an ODR violation across shared libraries?** Same inline/template/type/vtable defined differently in different DSOs due to flags, stdlib ABI, or definitions; no link error, but layout/vtable/allocator mismatches cause UB. Isolate with C ABI/opaque handles, identical builds, and ABI checks.
- **jemalloc/tcmalloc vs arena/slab?** Thread-local caches/size classes scale general allocation; arenas/bump allocators are fast for scoped lifetimes; slabs/pools fit fixed-size objects. Distinguish internal fragmentation (rounding) from external fragmentation (scattered free pages/holes).
- **epoll vs io_uring?** Readiness vs completion; epoll limits syscall batching and lacks true async disk I/O; io_uring batches via shared rings and supports files+sockets, but has buffer-lifetime and security/container restrictions.`,
      },
      {
        id: 'level-6-real-world',
        label: 'Level 6 · Real-world engineering',
        title: 'Tuning memory and ABI behavior in production Linux services',
        body: `Real systems tune these layers together:

- **Latency-sensitive services:** pre-touch or pool buffers, avoid \`mmap\`/\`munmap\` churn, consider \`mlock\`/huge pages for hot regions, watch NUMA first-touch placement, and track p99/p999 with page-fault/TLB counters. THP is a workload-dependent trade-off, not a default win.
- **HPC/databases:** huge-page-aware allocators and aligned buffers, NUMA-aware affinity, \`perf stat\` TLB misses, and monitoring compaction/reclaim stalls. Verify memory overhead and RSS impact alongside throughput.
- **Allocators:** benchmark \`jemalloc\`/\`tcmalloc\`/\`mimalloc\` and arena/pool designs on representative workloads; monitor RSS vs live bytes, fragmentation, and allocation latency. Be aware allocator choice is process-wide and complicates FFI ownership.
- **Shared-library hygiene:** use \`-fvisibility=hidden\`, version scripts, explicit C-ABI boundaries for long-lived APIs, matching compiler/stdlib ABI flags, and \`readelf\`/\`objdump\`/ABI compliance checks in CI. Avoid passing STL/ownership or exceptions across unstable DSO boundaries. Debug with \`strace\`, \`perf\`, \`LD_DEBUG\`, \`heaptrack\`, ASan/TSan, and sanitizer builds to correlate kernel faults and loader behavior with application code.`,
      },
    ],
    exercises: [
      {
        title: 'Deep-dive practice',
        items: [
          'Measure minor/major page faults and TLB misses for a large allocation with and without `madvise(MADV_HUGEPAGE)` or prefaulting.',
          'Inspect a shared library with `readelf`/`nm`/`objdump`, hide internal symbols, and explain PLT/GOT calls.',
          'Benchmark an arena/pool allocator against the default on a mixed-size workload, tracking peak RSS and fragmentation.',
        ],
      },
    ],
  },
];

export const lessonsById = new Map(roadmapLessons.map((lesson) => [lesson.id, lesson]));
