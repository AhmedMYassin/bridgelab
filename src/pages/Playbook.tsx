import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  FileCode2,
  Hammer,
  Layers,
  Mic,
  Search,
  ShieldAlert,
  Target,
} from 'lucide-react';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/ui';
import { useProgress } from '../context/ProgressContext';
import { MODE_META } from '../lib/mode';

const READING_PASS = [
  {
    title: 'What is this construct promising?',
    body: 'Name the contract in one sentence. A reference promises valid access; a Result says failure is part of the API; a template says operations are checked when instantiated; unsafe says a safety invariant is being asserted.',
    prompt: '“This code is claiming that … must hold.”',
  },
  {
    title: 'Who owns each value, and how long does it live?',
    body: 'Map each buffer, object, and handle to an owner and a lifetime. Ask whether a value is on the stack, in a container, in a shared allocation, in static storage, or borrowed. Then find every early return, move, drop, or delete.',
    prompt: '“The owner is … and it stays alive until ….”',
  },
  {
    title: 'What is copied, moved, borrowed, or aliased?',
    body: 'In C++, check value categories, overload selection, and references/views. In Rust, check moves versus Copy/Clone and shared versus mutable borrows. In both, check whether mutation or reallocation invalidates an existing reference or iterator.',
    prompt: '“This assignment copies/moves/borrows …, so the old handle is ….”',
  },
  {
    title: 'What happens when something fails?',
    body: 'Trace the error path: error return, exception, panic, cancellation, timeout, partial write, or retry. Ask what invariant holds at each suspension or unwind point and whether cleanup is fallible or asynchronous.',
    prompt: '“If this allocation/call/await fails here, the state left behind is ….”',
  },
  {
    title: 'What is the build and runtime context?',
    body: 'Source alone is not a program. Check compilation stage, includes/modules, features, target triple, ABI, linkage, threading model, and the actual runtime/executor. Many “impossible” bugs are mismatched build or concurrency contexts.',
    prompt: '“This could differ across builds because ….”',
  },
  {
    title: 'How would I verify this reading?',
    body: 'Reduce to a small test, compile with warnings, run sanitizers/Miri where appropriate, add a static assertion for layout, or inspect symbols/assembly. Verification turns a guess into evidence without requiring syntax memorization.',
    prompt: '“The cheapest check that would falsify my explanation is ….”',
  },
];

const C_LENS = [
  'Destructor/owner: does this type own memory or merely observe it?',
  'Copies and moves: which special member runs here, and can the source still be used?',
  'Templates/concepts/overloads: which instantiation or overload is selected?',
  'Exceptions: what is the guarantee if this call throws midway?',
  'Lifetime and aliasing: can a reference, iterator, view, or pointer outlive its storage?',
  'Linkage/ODR: is this definition visible consistently across translation units?',
];

const RUST_LENS = [
  'Moves and Copy/Clone: did ownership transfer, and can the old binding be used?',
  'Borrows and lifetimes: shared or mutable? What keeps the referent alive?',
  'Traits and generics: is dispatch static monomorphization or a dyn Trait object?',
  'Result/Option/panic: is failure recoverable, absent, or a bug?',
  'Interior mutability and unsafe: which compile-time rule moved to runtime or proof obligation?',
  'Async/Send/Sync: what lives across an await, and which thread may poll or mutate it?',
];

const BUILD_LENS = [
  'Which stage failed: preprocess/compile, archive/link, load, or run?',
  'Which flags, features, target, and dependency versions produced this artifact?',
  'Do public declarations/headers/modules match the linked definitions and ABI?',
  'Who allocates and who frees across a language or library boundary?',
  'Can an exception or panic cross the boundary, and what about layout/alignment?',
];

const READINESS = [
  'I can explain a snippet’s contract without guessing from variable names alone.',
  'I can say who owns each value and when the borrow ends.',
  'I can trace at least one failure, unwind, cancellation, or concurrency interleaving.',
  'I can read a diagnostic from the first root error and predict what the cascade will mention.',
  'I can choose a test, sanitizer, Miri run, or symbol check to confirm my reading.',
  'I can use the right terminology without needing to look up syntax trivia.',
];

const PRACTICE_LINKS = [
  {
    to: '/learn?kind=interview',
    icon: BookOpen,
    title: 'Roadmap interview questions',
    body: 'Answer a module interview question, then compare with the module context.',
  },
  {
    to: '/learn?kind=exercise',
    icon: ShieldAlert,
    title: 'Roadmap exercises',
    body: 'Work a module exercise and check the objectives, topics, and exit skills.',
  },
  {
    to: '/roadmap',
    icon: Layers,
    title: 'Roadmap modules',
    body: 'Read prerequisites, topics, mini-projects, and track module progress.',
  },
  {
    to: '/labs/code',
    icon: FileCode2,
    title: 'Code Lab',
    body: 'Review realistic C++ and Rust modules and explain the invariant behind the bug.',
  },
  {
    to: '/labs/build',
    icon: Hammer,
    title: 'Build Lab',
    body: 'Read build graphs, diagnostics, CMake/Cargo contracts, and ABI boundaries.',
  },
  {
    to: '/mock',
    icon: Mic,
    title: 'Mock loops',
    body: 'Practice quick drills or a blueprinted staff loop under time pressure.',
  },
];

const C_SNIPPET = `std::string make_label(int id) {
    return "job-" + std::to_string(id);
}

std::string_view label_view(int id) {
    std::string label = make_label(id);
    return label; // what owns these characters?
}`;

const RUST_SNIPPET = `fn apply_twice<F: Fn()>(f: F) {
    f();
    f();
}

fn main() {
    let mut count = 0;
    apply_twice(|| count += 1); // why does Fn not fit?
    println!("{count}");
}`;

export function Playbook() {
  const { store } = useProgress();
  const mode = store.settings.mode ?? 'cpp';
  const modeLabel = MODE_META[mode].label;

  return (
    <div className="playbook-page">
      <PageHeader
        eyebrow={`Reading method · ${modeLabel} mode`}
        title="Read any snippet. Learn concepts, not syntax."
        description={`The goal is not to memorize keywords. It is to build durable mental models of ownership, lifetimes, dispatch, errors, concurrency, and build contracts, so an unfamiliar snippet or diagnostic becomes readable. This page shows the ${modeLabel} lens and the shared bridge lens; the other language lens appears when you switch modes.`}
        actions={
          <Link to="/learn?kind=interview" className="btn btn-primary">
            <BookOpen size={16} aria-hidden="true" />
            Practice questions
          </Link>
        }
      />

      <section className="panel playbook-promise">
        <div className="playbook-promise-copy">
          <p className="eyebrow">The learning contract</p>
          <h2>Concepts first. Syntax second. Code reading always.</h2>
          <p>
            BridgeLab asks you to explain the <strong>mechanism</strong>, the <strong>trade-off</strong>, and the{' '}
            <strong>failure mode</strong> before revealing the reference context. Syntax is a surface detail you can look
            up. Concepts tell you what a snippet is trying to do, what it assumes, and where it breaks.
          </p>
        </div>
        <div className="playbook-pillars">
          <div>
            <span className="playbook-pillar-icon tone-accent">
              <Brain size={18} aria-hidden="true" />
            </span>
            <strong>Explain the why</strong>
            <p>Name the rule, why it exists, and what bug it prevents.</p>
          </div>
          <div>
            <span className="playbook-pillar-icon tone-teal">
              <Search size={18} aria-hidden="true" />
            </span>
            <strong>Trace the snippet</strong>
            <p>Follow ownership, control flow, errors, and build context line by line.</p>
          </div>
          <div>
            <span className="playbook-pillar-icon tone-violet">
              <Target size={18} aria-hidden="true" />
            </span>
            <strong>Verify your reading</strong>
            <p>Use a test, diagnostic, sanitizer, or invariant to check the model.</p>
          </div>
        </div>
      </section>

      <section className="panel playbook-pass">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Reading pass</p>
            <h2>Six questions for any unfamiliar snippet</h2>
          </div>
          <Layers size={18} className="muted" aria-hidden="true" />
        </div>
        <ol className="playbook-steps">
          {READING_PASS.map((step, index) => (
            <li key={step.title}>
              <span className="playbook-step-number">{index + 1}</span>
              <div>
                <strong>{step.title}</strong>
                <p>{step.body}</p>
                <span className="playbook-say">{step.prompt}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="playbook-grid single">
        {mode === 'cpp' ? (
          <section className="panel playbook-lens">
            <div className="panel-head">
              <div>
                <p className="eyebrow">C++ lens</p>
                <h2>Lifetimes, values, and object model</h2>
              </div>
            </div>
            <CodeBlock
              code={{
                language: 'cpp',
                content: C_SNIPPET,
                caption: 'Trace the owner and the return type before reading syntax.',
              }}
            />
            <ul className="playbook-list">
              {C_LENS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : (
          <section className="panel playbook-lens">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Rust lens</p>
                <h2>Ownership, borrows, and dispatch</h2>
              </div>
            </div>
            <CodeBlock
              code={{
                language: 'rust',
                content: RUST_SNIPPET,
                caption: 'Read the bound as a contract: which closures satisfy Fn?',
              }}
            />
            <ul className="playbook-list">
              {RUST_LENS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="playbook-grid">
        <section className="panel playbook-lens">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Shared lens</p>
              <h2>Build, ABI, and system boundaries</h2>
            </div>
          </div>
          <ul className="playbook-list">
            {BUILD_LENS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="playbook-callout">
            <ShieldAlert size={16} aria-hidden="true" />
            <p>
              When a bug “only happens in release”, “only on CI”, or “only across the FFI boundary”, stop reading
              just the function body. Read the build graph, the ABI contract, and the concurrency context.
            </p>
          </div>
        </section>

        <section className="panel playbook-lens">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Self-check</p>
              <h2>You understand a snippet when…</h2>
            </div>
            <CheckCircle2 size={18} className="muted" aria-hidden="true" />
          </div>
          <ul className="playbook-checklist">
            {READINESS.map((item) => (
              <li key={item}>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="panel-note">
            Vocabulary helps you communicate. Understanding means you can predict behavior, read diagnostics, spot
            unsafe assumptions, and explain the mechanism in your own words.
          </p>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Practice routes</p>
            <h2>Turn the reading method into reps</h2>
          </div>
          <ArrowRight size={18} className="muted" aria-hidden="true" />
        </div>
        <div className="playbook-practice-grid">
          {PRACTICE_LINKS.map(({ to, icon: Icon, title, body }) => (
            <Link key={to} to={to} className="playbook-practice-card">
              <span className="playbook-practice-icon">
                <Icon size={18} aria-hidden="true" />
              </span>
              <div>
                <strong>{title}</strong>
                <p>{body}</p>
              </div>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          ))}
        </div>
        <p className="panel-note">
          Recalling an answer in your mind before revealing is the core exercise: it trains retrieval, exposes gaps, and makes
          comparison against the reference context meaningful. Reveal the context, then grade yourself honestly.
        </p>
      </section>
    </div>
  );
}
