import type { Lab } from '../src/types';
import { md } from './format';

/**
 * Synthesis lab for the shared-graphs family. The same snippet has two
 * independent defects: a re-entrant RefCell borrow and a strong Rc cycle.
 * Fixing one does not fix the other.
 */
export const sharedGraphLabs: Lab[] = [
  {
    id: 'lab-shared-task-dag-review',
    phase: 2,
    track: 'rust',
    kind: 'review',
    level: 3,
    competency: 'ownership-lifetimes',
    scope: 'module',
    artifact: 'diff',
    familyId: 'shared-graphs',
    title: 'The task DAG that panics on completion and leaks when it stops early',
    scenario:
      'A scheduler represents a small release workflow as `Rc<Task>` nodes. Each task owns strong handles to its children and a strong handle back to its parent. Completing the root panics at runtime; skipping completion and simply dropping the graph never frees the tasks. The author proposes a larger stack or catching the panic.',
    code: {
      language: 'rust',
      caption: 'Rust 2021/2024 — one review covers both the runtime failure and the ownership failure.',
      content: `use std::cell::RefCell;
use std::rc::Rc;

struct Task {
    name: &'static str,
    parent: RefCell<Option<Rc<Task>>>,
    children: RefCell<Vec<Rc<Task>>>,
}

impl Task {
    fn new(name: &'static str) -> Rc<Self> {
        Rc::new(Self {
            name,
            parent: RefCell::new(None),
            children: RefCell::new(Vec::new()),
        })
    }
}

fn add_child(parent: &Rc<Task>, child: Rc<Task>) {
    parent.children.borrow_mut().push(Rc::clone(&child));
    *child.parent.borrow_mut() = Some(Rc::clone(parent));
}

fn complete(task: &Rc<Task>) {
    for child in task.children.borrow().iter() {
        complete(child);
    }

    if let Some(parent) = task.parent.borrow().as_ref() {
        parent
            .children
            .borrow_mut()
            .retain(|candidate| !Rc::ptr_eq(candidate, task));
    }
}

fn main() {
    let root = Task::new("release");
    let test = Task::new("test");
    add_child(&root, Rc::clone(&test));
    complete(&root);
}`,
    },
    prompt: md(
      'Review this scheduler before it ships. Explain the runtime panic and the ownership leak, then give the smallest sound redesign: show the type changes, where detachment happens, and why the graph now drops cleanly. State which issue would remain if you changed only the parent link, and when an arena with `TaskId` handles would be the better model instead.',
    ),
    hints: [
      'In `complete`, where does the `Ref` from `task.children.borrow()` end? What does `complete(child)` do to the parent’s `children` while that `Ref` is alive?',
      'If you only change `parent` to `Weak`, does the `borrow_mut()` conflict go away? Does the cycle go away?',
    ],
    modelAnswer: md(
      '**Two separate defects are present. Fixing one leaves the other.**',
      '',
      '**1. Runtime panic — re-entrant `RefCell` borrow.** In `complete(root)`, the loop head `task.children.borrow()` creates a shared `Ref` guard that lives for the whole `for` loop. While that shared borrow is active, recursive `complete(child)` reaches the child’s parent (the root) and executes `parent.children.borrow_mut()`. `RefCell` already has a shared borrow of `root.children`, so this panics with an `already borrowed` borrow-conflict error. It is not a stack overflow and catching it would leave completion half-applied; the code is calling user-visible recursion while holding a container borrow.',
      '',
      '**2. Ownership leak — strong `Rc` cycle.** `add_child` makes `root.children` strongly own `test` and `test.parent` strongly own `root`. Each node always has another strong owner, so dropping the local `Rc` handles leaves strong counts at 1 and neither `Task` is dropped. The parent link is navigational; it should not keep the parent alive.',
      '',
      '**Smallest sound redesign.** Make the parent a `Weak` link and stop holding a `RefCell` borrow across recursion. Clone the child handles into a short-lived local batch, let the `Ref` drop, then recurse; detach from the parent afterward. A complete corrected version:',
      '',
      '```rust',
      'use std::cell::RefCell;',
      'use std::rc::{Rc, Weak};',
      '',
      'struct Task {',
      '    name: &\'static str,',
      '    parent: RefCell<Option<Weak<Task>>>,',
      '    children: RefCell<Vec<Rc<Task>>>,',
      '}',
      '',
      'impl Task {',
      '    fn new(name: &\'static str) -> Rc<Self> {',
      '        Rc::new(Self {',
      '            name,',
      '            parent: RefCell::new(None),',
      '            children: RefCell::new(Vec::new()),',
      '        })',
      '    }',
      '}',
      '',
      'fn add_child(parent: &Rc<Task>, child: Rc<Task>) {',
      '    parent.children.borrow_mut().push(Rc::clone(&child));',
      '    *child.parent.borrow_mut() = Some(Rc::downgrade(parent));',
      '}',
      '',
      'fn complete(task: &Rc<Task>) {',
      '    let children: Vec<Rc<Task>> = task.children.borrow().clone();',
      '    for child in &children {',
      '        complete(child);',
      '    }',
      '',
      '    if let Some(parent) = task',
      '        .parent',
      '        .borrow()',
      '        .as_ref()',
      '        .and_then(Weak::upgrade)',
      '    {',
      '        parent',
      '            .children',
      '            .borrow_mut()',
      '            .retain(|candidate| !Rc::ptr_eq(candidate, task));',
      '    }',
      '}',
      '',
      'fn main() {',
      '    let root = Task::new("release");',
      '    let test = Task::new("test");',
      '    add_child(&root, Rc::clone(&test));',
      '',
      '    complete(&root);',
      '    assert!(root.children.borrow().is_empty());',
      '',
      '    drop(root);',
      '    drop(test);',
      '}',
      '```',
      '',
      '**Why each change is needed.** The `Weak` parent removes the ownership cycle: the parent owns its children, children do not own their parent. `Weak::upgrade()` gives a temporary strong handle only while navigating upward, returning `None` if the parent is already gone. The cloned child batch releases the shared `RefCell` borrow before recursion; during a child’s completion, the parent’s list is no longer borrowed, so the child can safely remove itself. The current pass still has a stable snapshot of which children to complete. Removing children afterward with `retain` preserves the invariant that a completed task is no longer in its parent’s child list.',
      '',
      '**Changing only the parent link is not enough.** It fixes the leak, but `complete(&root)` still panics because `root.children` is still immutably borrowed across the recursive call that later mutably borrows it. You need both the weak edge and the short-borrow/snapshot policy (or an explicit queue of tasks to detach) for the module to be sound.',
      '',
      '**Scope and alternatives.** This design fits an in-memory tree with shared handles and occasional removal. Semantics should be explicit: a child registered during traversal is not in the current snapshot and waits for a later pass. If task deletion/re-parenting becomes concurrent or very frequent, a `TaskGraph` arena with `Vec<Task>` and typed `TaskId` handles may be clearer: the graph owns every node, parent/child fields are IDs, and completion removes edges by updating lists under `&mut TaskGraph`. That trades per-node runtime borrow checks for explicit node-validity and stale-ID rules, and handles the whole graph’s lifetime in one place.',
    ),
    checklist: [
      'Identified the active shared borrow in the `for` loop head, not the recursive call itself, as the panic source.',
      'Identified the strong `root.children` / `test.parent` cycle as the leak source.',
      'Changed the parent field to `Weak`, used `Rc::downgrade`, and upgraded only for upward navigation.',
      'Released the `children` borrow before recursion by snapshotting handles or queueing work.',
      'Recognised that the leak and panic need independent fixes, and gave a condition for switching to an arena.',
    ],
    references: [
      { label: 'std::cell::RefCell', url: 'https://doc.rust-lang.org/std/cell/struct.RefCell.html' },
      { label: 'std::rc::Weak', url: 'https://doc.rust-lang.org/std/rc/struct.Weak.html' },
      { label: 'The Rust Book: reference cycles can leak memory', url: 'https://doc.rust-lang.org/book/ch15-06-reference-cycles.html' },
    ],
    tags: ['review', 'ownership', 'rc', 'weak', 'refcell', 'reentrancy', 'graph', 'rust'],
    minutes: 16,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Explains the panic as `root.children` still being borrowed in `complete(root)` when the child calls `root.children.borrow_mut()`.',
        'Explains the leak as the strong `Rc` cycle between `root.children` and `test.parent`.',
        'Changes the parent link to `Weak` and breaks the borrow-across-recursion pattern, e.g. by cloning a child snapshot.',
        'States that fixing only the cycle still leaves the runtime borrow panic.',
      ],
      redFlags: [
        'Calls the panic undefined behavior or says the fix is a bigger stack.',
        'Suggests `mem::forget`/`ManuallyDrop` or catching the panic as a normal error.',
        'Changes only the parent to `Weak` and claims both bugs are fixed.',
        'Suggests wrapping the graph in `unsafe impl Send` without addressing aliasing.',
      ],
    },
    staffSignal: ['Separates ownership cycles from runtime borrow conflicts and gives a fix that preserves traversal semantics'],
  },
];
