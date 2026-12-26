import type { CodeSample } from '../src/types';

/**
 * Short, illustrative code examples for cards whose question is best anchored
 * by a concrete snippet. Kept in one map so the examples stay small and easy
 * to scan, and applied only when a card does not already define its own code.
 */
export const cardCodeExamples: Record<string, CodeSample> = {
  'shared-transfer-map': {
    language: 'cpp',
    caption: 'C manual cleanup becomes a C++ destructor',
    content: `struct Buffer {
    void* p = std::malloc(64);
    ~Buffer() { std::free(p); }
};

void use() {
    Buffer b;
    if (!work(b.p)) return; // free still runs here
}`,
  },
  'cpp-raii-intro': {
    language: 'cpp',
    caption: 'The resource is released when the object leaves scope',
    content: `class File {
    std::FILE* f_;
public:
    explicit File(const char* path) : f_(std::fopen(path, "r")) {}
    ~File() { if (f_) std::fclose(f_); }
    File(const File&) = delete;
    File& operator=(const File&) = delete;
};`,
  },
  'rust-safety-meaning': {
    language: 'rust',
    caption: 'Safe Rust can panic or leak, but not cause UB',
    content: `fn main() {
    let v = vec![1, 2, 3];
    let n = v.get(10).unwrap_or(&0); // defined fallback, not UB
    std::mem::forget(v);             // leak is safe
    println!("{n}");
}

// Unsafe moves the proof obligation back to the programmer:
// unsafe fn read(p: *const i32) -> i32 { *p } // p must be valid and aligned`,
  },
  'shared-source-is-not-the-build': {
    language: 'cpp',
    caption: 'Same source, different build inputs',
    content: `#include <cstdio>

int main() {
#ifdef NDEBUG
    std::puts("NDEBUG: asserts compiled out");
#else
    std::puts("debug: asserts enabled");
#endif
}

// g++ -std=c++17 -O0 main.cpp -o debug
// g++ -std=c++20 -O2 -DNDEBUG main.cpp -o release`,
  },
  'cpp-odr': {
    language: 'cpp',
    caption: 'inline allows one definition across many translation units',
    content: `// math.hpp
inline int square(int x) { return x * x; }

// a.cpp and b.cpp both do: #include "math.hpp"
// Removing inline defines square in both TUs -> linker error:
// multiple definition of square(int)`,
  },
  'cpp-name-mangling': {
    language: 'cpp',
    caption: 'extern "C" keeps a C-compatible symbol name',
    content: `// widget.cpp
extern "C" int widget_add(int a, int b) {
    return a + b;
}

// nm widget.o shows: widget_add
// Without extern "C": _Z10widget_addii (mangled, ABI-specific)`,
  },
  'rust-crates-modules': {
    language: 'rust',
    caption: 'Modules control paths and visibility',
    content: `mod math {
    pub fn square(x: i32) -> i32 { x * x }
    fn helper() {} // private to math
}

use math::square;

fn main() {
    println!("{}", square(4));
}`,
  },
  'rust-monomorphization': {
    language: 'rust',
    caption: 'One generic function, two specialized instantiations',
    content: `fn id<T>(x: T) -> T { x }

fn main() {
    let a = id(1u32);   // id::<u32>
    let b = id("hi");   // id::<&str>
    println!("{a} {b}");
}`,
  },
  'shared-abi': {
    language: 'rust',
    caption: 'repr(C) and extern "C" opt into a C-compatible boundary',
    content: `#[repr(C)]
pub struct Point { pub x: f64, pub y: f64 }

#[no_mangle]
pub extern "C" fn dist2(p: Point) -> f64 {
    p.x * p.x + p.y * p.y
}`,
  },
  'cpp-static-init': {
    language: 'cpp',
    caption: 'Cross-TU initialization order is unspecified; use a local static',
    content: `// a.cpp
int a = b + 1; // may read b before b is initialized

// b.cpp
int b = 42;

// Fix: construct on first use (thread-safe since C++11)
const int& get_b() {
    static int b = 42;
    return b;
}`,
  },
  'cpp-value-categories': {
    language: 'cpp',
    caption: 'std::move casts; the move constructor transfers the resource',
    content: `std::string a = "hello";
std::string b = std::move(a); // selects string's move constructor

// a is valid but unspecified: do not assume it is "hello"
a.clear();                    // make it known empty
std::cout << b;               // b owns the old buffer`,
  },
  'rust-move-copy': {
    language: 'rust',
    caption: 'Move invalidates the source; Copy duplicates simple values',
    content: `#[derive(Copy, Clone)]
struct CopyId(u32);

struct Owned(String);

fn take(_: Owned) {}

fn main() {
    let s = Owned(String::from("x"));
    take(s);
    // println!("{s:?}"); // compile error: s was moved

    let id = CopyId(7);
    let id2 = id; // both usable: Copy
    println!("{}", id.0 + id2.0);
}`,
  },
  'rust-borrowing': {
    language: 'rust',
    caption: 'Shared borrows exclude mutation until they end',
    content: `fn main() {
    let mut v = vec![1, 2, 3];
    let first = &v[0]; // shared borrow starts
    // v.push(4);      // error: cannot borrow v as mutable while shared
    println!("{first}");
    v.push(4);         // ok: first is no longer used
}`,
  },
  'shared-views-dangle': {
    language: 'cpp',
    caption: 'string_view does not keep the string alive',
    content: `std::string_view view;
{
    std::string s = "temporary text";
    view = s;              // non-owning view into s
}
std::cout << view;         // UB: s was destroyed

// Rust rejects the equivalent:
// let r: &str = &String::from("temporary text"); // temporary dropped`,
  },
  'cpp-initialization-traps': {
    language: 'cpp',
    caption: 'Default-init versus value-init',
    content: `struct S { int a; int b; };

int x;        // uninitialized
int y{};      // zero
S s1;         // a and b are uninitialized
S s2{};       // a == 0, b == 0

auto* p1 = new S;    // uninitialized
auto* p2 = new S();  // value-initialized`,
  },
  'cpp-rule-of-five': {
    language: 'cpp',
    caption: 'Prefer the Rule of Zero: let a member own the resource',
    content: `struct Buf {
    std::unique_ptr<char[]> p{new char[64]};
    // Destructor, copy, and move are generated correctly from the member.
};

// Rule of Five alternative: a raw owning pointer needs all five operations:
// ~Buf(), copy ctor, copy assign, move ctor, move assign.`,
  },
  'rust-lifetimes': {
    language: 'rust',
    caption: 'The lifetime ties the returned reference to the input',
    content: `fn first_word<'a>(s: &'a str) -> &'a str {
    s.split(' ').next().unwrap_or("")
}

fn bad<'a>() -> &'a str {
    let s = String::from("temporary");
    &s // compile error: s does not live long enough
}`,
  },
  'shared-ownership-cycles': {
    language: 'cpp',
    caption: 'Use weak_ptr for back-edges so the cycle is not owning',
    content: `struct Node {
    std::shared_ptr<Node> next;
    std::weak_ptr<Node> back; // weak edge does not keep parent alive
};

auto a = std::make_shared<Node>();
auto b = std::make_shared<Node>();
a->next = b;
b->back = a;          // no strong cycle
a->next.reset();      // b can now be destroyed`,
  },
  'cpp-virtual-dispatch': {
    language: 'cpp',
    caption: 'Virtual dispatch through a base reference',
    content: `struct Base {
    virtual int id() const { return 0; }
    virtual ~Base() = default;
};
struct Derived : Base {
    int id() const override { return 7; }
};

void show(const Base& b) { std::cout << b.id(); } // prints 7 for Derived
// Base sliced = Derived{}; // slices to Base, prints 0`,
  },
  'rust-trait-objects': {
    language: 'rust',
    caption: 'Generics monomorphize; dyn Trait shares one vtable-based path',
    content: `trait Speak { fn speak(&self) -> &'static str; }
struct Dog;
struct Cat;
impl Speak for Dog { fn speak(&self) -> &'static str { "woof" } }
impl Speak for Cat { fn speak(&self) -> &'static str { "meow" } }

fn call_generic<T: Speak>(x: &T) -> &'static str { x.speak() }
fn call_dynamic(x: &dyn Speak) -> &'static str { x.speak() }

fn main() {
    let pets: Vec<Box<dyn Speak>> = vec![Box::new(Dog), Box::new(Cat)];
    for p in &pets { println!("{}", call_dynamic(p.as_ref())); }
}`,
  },
  'cpp-exception-safety': {
    language: 'cpp',
    caption: 'Copy-and-swap gives a strong guarantee for assignment',
    content: `void assign(const std::string& next) {
    std::string copy = next;     // may throw before state changes
    data_ = std::move(copy);     // noexcept move commits the new value
} // if copy throws, data_ is unchanged`,
  },
  'rust-result-panic': {
    language: 'rust',
    caption: 'Result for recoverable input errors; panic for violated invariants',
    content: `fn parse_age(s: &str) -> Result<u8, std::num::ParseIntError> {
    s.parse::<u8>()
}

fn head(v: &[i32]) -> i32 {
    v[0] // panic is appropriate only if non-empty is an internal invariant
}

fn main() {
    let age = parse_age("42").unwrap_or(0);
    println!("{age} {}", head(&[1, 2, 3]));
}`,
  },
  'cpp-smart-pointer-api': {
    language: 'cpp',
    caption: 'Let the signature say who owns the object',
    content: `void take(std::unique_ptr<Widget> w); // consumes / owns
void use(const Widget& w);             // borrows, never null
void maybe(Widget* w);                 // nullable, non-owning
void share(std::shared_ptr<Widget> w); // shared lifetime needed by design`,
  },
  'rust-enums-inheritance': {
    language: 'rust',
    caption: 'A closed set of variants with exhaustive matching',
    content: `enum Shape {
    Circle { r: f64 },
    Rect { w: f64, h: f64 },
}

fn area(s: &Shape) -> f64 {
    match s {
        Shape::Circle { r } => 3.14159 * r * r,
        Shape::Rect { w, h } => w * h,
    }
}`,
  },
  'shared-iterator-invalidation': {
    language: 'cpp',
    caption: 'push_back can reallocate and invalidate iterators',
    content: `std::vector<int> v{1, 2, 3};
auto it = v.begin();
v.push_back(4);   // may reallocate: it is now invalid
// *it;            // undefined behavior

// Rust rejects the equivalent while the iterator is live:
// let it = v.iter(); v.push(4);`,
  },
  'shared-nullability': {
    language: 'cpp',
    caption: 'optional makes absence explicit; references are non-null',
    content: `std::optional<int> maybe_value(bool ok) {
    return ok ? std::optional<int>{42} : std::nullopt;
}

void use(int value); // cannot pass "no value"

auto x = maybe_value(false);
if (x) use(*x);

// Rust equivalent: Option<i32> with match / if let.`,
  },
  'cpp-operator-overloading': {
    language: 'cpp',
    caption: 'Overload operators only when the meaning is unsurprising',
    content: `struct Vec2 {
    double x, y;
    Vec2 operator+(const Vec2& o) const { return {x + o.x, y + o.y}; }
    bool operator==(const Vec2& o) const = default;
};

Vec2 a{1, 2}, b{3, 4};
Vec2 c = a + b; // reads like arithmetic, allocates nothing surprising`,
  },
  'shared-templates-generics': {
    language: 'rust',
    caption: 'Rust checks the generic body against declared bounds once',
    content: `trait Area { fn area(&self) -> f64; }

fn total<T: Area>(items: &[T]) -> f64 {
    items.iter().map(|x| x.area()).sum()
}

// C++ template bodies are checked when instantiated with a concrete type.
// Rust checks this body once against T: Area and reports errors at the bound.`,
  },
  'cpp-sfinae-concepts': {
    language: 'cpp',
    caption: 'A concept states the requirement directly',
    content: `template <class T>
concept Addable = requires(T a, T b) { a + b; };

template <Addable T>
T sum(T a, T b) { return a + b; }

// sum(std::string{"a"}, "b"); // fails: constraint not satisfied
// Before concepts, libraries used enable_if/SFINAE for similar checks.`,
  },
  'rust-coherence-orphan': {
    language: 'rust',
    caption: 'A local newtype makes a foreign trait implementation legal',
    content: `struct Wrapper(Vec<i32>);

impl std::fmt::Display for Wrapper {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{:?}", self.0)
    }
}

// impl std::fmt::Display for Vec<i32> {} // rejected: trait and type are foreign`,
  },
  'rust-variance-hrtb': {
    language: 'rust',
    caption: 'for<\'a> means the closure works for every caller lifetime',
    content: `fn call<F>(f: F)
where
    F: for<'a> Fn(&'a str) -> &'a str,
{
    let text = String::from("hello");
    let out = f(&text);
    println!("{out}");
}

fn main() {
    call(|s| s); // works for any lifetime chosen by the caller
}`,
  },
  'shared-compile-time-evaluation': {
    language: 'cpp',
    caption: 'constexpr is usable at compile time, not always forced there',
    content: `constexpr int square(int x) { return x * x; }

constexpr int n = square(5); // evaluated during compilation
static_assert(n == 25);

int runtime_square(int x) {
    return square(x); // same function may also run at runtime
}

// consteval would require immediate compile-time evaluation.
// Rust const fn is similar: const items force evaluation, runtime calls exist too.`,
  },
  'shared-macros': {
    language: 'rust',
    caption: 'macro_rules! matches syntax trees; bind once to avoid double evaluation',
    content: `macro_rules! square {
    ($x:expr) => {{
        let v = $x; // evaluate the argument once
        v * v
    }};
}

fn main() {
    let mut i = 2;
    let y = square!(i); // i is evaluated once
    println!("{y} {i}");
}`,
  },
  'rust-unsafe-soundness': {
    language: 'rust',
    caption: 'A sound safe wrapper makes the unsafe precondition impossible to break',
    content: `pub fn first(bytes: &[u8]) -> Option<u8> {
    if bytes.is_empty() {
        return None; // guard before the unsafe operation
    }
    Some(unsafe { *bytes.get_unchecked(0) })
}

// Calling get_unchecked(0) without the guard would be unsound:
// safe callers could pass an empty slice and trigger UB.`,
  },
  'cpp-strict-aliasing': {
    language: 'cpp',
    caption: 'memcpy copies representation bytes legally; reinterpret_cast does not',
    content: `#include <cstdint>
#include <cstring>

float read_bits(std::uint32_t bits) {
    float f;
    std::memcpy(&f, &bits, sizeof f); // legal object-representation copy
    return f;
}

// float f = *reinterpret_cast<float*>(&bits); // strict-aliasing UB`,
  },
  'shared-layout': {
    language: 'cpp',
    caption: 'Padding depends on alignment and declaration order',
    content: `#include <cstddef>

struct A { char c; int i; }; // likely 8 bytes: 3 bytes padding before i
struct B { int i; char c; }; // likely 8 bytes: 3 bytes tail padding

static_assert(offsetof(A, i) == 4);
// Rust default repr may reorder fields; #[repr(C)] fixes C-compatible layout.`,
  },
  'rust-pin': {
    language: 'rust',
    caption: 'Box::pin moves a future to a stable heap address',
    content: `use std::future::Future;
use std::pin::Pin;

fn keep<F>(f: F) -> Pin<Box<F>>
where
    F: Future<Output = i32> + 'static,
{
    Box::pin(f) // address stays fixed once pinned
}`,
  },
  'shared-allocators': {
    language: 'cpp',
    caption: 'An arena allocates many objects and frees them together',
    content: `alignas(16) char arena[4096];
std::size_t used = 0;

void* arena_alloc(std::size_t n) {
    n = (n + 15) & ~std::size_t(15);
    if (used + n > sizeof arena) return nullptr;
    void* p = arena + used;
    used += n;
    return p;
} // free everything at once by resetting used (or ending the scope)`,
  },
  'shared-zero-cost': {
    language: 'rust',
    caption: 'An iterator chain can optimize to the same loop',
    content: `let v = vec![1, 2, 3, 4];

let sum: i32 = v.iter().filter(|x| *x % 2 == 0).sum();
// Often compiles to a tight loop. Not free in every case:
// collect() allocates, trait objects add indirection, bounds checks may remain.`,
  },
  'shared-data-races': {
    language: 'rust',
    caption: 'No data race, still a race condition in check-then-act',
    content: `// Each access is locked, but the lock is released between the two steps.
let exists = {
    let map = state.lock().unwrap();
    map.contains_key(&key)
};
if !exists {
    state.lock().unwrap().insert(key, value); // another thread may insert here
}
// Fix: perform the check and insert under one lock (entry API).`,
  },
  'cpp-memory-ordering': {
    language: 'cpp',
    caption: 'Release publishes prior writes; acquire observes them',
    content: `std::atomic<bool> ready{false};
int data = 0;

void producer() {
    data = 42;
    ready.store(true, std::memory_order_release);
}

void consumer() {
    while (!ready.load(std::memory_order_acquire)) {}
    assert(data == 42); // guaranteed visible
}`,
  },
  'rust-send-sync': {
    language: 'rust',
    caption: 'Send transfers ownership; Sync allows sharing &T',
    content: `use std::cell::RefCell;
use std::rc::Rc;
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let rc = Rc::new(7);
    // thread::spawn(move || println!("{}", rc)); // Rc is !Send

    let shared = Arc::new(RefCell::new(0));
    // another thread using shared.borrow_mut() would race: RefCell is !Sync

    let counter = Arc::new(Mutex::new(0));
    let c = counter.clone();
    thread::spawn(move || *c.lock().unwrap() += 1).join().unwrap();
}`,
  },
  'shared-coroutines-async': {
    language: 'rust',
    caption: 'Calling an async fn creates a lazy future',
    content: `async fn add_one(x: u32) -> u32 {
    x + 1
}

// Calling it does not spawn a thread or run the body yet:
let fut = add_one(41);
// An executor polls fut to completion; C++20 coroutines leave the
// scheduler and executor policy to libraries as well.`,
  },
  'rust-async-pitfalls': {
    language: 'rust',
    caption: 'Drop the std MutexGuard before crossing .await',
    content: `async fn update(state: &std::sync::Mutex<Vec<u8>>) {
    let snapshot = {
        let guard = state.lock().unwrap();
        guard.clone()
    }; // guard is dropped here
    save(&snapshot).await; // future can now be Send
}

// Holding guard across save(...).await makes the future !Send.`,
  },
  'shared-thread-lifetime': {
    language: 'rust',
    caption: 'thread::scope joins before locals go away',
    content: `fn main() {
    let data = vec![1, 2, 3];
    std::thread::scope(|s| {
        s.spawn(|| println!("{:?}", data)); // borrows local data
    }); // all scoped threads are joined here: borrow is valid
}`,
  },
  'cpp-cmake-targets': {
    language: 'cmake',
    caption: 'Usage requirements travel through PUBLIC and PRIVATE',
    content: `add_library(math STATIC math.cpp)
target_include_directories(math PUBLIC include) # consumers get include/
target_compile_features(math PUBLIC cxx_std_20)

add_executable(app main.cpp)
target_link_libraries(app PRIVATE math) # app sees math's PUBLIC requirements`,
  },
  'rust-cargo-features': {
    language: 'toml',
    caption: 'Features should add capabilities, not conflict',
    content: `[features]
default = ["tls-rustls"]
tls-rustls = ["dep:rustls"]
tls-native = ["dep:native-tls"]

[dependencies]
rustls = { version = "0.23", optional = true }
native-tls = { version = "0.2", optional = true }`,
  },
  'cpp-dependency-abi': {
    language: 'cpp',
    caption: 'A stable C API hides C++ ABI differences from consumers',
    content: `// widget.h
#ifdef __cplusplus
extern "C" {
#endif

struct Widget;
struct Widget* widget_new(void);
int widget_run(struct Widget* w);
void widget_free(struct Widget* w);

#ifdef __cplusplus
}
#endif`,
  },
  'shared-lockfiles-reproducibility': {
    language: 'bash',
    caption: 'Pin the toolchain and target too, not just crate versions',
    content: `rustup toolchain install 1.80.0
cargo +1.80.0 build --locked

# The lockfile fixes crate resolution. Reproducibility also needs:
# rustup target add <triple>, pinned linker/sysroot, RUSTFLAGS,
# build-script tools, and deterministic generated inputs.`,
  },
  'shared-ffi-boundary': {
    language: 'rust',
    caption: 'Explicit C layout, ownership, and a matching destructor',
    content: `#[repr(C)]
pub struct Buffer {
    ptr: *mut u8,
    len: usize,
}

#[no_mangle]
pub extern "C" fn buffer_free(buf: *mut Buffer) {
    if !buf.is_null() {
        unsafe { drop(Box::from_raw(buf)); } // allocated with Box
    }
}`,
  },
  'shared-cross-compilation': {
    language: 'bash',
    caption: 'Pick the target triple and target linker',
    content: `rustup target add aarch64-unknown-linux-gnu
cargo build --target aarch64-unknown-linux-gnu

# .cargo/config.toml
# [target.aarch64-unknown-linux-gnu]
# linker = "aarch64-linux-gnu-gcc"

# Build scripts and proc macros run on the host, not the ARM target.`,
  },
  'shared-review-method': {
    language: 'cpp',
    caption: 'Review boundary, ownership, and partial-failure paths',
    content: `struct Connection { int fd; std::vector<char> buffer; };

Result send(Connection& c, std::string_view payload) {
    if (c.fd < 0) return Error::Closed;
    // Who owns payload? Can buffer reallocate while a view is live?
    // What happens if flush fails after partial append?
    c.buffer.insert(c.buffer.end(), payload.begin(), payload.end());
    return flush(c);
}`,
  },
  'cpp-moved-from-state': {
    language: 'cpp',
    caption: 'Moved-from is valid but unspecified; reset before reading',
    content: `std::string s = "hello";
std::string t = std::move(s); // t owns the old buffer

// Do not rely on s's value here; it is valid but unspecified.
s.clear();                    // make it known empty
s = "new value";              // or assign a fresh value
std::cout << t;               // still "hello"`,
  },
  'shared-release-only-bug': {
    language: 'cpp',
    caption: 'Debug checks disappear and UB gets optimized in release',
    content: `int bucket(int x) {
    assert(x >= 0); // compiled out with -DNDEBUG
    return x * 2;   // signed overflow is UB; optimizer may assume none
}

// Debug may trap at assert; release can miscompile without any message.`,
  },
  'rust-arc-mutex-design': {
    language: 'rust',
    caption: 'Shared ownership plus a short exclusive lock scope',
    content: `use std::sync::{Arc, Mutex};

let counter = Arc::new(Mutex::new(0));
let mut handles = Vec::new();
for _ in 0..4 {
    let c = Arc::clone(&counter);
    handles.push(std::thread::spawn(move || {
        *c.lock().unwrap() += 1;
    }));
}
for h in handles { h.join().unwrap(); }`,
  },
  'shared-compile-time-budget': {
    language: 'bash',
    caption: 'Measure frontend, codegen, and link before restructuring',
    content: `# C++: sample compile time and template instantiation costs
clang++ -ftime-trace -std=c++20 -c src/api.cpp -o api.o

# Rust: per-crate and dependency build timings
cargo build --timings

# Then reduce header/crate coupling and move non-generic code
# out of templates/generics before touching the public API.`,
  },
  'shared-backpressure-design': {
    language: 'rust',
    caption: 'Make the full-queue policy explicit',
    content: `use std::sync::mpsc::{sync_channel, TrySendError};

let (tx, rx) = sync_channel(100); // bounded queue

match tx.try_send(job) {
    Ok(()) => metrics.accepted(),
    Err(TrySendError::Full(_job)) => metrics.rejected(), // or retry with timeout
    Err(TrySendError::Disconnected(_)) => return Err(Closed),
}`,
  },
  'shared-migration-plan': {
    language: 'cpp',
    caption: 'Keep the C boundary stable while swapping implementations',
    content: `// Stable C boundary used by all three consumer teams:
extern "C" int analyze(const std::uint8_t* data, std::size_t len, Result* out);

int analyze_dispatch(const std::uint8_t* data, std::size_t len, Result* out) {
    if (use_rust_impl.load()) return rust_analyze(data, len, out);
    return cpp_analyze(data, len, out); // rollback path stays available
}`,
  },
  'shared-behavioral-conflict': {
    language: 'cpp',
    caption: 'Turn the disagreement into a small measurable experiment',
    content: `// Baseline: shared ownership at every call site
void apply(std::shared_ptr<const Config> cfg);

// Proposal: borrow when the caller keeps the config alive
void apply(const Config& cfg);

// Prototype both, measure call-site churn and hot-path cost,
// then agree on the interface based on evidence.`,
  },
  'shared-system-design-queue': {
    language: 'rust',
    caption: 'Define queue semantics in the interface before implementation',
    content: `trait Queue {
    fn submit(&self, job: Job, idem_key: &str) -> Result<JobId, Full>;
    fn lease(&self, worker: &str, timeout: Duration) -> Option<Lease>;
    fn ack(&self, lease: Lease) -> Result<(), Expired>;
    fn nack(&self, lease: Lease, retry_in: Duration);
}

// submit is durable/idempotent; lease gives visibility-timeout delivery.`,
  },
  'rust-staff-api-design': {
    language: 'rust',
    caption: 'Stable public shape: private state, builder, typed errors',
    content: `pub enum ClientError { InvalidConfig, Timeout, Transport }

pub struct Client { /* private fields */ }

impl Client {
    pub fn builder() -> ClientBuilder { ClientBuilder::default() }
    pub async fn get(&self, path: &str) -> Result<Response, ClientError> {
        todo!()
    }
}

#[derive(Default)]
pub struct ClientBuilder { timeout: std::time::Duration }
impl ClientBuilder {
    pub fn timeout(mut self, d: std::time::Duration) -> Self { self.timeout = d; self }
    pub fn build(self) -> Result<Client, ClientError> { todo!() }
}`,
  },
  'cpp-raii-why': {
    language: 'c',
    caption: 'Manual cleanup is easy to miss on an early return',
    content: `char* buf = malloc(64);
if (!buf) return -1;

if (!load(buf)) {
    free(buf); // this branch releases
    return -1;
}

free(buf); // if another path frees earlier: double free
// returning without free: leak`,
  },
  'cpp-raii-fix': {
    language: 'cpp',
    caption: 'The value owns cleanup in both C++ and Rust',
    content: `void f() {
    auto buf = std::make_unique<char[]>(64); // owns allocation
    if (!load(buf.get())) return;            // delete[] runs automatically
}

// Rust:
// let buf = vec![0u8; 64];
// if !load(&buf) { return; } // dropped automatically here`,
  },
  'cpp-raii-unwind': {
    language: 'cpp',
    caption: 'Cleanup runs on return and during exception unwinding',
    content: `struct Guard {
    ~Guard() { std::puts("cleanup"); }
};

void work(bool fail) {
    Guard g;
    if (!fail) return;             // cleanup
    throw std::runtime_error("x"); // cleanup during unwinding
}`,
  },
  'cpp-raii-order': {
    language: 'cpp',
    caption: 'Members are destroyed in reverse declaration order',
    content: `struct Session {
    Logger log;       // constructed first, destroyed last
    Connection conn;  // constructed second, destroyed first
    ~Session() {
        // destructor body runs first, then conn, then log
    }
};`,
  },
  'cpp-raii-rule-of-zero': {
    language: 'cpp',
    caption: 'Resource-owning members generate correct special members',
    content: `class Session {
    std::string name_;
    std::vector<char> buffer_;
public:
    explicit Session(std::string name) : name_(std::move(name)) {}
    // No destructor, copy, or move declared: members handle all of it.
};`,
  },
  'cpp-raii-fallible-cleanup': {
    language: 'cpp',
    caption: 'Explicit close reports errors; destructor is only a backstop',
    content: `class Session {
public:
    Result<void> close() {           // fallible, caller can handle error
        if (closed_) return {};
        auto r = flush();
        if (!r) return r;
        closed_ = true;
        return {};
    }
    ~Session() {
        if (!closed_) flush_best_effort(); // must not throw
    }
};`,
  },
  'rust-ownership': {
    language: 'rust',
    caption: 'Moving invalidates the old binding; the owner frees once',
    content: `fn main() {
    let a = vec![1, 2];
    let b = a; // a is moved into b
    // println!("{a:?}"); // compile error: borrow of moved value

    let c = b.clone(); // explicit copy of the heap data
    drop(b);           // frees b's allocation
    println!("{c:?}"); // c is still valid
}`,
  },
  'rust-drop': {
    language: 'rust',
    caption: 'Drop runs automatically, or early through std::mem::drop',
    content: `struct LogOnDrop(&'static str);
impl Drop for LogOnDrop {
    fn drop(&mut self) { println!("closing {}", self.0); }
}

fn main() {
    let a = LogOnDrop("db");
    let b = LogOnDrop("file");
    drop(a); // explicit early cleanup
    // scope end: b drops here
}`,
  },
  'rust-drop-order': {
    language: 'rust',
    caption: 'Locals drop in reverse order; struct fields drop in declaration order',
    content: `struct Session<G> {
    buffer: Vec<u8>, // dropped first
    guard: G,        // dropped second
}

fn main() {
    let _first = String::from("a");
    let _second = String::from("b");
    // at scope end: _second drops, then _first
}`,
  },
  'rust-drop-panic': {
    language: 'rust',
    caption: 'A panic in Drop during unwinding aborts; avoid fallible cleanup in Drop',
    content: `use std::panic::{catch_unwind, AssertUnwindSafe};

struct Guard;
impl Drop for Guard {
    fn drop(&mut self) {
        // Do not panic or unwrap here: a second panic during unwinding aborts.
    }
}

let result = catch_unwind(AssertUnwindSafe(|| {
    // A panic boundary is not ordinary error handling: state may be inconsistent.
}));
let _ = result;`,
  },
  'rust-graph-ownership-model': {
    language: 'rust',
    caption: 'Arena owns nodes; edges are indices, so cycles are allowed',
    content: `struct Node { children: Vec<usize> }

let mut arena: Vec<Node> = Vec::new();
arena.push(Node { children: vec![1] });
arena.push(Node { children: vec![0] });

// The Vec owns every node. Edges do not own; Box<Node> cannot express
// two parents or a parent<->child cycle without ownership cycles.`,
  },
  'rust-rc-refcell-runtime-checks': {
    language: 'rust',
    caption: 'RefCell turns the borrow check into a runtime panic',
    content: `use std::cell::RefCell;
use std::rc::Rc;

let node = Rc::new(RefCell::new(vec![1, 2]));
let shared = node.borrow();       // shared borrow
// let mut excl = node.borrow_mut(); // panics if shared is still alive
let n = shared.len();
drop(shared);
node.borrow_mut().push(3);        // ok: shared borrow ended
println!("{n}");`,
  },
  'rust-arena-index-graph-design': {
    language: 'rust',
    caption: 'Typed index handles with one arena owner',
    content: `#[derive(Copy, Clone, Eq, PartialEq)]
struct NodeId(usize);

struct Node { children: Vec<NodeId> }
struct Graph { nodes: Vec<Node> }

impl Graph {
    fn add_edge(&mut self, from: NodeId, to: NodeId) {
        self.nodes[from.0].children.push(to); // Graph owns all nodes
    }
}`,
  },
};
