import type { CodeSample } from '../src/types';

/**
 * Short answer examples for track-specific cards (C++ or Rust only).
 *
 * These are attached as `answerCode` and shown after reveal. Cards whose
 * question requires code to read or diagnose keep that snippet in `code`.
 * Shared cards use mode-specific pairs in `shared-code-examples.ts`.
 */
export const cardCodeExamples: Record<string, CodeSample> = {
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
