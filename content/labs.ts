import type { Lab } from '../src/types';
import { md } from './format';

export const codeLabs: Lab[] = [
  {
    id: 'lab-cpp-dangling-view',
    phase: 2,
    track: 'cpp',
    kind: 'reading',
    title: 'The view that outlives its string',
    scenario:
      'A helper returns a lightweight view of a label to avoid copying. The program prints garbage or crashes, and sanitizers point at the view.',
    code: {
      language: 'cpp',
      content: `#include <iostream>
#include <string>
#include <string_view>

std::string make_label(int id) {
    return "job-" + std::to_string(id);
}

std::string_view label_view(int id) {
    std::string label = make_label(id);
    return label;
}

int main() {
    std::string_view v = label_view(7);
    std::cout << v << '\\n';
}`,
      caption: 'C++20, no optimization or with ASan',
    },
    prompt:
      'Compiles? What is invalid, at what point, and why can’t the compiler reject it? Propose a fix that keeps the API efficient for callers that already own storage.',
    hints: [
      'What object keeps the characters alive?',
      'When does that object’s lifetime end?',
    ],
    modelAnswer: md(
      '**It compiles.** `label` is a local `std::string`; `std::string_view` stores only a pointer and length. `label_view` returns a view into `label`’s buffer, then `label` is destroyed. `main` then reads through a dangling view, which is undefined behavior. `std::string_view` has no lifetime parameter, so this cannot be rejected statically.',
      '',
      '**Safe API shapes:** return an owning `std::string` when the function creates the text; or accept caller-owned storage (`std::string& out` / an output buffer) and return a view that borrows from it. A `std::string_view` return is appropriate only when the result points into an argument that outlives the call, e.g. `std::string_view trim(std::string_view input)`; even that can be stored past the caller’s buffer.',
      '',
      '**Rust comparison:** returning `&str` from a local `String` is a compile error because the returned borrow would outlive the owner. Returning `String` is the owning equivalent. A view-returning function must tie the output lifetime to an input borrow.',
    ),
    checklist: [
      'Does a returned/stored view borrow from a local, temporary, or mutable owner?',
      'Is the owner still alive and unmodified at every use of the view?',
      'Does the API need to own or can it borrow from a caller?',
    ],
    tags: ['views', 'lifetimes', 'dangling', 'review'],
    minutes: 10,
    references: [
      { label: 'cppreference: basic_string_view', url: 'https://en.cppreference.com/w/cpp/string/basic_string_view' },
    ],
  },
  {
    id: 'lab-rust-refcell-panic',
    phase: 2,
    track: 'rust',
    kind: 'reading',
    title: 'When runtime borrows collide',
    scenario:
      'This safe Rust program compiles cleanly, yet it aborts with a panic before printing the line. Find the conflicting guards and repair it without abandoning runtime checking.',
    code: {
      language: 'rust',
      content: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let state = Rc::new(RefCell::new(vec![1, 2, 3]));

    let first = state.borrow();
    let second = state.borrow_mut();

    println!("{} {:?}", first.len(), second);
}`,
      caption: 'Rust 2021',
    },
    prompt:
      'Does this compile? Which statement panics, why, and is the failure undefined behavior or a defined panic? Rewrite it so the mutation happens safely.',
    hints: [
      'How long does `first` stay alive?',
      'When is the `RefMut` created relative to `first`’s last use?',
    ],
    modelAnswer: md(
      '**It compiles and panics at `borrow_mut()`** with “already borrowed: BorrowMutError.” `RefCell` enforces the shared-XOR-mutable rule at runtime. `first` is a shared guard kept alive because it is used later in the `println!`; requesting a mutable guard while it exists conflicts. This is a controlled panic, not undefined behavior.',
      '',
      '**Fix by shortening the shared borrow**—do not request both guards in the same scope:',
      '',
      '```rust\nlet len = {\n    let first = state.borrow();\n    first.len()\n};\n{\n    let mut second = state.borrow_mut();\n    second.push(4);\n}\nprintln!("{len} {:?}", state.borrow());\n```',
      '',
      '`RefCell` moves the aliasing check from compile time to runtime and is not thread-safe. In single-threaded code, `Rc<RefCell<T>>` is valid when shared ownership and runtime-checked mutation are actually needed. Often restructuring ownership or borrowing with `&mut` removed at compile time is better. `RefCell` guard panics should be treated as a design signal, not something to silence with `try_borrow_mut().unwrap()`.',
    ),
    checklist: [
      'How long does each `Ref`/`RefMut` guard live?',
      'Is runtime interior mutability actually required?',
      'Could a re-entrant call hit the same cell?',
    ],
    tags: ['borrowing', 'interior-mutability', 'panic', 'review'],
    minutes: 10,
    references: [
      { label: 'std::cell::RefCell', url: 'https://doc.rust-lang.org/std/cell/struct.RefCell.html' },
      { label: 'Rust Book: interior mutability', url: 'https://doc.rust-lang.org/book/ch15-05-interior-mutability.html' },
    ],
  },
  {
    id: 'lab-cpp-slicing-dispatch',
    phase: 3,
    track: 'cpp',
    kind: 'reading',
    title: 'The shape that lost its circle',
    scenario:
      'The author expects `print_area` to print the circle’s area. It prints zero instead. Nothing about the call looks obviously wrong.',
    code: {
      language: 'cpp',
      content: `#include <iostream>

struct Shape {
    virtual ~Shape() = default;
    virtual double area() const { return 0.0; }
};

struct Circle : Shape {
    double radius;
    explicit Circle(double r) : radius(r) {}
    double area() const override { return 3.14159 * radius * radius; }
};

void print_area(Shape shape) {
    std::cout << shape.area() << '\\n';
}

int main() {
    Circle c{2.0};
    print_area(c);
}`,
    },
    prompt:
      'What is the dynamic type inside `print_area`, why does the call dispatch to `Shape::area`, and what are two ways to fix it with different costs?',
    hints: [
      'What gets copied when a derived object initializes a base object by value?',
      'Which parameter types preserve dynamic type and avoid a copy?',
    ],
    modelAnswer: md(
      'The parameter `Shape shape` is constructed as a **base-class value**. Initializing it from `Circle` copies only the `Shape` subobject; the `Circle` part (including `radius`) is sliced away. Inside the function the dynamic type is `Shape`, so `shape.area()` calls `Shape::area` and prints `0`. The call compiles because a derived object can initialize a base object by value.',
      '',
      '**Fix for runtime polymorphism:** pass by reference—`void print_area(const Shape& shape)`—or by pointer if null/optional semantics are needed. The object stays a `Circle`, so virtual dispatch calls the override. Passing by value is suitable only for non-polymorphic value types or intentional type erasure done explicitly.',
      '',
      '**Alternative design:** if shapes are a closed set, a `std::variant<Circle, Rectangle, ...>` with `std::visit` avoids vtable dispatch and value slicing but requires editing the visitor/variant when adding a type. To pass polymorphic objects by value, use a smart pointer (`std::unique_ptr<Shape>`) or a type-erased wrapper—not a raw base value.',
    ),
    checklist: [
      'Is a polymorphic type passed/returned/stored by value?',
      'Does the parameter need to preserve dynamic type?',
      'Could an enum or variant replace the hierarchy?',
    ],
    tags: ['dispatch', 'slicing', 'inheritance', 'review'],
    minutes: 9,
    references: [
      { label: 'C++ Core Guidelines: slicing', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-slicing' },
    ],
  },
  {
    id: 'lab-cpp-exception-invariant',
    phase: 3,
    track: 'cpp',
    kind: 'review',
    title: 'Two containers, one broken promise',
    scenario:
      'A registry keeps names in order and an index from name to position. Adding a name updates both. Under memory pressure, allocation in the index can throw.',
    code: {
      language: 'cpp',
      content: `#include <cstddef>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

class Registry {
public:
    void add(std::string name) {
        names_.push_back(std::move(name));
        index_.emplace(names_.back(), names_.size() - 1);
    }

    bool contains(const std::string& name) const {
        auto it = index_.find(name);
        return it != index_.end() &&
               it->second < names_.size() &&
               names_[it->second] == name;
    }

private:
    std::vector<std::string> names_;
    std::unordered_map<std::string, std::size_t> index_;
};`,
    },
    prompt:
      'State the class invariant. Trace the `add` operation when the second container’s allocation throws. What guarantee does `add` currently provide, and how would you restore at least the basic guarantee or the strong guarantee?',
    hints: [
      'What if `push_back` succeeds and `emplace` throws?',
      'Which operations are guaranteed not to throw during rollback?',
    ],
    modelAnswer: md(
      '**Invariant:** for every `(name, position)` in `index_`, `position < names_.size()` and `names_[position] == name`; every entry in `names_` has an index entry, and insertion order is represented by `names_`.',
      '',
      '**Failure trace:** `push_back` may throw before changing the vector (strong guarantee). Once it succeeds, `names_` is longer. `index_.emplace` can throw while allocating/copying/hashing, leaving the new name in `names_` with no index entry. `add` then propagates the exception with a broken invariant: `names_` and `index_` disagree. `contains` would miss existing names at shifted positions too. Under standard container operation guarantees, the pair is not updated atomically, so `add` does not even provide the basic guarantee for the whole object.',
      '',
      '**Repair for the basic/strong guarantee:** stage each fallible step before committing, or roll back the earlier mutation with only non-throwing cleanup. One basic rollback is to catch a failed index insertion, `pop_back()` the name (destruction is noexcept), and rethrow; this restores the old state if the index was unchanged. That rollback is effectively the strong guarantee for this operation. To avoid reasoning about unordered_map’s internal guarantees, build the new state in temporaries and swap/commit, or redesign to a single container (e.g., map keyed by name plus a sequence id if ordering matters) and derive the index from it.',
      '',
      'Adding a `noexcept` move constructor to entries and reserving capacity can reduce exception points, but not all allocations disappear. Review the invariant on every throwing operation and prefer one source of truth.',
    ),
    checklist: [
      'Can the operation fail after modifying only part of the invariant?',
      'Is rollback itself non-throwing?',
      'Could a single container remove the consistency problem?',
    ],
    tags: ['exceptions', 'exception-safety', 'review', 'invariants'],
    minutes: 12,
    references: [
      { label: 'C++ Core Guidelines: exception safety', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-errors' },
      { label: 'cppreference: unordered_map::emplace', url: 'https://en.cppreference.com/w/cpp/container/unordered_map/emplace' },
    ],
  },
  {
    id: 'lab-rust-rc-cycle',
    phase: 3,
    track: 'rust',
    kind: 'reading',
    title: 'Two nodes keeping each other alive',
    scenario:
      'A small graph links two nodes in both directions with `Rc`. The program is safe and produces output, but the nodes are never destroyed when `main` ends.',
    code: {
      language: 'rust',
      content: `use std::cell::RefCell;
use std::rc::Rc;

struct Node {
    name: &'static str,
    next: Option<Rc<RefCell<Node>>>,
}

fn main() {
    let a = Rc::new(RefCell::new(Node { name: "a", next: None }));
    let b = Rc::new(RefCell::new(Node { name: "b", next: Some(a.clone()) }));

    a.borrow_mut().next = Some(b.clone());

    println!("a has {} owners, b has {}", Rc::strong_count(&a), Rc::strong_count(&b));
}`,
    },
    prompt:
      'What are the strong counts after `main`’s final statement? What happens to the nodes when the local `a` and `b` bindings are dropped, and what minimally changes to free them?',
    hints: [
      'Count strong references from locals and `next` fields.',
      'Which edge is a logical back-edge rather than an owning parent edge?',
    ],
    modelAnswer: md(
      'The program prints `a has 2 owners, b has 2`: one strong reference each from the local variables and one from the other node’s `next`. When the locals are dropped, each node still has one incoming strong reference from its peer. Neither strong count reaches zero, so neither `Node` nor its `RefCell` is dropped; the allocation leaks. This is safe Rust—no undefined behavior—but the logical memory is unreachable.',
      '',
      '**Fix:** make the back-edge non-owning with `Weak`. For example, keep `next: Option<Rc<RefCell<Node>>>` for parent→child and store the child’s parent as `Option<Weak<RefCell<Node>>>`. Upgrade with `Weak::upgrade()` when traversal needs the parent; it returns `Option` because the owner may be gone. Avoid storing a strong `Rc` inside a child when the parent already strongly owns the child.',
      '',
      'More generally, draw the ownership graph: strong edges should form a DAG; cycles need a weak edge, arena/index handles, or a different ownership boundary. Ref counting is not a cycle collector.',
    ),
    checklist: [
      'Which edges are strong vs weak?',
      'Can the graph contain cycles?',
      'Does a `Weak` upgrade handle the already-dropped case?',
    ],
    tags: ['ownership', 'cycles', 'weak', 'review'],
    minutes: 10,
    references: [
      { label: 'std::rc::Weak', url: 'https://doc.rust-lang.org/std/rc/struct.Weak.html' },
      { label: 'Rust Book: Rc and RefCell', url: 'https://doc.rust-lang.org/book/ch15-04-rc.html' },
    ],
  },
  {
    id: 'lab-cpp-data-race',
    phase: 6,
    track: 'cpp',
    kind: 'review',
    title: 'Four threads, one counter',
    scenario:
      'A benchmark count is wrong on some runs and occasionally the optimized build crashes. Every worker executes the same increment loop.',
    code: {
      language: 'cpp',
      content: `#include <iostream>
#include <thread>
#include <vector>

int main() {
    int counter = 0;
    std::vector<std::thread> workers;

    for (int i = 0; i < 4; ++i) {
        workers.emplace_back([&] {
            for (int j = 0; j < 100000; ++j) {
                ++counter;
            }
        });
    }

    for (auto& t : workers) {
        t.join();
    }

    std::cout << counter << '\\n';
}`,
    },
    prompt:
      'Classify the defect precisely. Is `join()` enough to make the increments safe? Give the smallest correct fix and explain what ordering guarantee the simplest fix needs.',
    hints: [
      'Does `join()` run before or after the increments?',
      'What operations on the same variable are unsynchronized?',
    ],
    modelAnswer: md(
      'This is a **data race**: four threads read and write the same non-atomic `int` without synchronization. At least one access is a write, the accesses are in different threads, and no happens-before edge orders them. In C++ a data race is undefined behavior, so the lost updates are not the only risk—the optimizer may assume the race does not happen and miscompile.',
      '',
      '`join()` only establishes synchronization between the completed worker and the joining thread after the loop. It does not order the workers against each other while they run.',
      '',
      '**Smallest correct fix:** use `std::atomic<int> counter{0}` and `counter.fetch_add(1, std::memory_order_relaxed)` (or simply `++counter` with its default `seq_cst`). For a single counter, relaxed ordering is sufficient to make each increment atomic and preserve modification order; no other memory is being published through the counter. If multiple related fields must be updated consistently, atomicity of each field is not enough—use a mutex or redesign so a single atomic state encodes the invariant. `volatile int` is not a synchronization tool.',
    ),
    checklist: [
      'Are all conflicting accesses either atomic or ordered by the same lock/protocol?',
      'Does synchronization cover the whole compound invariant, not one field?',
      'Is `volatile` being mistaken for atomic/synchronization?',
    ],
    tags: ['concurrency', 'data-races', 'atomics', 'review'],
    minutes: 10,
    references: [
      { label: 'cppreference: memory model', url: 'https://en.cppreference.com/w/cpp/language/memory_model' },
      { label: 'cppreference: std::atomic', url: 'https://en.cppreference.com/w/cpp/atomic/atomic' },
    ],
  },
  {
    id: 'lab-rust-async-lock',
    phase: 6,
    track: 'rust',
    kind: 'review',
    title: 'The guard that crossed an await',
    scenario:
      'A Tokio service pushes a job under a standard mutex, flushes it asynchronously, then clears it. `spawn` rejects the future as not `Send`; on a current-thread runtime it compiles but other tasks stall while the I/O is pending.',
    code: {
      language: 'rust',
      content: `use std::sync::{Arc, Mutex};

async fn push_and_flush(
    pending: Arc<Mutex<Vec<String>>>,
    job: String,
    sink: &Sink,
) -> Result<(), SinkError> {
    let mut queue = pending.lock().expect("queue poisoned");
    queue.push(job);
    sink.flush(&queue).await?; // suspension point
    queue.clear();
    Ok(())
}`,
      caption: 'Illustrative async code; `Sink` is an async I/O abstraction',
    },
    prompt:
      'Explain the `Send` error, the separate liveness/contention problem, and what happens if the future is dropped at the `await`. Reorder the function so the lock is never held across the suspension point while keeping a sensible invariant.',
    hints: [
      'What state does the future store across `.await`?',
      'Why should a slow network flush not hold a lock?',
      'If the future is cancelled at the await, what is in `pending`?',
    ],
    modelAnswer: md(
      '**Why `Send` fails:** across `.await`, the async state machine stores every live local, including `MutexGuard`. A `std::sync::MutexGuard` is `!Send`; a future containing one across a suspension point is `!Send`, so multi-threaded `tokio::spawn` rejects it. Even without the `Send` error, holding a blocking mutex across I/O blocks other tasks on that worker thread and serializes all access to the queue during a slow flush.',
      '',
      '**Cancellation:** dropping this future at the `await` (e.g., `select!` timeout) runs drops for live locals: the guard releases and the queue keeps the pushed job, but `clear()` never runs. On retry, that job may be sent again. Decide whether the protocol is at-least-once, idempotent, or acknowledged; do not assume cancellation leaves the post-flush state.',
      '',
      '**Reshape the critical section:**',
      '',
      '1. Lock, push the job, and take a snapshot to flush: `let batch: Vec<String> = { let mut q = ...; q.push(job); q.clone() };` (or remove the batch you are about to send). Release the lock before `.await`.',
      '2. Flush the owned snapshot without holding the lock.',
      '3. Reacquire the lock after the await only if you need to acknowledge/remove those exact entries, and make that removal idempotent.',
      '',
      'If the operation truly requires exclusive access for its whole lifetime, use an async-aware mutex (e.g., Tokio’s), but keep critical sections short and still design for cancellation. Never block a runtime worker with synchronous I/O or long CPU loops.',
    ),
    checklist: [
      'Is any `!Send` value (sync guard, `Rc`, raw pointer) live across `.await`?',
      'Is a blocking lock or blocking I/O held on an async worker?',
      'What state is left if the future is cancelled at each await?',
    ],
    tags: ['async', 'concurrency', 'send-sync', 'review'],
    minutes: 12,
    references: [
      { label: 'Tokio: shared state', url: 'https://tokio.rs/tokio/tutorial/shared-state' },
      { label: 'std::sync::Mutex', url: 'https://doc.rust-lang.org/std/sync/struct.Mutex.html' },
    ],
  },
];
