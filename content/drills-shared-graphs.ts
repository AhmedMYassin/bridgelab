import type { Drill } from '../src/types';
import { md } from './format';

/**
 * Short drills for the shared-graphs family. They are deliberately smaller
 * than labs: one prediction, one runtime bug, one leak, one design choice,
 * and one focused rewrite.
 */
export const sharedGraphDrills: Drill[] = [
  {
    id: 'drill-rc-refcell-owner-trace',
    phase: 2,
    track: 'rust',
    kind: 'trace',
    title: 'Count the owners while a borrow is active',
    problem:
      'A node is shared with an alias, read through a `RefCell` borrow, then mutated after the read guard is dropped.',
    prompt: md(
      'Trace this program. How many strong owners does the allocation have while `borrowed` is alive, and what exactly does the program print?',
    ),
    code: {
      language: 'rust',
      caption: 'Rust 2021/2024 — compile and run if you are unsure.',
      content: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let node = Rc::new(RefCell::new(vec![1, 2]));
    let alias = Rc::clone(&node);

    let borrowed = node.borrow();
    let owners_while_borrowed = Rc::strong_count(&node);
    drop(borrowed);

    alias.borrow_mut().push(3);
    let owners_after = Rc::strong_count(&alias);

    println!(
        "{owners_while_borrowed} {owners_after} {:?}",
        alias.borrow()
    );
}`,
    },
    hints: [
      '`RefCell` borrows and `Rc` ownership counts are separate counters.',
      'What does `drop(borrowed)` change before the push runs?',
    ],
    answer: md(
      'The output is:',
      '',
      '```text',
      '2 2 [1, 2, 3]',
      '```',
      '',
      'There are two strong `Rc` owners for the whole of `main`: `node` and `alias`. Both count variables read `2`. `Rc::strong_count` does not include `borrowed`: a `Ref` guard is a temporary shared borrow of the inner value, not a new owner of the allocation.',
      '',
      '`node.borrow()` creates one shared `Ref` guard. While it is alive, the `RefCell` is in shared-borrow mode, so a `borrow_mut()` would panic. `drop(borrowed)` releases that guard before `alias.borrow_mut()` runs. The mutable guard is temporary in the `push(3)` statement; it is dropped at the semicolon, so the final `alias.borrow()` can read `[1, 2, 3]`.',
    ),
    checklist: [
      'Did you keep the ownership count separate from the runtime borrow state?',
      'Did you drop the `Ref` before requesting a mutable borrow?',
      'Did you notice that the temporary `RefMut` ends at the semicolon?',
    ],
    references: [
      { label: 'std::rc::Rc', url: 'https://doc.rust-lang.org/std/rc/struct.Rc.html' },
      { label: 'std::cell::RefCell', url: 'https://doc.rust-lang.org/std/cell/struct.RefCell.html' },
    ],
    tags: ['practice', 'trace', 'rc', 'refcell', 'ownership', 'rust'],
    minutes: 5,
    difficulty: 1,
    level: 2,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'trace',
    familyId: 'shared-graphs',
    cardId: 'rust-rc-refcell-runtime-checks',
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Prints `2 2 [1, 2, 3]`.',
        'Explains `strong_count` counts owners (`node` and `alias`), not active `Ref` guards.',
        'Dropping `borrowed` before `borrow_mut()` avoids a runtime borrow conflict.',
      ],
      redFlags: [
        'Counts the `Ref` guard as a third strong owner.',
        'Says `Rc::clone` deep-copies the inner `Vec`.',
      ],
    },
    staffSignal: ['Keeps allocation ownership and runtime borrow state as separate mental models'],
  },
  {
    id: 'drill-refcell-borrow-panic-predict',
    phase: 2,
    track: 'rust',
    kind: 'predict',
    title: 'The borrow guard that stays alive',
    problem:
      'Two shared borrows are taken from one `RefCell`, then the program attempts a mutable borrow. One shared guard is explicitly dropped first.',
    prompt: md(
      'What does this program print, and why does uncommenting `drop(second)` still not let `borrow_mut()` succeed?',
    ),
    code: {
      language: 'rust',
      caption: 'Rust 2021/2024 — one line must be commented out to test the variant.',
      content: `use std::cell::RefCell;

fn main() {
    let cell = RefCell::new(vec![10, 20]);

    let first = cell.borrow();
    let second = cell.borrow();

    println!("{first:?} {second:?}");

    // drop(second);
    let mut third = cell.borrow_mut();
    third.push(30);
    println!("{third:?}");
}`,
    },
    hints: [
      'A `Ref` guard is a value with a destructor; when does `first` go out of scope?',
      'How many shared borrows are still alive after dropping only `second`?',
    ],
    answer: md(
      'It prints:',
      '',
      '```text',
      '[10, 20] [10, 20]',
      '```',
      '',
      'Then `cell.borrow_mut()` panics with a borrow-conflict message (`already borrowed` / `BorrowMutError`). At that point both `first` and `second` are still alive. Dropping only `second` leaves `first` active, and shared borrows cannot coexist with a mutable borrow. Rust does not shorten `first`’s borrow to its last use in the way it sometimes does with plain references, because `Ref` is a guard with a `Drop` implementation whose scope ends at the end of the block.',
      '',
      'To make the mutation succeed, either scope the shared borrows or drop both guards before requesting the mutable one:',
      '',
      '```rust',
      'let first = cell.borrow();',
      'let second = cell.borrow();',
      'println!("{first:?} {second:?}");',
      'drop(first);',
      'drop(second);',
      '',
      'let mut third = cell.borrow_mut();',
      'third.push(30);',
      '```',
      '',
      'Alternatively, put the reads in a block so both `Ref` values drop before `borrow_mut()`. The compiler cannot prove that the shared guards are unused; `RefCell` decides from the runtime flags at the moment of the mutable borrow.',
    ),
    checklist: [
      'Printed the line output before the panic.',
      'Named the exact operation that panics: `borrow_mut()` while shared guards are active.',
      'Dropped both shared guards, not just `second`.',
    ],
    references: [
      { label: 'std::cell::RefCell', url: 'https://doc.rust-lang.org/std/cell/struct.RefCell.html' },
    ],
    tags: ['practice', 'predict', 'refcell', 'runtime-borrow', 'panic', 'rust'],
    minutes: 5,
    difficulty: 2,
    level: 2,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'trace',
    familyId: 'shared-graphs',
    cardId: 'rust-rc-refcell-runtime-checks',
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Prints `[10, 20] [10, 20]` before the panic.',
        'Explains that `first` is still alive after only `second` is dropped.',
        'Fixes it by ending both shared borrows before calling `borrow_mut()`.',
      ],
      redFlags: [
        'Claims the program prints three lines and exits normally.',
        'Says dropping only `second` is sufficient because only one `Ref` is needed for `println!`.',
      ],
    },
    staffSignal: ['Reasons about guard lifetimes instead of assuming last-use shortening always applies'],
  },
  {
    id: 'drill-parent-pointer-cycle-debug',
    phase: 2,
    track: 'rust',
    kind: 'debug',
    title: 'The parent pointer that keeps the tree alive',
    problem:
      'A folder tree stores strong `Rc` links to children and strong `Rc` links back to each node’s parent. Dropping the caller’s two handles is supposed to release the tree.',
    prompt: md(
      'Why does dropping both local handles fail to free either folder, and what change to the `parent` link fixes the ownership cycle?',
    ),
    code: {
      language: 'rust',
      caption: 'Rust 2021/2024 — each edge is an owning `Rc`.',
      content: `use std::cell::RefCell;
use std::rc::Rc;

struct Folder {
    name: &'static str,
    parent: RefCell<Option<Rc<Folder>>>,
    children: RefCell<Vec<Rc<Folder>>>,
}

fn attach(parent: &Rc<Folder>, child: Rc<Folder>) {
    parent.children.borrow_mut().push(Rc::clone(&child));
    *child.parent.borrow_mut() = Some(Rc::clone(parent));
}

fn main() {
    let root = Rc::new(Folder {
        name: "root",
        parent: RefCell::new(None),
        children: RefCell::new(Vec::new()),
    });
    let docs = Rc::new(Folder {
        name: "docs",
        parent: RefCell::new(None),
        children: RefCell::new(Vec::new()),
    });

    attach(&root, Rc::clone(&docs));
    println!(
        "strong counts: root={}, docs={}",
        Rc::strong_count(&root),
        Rc::strong_count(&docs)
    );

    drop(root);
    drop(docs);
}`,
    },
    hints: [
      'Who owns `root` after `attach` returns? Who owns `docs`?',
      'Which edge is navigational and does not need to keep the parent alive?',
    ],
    answer: md(
      '`attach` creates two owning edges between the same pair of allocations: `root.children` strongly owns `docs`, and `docs.parent` strongly owns `root`. The `println!` therefore shows `root=2, docs=2`: one local handle plus one strong reference from the other folder.',
      '',
      'After `drop(root)` and `drop(docs)`, each allocation still has one strong owner—the other allocation. Neither strong count reaches zero, so neither `Folder` is dropped. This is a reference cycle made entirely of strong `Rc` values; `Rc` is not a tracing collector and cannot discover that the cycle is unreachable.',
      '',
      'The parent edge is navigational: a child must not keep its parent tree alive just because a child handle exists. Store the parent as `Weak`:',
      '',
      '```rust',
      'use std::cell::RefCell;',
      'use std::rc::{Rc, Weak};',
      '',
      'struct Folder {',
      '    name: &\'static str,',
      '    parent: RefCell<Option<Weak<Folder>>>,',
      '    children: RefCell<Vec<Rc<Folder>>>,',
      '}',
      '',
      'fn attach(parent: &Rc<Folder>, child: Rc<Folder>) {',
      '    parent.children.borrow_mut().push(Rc::clone(&child));',
      '    *child.parent.borrow_mut() = Some(Rc::downgrade(parent));',
      '}',
      '```',
      '',
      'To navigate upward, call `parent.upgrade()`; it returns `Option<Rc<Folder>>` and yields `None` if the parent is already gone. With a `Weak` parent edge, dropping the external `root` handle drops the root, which drops `children`, which drops `docs`: no cycle remains. (The `root` variable still needs to be the sole strong owner at the top; `Rc::strong_count(&root)` becomes 1 after `attach`.)',
      '',
      'If a node can be moved to a new parent, keep the `RefCell<Option<Weak<_>>>` so the link is replaceable. If the parent is fixed at construction, an immutable `Weak` field (or `OnceCell`) is simpler and avoids a runtime borrow check.',
    ),
    checklist: [
      'Identified both owning edges created by `attach`.',
      'Explained why both strong counts fall to 1, not 0, after the local handles drop.',
      'Changed only the parent edge to `Weak` and used `upgrade()` for upward navigation.',
    ],
    references: [
      { label: 'std::rc::Weak', url: 'https://doc.rust-lang.org/std/rc/struct.Weak.html' },
      { label: 'The Rust Book: reference cycles can leak memory', url: 'https://doc.rust-lang.org/book/ch15-06-reference-cycles.html' },
    ],
    tags: ['practice', 'debug', 'rc', 'weak', 'reference-cycle', 'ownership', 'rust'],
    minutes: 7,
    difficulty: 2,
    level: 2,
    competency: 'ownership-lifetimes',
    scope: 'snippet',
    artifact: 'diff',
    familyId: 'shared-graphs',
    cardId: 'rust-rc-refcell-runtime-checks',
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Explains that `root.children` owns `docs` and `docs.parent` owns `root`, forming a strong `Rc` cycle.',
        'Says both counts drop to 1 after the local handles are dropped, so neither value is freed.',
        'Changes the parent link to `Weak` (with `Rc::downgrade`) and uses `upgrade()` to traverse upward.',
      ],
      redFlags: [
        'Suggests calling `Rc::try_unwrap` or manually dropping fields as the general fix.',
        'Changes children to `Weak` so the parent no longer owns its children.',
        'Says `Rc` detects and collects cycles automatically.',
      ],
    },
    staffSignal: ['Identifies which graph edge carries ownership and makes navigational links weak'],
  },
  {
    id: 'drill-call-graph-model-choose',
    phase: 2,
    track: 'rust',
    kind: 'choose',
    title: 'Choose a model for a request-scoped call graph',
    problem:
      'A profiler builds a call graph for each captured run. Thousands of `Frame` nodes share callees, keep caller back-links, and are read only to render one report. After the report is sent, the entire graph is discarded; no frame handle outlives the report or is shared with another subsystem.',
    prompt: md(
      'Which ownership representation would you choose for this call graph, and why does it fit better than `Rc<RefCell<Frame>>`?',
    ),
    code: {
      language: 'rust',
      caption: 'One owner for the whole run; handles are cheap indices',
      content: `#[derive(Copy, Clone)]
struct FrameId(usize);

struct Frame {
    callers: Vec<FrameId>,
    callees: Vec<FrameId>,
}

struct CallGraph {
    frames: Vec<Frame>, // owns every frame for the report
}`,
    },
    hints: [
      'Does any frame have an independent owner outside the report?',
      'What does the graph need: shared handles, or a single place that owns every frame until the report ends?',
    ],
    answer: md(
      'I would use a graph-owned **arena of frames with typed index handles**: `Vec<Frame>` (or a slab if frames are added and removed during capture) owns all nodes, and a `FrameId` is an index used for caller and callee edges. The report builder borrows the arena while rendering and drops the whole structure when the report is done.',
      '',
      'That fits because the ownership boundary is the whole run. No frame needs an independent strong handle, so per-node `Rc` counts and `RefCell` borrow flags add cost and failure modes for no benefit. Back-edges and shared callees become ordinary `FrameId` values, so cycles are harmless to ownership. Frames stay contiguous in memory, which also suits the report’s full-graph walk.',
      '',
      '`Rc<RefCell<Frame>>` would be a better fit only if the requirement changed: callers hold frame handles independently after the report is built, or different documents/subgraphs share the same frames and outlive any single owner. In that case shared ownership plus `Weak` caller links would be justified. For frequent node removal, I would add generation counters (a generational arena) so stale `FrameId`s cannot alias a recycled slot; for an append-only capture, plain indices with an internal API are enough.',
    ),
    checklist: [
      'Named the ownership boundary: the whole report owns the graph.',
      'Chose an arena/index model and removed per-node `Rc`/`RefCell` ownership.',
      'Stated the escape condition that would justify `Rc`/`Arc` handles instead.',
      'Mentioned stale-handle or removal handling if frames can be deleted.',
    ],
    references: [
      { label: 'std::vec::Vec', url: 'https://doc.rust-lang.org/std/vec/struct.Vec.html' },
      { label: 'The Rust Book: using `Rc<T>` to share data', url: 'https://doc.rust-lang.org/book/ch15-04-rc.html' },
    ],
    tags: ['practice', 'choose', 'arena', 'graph', 'ownership', 'design', 'rust'],
    minutes: 6,
    difficulty: 3,
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'module',
    artifact: 'design',
    familyId: 'shared-graphs',
    cardId: 'rust-arena-index-graph-design',
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Chooses an arena/vector of frames with index handles.',
        'Explains that the whole report has one ownership lifetime and no frame handle escapes.',
        'Names a condition under which shared owning handles would become appropriate.',
      ],
      redFlags: [
        'Chooses `Rc<RefCell<Frame>>` by default without identifying independent shared owners.',
        'Claims indices are always safe even after deletion or without bounds checks.',
      ],
    },
    staffSignal: ['Lets ownership lifetime decide the graph representation and states when the decision would flip'],
  },
  {
    id: 'drill-arena-tree-rewrite',
    phase: 2,
    track: 'rust',
    kind: 'write',
    title: 'Rewrite a shared tree as an arena with IDs',
    problem:
      'A small task tree currently allocates each node separately with `Rc<RefCell<Node>>`. The tree lives for one scheduling pass and should be owned by a single `TaskGraph`.',
    prompt: md(
      'Rewrite this design as `TaskGraph { tasks: Vec<Task> }` with a `TaskId(usize)` newtype. Provide `add`, `add_child`, `children`, and `label` methods; remove `Rc` and `RefCell`; and show a `main` that shares one child between two parents.',
    ),
    code: {
      language: 'rust',
      caption: 'Starting point — the whole structure has one logical owner.',
      content: `use std::cell::RefCell;
use std::rc::Rc;

struct Task {
    label: String,
    children: Vec<Rc<RefCell<Task>>>,
}

// The caller creates nodes individually with Rc::new(RefCell::new(...)),
// then pushes child handles into parent.children.
// The tree is dropped at the end of the scheduling pass.`,
    },
    hints: [
      'Indices are positions in `tasks: Vec<Task>`. Wrap the index in `TaskId` so it is not confused with a count or offset.',
      '`add` must take `&mut self` and creates the node before returning its ID; edges are pushed as `TaskId`, not node references.',
    ],
    answer: md(
      'A complete rewrite:',
      '',
      '```rust',
      '#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]',
      'struct TaskId(usize);',
      '',
      'struct Task {',
      '    label: String,',
      '    children: Vec<TaskId>,',
      '}',
      '',
      'struct TaskGraph {',
      '    tasks: Vec<Task>,',
      '}',
      '',
      'impl TaskGraph {',
      '    fn new() -> Self {',
      '        Self { tasks: Vec::new() }',
      '    }',
      '',
      '    fn add(&mut self, label: impl Into<String>) -> TaskId {',
      '        let id = TaskId(self.tasks.len());',
      '        self.tasks.push(Task {',
      '            label: label.into(),',
      '            children: Vec::new(),',
      '        });',
      '        id',
      '    }',
      '',
      '    fn add_child(&mut self, parent: TaskId, child: TaskId) {',
      '        self.tasks[parent.0].children.push(child);',
      '    }',
      '',
      '    fn children(&self, parent: TaskId) -> &[TaskId] {',
      '        &self.tasks[parent.0].children',
      '    }',
      '',
      '    fn label(&self, id: TaskId) -> &str {',
      '        &self.tasks[id.0].label',
      '    }',
      '}',
      '',
      'fn main() {',
      '    let mut graph = TaskGraph::new();',
      '    let root = graph.add("root");',
      '    let build = graph.add("build");',
      '    let test = graph.add("test");',
      '    let shared = graph.add("fetch-deps");',
      '',
      '    graph.add_child(root, build);',
      '    graph.add_child(root, test);',
      '    graph.add_child(build, shared);',
      '    graph.add_child(test, shared);',
      '',
      '    assert_eq!(graph.label(shared), "fetch-deps");',
      '    assert_eq!(graph.children(root), &[build, test]);',
      '    assert_eq!(graph.children(test), &[shared]);',
      '}',
      '```',
      '',
      'The arena owns every `Task`. `TaskId` is just a position, so both `build` and `test` can hold the same `shared` ID; no `Rc` clone or `RefCell` borrow is needed. `add_child` takes `&mut self`, which statically prevents reading a node through a shared borrow while edges are being mutated.',
      '',
      'Two invariants remain. First, `TaskId` is only valid for the `TaskGraph` that produced it, and indexing panics if an ID is out of bounds; if IDs cross an API boundary or nodes can be removed, return `Option`/`Result` or use generations. Second, this version has no parent links; if callers need upward navigation, store a `Vec<TaskId>` or a separate parent field updated on attach, and keep the same validity rules. For this request-scoped, append-only tree, typed indices plus `&mut` access are enough.',
    ),
    checklist: [
      'Removed `Rc` and `RefCell` from node ownership and edges.',
      'Used a typed `TaskId` instead of raw `usize` in APIs.',
      'Demonstrated a shared child with two parents.',
      'Stated the bounds/lifetime limitation of indices and when generations or validation are needed.',
    ],
    references: [
      { label: 'std::vec::Vec', url: 'https://doc.rust-lang.org/std/vec/struct.Vec.html' },
    ],
    tags: ['practice', 'write', 'arena', 'graph', 'ownership', 'refactor', 'rust'],
    minutes: 12,
    difficulty: 3,
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'module',
    artifact: 'code',
    familyId: 'shared-graphs',
    cardId: 'rust-arena-index-graph-design',
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        '`TaskGraph` owns `Vec<Task>`; edges use a typed `TaskId` rather than `Rc<RefCell<_>>`.',
        '`add` returns an ID and `add_child` mutates through `&mut self`, with `children` returning a slice.',
        'The example shares one child between two parents, and the answer names the index-validity/removal limitation.',
      ],
      redFlags: [
        'Stores references or indices to `Vec` elements as raw pointers to bypass borrowing.',
        'Keeps `Rc<RefCell<_>>` inside `Task.children` while claiming the arena design removed shared ownership.',
        'Ignores what happens if a `TaskId` is stale or used with another graph.',
      ],
    },
    staffSignal: ['Refactors shared ownership into a typed arena and states the new handle-validity contract'],
  },
];
