import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Info,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Waypoints,
  X,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { TypeSystemScene, type TypeSystemSceneId } from '../components/visual/TypeSystemScenes';
import '../styles-visual.css';

const LESSON_ROUTE = '/roadmap/lessons/rust-m5-l1-advanced-type-system';
const NOTES_ROUTE = `${LESSON_ROUTE}/notes`;
const ROADMAP_ROUTE = '/roadmap';

type VisualStep = {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  scene: TypeSystemSceneId;
  concept: string;
  points: string[];
  code: string;
  takeaway: string;
};

const STEPS: VisualStep[] = [
  {
    id: 'proof',
    kicker: 'Foundations · 01',
    title: 'A type is a proof the compiler can check',
    summary:
      'Before any machine code runs, rustc tries to prove that every value is used only in ways its type permits.',
    scene: 'proof',
    concept: 'Types are contracts, not labels',
    points: [
      'Generics say “for all types T” — the caller picks T, your code must work for every choice.',
      'Trait bounds list the abilities your code is allowed to rely on, such as T: Display.',
      'Lifetimes prove that no reference outlives the value it points to.',
      'Advanced features are stronger proof tools for the same job: reject invalid programs early.',
    ],
    code: `fn render<T: Display>(x: T) {
    println!("{x}");
}

// The compiler proves:
// 1. T implements Display
// 2. every borrow is still alive
// 3. there is no conflicting impl`,
    takeaway: 'If a proof obligation fails, there is no machine code to debug — the program never compiles.',
  },
  {
    id: 'map',
    kicker: 'Foundations · 02',
    title: 'Six tools, one proof engine',
    summary:
      'Each feature in this module removes a different class of invalid program at compile time. Click any card to jump straight in.',
    scene: 'map',
    concept: 'A map of the module',
    points: [
      'GATs and HRTBs make borrowing abstractions expressive without giving up compile-time checks.',
      'Variance and PhantomData control when one type can quietly stand in for another.',
      'Coherence keeps trait impls unambiguous; typestate moves protocol rules into types.',
      'dyn Trait gives you an open set of types at the cost of a fat pointer and a vtable indirection.',
    ],
    code: `trait LendingIterator {
    type Item<'a> where Self: 'a;
    fn next(&mut self) -> Option<Self::Item<'_>>;
}

// One trait, six questions:
// borrow? quantify? substitute? impl? state? dispatch?`,
    takeaway: 'Every visual you are about to see answers one question about what the compiler can prove.',
  },
  {
    id: 'gat',
    kicker: 'GATs · 01',
    title: 'Why Iterator cannot lend from itself',
    summary:
      'Iterator::Item is fixed once for the whole iterator. It cannot depend on the lifetime of each next() call — a GAT can.',
    scene: 'gat',
    concept: 'An associated type that depends on a lifetime',
    points: [
      'Standard Iterator picks Item once. Returning a reference into self would force that lifetime to outlive the iterator.',
      'A GAT writes type Item<\'a>, so each call to next(&\'a mut self) produces a type tied to that one borrow.',
      'The lent item is valid until the next call — process it before advancing again.',
      'Trade-off: GAT iterators do not plug into for loops and most Iterator adapters.',
    ],
    code: `trait LendingIterator {
    type Item<'a> where Self: 'a;
    fn next(&mut self) -> Option<Self::Item<'_>>;
}

// Item is a type family indexed by the borrow lifetime,
// instead of one fixed type for the whole iterator.`,
    takeaway: 'GAT = an associated type parameterized by a lifetime or generic parameter.',
  },
  {
    id: 'lending',
    kicker: 'GATs · 02',
    title: 'One chunk at a time, borrowed from the buffer',
    summary:
      'Each call lends a chunk. Calling next() again ends the previous borrow, which is exactly what lets the iterator hand out the next chunk safely.',
    scene: 'lending',
    concept: 'Lending in motion',
    points: [
      'ChunksMut owns its buffer and hands out &mut [T] slices without allocating.',
      'The item borrows self for the duration of one call; you cannot keep it while asking for the next one.',
      'Where Self: \'a keeps the GAT well-formed when the borrowed data must outlive the borrow.',
      'This pattern powers zero-copy parsers, streaming decoders, and pointer families.',
    ],
    code: `impl<'a, T> LendingIterator for ChunksMut<'a, T> {
    type Item<'b> = &'b mut [T] where Self: 'b;

    fn next(&mut self) -> Option<Self::Item<'_>> {
        if self.data.is_empty() { return None; }
        let take = self.n.min(self.data.len());
        let rest = std::mem::take(&mut self.data);
        let (head, tail) = rest.split_at_mut(take);
        self.data = tail;
        Some(head)
    }
}`,
    takeaway: 'The borrow checker enforces one live lent item at a time, so the buffer never needs to be copied.',
  },
  {
    id: 'hrtb',
    kicker: 'HRTBs · 03',
    title: 'A closure that works for every lifetime',
    summary:
      'for<\'a> is a universal quantifier. The callable must accept a borrow of any length, including a temporary created inside the function that calls it.',
    scene: 'hrtb',
    concept: 'Higher-ranked trait bounds',
    points: [
      'A named lifetime in a where clause is one lifetime chosen by the caller — far weaker than it looks.',
      'for<\'a> Fn(&\'a str) -> &\'a str says the closure handles every input lifetime and ties its output to that input.',
      'Elided Fn(&str) -> &str bounds often desugar to an HRTB, but explicit for<\'a> documents the relationship.',
      'The classic use case: accepting a closure that borrows a local value created inside your function.',
    ],
    code: `fn map_local<F>(input: &str, f: F) -> String
where
    F: for<'a> Fn(&'a str) -> &'a str,
{
    let owned = String::from(input);
    f(&owned).to_owned()
}

// owned is local to map_local. Only an HRTB can
// accept a borrow that does not exist at the call site.`,
    takeaway: 'Higher-ranked means “for all lifetimes”, not “for the one lifetime I picked here”.',
  },
  {
    id: 'covariance',
    kicker: 'Variance · 01',
    title: 'When a longer borrow fits a shorter slot',
    summary:
      '&’long T can be used where &’short T is expected: the shared reference is covariant in its lifetime.',
    scene: 'covariance',
    concept: 'Covariance: substitute in the same direction',
    points: [
      'Lifetimes are ordered by outliving: \'static <: \'long <: \'short.',
      '&\'a T is covariant in \'a and in T: more capability or a longer life can stand in for less.',
      'Shortening the usable window is safe for reads — the value is still alive for every access.',
      'A function type flips the input side: fn(T) -> U is contravariant in T and covariant in U.',
    ],
    code: `fn shorten<'short, 'long: 'short>(
    r: &'long str,
) -> &'short str {
    r
}

// &'long T is a subtype of &'short T.
// Covariant in 'a and in T.`,
    takeaway: 'A longer-lived shared reference is safe wherever a shorter one is expected.',
  },
  {
    id: 'invariance',
    kicker: 'Variance · 02',
    title: 'Why &mut T refuses the shortcut',
    summary:
      'Mutable references and interior mutability are invariant in T. Allowing substitution would let safe code store a short-lived value and later read it as long-lived.',
    scene: 'invariance',
    concept: 'Invariance: no substitution in T',
    points: [
      '&\'a mut T is covariant in \'a but invariant in T — you can read and write through it.',
      'Cell<T>, RefCell<T>, and UnsafeCell<T> are invariant in T because they mutate through a shared reference.',
      'If Cell<&\'static str> coerced to Cell<&\'short str>, safe code could store a temporary and read it later as \'static.',
      'PhantomData lets you opt into exactly the variance and ownership behavior your abstraction needs.',
    ],
    code: `let mut slot: &'static str = "static";
let short = String::from("temporary");

// Tempting, but rejected: &mut T is invariant in T.
// let bad: &mut &'static str = &mut slot;
// *bad = short.as_str();
// println!("{slot}"); // would read a dangling reference

// Cell<T> is invariant for the same reason:
// &Cell<&'static str> must not become &Cell<&'short str>.`,
    takeaway: 'Writes turn covariance into a dangling-reference bug, so Rust chooses invariance.',
  },
  {
    id: 'phantom',
    kicker: 'Variance · 03',
    title: 'Adding a type relationship without adding bytes',
    summary:
      'PhantomData<T> tells the compiler what a type logically owns, borrows, or produces — even when the value stores no T at all.',
    scene: 'phantom',
    concept: 'PhantomData: zero bytes, real type information',
    points: [
      'PhantomData is a zero-sized type: a marker field changes variance, drop-check, and auto traits, never the struct layout.',
      'PhantomData<T> implies ownership of T; PhantomData<&\'a mut T> makes T invariant and borrows for \'a.',
      'PhantomData<fn(T)> is contravariant with no ownership; PhantomData<fn() -> T> is covariant with no ownership.',
      'Pick the marker that matches the abstraction\'s real contract, then lock it in with compile-fail tests.',
    ],
    code: `use std::marker::PhantomData;

struct Handle<'a, T> {
    ptr: *const T, // 8 bytes
    _marker: PhantomData<&'a mut T>, // 0 bytes
}

// size_of::<Handle<'_, u64>>() == 8
// Marker: invariant in T, covariant in 'a.`,
    takeaway: 'PhantomData costs zero bytes but changes what the compiler is allowed to prove.',
  },
  {
    id: 'coherence',
    kicker: 'Coherence · 04',
    title: 'One impl, and you must own the type or trait',
    summary:
      'Coherence guarantees a unique impl for every trait/type pair. The orphan rule enforces it locally: at least one side must be local to your crate.',
    scene: 'coherence',
    concept: 'Coherence and the orphan rule',
    points: [
      'impl Trait for Type is allowed only when Trait or Type is local to your crate (modulo generic coverage rules).',
      'A local newtype wrapper makes the type local and gives you a legal place for the impl.',
      '#[repr(transparent)] keeps the wrapper\'s runtime layout identical to the wrapped type.',
      'Public blanket impls are semver-sensitive: they block every downstream crate from writing a more specific impl.',
    ],
    code: `use std::fmt;

// Local newtype: zero runtime overhead, legal impl.
#[repr(transparent)]
struct Wrapper(Vec<u8>);

impl fmt::Display for Wrapper {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{:?}", self.0)
    }
}

// impl fmt::Display for Vec<u8> {} // E0117: both foreign`,
    takeaway: 'Foreign trait + foreign type = orphan impl. A local newtype unlocks the impl at zero runtime cost.',
  },
  {
    id: 'typestate',
    kicker: 'Typestate · 05',
    title: 'Make invalid protocol moves impossible to compile',
    summary:
      'Move protocol state into a type parameter. Only methods valid for that state exist, and zero-sized marker types vanish at runtime.',
    scene: 'typestate',
    concept: 'Typestate with zero-sized markers',
    points: [
      'Encode states as marker types: Connection<Closed> and Connection<Open>.',
      'Implement each method only for the state where it is valid, so write() literally does not exist on Closed.',
      'Markers are zero-sized and carry no runtime tag — the state check happens entirely during type checking.',
      'Fallible or dynamic transitions need a Result or runtime enum; typestate shines when valid moves are known at compile time.',
    ],
    code: `struct Closed;
struct Open;
struct Connection<S> {
    fd: i32,
    _state: PhantomData<S>,
}

impl Connection<Closed> {
    fn open(self) -> Connection<Open> {
        Connection { fd: self.fd, _state: PhantomData }
    }
}
impl Connection<Open> {
    fn write(&self, _bytes: &[u8]) {}
}

// Connection<Closed> has no write() method.`,
    takeaway: 'If write() requires an open connection, do not check a flag at runtime — make the method exist only on Connection<Open>.',
  },
  {
    id: 'dyn-layout',
    kicker: 'dyn Trait · 06',
    title: 'A trait object is two pointers',
    summary:
      '&dyn Trait, Box<dyn Trait>, and Arc<dyn Trait> are fat pointers: one word to the value, one word to its vtable. Dispatch is an indirect call through that table.',
    scene: 'dyn-layout',
    concept: 'Fat pointer = data + vtable',
    points: [
      'A trait object is two machine words on 64-bit targets: (data_ptr, vtable_ptr).',
      'The vtable lives in static read-only data and holds drop_in_place, size, align, and pointers to the dispatchable methods.',
      'A trait is dyn-compatible only if its dispatchable methods avoid generics, Self by value, and unspecified associated types.',
      'Every call is an indirect branch that blocks inlining, but the same handle can own any implementor.',
    ],
    code: `let job = Job::<Running> { id: 7, _state: PhantomData };
let handle: Box<dyn Pollable> = Box::new(job);

handle.poll();
// 1. load vtable ptr from the fat pointer
// 2. load the poll slot
// 3. call Job::poll with data ptr as self

// size_of::<&dyn Pollable>() == 16 on x86_64`,
    takeaway: 'dyn Trait trades monomorphization for an open set of types and one extra indirection per call.',
  },
  {
    id: 'dispatch',
    kicker: 'dyn Trait · 07',
    title: 'Open set vs closed set: pick the dispatch cost',
    summary:
      'dyn Trait keeps the implementor set open for downstream crates. An enum keeps a known set inline, removes vtable indirection, and lets the compiler inline each arm.',
    scene: 'dispatch',
    concept: 'dyn Trait vs enum dispatch',
    points: [
      'Use dyn Trait when the set of types is open: plugin APIs, user-supplied handlers, heterogeneous collections.',
      'Use an enum or enum_dispatch when the variants are known and the path is hot: no vtable, no per-value heap allocation.',
      'Enums require editing one definition to add a variant; dyn allows downstream crates to add types without touching yours.',
      'Profile first. Either choice can win depending on whether allocation, inlining, or build-time extensibility dominates.',
    ],
    code: `#[enum_dispatch(Handler)]
enum HandlerKind {
    Http(HttpHandler),
    Grpc(GrpcHandler),
}

// Or hand-written dispatch:
impl HandlerKind {
    fn handle(&self, req: &Request) {
        match self {
            Self::Http(h) => h.handle(req),
            Self::Grpc(h) => h.handle(req),
        }
    }
}`,
    takeaway: 'dyn for extension without edits; enum for a known, performance-sensitive set.',
  },
];

const CHAPTERS: { id: string; title: string; tag: string; steps: number[] }[] = [
  { id: 'foundations', title: 'Foundations', tag: 'proof engine', steps: [0, 1] },
  { id: 'lending', title: 'Lending & lifetimes', tag: 'GATs · HRTBs', steps: [2, 3, 4] },
  { id: 'variance', title: 'Variance', tag: 'substitution', steps: [5, 6, 7] },
  { id: 'coherence', title: 'Coherence & state', tag: 'impls · protocol', steps: [8, 9] },
  { id: 'dispatch', title: 'Dynamic dispatch', tag: 'layout', steps: [10, 11] },
];

const SCENE_TO_STEP: Record<TypeSystemSceneId, number> = STEPS.reduce(
  (map, step, index) => ({ ...map, [step.scene]: index }),
  {} as Record<TypeSystemSceneId, number>,
);

function chapterForStep(stepIndex: number) {
  return CHAPTERS.find((chapter) => chapter.steps.includes(stepIndex)) ?? CHAPTERS[0];
}

/** Read a 1-based `?step=` deep link. Returns a zero-based, clamped index. */
function readInitialStep(search: string) {
  const raw = Number(new URLSearchParams(search).get('step'));
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(STEPS.length - 1, Math.trunc(raw) - 1));
}

export function VisualTypeSystem() {
  const { store, updateSettings } = useProgress();
  const location = useLocation();
  const navigate = useNavigate();
  const initialStep = readInitialStep(location.search);
  const [stepIndex, setStepIndex] = useState(initialStep);
  const [visited, setVisited] = useState<Set<number>>(
    () => new Set(Array.from({ length: initialStep + 1 }, (_, index) => index)),
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const mode = store.settings.mode;
  const theme = store.settings.theme;
  const isLight =
    theme === 'light' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: light)').matches);

  const current = STEPS[stepIndex];
  const chapter = useMemo(() => chapterForStep(stepIndex), [stepIndex]);
  const progress = Math.round((visited.size / STEPS.length) * 100);

  useEffect(() => {
    setVisited((previous) => {
      if (previous.has(stepIndex)) return previous;
      const next = new Set(previous);
      next.add(stepIndex);
      return next;
    });
  }, [stepIndex]);

  // Keep the URL `?step=` deep link and browser back/forward in sync.
  useEffect(() => {
    setStepIndex(readInitialStep(location.search));
  }, [location.search]);

  useEffect(() => {
    document.body.classList.toggle('vl-drawer-open', drawerOpen);
    return () => document.body.classList.remove('vl-drawer-open');
  }, [drawerOpen]);

  if (mode !== 'rust') {
    return (
      <div className="vl-root vl-gate-root" data-theme={isLight ? 'light' : 'dark'}>
        <div className="vl-gate">
          <span className="vl-brand-mark" aria-hidden="true">
            <Waypoints size={24} strokeWidth={2.2} />
          </span>
          <p className="vl-kicker">Visual lesson · Rust Module 05</p>
          <h1>This lesson lives in Rust mode</h1>
          <p>
            This visual lesson covers Rust&apos;s advanced type system. Switch modes to open it —
            C++ material stays in the C++ lens, and this Rust-only lesson stays here.
          </p>
          <div className="vl-gate-actions">
            <button
              type="button"
              className="vl-btn vl-btn-primary"
              onClick={() => updateSettings({ mode: 'rust' })}
            >
              Switch to Rust mode <ArrowRight size={15} aria-hidden="true" />
            </button>
            <Link to="/" className="vl-btn vl-btn-ghost">
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const goTo = (index: number) => {
    const bounded = Math.max(0, Math.min(STEPS.length - 1, index));
    setStepIndex(bounded);
    setDrawerOpen(false);
    navigate({ pathname: location.pathname, search: `?step=${bounded + 1}` }, { replace: true });
  };

  const jumpToScene = (scene: TypeSystemSceneId) => {
    const target = SCENE_TO_STEP[scene];
    if (typeof target === 'number') goTo(target);
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  const prev = stepIndex > 0 ? STEPS[stepIndex - 1] : undefined;
  const next = stepIndex < STEPS.length - 1 ? STEPS[stepIndex + 1] : undefined;

  return (
    <div className="vl-root" data-theme={isLight ? 'light' : 'dark'}>
      <header className="vl-header">
        <button
          type="button"
          className="vl-icon-btn vl-menu-btn"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open lesson outline"
        >
          <Menu size={19} />
        </button>

        <Link to={ROADMAP_ROUTE} className="vl-brand" aria-label="Back to roadmap">
          <span className="vl-brand-mark" aria-hidden="true">
            <Waypoints size={20} strokeWidth={2.3} />
          </span>
          <span className="vl-brand-text">
            <strong>BridgeLab</strong>
            <small>Visual lesson</small>
          </span>
        </Link>

        <nav className="vl-tabs" aria-label="Lesson views">
          <span className="vl-tab is-active">
            <Sparkles size={15} aria-hidden="true" /> Visual lesson
          </span>
          <Link to={NOTES_ROUTE} className="vl-tab">
            <BookOpen size={15} aria-hidden="true" /> Full notes
          </Link>
        </nav>

        <div className="vl-header-actions">
          <span className="vl-mode-chip">Rust · M05</span>
          <button
            type="button"
            className="vl-icon-btn"
            onClick={() => updateSettings({ theme: isLight ? 'dark' : 'light' })}
            aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            title={isLight ? 'Dark theme' : 'Light theme'}
          >
            {isLight ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <Link to={ROADMAP_ROUTE} className="vl-btn vl-btn-ghost vl-exit">
            <ArrowLeft size={15} aria-hidden="true" /> Roadmap
          </Link>
        </div>
      </header>

      <div className="vl-shell">
        {drawerOpen && (
          <button
            type="button"
            className="vl-drawer-backdrop"
            aria-label="Close lesson outline"
            onClick={() => setDrawerOpen(false)}
          />
        )}

        <aside className={`vl-drawer${drawerOpen ? ' is-open' : ''}`} aria-label="Lesson outline">
          <div className="vl-drawer-head">
            <div className="vl-drawer-head-top">
              <p className="vl-kicker">Rust · Module 05</p>
              <button
                type="button"
                className="vl-icon-btn vl-drawer-close"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close lesson outline"
              >
                <X size={18} />
              </button>
            </div>
            <h2>Advanced Type System</h2>
            <p>Six visual contracts · {STEPS.length} steps</p>
          </div>

          <nav className="vl-outline">
            {CHAPTERS.map((item, chapterIndex) => (
              <div className="vl-outline-chapter" key={item.id}>
                <div className="vl-outline-chapter-head">
                  <span className="vl-outline-num">{String(chapterIndex + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <small>{item.tag}</small>
                  </div>
                </div>
                <div className="vl-outline-steps">
                  {item.steps.map((index) => {
                    const step = STEPS[index];
                    const active = index === stepIndex;
                    const seen = visited.has(index);
                    return (
                      <button
                        key={step.id}
                        type="button"
                        className={`vl-outline-step${active ? ' is-active' : ''}${seen ? ' is-visited' : ''}`}
                        onClick={() => goTo(index)}
                        aria-current={active ? 'step' : undefined}
                      >
                        <span className="vl-outline-dot">
                          {seen && !active ? <Check size={11} aria-hidden="true" /> : index + 1}
                        </span>
                        <span>{step.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="vl-drawer-foot">
            <div className="vl-drawer-progress-row">
              <span>Explored</span>
              <strong>
                {visited.size}/{STEPS.length}
              </strong>
            </div>
            <div
              className="vl-progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label="Steps explored"
            >
              <span style={{ width: `${progress}%` }} />
            </div>
            <Link to={NOTES_ROUTE} className="vl-drawer-link">
              Read the full written notes <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </aside>

        <main className="vl-main">
          <section className="vl-stage-col">
            <div className="vl-crumbs">
              <span>Rust M05</span>
              <ChevronRight size={13} aria-hidden="true" />
              <span>{chapter.title}</span>
              <ChevronRight size={13} aria-hidden="true" />
              <span>
                Step {stepIndex + 1} of {STEPS.length}
              </span>
            </div>

            <article className="vl-stage">
              <header className="vl-stage-head">
                <div>
                  <p className="vl-kicker">{current.kicker}</p>
                  <h1>{current.title}</h1>
                  <p className="vl-summary">{current.summary}</p>
                </div>
                <div className="vl-stage-index" aria-hidden="true">
                  <span>STEP</span>
                  <strong>{String(stepIndex + 1).padStart(2, '0')}</strong>
                  <small>/ {STEPS.length}</small>
                </div>
              </header>

              <section className="vl-brief" aria-label="Concept and code">
                <div className="vl-concept">
                  <p className="vl-kicker">Concept</p>
                  <h2>{current.concept}</h2>
                  <ul className="vl-points">
                    {current.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>

                <div className="vl-code-card">
                  <div className="vl-code-head">
                    <span>rust</span>
                    <button type="button" onClick={copyCode} aria-label="Copy code snippet">
                      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <pre>
                    <code>{current.code}</code>
                  </pre>
                </div>
              </section>

              <div className="vl-board" key={current.id}>
                <TypeSystemScene id={current.scene} onJump={jumpToScene} />
              </div>

              <footer className="vl-stage-foot">
                <Sparkles size={15} aria-hidden="true" />
                <span>
                  <strong>Mental model:</strong> {current.takeaway}
                </span>
              </footer>
            </article>

            <p className="vl-scope-note">
              <Info size={15} aria-hidden="true" />
              <span>
                Visual lesson for Rust Module 05. Progress still lives in localStorage, and the full
                written notes are one click away.
              </span>
            </p>
          </section>
        </main>
      </div>

      <footer className="vl-stepbar" aria-label="Lesson step controls">
        <div className="vl-stepbar-inner">
          <button
            type="button"
            className="vl-stepbar-nav is-prev"
            onClick={() => goTo(stepIndex - 1)}
            disabled={!prev}
            aria-label={prev ? `Previous step: ${prev.concept}` : 'Previous step'}
          >
            <ChevronLeft size={18} aria-hidden="true" />
            <span>
              <small>Previous</small>
              <strong>{prev ? prev.concept : 'Start of lesson'}</strong>
            </span>
          </button>

          <div className="vl-step-pills" aria-label="Jump to step">
            {STEPS.map((step, index) => (
              <button
                key={step.id}
                type="button"
                className={`vl-step-pill${index === stepIndex ? ' is-active' : ''}${visited.has(index) ? ' is-visited' : ''}`}
                onClick={() => goTo(index)}
                aria-label={`Step ${index + 1}: ${step.title}`}
                aria-current={index === stepIndex ? 'step' : undefined}
              >
                {index + 1}
              </button>
            ))}
          </div>

          <span className="vl-stepbar-count">
            {stepIndex + 1} / {STEPS.length}
          </span>

          {next ? (
            <button
              type="button"
              className="vl-stepbar-nav is-next"
              onClick={() => goTo(stepIndex + 1)}
              aria-label={`Next step: ${next.concept}`}
            >
              <span>
                <small>Next</small>
                <strong>{next.concept}</strong>
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          ) : (
            <Link
              to={NOTES_ROUTE}
              className="vl-stepbar-nav is-next is-finish"
              aria-label="Lesson finished. Open the full written notes"
            >
              <span>
                <small>Lesson finished</small>
                <strong>Read full notes</strong>
              </span>
              <Check size={18} aria-hidden="true" />
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}
