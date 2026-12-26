import type { CodeSample, LearningMode } from '../src/types';

/**
 * Mode-specific answer examples for shared bridge cards.
 *
 * Shared cards appear in both C++ and Rust modes, so each example must match
 * the language of the active mode. Track-specific cards keep their single
 * example in `card-code-examples.ts`.
 */
export const sharedCodeExamples: Record<string, Record<LearningMode, CodeSample>> = {
  'shared-transfer-map': {
    cpp: {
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
    rust: {
      language: 'rust',
      caption: 'Rust ties cleanup to ownership and Drop',
      content: `struct Buffer {
    data: Vec<u8>,
}

impl Drop for Buffer {
    fn drop(&mut self) { /* release owned data */ }
}

fn use_buffer() {
    let b = Buffer { data: vec![0; 64] };
    if !work(&b.data) { return; } // Drop still runs here
}`,
    },
  },
  'shared-source-is-not-the-build': {
    cpp: {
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
    rust: {
      language: 'rust',
      caption: 'Same source, different build inputs',
      content: `fn main() {
    #[cfg(debug_assertions)]
    println!("debug: assertions enabled");

    #[cfg(not(debug_assertions))]
    println!("release: debug assertions compiled out");
}

// cargo build          -> debug profile
// cargo build --release -> release profile`,
    },
  },
  'shared-abi': {
    cpp: {
      language: 'cpp',
      caption: 'extern "C" plus a standard-layout struct defines the boundary',
      content: `struct Point {
    double x;
    double y;
}; // standard-layout: same field order and size on both sides

extern "C" double dist2(const Point* p); // C-compatible symbol name

double run(const Point* p) { return dist2(p); }`,
    },
    rust: {
      language: 'rust',
      caption: 'repr(C) and extern "C" opt into a C-compatible boundary',
      content: `#[repr(C)]
pub struct Point { pub x: f64, pub y: f64 }

#[no_mangle]
pub extern "C" fn dist2(p: Point) -> f64 {
    p.x * p.x + p.y * p.y
}`,
    },
  },
  'shared-views-dangle': {
    cpp: {
      language: 'cpp',
      caption: 'string_view does not keep the string alive',
      content: `std::string_view view;
{
    std::string s = "temporary text";
    view = s;              // non-owning view into s
}
std::cout << view;         // UB: s was destroyed`,
    },
    rust: {
      language: 'rust',
      caption: 'Rust rejects the dangling borrow at compile time',
      content: `fn main() {
    let view: &str;
    {
        let s = String::from("temporary text");
        view = &s; // error[E0597]: s does not live long enough
    }
    println!("{view}");
}`,
    },
  },
  'shared-ownership-cycles': {
    cpp: {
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
    rust: {
      language: 'rust',
      caption: 'Use Weak for back-edges so Rc cycles do not leak',
      content: `use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Node {
    next: RefCell<Option<Rc<Node>>>,
    back: RefCell<Option<Weak<Node>>>, // weak edge does not own
}

fn link(a: &Rc<Node>, b: &Rc<Node>) {
    *a.next.borrow_mut() = Some(Rc::clone(b));
    *b.back.borrow_mut() = Some(Rc::downgrade(a)); // no strong cycle
}`,
    },
  },
  'shared-iterator-invalidation': {
    cpp: {
      language: 'cpp',
      caption: 'push_back can reallocate and invalidate iterators',
      content: `std::vector<int> v{1, 2, 3};
auto it = v.begin();
v.push_back(4);   // may reallocate: it is now invalid
// *it;            // undefined behavior`,
    },
    rust: {
      language: 'rust',
      caption: 'The borrow checker rejects the push while a reference is live',
      content: `fn main() {
    let mut v = vec![1, 2, 3];
    let first = &v[0]; // shared borrow of v
    v.push(4);         // error: cannot borrow v as mutable
    println!("{first}");
}`,
    },
  },
  'shared-nullability': {
    cpp: {
      language: 'cpp',
      caption: 'optional makes absence explicit; references are non-null',
      content: `std::optional<int> maybe_value(bool ok) {
    return ok ? std::optional<int>{42} : std::nullopt;
}

void use(int value); // cannot pass "no value"

auto x = maybe_value(false);
if (x) use(*x);`,
    },
    rust: {
      language: 'rust',
      caption: 'Option makes absence explicit and must be matched',
      content: `fn maybe_value(ok: bool) -> Option<i32> {
    if ok { Some(42) } else { None }
}

fn use_value(value: i32) {}

fn main() {
    if let Some(x) = maybe_value(false) {
        use_value(x);
    }
}`,
    },
  },
  'shared-templates-generics': {
    cpp: {
      language: 'cpp',
      caption: 'C++ checks the template body when instantiated',
      content: `template <typename T>
double total_area(const std::vector<T>& items) {
    double total = 0;
    for (const auto& x : items) total += x.area();
    return total;
}

// The body is checked when instantiated: total_area<Plain>(v)
// fails if Plain has no area().`,
    },
    rust: {
      language: 'rust',
      caption: 'Rust checks the generic body against declared bounds once',
      content: `trait Area { fn area(&self) -> f64; }

fn total<T: Area>(items: &[T]) -> f64 {
    items.iter().map(|x| x.area()).sum()
}

// Rust checks this body once against T: Area and reports errors at the bound.`,
    },
  },
  'shared-compile-time-evaluation': {
    cpp: {
      language: 'cpp',
      caption: 'constexpr is usable at compile time, not always forced there',
      content: `constexpr int square(int x) { return x * x; }

constexpr int n = square(5); // evaluated during compilation
static_assert(n == 25);

int runtime_square(int x) {
    return square(x); // same function may also run at runtime
}

// consteval would require immediate compile-time evaluation.`,
    },
    rust: {
      language: 'rust',
      caption: 'const fn can run at compile time or at runtime',
      content: `const fn square(x: i32) -> i32 { x * x }

const N: i32 = square(5); // evaluated during compilation
const _: () = assert!(N == 25);

fn runtime_square(x: i32) -> i32 {
    square(x) // same function may also run at runtime
}`,
    },
  },
  'shared-macros': {
    cpp: {
      language: 'cpp',
      caption: 'C macros expand textually and can evaluate an argument twice',
      content: `#define SQUARE(x) ((x) * (x))

int i = 2;
int y = SQUARE(i++); // expands to ((i++) * (i++)): double evaluation

// Better abstraction:
template <typename T>
T square(T x) { return x * x; } // argument evaluated once`,
    },
    rust: {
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
  },
  'shared-layout': {
    cpp: {
      language: 'cpp',
      caption: 'Padding depends on alignment and declaration order',
      content: `#include <cstddef>

struct A { char c; int i; }; // likely 8 bytes: 3 bytes padding before i
struct B { int i; char c; }; // likely 8 bytes: 3 bytes tail padding

static_assert(offsetof(A, i) == 4);`,
    },
    rust: {
      language: 'rust',
      caption: 'repr(C) fixes field order with C-compatible padding',
      content: `use std::mem::{offset_of, size_of};

#[repr(C)]
struct C { c: u8, i: u32 } // fixed order, padding before i

struct Default { c: u8, i: u32 } // default repr may reorder fields

const _: () = assert!(offset_of!(C, i) == 4);
fn sizes() -> (usize, usize) { (size_of::<C>(), size_of::<Default>()) }`,
    },
  },
  'shared-allocators': {
    cpp: {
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
    rust: {
      language: 'rust',
      caption: 'One arena owns the storage; allocations are bump offsets',
      content: `struct Arena {
    storage: Vec<u8>,
    used: usize,
}

impl Arena {
    fn alloc(&mut self, size: usize) -> Option<&mut [u8]> {
        let size = (size + 15) & !15;
        if self.used + size > self.storage.len() { return None; }
        let start = self.used;
        self.used += size;
        Some(&mut self.storage[start..start + size])
    }
} // dropping the Arena frees every allocation at once`,
    },
  },
  'shared-zero-cost': {
    cpp: {
      language: 'cpp',
      caption: 'A plain loop can optimize to the same tight loop',
      content: `std::vector<int> v{1, 2, 3, 4};
int sum = 0;
for (int x : v) if (x % 2 == 0) sum += x;

// The compiler often inlines and vectorizes this loop.
// std::function callbacks, virtual calls, or a vector copy can add cost.`,
    },
    rust: {
      language: 'rust',
      caption: 'An iterator chain can optimize to the same loop',
      content: `let v = vec![1, 2, 3, 4];

let sum: i32 = v.iter().filter(|x| *x % 2 == 0).sum();
// Often compiles to a tight loop. Not free in every case:
// collect() allocates, trait objects add indirection, bounds checks may remain.`,
    },
  },
  'shared-data-races': {
    cpp: {
      language: 'cpp',
      caption: 'No data race, still a race condition between lock scopes',
      content: `bool exists = false;
{
    std::lock_guard<std::mutex> lock(mu);
    exists = map.contains(key);
}
if (!exists) {
    std::lock_guard<std::mutex> lock(mu);
    map.insert(key, value); // another thread may insert here between locks
}
// Fix: perform the check and insert under one lock.`,
    },
    rust: {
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
  },
  'shared-coroutines-async': {
    cpp: {
      language: 'cpp',
      caption: 'Calling a C++20 coroutine creates a lazy frame',
      content: `task<Response> fetch() {
    auto data = co_await read_socket(); // suspends; executor decides when to resume
    co_return parse(data);
}

// Calling fetch() creates a lazy coroutine; it does not run or spawn
// a thread until the caller resumes it through an executor.`,
    },
    rust: {
      language: 'rust',
      caption: 'Calling an async fn creates a lazy future',
      content: `async fn add_one(x: u32) -> u32 {
    x + 1
}

// Calling it does not spawn a thread or run the body yet:
let fut = add_one(41);
// An executor polls fut to completion; the scheduler and executor policy
// stay outside the async function itself.`,
    },
  },
  'shared-thread-lifetime': {
    cpp: {
      language: 'cpp',
      caption: 'A joining thread must finish before the borrowed local is destroyed',
      content: `void run() {
    std::vector<int> data{1, 2, 3};
    std::jthread worker([&data] { std::cout << data[0]; });
} // jthread destructor joins before data is destroyed`,
    },
    rust: {
      language: 'rust',
      caption: 'thread::scope joins before locals go away',
      content: `fn main() {
    let data = vec![1, 2, 3];
    std::thread::scope(|s| {
        s.spawn(|| println!("{:?}", data)); // borrows local data
    }); // all scoped threads are joined here: borrow is valid
}`,
    },
  },
  'shared-lockfiles-reproducibility': {
    cpp: {
      language: 'bash',
      caption: 'Pin the toolchain and target too, not just dependency versions',
      content: `cmake -S . -B build \\
  -DCMAKE_TOOLCHAIN_FILE=toolchains/linux-clang-18.cmake \\
  -DCMAKE_BUILD_TYPE=Release
cmake --build build

# The lockfile fixes dependency versions. Reproducibility also needs:
# pinned compiler/linker/sysroot, compile flags, and deterministic inputs.`,
    },
    rust: {
      language: 'bash',
      caption: 'Pin the toolchain and target too, not just crate versions',
      content: `rustup toolchain install 1.80.0
cargo +1.80.0 build --locked

# The lockfile fixes crate resolution. Reproducibility also needs:
# rustup target add <triple>, pinned linker/sysroot, RUSTFLAGS,
# build-script tools, and deterministic generated inputs.`,
    },
  },
  'shared-ffi-boundary': {
    cpp: {
      language: 'cpp',
      caption: 'Match layout, symbol name, and who frees',
      content: `// C++ side must match Rust's #[repr(C)] and extern "C"
struct Buffer { std::uint8_t* ptr; std::size_t len; };
extern "C" void buffer_free(Buffer* buf);

void release(Buffer* buf) {
    if (buf) buffer_free(buf); // Rust frees with the matching allocator
}`,
    },
    rust: {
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
  },
  'shared-cross-compilation': {
    cpp: {
      language: 'bash',
      caption: 'Pick the target sysroot and cross compiler',
      content: `# C++ cross-build: target sysroot and cross compiler
aarch64-linux-gnu-g++ --sysroot=/opt/sysroots/arm64 -std=c++20 main.cpp -o app

# CMake toolchain file sets CMAKE_SYSTEM_NAME, compiler, and sysroot.
# Build tools run on the host; only the output binary is ARM.`,
    },
    rust: {
      language: 'bash',
      caption: 'Pick the target triple and target linker',
      content: `rustup target add aarch64-unknown-linux-gnu
cargo build --target aarch64-unknown-linux-gnu

# .cargo/config.toml
# [target.aarch64-unknown-linux-gnu]
# linker = "aarch64-linux-gnu-gcc"

# Build scripts and proc macros run on the host, not the ARM target.`,
    },
  },
  'shared-review-method': {
    cpp: {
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
    rust: {
      language: 'rust',
      caption: 'Review boundary, ownership, and partial-failure paths',
      content: `struct Connection {
    fd: i32,
    buffer: Vec<u8>,
}

fn send(c: &mut Connection, payload: &str) -> Result<(), Error> {
    if c.fd < 0 { return Err(Error::Closed); }
    c.buffer.extend_from_slice(payload.as_bytes());
    flush(c) // review: borrowing, reallocation, and partial failure after append
}`,
    },
  },
  'shared-release-only-bug': {
    cpp: {
      language: 'cpp',
      caption: 'Debug checks disappear and UB gets optimized in release',
      content: `int bucket(int x) {
    assert(x >= 0); // compiled out with -DNDEBUG
    return x * 2;   // signed overflow is UB; optimizer may assume none
}

// Debug may trap at assert; release can miscompile without any message.`,
    },
    rust: {
      language: 'rust',
      caption: 'Debug assertions and overflow checks disappear in release',
      content: `fn bucket(x: i32) -> i32 {
    debug_assert!(x >= 0); // compiled out in release builds
    x * 2                  // overflow checks also disabled in release by default
}

// Release may wrap where debug panicked: behavior differs by profile.`,
    },
  },
  'shared-compile-time-budget': {
    cpp: {
      language: 'bash',
      caption: 'Measure compile and template costs before restructuring',
      content: `# C++: sample compile time and template instantiation costs
clang++ -ftime-trace -std=c++20 -c src/api.cpp -o api.o

# Then reduce header/template coupling and move non-template code
# out of headers before touching the public API.`,
    },
    rust: {
      language: 'bash',
      caption: 'Measure crate, macro, and monomorphization costs',
      content: `# Rust: per-crate and dependency build timings
cargo build --timings

# Then reduce crate coupling, macro expansion, and monomorphization
# before touching the public API.`,
    },
  },
  'shared-backpressure-design': {
    cpp: {
      language: 'cpp',
      caption: 'Make the full-queue policy explicit',
      content: `enum class PushResult { Accepted, Full, Closed };

PushResult submit(Job job) {
    std::unique_lock lock(mu);
    if (queue.size() >= capacity) {
        // Explicit policy: reject, block with timeout, or apply backpressure.
        return PushResult::Full;
    }
    queue.push(std::move(job));
    not_empty.notify_one();
    return PushResult::Accepted;
}`,
    },
    rust: {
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
  },
  'shared-migration-plan': {
    cpp: {
      language: 'cpp',
      caption: 'Keep the C boundary stable while swapping implementations',
      content: `// Stable C boundary used by all three consumer teams:
extern "C" int analyze(const std::uint8_t* data, std::size_t len, Result* out);

int analyze_dispatch(const std::uint8_t* data, std::size_t len, Result* out) {
    if (use_rust_impl.load()) return rust_analyze(data, len, out);
    return cpp_analyze(data, len, out); // rollback path stays available
}`,
    },
    rust: {
      language: 'rust',
      caption: 'Keep the C ABI stable while Rust replaces C++ behind it',
      content: `#[no_mangle]
pub extern "C" fn analyze(
    data: *const u8,
    len: usize,
    out: *mut Output,
) -> i32 {
    // Keep the C ABI stable while Rust replaces C++ behind it.
    if data.is_null() || out.is_null() { return -1; }
    rust_analyze(data, len, out) // rollback keeps C++ behind the same boundary
}`,
    },
  },
  'shared-behavioral-conflict': {
    cpp: {
      language: 'cpp',
      caption: 'Turn the disagreement into a small measurable experiment',
      content: `// Baseline: shared ownership at every call site
void apply(std::shared_ptr<const Config> cfg);

// Proposal: borrow when the caller keeps the config alive
void apply(const Config& cfg);

// Prototype both, measure call-site churn and hot-path cost,
// then agree on the interface based on evidence.`,
    },
    rust: {
      language: 'rust',
      caption: 'Turn the disagreement into a small measurable experiment',
      content: `// Baseline: shared ownership at every call site
fn apply_shared(cfg: std::sync::Arc<Config>) {}

// Proposal: borrow when the caller keeps the config alive
fn apply_borrowed(cfg: &Config) {}

// Prototype both, measure call-site churn and hot-path cost,
// then agree on the interface based on evidence.`,
    },
  },
  'shared-system-design-queue': {
    cpp: {
      language: 'cpp',
      caption: 'Define queue semantics in the interface before implementation',
      content: `class Queue {
public:
    virtual SubmitResult submit(Job job, std::string_view idem_key) = 0;
    virtual std::optional<Lease> lease(std::string_view worker, Duration timeout) = 0;
    virtual AckResult ack(Lease lease) = 0;
    virtual void nack(Lease lease, Duration retry_in) = 0;
};

// submit is durable/idempotent; lease gives visibility-timeout delivery.`,
    },
    rust: {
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
  },
  'cpp-raii-fix': {
    cpp: {
      language: 'cpp',
      caption: 'The value owns cleanup in both C++ and Rust',
      content: `void f() {
    auto buf = std::make_unique<char[]>(64); // owns allocation
    if (!load(buf.get())) return;            // delete[] runs automatically
}`,
    },
    rust: {
      language: 'rust',
      caption: 'Ownership ties cleanup to the value in both languages',
      content: `fn f() {
    let buf = vec![0u8; 64]; // owns allocation
    if !load(&buf) { return; } // dropped automatically here
}`,
    },
  },
};
