import type { Card } from '../src/types';
import { md } from './format';

/**
 * Shared-ownership ladder for graph-shaped data.
 *
 * Graph edges are not all ownership edges. This family starts with that
 * modelling problem, shows what `Rc<RefCell<T>>` buys and where its checks
 * move, diagnoses a re-entrant borrow panic, and contrasts shared nodes with
 * an arena of typed handles.
 */
export const sharedGraphCards: Card[] = [
  {
    id: 'rust-graph-ownership-model',
    phase: 2,
    track: 'rust',
    type: 'concept',
    level: 2,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'shared-graphs',
    step: 1,
    title: 'How do `Box`, `Rc`, `RefCell`, and `Weak` represent tree and cyclic Rust graphs?',
    problem:
      'A build tool models tasks as `Box` links: each task owns its children. Then two jobs need to share one prerequisite, and a status view needs to follow a child back to all of its parents.',
    question: 'How do `Box<T>`, `Rc<T>`, `Rc<RefCell<T>>`, and `Weak<T>` represent single-owner trees, shared nodes, interior mutability, and cycle back-edges in Rust graphs?',
    answer: md(
      '`Box<T>` expresses a tree edge: exactly one owner keeps the pointee alive. A graph has edges that do not fit that shape—one node can have several parents, and a parent and child can point at each other. If the graph has no cycle, shared ownership or an arena can still keep each value alive; once back-edges form a cycle, the ownership story has to change.',
      '',
      'Borrowed references do not fix this by themselves. Every `&T` needs an owner that outlives it, and a self-referential parent/child pair cannot be built from uniquely owned `Box` values without a cycle of owners. If two owning paths both keep a node alive, neither can be the unique owner; if the cycle is built from owning pointers only, it has no exit point, so dropping the external handle may leave the nodes alive forever.',
      '',
      'The design move is to separate **who owns the storage** from **how a traversal reaches a node**. Three models cover most programs:',
      '',
      '- **Arena plus handles:** one `Vec` or slab owns every node; edges store typed indices. This is the usual fit when the whole graph shares one lifetime and pass.',
      '- **Shared nodes plus weak back-edges:** `Rc<T>` or `Arc<T>` owns nodes shared across handles; cycles are broken with `Weak<T>`. If nodes mutate through shared access, add runtime or lock-based interior mutability.',
      '- **Encapsulated unsafe / intrusive structures:** raw pointers and manual invariants, used only behind a safe API with tests and Miri.',
      '',
      'A graph does not need one ownership rule for every edge. It needs an explicit answer for which edges keep nodes alive.',
    ),
    cContrast:
      'C++ `std::shared_ptr` has the same cycle problem: two strongly owning edges keep each other alive. C++ can instead store nodes in a vector or deque and pass pointers/indices; the programmer must then keep those handles from outliving or being invalidated by the container. Rust makes that ownership choice part of the type and requires `Weak` or indices for graph edges.',
    solutions: [
      {
        approach: 'Arena of nodes with typed index handles',
        useWhen: 'One owner controls the whole graph, nodes are created and traversed together, and deletion is rare or can use tombstones/generations.',
        tradeoff: 'No per-node reference counts, but handles can outlive their slot, removal needs generation or tombstone discipline, and you cannot hold `&mut` to two nodes through the arena at once.',
      },
      {
        approach: '`Rc<RefCell<T>>` nodes with `Weak` back-edges',
        useWhen: 'Nodes have independent shared handles, mutation is occasional, and the graph is single-threaded.',
        tradeoff: 'Convenient dynamic sharing, but every mutation is borrow-checked at runtime, strong cycles leak, and the graph is not thread-safe.',
      },
      {
        approach: 'Encapsulated raw-pointer graph',
        useWhen: 'A library needs intrusive links or exact control over allocation and traversal, and the invariants can be hidden behind a safe API.',
        tradeoff: 'Highest control and lowest enforcement; soundness depends on invariants, ownership documentation, and Miri/loom-style verification.',
      },
    ],
    checklist: [
      'Which edges must keep a node alive, and which are only navigational?',
      'Does the whole graph share one lifetime, or do callers hold node handles independently?',
      'What breaks if a node is removed while another node still holds its handle?',
      'Where could a strongly owning cycle form, and what breaks it?',
    ],
    followUps: [
      'Which representation would you choose for a workflow DAG that is rebuilt on every request?',
      'What changes if two threads must mutate the graph through shared handles?',
    ],
    references: [
      { label: 'The Rust Book: using `Rc<T>` to share data', url: 'https://doc.rust-lang.org/book/ch15-04-rc.html' },
      { label: 'The Rust Book: reference cycles can leak memory', url: 'https://doc.rust-lang.org/book/ch15-06-reference-cycles.html' },
    ],
    tags: ['ownership', 'graph', 'rc', 'arena', 'rust'],
    difficulty: 2,
    minutes: 8,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Explains that `Box` gives a node one owning edge and cannot express multiple parents or back-edges.',
        'Names at least two graph ownership models: arena/index handles and shared ownership with `Weak` back-edges.',
        'States that cycles made only of strong owning pointers keep nodes alive.',
      ],
      redFlags: [
        'Says `Rc` is garbage collection and collects cycles automatically.',
        'Suggests raw pointers or `unsafe` as a default without an invariants story.',
      ],
    },
    staffSignal: ['Separates ownership edges from navigational edges before choosing a graph representation'],
  },
  {
    id: 'rust-rc-refcell-runtime-checks',
    phase: 2,
    track: 'rust',
    type: 'concept',
    level: 2,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'shared-graphs',
    step: 2,
    title: 'How does `Rc<RefCell<T>>` replace compile-time borrowing with runtime borrow flags?',
    problem:
      'Several owners share a node handle, and a callback needs to add a child through one of them. Taking `&mut T` through an `Rc` is rejected, so the design wraps the node in `RefCell`.',
    question: 'How do `Rc::clone`, `RefCell::borrow`, and `RefCell::borrow_mut` turn Rust’s compile-time aliasing and mutation checks into runtime reference-count and borrow-flag checks?',
    answer: md(
      '`Rc<T>` provides **shared ownership**: cloning an `Rc` increases a non-atomic strong count, and the value is dropped when the last strong owner goes away. Every clone still dereferences to `&T`; shared ownership alone does not permit mutation.',
      '',
      '`RefCell<T>` provides **single-threaded interior mutability**. Through a shared `&RefCell<T>` you can call `borrow()` for a shared reference or `borrow_mut()` for a mutable one. `RefCell` keeps a borrow flag at runtime and enforces the usual aliasing rule there: many shared borrows, or exactly one mutable borrow, never both. A conflicting `borrow_mut()` **panics**; the fallible form `try_borrow_mut()` returns an error instead.',
      '',
      'Together, `Rc<RefCell<T>>` lets several owners mutate one value without the compiler proving the accesses disjoint. The rules did not disappear; their enforcement point moved from compile time to every runtime borrow. That has concrete consequences: a temporary borrow can live longer than it looks, user code called while a borrow is active can re-enter and panic, strong cycles leak, and `Rc`/`RefCell` are not thread-safe (`!Send`/`!Sync`). Safe code still cannot create a data race or use-after-free—it can panic or leak instead.',
      '',
      'C++ can also share a mutable object through `shared_ptr`, but it has no runtime borrow flag. Aliasing mutation is the programmer’s responsibility; conflicting access is undefined behavior, not a panic. For cross-thread sharing, Rust uses `Arc` with a synchronisation primitive such as `Mutex` or `RwLock` (or ownership transfer via channels), not `Rc<RefCell<_>>`.',
    ),
    cContrast:
      '`std::shared_ptr<T>` and `Rc<T>` both share ownership, but C++ gives every holder mutable access to the pointee without a per-object borrow check. `RefCell` trades C++’s unchecked aliasing for a runtime check and a possible panic; `Mutex`/`RwLock` provide the cross-thread equivalent with blocking or poisoning semantics.',
    solutions: [
      {
        approach: '`Rc<RefCell<T>>` with `Weak` back-edges',
        useWhen: 'A single-threaded graph needs independent shared handles and occasional mutation.',
        tradeoff: 'Runtime borrow checks can panic; strong cycles leak; no thread sharing.',
      },
      {
        approach: '`Arc<Mutex<T>>` or `Arc<RwLock<T>>`',
        useWhen: 'Shared mutable state must cross threads.',
        tradeoff: 'Locking and contention, possible poisoning, and guards must be held carefully across await points.',
      },
      {
        approach: 'Arena with index handles',
        useWhen: 'One structure owns the whole graph and mutation is coordinated by that owner.',
        tradeoff: 'Centralised access and lifetime/generation rules instead of per-node runtime borrow tracking.',
      },
    ],
    checklist: [
      'Who owns the node—the structure, a single owner, or independently shared handles?',
      'When is each `Ref` or `RefMut` guard actually dropped?',
      'Can callbacks or other methods re-enter the same `RefCell` while a borrow is active?',
      'Could two strong owners point at each other?',
    ],
    followUps: [
      'What panic does `borrow_mut()` raise, and what does `try_borrow_mut()` return instead?',
      'Why does wrapping `Rc` in `unsafe impl Send` not make a shared graph thread-safe?',
    ],
    references: [
      { label: 'std::rc::Rc', url: 'https://doc.rust-lang.org/std/rc/struct.Rc.html' },
      { label: 'std::cell::RefCell', url: 'https://doc.rust-lang.org/std/cell/struct.RefCell.html' },
      { label: 'The Rust Book: `RefCell<T>` and interior mutability', url: 'https://doc.rust-lang.org/book/ch15-05-interior-mutability.html' },
    ],
    tags: ['ownership', 'rc', 'refcell', 'interior-mutability', 'rust'],
    difficulty: 2,
    minutes: 8,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Distinguishes `Rc` shared ownership from `RefCell` runtime-checked mutation.',
        'Explains the many-shared / one-mutable rule enforced at runtime, with panic on conflict.',
        'Names at least two costs: runtime borrow panics, non-Send/Sync, or leaked strong cycles.',
      ],
      redFlags: [
        'Says `RefCell` removes borrow checking or bypasses the aliasing rule.',
        'Claims a conflicting `borrow_mut()` is undefined behavior in safe Rust.',
        'Suggests `Rc<RefCell<T>>` for multi-threaded shared mutation.',
      ],
    },
    staffSignal: ['Explains runtime borrow checking as a deliberate trade of compile-time proof for dynamic flexibility'],
  },
  {
    id: 'rust-refcell-reentrant-panic',
    phase: 2,
    track: 'rust',
    type: 'debug',
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'diff',
    familyId: 'shared-graphs',
    step: 3,
    title: 'Which `RefCell` shared borrow stays alive during the callback in `Registry::fire`?',
    problem:
      'A registry keeps callbacks behind `RefCell<Vec<...>>`. One callback registers another callback while the registry is firing. The code compiles, but the registration panics.',
    question: 'Which `RefCell` shared borrow from `self.listeners.borrow()` remains alive across the listener callback when `add` calls `borrow_mut()` and panics?',
    code: {
      language: 'rust',
      caption: 'Rust 2021/2024 — the registry is single-threaded; the panic happens at runtime.',
      content: `use std::cell::RefCell;
use std::rc::{Rc, Weak};

type Listener = Rc<dyn Fn()>;

struct Registry {
    listeners: RefCell<Vec<Listener>>,
}

impl Registry {
    fn new() -> Rc<Self> {
        Rc::new(Self {
            listeners: RefCell::new(Vec::new()),
        })
    }

    fn add(self: &Rc<Self>, f: impl Fn() + 'static) {
        self.listeners.borrow_mut().push(Rc::new(f));
    }

    fn fire(&self) {
        for listener in self.listeners.borrow().iter() {
            listener();
        }
    }
}

fn main() {
    let registry = Registry::new();
    let weak: Weak<Registry> = Rc::downgrade(&registry);

    registry.add(move || {
        if let Some(reg) = weak.upgrade() {
            reg.add(|| {});
        }
    });

    registry.fire();
}`,
    },
    answer: md(
      'The panic comes from `reg.add(|| {})` inside the callback. In `fire`, the expression `self.listeners.borrow()` creates a temporary `Ref<Vec<Listener>>` that lives for the entire `for` loop. That shared borrow is therefore still active while the loop body calls `listener()`.',
      '',
      'The callback upgrades its `Weak<Registry>` and calls `add`, which executes `self.listeners.borrow_mut()`. `RefCell` already has a shared borrow outstanding, so it panics (typically `already borrowed: BorrowMutError`). This is the runtime version of the aliasing rule: handing out `&mut Vec` while an `&Vec` iterator exists could invalidate the iterator if the vector reallocated. `RefCell` refuses rather than risking that.',
      '',
      'The smallest safe fix is to stop holding the borrow while user code runs. Snapshot the listener handles into a local vector, let the `Ref` drop, and then call them:',
      '',
      '```rust',
      'fn fire(&self) {',
      '    let batch: Vec<Listener> = self.listeners.borrow().clone();',
      '    for listener in batch {',
      '        listener();',
      '    }',
      '}',
      '```',
      '',
      'Each listener is cheap to clone because `Listener` is an `Rc`. Listeners added during this pass go into the registry and run on the next `fire`; the current pass has a well-defined snapshot. The callback’s `Weak` still avoids a reference cycle between the registry and its listeners. If callbacks must observe additions immediately or run in registration order with mutation, make that queueing policy explicit rather than calling user code under the borrow.',
    ),
    cContrast:
      'In C++, a callback that pushes into the same `std::vector` while a range-for is iterating it causes iterator invalidation and undefined behavior. Rust turns the aliasing violation into a runtime panic for `RefCell`; neither language makes re-entrant mutation of an active container safe by default.',
    checklist: [
      'Is the panic at the first callback’s `borrow_mut`, or at the initial `borrow`?',
      'Does any `Ref`/`RefMut` temporary stay alive across a call into user code?',
      'What happens to listeners registered during `fire`—run now, next pass, or rejected?',
      'Does any callback hold a strong `Rc` back to the registry, creating a cycle?',
    ],
    followUps: [
      'Would switching to `RwLock` remove the re-entrancy bug?',
      'How would you change the iteration policy if a listener must run only after the current batch finishes?',
    ],
    references: [
      { label: 'std::cell::RefCell', url: 'https://doc.rust-lang.org/std/cell/struct.RefCell.html' },
      { label: 'std::rc::Weak', url: 'https://doc.rust-lang.org/std/rc/struct.Weak.html' },
    ],
    tags: ['debug', 'refcell', 'interior-mutability', 'reentrancy', 'runtime-borrow', 'rust'],
    difficulty: 2,
    minutes: 10,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Identifies the `Ref` created by `self.listeners.borrow()` as alive for the whole loop.',
        'Explains that `add` calls `borrow_mut()` while the shared borrow is active, causing a runtime panic.',
        'Fixes it by dropping the borrow before invoking callbacks, e.g. cloning an `Rc` snapshot.',
      ],
      redFlags: [
        'Calls the panic undefined behavior or a compiler bug.',
        'Suggests only replacing `borrow()` with `try_borrow()` without handling the re-entrancy.',
        'Keeps user callbacks running while a `Ref` guard is alive.',
      ],
    },
    staffSignal: ['Treats runtime borrow panics as a re-entrancy design issue, not an exception to suppress'],
  },
  {
    id: 'rust-arena-index-graph-design',
    phase: 2,
    track: 'rust',
    type: 'design',
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'module',
    artifact: 'design',
    familyId: 'shared-graphs',
    step: 4,
    title: 'How do arena-owned `Vec<Node>` storage and typed index handles replace `Rc<RefCell<Node>>` in graphs?',
    problem:
      'An optimiser keeps tens of thousands of IR nodes. Passes walk children, add edges, replace nodes, and discard the whole graph at the end of each stage. Every node is currently `Rc<RefCell<Node>>`; profiles show reference-count traffic and occasional borrow panics during rewrites.',
    question: 'How do an arena-owned `Vec<Node>`, typed handles like `NodeId(u32)`, and index-based children represent a graph with one collective lifetime better than `Rc<RefCell<Node>>`?',
    answer: md(
      'The optimiser’s nodes have **one collective lifetime**: the pass owns the whole graph, every edge is internal, and the graph is dropped together. That is the signal to let a single arena own the nodes and make edges store typed handles such as `NodeId(u32)` instead of owning pointers.',
      '',
      '`struct Graph { nodes: Vec<Node> }` owns every node exactly once. A `Node` stores `children: Vec<NodeId>`; both children and back-edges become indices, so multiple parents and cycles are no longer ownership problems. Traversal reads through the arena, and when the pass ends the `Vec` drops all nodes in one place. The design removes per-node reference counts, `RefCell` borrow checks, and much of the pointer chasing; nodes also sit contiguously, which is usually friendlier to iteration.',
      '',
      'The price is that a handle is only meaningful together with its arena. An index can point at a removed slot, a moved node, or a different graph. The design therefore has to enforce:',
      '',
      '- **Validity:** every live `NodeId` is in bounds and refers to the intended node. If nodes are removed during rewrites, use tombstones with generation counters (or a slot-map-like scheme) so stale handles are rejected.',
      '- **Lifetime:** handles do not outlive the arena, and a handle from one graph is never used in another. Keep handles internal to the module rather than exposing raw indices in a public API.',
      '- **Borrow separation:** methods that need two nodes at once cannot simply call `&mut self.nodes[a]` and `&mut self.nodes[b]`. Design operations around separate lookups, split slices, or short-lived ID lists so the borrow ends before the next lookup. Do not keep `&Node` across mutation.',
      '- **Removal policy:** deletion from a `Vec` invalidates later indices. Either compact/rebuild with an explicit remap, or use tombstones and a free list with generation checks.',
      '',
      'An arena is not automatically better. If nodes are independently owned by several long-lived clients, if handles must escape the graph, or if mutation is shared across threads, `Rc`/`Arc` or another representation may match the ownership better. The decision follows who owns the graph, not whether the code “looks low-level.”',
    ),
    cContrast:
      'C++ graph code often uses `vector<unique_ptr<Node>>` or a deque for stable addresses, then raw pointers or indices for edges. Rust’s arena is the same ownership idea made explicit: the container owns nodes and edges carry non-owning handles. Unlike `shared_ptr` graphs, neither needs reference counting per edge or turns cycles into leaks; both still have to manage invalidation and deletion.',
    solutions: [
      {
        approach: 'Arena with typed indices and generation checks on removal',
        useWhen: 'One pass or service owns the whole graph, edges are internal, and performance/locality matter.',
        tradeoff: 'No per-node refcounts, but index validity, removal, and borrow splitting are now explicit invariants.',
      },
      {
        approach: '`Rc<RefCell<Node>>` with `Weak` back-edges',
        useWhen: 'Nodes have independent shared owners and mutation is occasional on one thread.',
        tradeoff: 'Simple dynamic sharing, but runtime borrow panics, refcount overhead, leaked strong cycles, and poor locality.',
      },
      {
        approach: 'Generational slot arena (`SlotMap`-style)',
        useWhen: 'Nodes are removed frequently while external handles must remain safe to reuse.',
        tradeoff: 'Stable, checked handles at the cost of stored generations, a free list, and implementation complexity.',
      },
    ],
    checklist: [
      'Who owns the nodes: the pass, external clients, or several independent owners?',
      'Can a node be removed while a handle to it still exists?',
      'Do any handles escape the owning module or outlive the arena?',
      'How will an operation borrow two nodes mutably without overlapping `&mut` access?',
      'Is the graph built and dropped together, or shared across independent lifetimes?',
    ],
    followUps: [
      'What generation counter would you store alongside a slot, and when is it checked?',
      'Which operations in your arena API need split borrowing, and how would you expose them safely?',
    ],
    references: [
      { label: 'std::vec::Vec', url: 'https://doc.rust-lang.org/std/vec/struct.Vec.html' },
      { label: 'The Rust Book: reference cycles can leak memory', url: 'https://doc.rust-lang.org/book/ch15-06-reference-cycles.html' },
    ],
    tags: ['design', 'arena', 'graph', 'handle', 'ownership', 'performance', 'rust'],
    difficulty: 3,
    minutes: 12,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Chooses an arena/index-handle graph because the pass has collective ownership of the whole graph.',
        'Explains at least two costs: handle validity/removal, generation or tombstone policy, or borrow splitting.',
        'States a condition under which shared ownership would fit better.',
      ],
      redFlags: [
        'Claims arenas eliminate all graph safety problems without a handle-validity story.',
        'Uses raw indices in a public API without bounds/lifetime documentation.',
        'Just replaces `Rc<RefCell>` with `unsafe` pointers and keeps the same API.',
      ],
    },
    staffSignal: ['Chooses ownership by graph lifetime and handle escape, and names the invariants the arena must enforce'],
  },
];
