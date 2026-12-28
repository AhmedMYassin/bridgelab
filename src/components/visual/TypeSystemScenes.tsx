import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';

export type TypeSystemSceneId =
  | 'proof'
  | 'map'
  | 'gat'
  | 'lending'
  | 'hrtb'
  | 'covariance'
  | 'invariance'
  | 'phantom'
  | 'coherence'
  | 'typestate'
  | 'dyn-layout'
  | 'dispatch';

type SceneProps = {
  id: TypeSystemSceneId;
  onJump: (scene: TypeSystemSceneId) => void;
};

type Tone = 'cream' | 'peach' | 'mint' | 'blue' | 'dark' | 'red' | 'gold';

function Block({
  tone = 'dark',
  eyebrow,
  title,
  sub,
  mono = false,
  className = '',
  children,
}: {
  tone?: Tone;
  eyebrow?: string;
  title?: string;
  sub?: string;
  mono?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`vs-block tone-${tone} ${className}`.trim()}>
      {eyebrow && <span className="vs-block-eyebrow">{eyebrow}</span>}
      {title && <strong className={mono ? 'vs-mono' : ''}>{title}</strong>}
      {sub && <span className="vs-block-sub">{sub}</span>}
      {children}
    </div>
  );
}

function Arrow({
  label,
  tone = 'muted',
  vertical = false,
}: {
  label?: string;
  tone?: 'muted' | 'accent' | 'blue' | 'mint' | 'red';
  vertical?: boolean;
}) {
  return (
    <div className={`vs-arrow tone-${tone}${vertical ? ' is-vertical' : ''}`} aria-hidden="true">
      <span className="vs-arrow-line" />
      {label && <span className="vs-arrow-label">{label}</span>}
      <span className="vs-arrow-head" />
    </div>
  );
}

function CheckRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="vs-check-row">
      <CheckCircle2 size={15} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 01 — proof                                                                 */
/* -------------------------------------------------------------------------- */
function ProofScene() {
  return (
    <div className="vs-flow vs-flow-proof">
      <div className="vs-col">
        <span className="vs-caption">You write</span>
        <Block tone="dark" eyebrow="src/main.rs" mono>
          <code className="vs-code-inline">
            <span className="vs-kw">fn</span> render&lt;T: Display&gt;(
            <br />
            &nbsp;&nbsp;x: T) {'{'}
            <br />
            &nbsp;&nbsp;println!(<span className="vs-str">"{'{x}'}"</span>);
            <br />
            {'}'}
          </code>
        </Block>
      </div>
      <Arrow label="proof obligations" tone="accent" />
      <div className="vs-col">
        <span className="vs-caption">rustc must prove</span>
        <div className="vs-checks">
          <CheckRow>
            <code>T: Display</code> is satisfied
          </CheckRow>
          <CheckRow>Every borrow is still alive</CheckRow>
          <CheckRow>No conflicting trait impls</CheckRow>
          <div className="vs-check-row is-blocked">
            <XCircle size={15} aria-hidden="true" />
            <span>Any path to undefined behavior</span>
          </div>
        </div>
      </div>
      <Arrow label="only then" tone="muted" />
      <div className="vs-col">
        <span className="vs-caption">Runtime</span>
        <Block
          tone="mint"
          eyebrow="machine code"
          title="Safe to execute"
          sub="The checks are erased — the guarantees are not."
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 02 — map                                                                   */
/* -------------------------------------------------------------------------- */
const MAP_ITEMS: {
  scene: TypeSystemSceneId;
  n: string;
  title: string;
  line: string;
  tone: Tone;
}[] = [
  { scene: 'gat', n: '01', title: 'GATs', line: 'Lend a borrow from self', tone: 'peach' },
  { scene: 'hrtb', n: '02', title: 'HRTBs', line: 'Work for every lifetime', tone: 'cream' },
  { scene: 'covariance', n: '03', title: 'Variance', line: 'Know when types substitute', tone: 'blue' },
  { scene: 'coherence', n: '04', title: 'Coherence', line: 'One impl, owned locally', tone: 'mint' },
  { scene: 'typestate', n: '05', title: 'Typestate', line: 'Put protocol state in the type', tone: 'gold' },
  { scene: 'dyn-layout', n: '06', title: 'dyn Trait', line: 'Pay for an open set precisely', tone: 'peach' },
];

function MapScene({ onJump }: { onJump: (scene: TypeSystemSceneId) => void }) {
  return (
    <div className="vs-map-wrap">
      <div className="vs-map-hub">
        <span className="vs-map-hub-dot" aria-hidden="true" />
        <span>
          <strong>rustc</strong> · proof engine
        </span>
        <span className="vs-caption">click a card to jump in</span>
      </div>
      <div className="vs-map-grid">
        {MAP_ITEMS.map((item) => (
          <button
            key={item.scene}
            type="button"
            className={`vs-map-card tone-border-${item.tone}`}
            onClick={() => onJump(item.scene)}
          >
            <span className="vs-map-n">{item.n}</span>
            <strong>{item.title}</strong>
            <span>{item.line}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 03 — GAT                                                                   */
/* -------------------------------------------------------------------------- */
function GatScene() {
  return (
    <div className="vs-compare-stack">
      <div className="vs-compare-row is-blocked">
        <div className="vs-compare-side">
          <span className="vs-pill vs-pill-red">std::iter::Iterator</span>
          <strong>Item is fixed once</strong>
          <span className="vs-caption">Cannot name the borrow of each call</span>
        </div>
        <div className="vs-compare-body">
          <Block
            tone="dark"
            eyebrow="self"
            title="Buffer [A][B][C]"
            sub="owned by the iterator"
            mono
          />
          <Arrow label="next()" tone="muted" />
          <Block
            tone="red"
            eyebrow="type Item = &'x mut [T]"
            title="Which lifetime is 'x?"
            sub="It must outlive the iterator — so it cannot point into self."
            mono
          />
          <span className="vs-stamp is-red">cannot lend from self</span>
        </div>
      </div>

      <div className="vs-compare-row is-allowed">
        <div className="vs-compare-side">
          <span className="vs-pill vs-pill-green">LendingIterator · GAT</span>
          <strong>Item depends on the call</strong>
          <span className="vs-caption">Each call picks a fresh lifetime</span>
        </div>
        <div className="vs-compare-body">
          <Block
            tone="dark"
            eyebrow="self"
            title="ChunksMut"
            sub="owns the buffer and cursor"
            mono
          />
          <Arrow label="next()" tone="accent" />
          <Block
            tone="peach"
            eyebrow="type Item<'a> = &'a mut [T]"
            title="Borrow lives for 'a"
            sub="One chunk is lent, then returned before the next call."
            mono
          />
          <span className="vs-stamp is-green">lends safely</span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 04 — lending in motion                                                     */
/* -------------------------------------------------------------------------- */
const CHUNKS = ['chunk 0', 'chunk 1', 'chunk 2'];

function LendingScene() {
  const [phase, setPhase] = useState(0);
  const done = phase >= CHUNKS.length;

  return (
    <div className="vs-lending">
      <div className="vs-lending-top">
        <div className="vs-buffer-card">
          <div className="vs-buffer-head">
            <span className="vs-caption">buffer · owned by ChunksMut</span>
            <span className="vs-mono vs-buffer-index">
              self.data = &amp;data[{Math.min(phase, CHUNKS.length) * 2}..]
            </span>
          </div>
          <div className="vs-chunks">
            {CHUNKS.map((chunk, index) => {
              const isActive = index === phase - 1;
              const isSpent = index < phase - 1;
              return (
                <div
                  key={chunk}
                  className={`vs-chunk${isActive ? ' is-active' : ''}${isSpent ? ' is-spent' : ''}`}
                >
                  <span className="vs-chunk-tag">{chunk}</span>
                  <div className="vs-chunk-cells" aria-hidden="true">
                    <i />
                    <i />
                  </div>
                  <span className="vs-chunk-state">
                    {isActive ? 'lent now' : isSpent ? 'released' : phase === index ? 'next' : 'waiting'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <Arrow label="returns" tone="accent" />

        <div className="vs-lent-slot" aria-live="polite">
          {phase === 0 && (
            <Block
              tone="dark"
              eyebrow="no active borrow"
              title="Option<Item>"
              sub="Call next() to lend the first chunk to the caller."
            />
          )}
          {phase > 0 && !done && (
            <Block
              tone="peach"
              eyebrow={`LIVE BORROW · &'${phase} mut [T]`}
              title={`Some(&'${phase} mut ${CHUNKS[phase - 1]})`}
              sub="Valid until next() is called again. Read or write this chunk now."
              mono
            />
          )}
          {done && (
            <Block
              tone="mint"
              eyebrow="iterator exhausted"
              title="None"
              sub="Every chunk was lent in order, with no heap allocation."
              mono
            />
          )}
        </div>
      </div>

      <div className="vs-timeline-strip" aria-label="Borrow timeline">
        {[0, 1, 2].map((n) => (
          <div
            key={n}
            className={`vs-timeline-step${phase > n + 1 ? ' is-done' : ''}${phase === n + 1 ? ' is-live' : ''}`}
          >
            <span>next() #{n + 1}</span>
            <small>
              {phase === n + 1 ? 'item alive' : phase > n + 1 ? 'borrow ended' : 'not called'}
            </small>
          </div>
        ))}
      </div>

      {phase > 0 && !done && (
        <div className="vs-note-strip">
          <ShieldAlert size={15} aria-hidden="true" />
          <span>
            The previous item is no longer usable: calling <code>next()</code> ended its borrow.
          </span>
        </div>
      )}

      <div className="vs-controls">
        <button
          type="button"
          className="vs-btn vs-btn-primary"
          onClick={() => setPhase((current) => Math.min(CHUNKS.length, current + 1))}
          disabled={done}
        >
          <Play size={14} aria-hidden="true" />
          {done ? 'Exhausted' : phase === 0 ? 'Call next()' : 'Call next() again'}
        </button>
        <button
          type="button"
          className="vs-btn vs-btn-ghost"
          onClick={() => setPhase(0)}
          disabled={phase === 0}
        >
          <RotateCcw size={14} aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 05 — HRTB                                                                  */
/* -------------------------------------------------------------------------- */
function HrtbScene() {
  return (
    <div className="vs-hrtb">
      <div className="vs-quantifier">
        <span className="vs-forall">∀ 'a</span>
        <Block
          tone="peach"
          eyebrow="the closure's promise"
          title="for<'a> Fn(&'a str) -> &'a str"
          sub="Accept a borrow of any lifetime and return a reference tied to that same input."
          mono
        />
      </div>

      <div className="vs-call-lanes">
        <div className="vs-lane">
          <span className="vs-lane-tag">call 1 · a local temporary inside map_local</span>
          <Block
            tone="dark"
            eyebrow="owned: String"
            title={'let owned = String::from(input);'}
            sub="This allocation lives only inside the helper."
            mono
          />
          <Arrow label="borrow &owned" tone="accent" vertical />
          <Block
            tone="mint"
            eyebrow="returned String"
            title={"f(&owned).to_owned()"}
            sub="'a is instantiated to the short local lifetime — accepted."
            mono
          />
        </div>

        <div className="vs-lane">
          <span className="vs-lane-tag">call 2 · the caller's own input</span>
          <Block
            tone="dark"
            eyebrow="caller scope"
            title={'map_local(&input, f)'}
            sub="A completely different lifetime, in another stack frame."
            mono
          />
          <Arrow label="borrow &input" tone="accent" vertical />
          <Block
            tone="mint"
            eyebrow="returned String"
            title={"same closure, other 'a"}
            sub="One closure handles both calls because the bound is higher-ranked."
            mono
          />
        </div>
      </div>

      <div className="vs-note-strip is-blocked">
        <AlertTriangle size={15} aria-hidden="true" />
        <span>
          A single named lifetime <code>&lt;'a&gt;</code> is chosen by the caller. It cannot also
          accept <code>owned</code>&apos;s short local borrow inside the function.
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 06 — covariance                                                            */
/* -------------------------------------------------------------------------- */
function CovarianceScene() {
  return (
    <div className="vs-variance">
      <div className="vs-timeline-card">
        <span className="vs-caption">Lifetime timeline</span>
        <div className="vs-time-row">
          <span className="vs-time-label">'long</span>
          <div className="vs-time-track">
            <div className="vs-time-bar tone-peach" style={{ width: '94%' }}>
              <span>&amp;'long T</span>
            </div>
          </div>
        </div>
        <div className="vs-time-row">
          <span className="vs-time-label">'short</span>
          <div className="vs-time-track">
            <div className="vs-time-bar tone-cream" style={{ width: '56%' }}>
              <span>&amp;'short T</span>
            </div>
          </div>
        </div>
        <div className="vs-time-note">
          <code>'long: 'short</code> means the longer bar contains the shorter one.
        </div>
      </div>

      <div className="vs-substitute">
        <Block
          tone="blue"
          eyebrow="provided"
          title="&'long T"
          sub="Readable everywhere until 'long ends"
          mono
        />
        <Arrow label="substitutes for" tone="mint" />
        <Block
          tone="cream"
          eyebrow="expected"
          title="&'short T"
          sub="Only needs to be readable inside 'short"
          mono
        />
      </div>

      <div className="vs-check-strip">
        <CheckCircle2 size={16} aria-hidden="true" />
        <span>
          <strong>Covariant in 'a and T.</strong> A shared reference only reads, so shortening its
          usable window cannot create a dangling reference.
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 07 — invariance                                                            */
/* -------------------------------------------------------------------------- */
type VarianceMode = 'shared' | 'mut' | 'cell';

function InvarianceScene() {
  const [mode, setMode] = useState<VarianceMode>('mut');

  return (
    <div className="vs-variance">
      <div className="vs-tabs" role="tablist" aria-label="Choose a reference type">
        {(
          [
            ['shared', "&'a T"],
            ['mut', "&'a mut T"],
            ['cell', 'Cell<T>'],
          ] as [VarianceMode, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={`vs-tab${mode === key ? ' is-active' : ''}`}
            onClick={() => setMode(key)}
          >
            <code>{label}</code>
          </button>
        ))}
      </div>

      {mode === 'shared' && (
        <div className="vs-var-panel" key="shared">
          <div className="vs-substitute">
            <Block tone="blue" eyebrow="provided" title="&'long T" sub="Longer shared borrow" mono />
            <Arrow label="safe substitute" tone="mint" />
            <Block tone="cream" eyebrow="expected" title="&'short T" sub="Shorter shared borrow" mono />
          </div>
          <div className="vs-check-strip">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>
              <strong>Covariant in 'a and T.</strong> Nobody can write through a shared reference,
              so a longer-lived value fits a shorter read-only slot.
            </span>
          </div>
        </div>
      )}

      {mode === 'mut' && (
        <div className="vs-var-panel" key="mut">
          <div className="vs-attack-grid">
            <Block
              tone="dark"
              eyebrow="step 1 · you hold"
              title="slot: &'static str"
              sub="A mutable borrow of a long-lived slot."
              mono
            />
            <Arrow label="tempting coercion" tone="red" />
            <Block
              tone="red"
              eyebrow="step 2 · write short data"
              title="slot = short.as_str()"
              sub="Store a reference that dies before the slot does."
              mono
            />
            <Arrow label="then read" tone="red" />
            <Block
              tone="red"
              eyebrow="step 3 · disaster"
              title="read as &'static str"
              sub="Dangling reference after `short` drops. Rust rejects step 1."
              mono
            />
          </div>
          <div className="vs-note-strip is-blocked">
            <AlertTriangle size={15} aria-hidden="true" />
            <span>
              <strong>Invariant in T.</strong> Both reading and writing are possible, so the
              compiler refuses to shorten <code>T</code>.
            </span>
          </div>
        </div>
      )}

      {mode === 'cell' && (
        <div className="vs-var-panel" key="cell">
          <div className="vs-attack-grid">
            <Block
              tone="dark"
              eyebrow="step 1 · shared handle"
              title="cell: &Cell<&'static str>"
              sub="Only a shared reference, but set() mutates through it."
              mono
            />
            <Arrow label="tempting coercion" tone="red" />
            <Block
              tone="red"
              eyebrow="step 2 · write through &"
              title="cell.set(short.as_str())"
              sub="Interior mutability writes without a mutable reference."
              mono
            />
            <Arrow label="then read" tone="red" />
            <Block
              tone="red"
              eyebrow="step 3 · disaster"
              title="another holder reads"
              sub="It still believes it has &'static str. Rust rejects step 1."
              mono
            />
          </div>
          <div className="vs-note-strip is-blocked">
            <AlertTriangle size={15} aria-hidden="true" />
            <span>
              <strong>Invariant in T.</strong> <code>Cell</code>, <code>RefCell</code>, and{' '}
              <code>UnsafeCell</code> allow mutation through a shared reference, so they block the
              shortcut too.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 08 — PhantomData                                                           */
/* -------------------------------------------------------------------------- */
type MarkerMode = 'owned' | 'borrow' | 'contra' | 'co';

const MARKERS: Record<
  MarkerMode,
  {
    label: string;
    variance: string;
    lifetime: string;
    owns: string;
    tone: Tone;
    note: string;
  }
> = {
  owned: {
    label: 'PhantomData<T>',
    variance: 'Covariant in T',
    lifetime: '—',
    owns: 'Yes — acts like storing a T',
    tone: 'peach',
    note: 'Use when the type logically owns a T, even if it only holds a pointer.',
  },
  borrow: {
    label: "PhantomData<&'a mut T>",
    variance: 'Invariant in T',
    lifetime: "Covariant in 'a",
    owns: 'No — behaves like a borrow',
    tone: 'blue',
    note: 'Use for wrappers that hand out &mut T while borrowing for \'a.',
  },
  contra: {
    label: 'PhantomData<fn(T)>',
    variance: 'Contravariant in T',
    lifetime: '—',
    owns: 'No — no ownership implied',
    tone: 'cream',
    note: 'Use for callbacks: a function accepting T can stand in for one accepting less.',
  },
  co: {
    label: 'PhantomData<fn() -> T>',
    variance: 'Covariant in T',
    lifetime: '—',
    owns: 'No — no ownership implied',
    tone: 'mint',
    note: 'Use for producers: a function returning T is covariant in its output.',
  },
};

function PhantomScene() {
  const [mode, setMode] = useState<MarkerMode>('borrow');
  const marker = MARKERS[mode];

  return (
    <div className="vs-phantom">
      <div className="vs-tabs vs-tabs-wrap" role="tablist" aria-label="Choose a PhantomData marker">
        {(Object.keys(MARKERS) as MarkerMode[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={`vs-tab${mode === key ? ' is-active' : ''}`}
            onClick={() => setMode(key)}
          >
            <code>{MARKERS[key].label}</code>
          </button>
        ))}
      </div>

      <div className="vs-phantom-grid">
        <div className="vs-memory-card">
          <span className="vs-caption">Memory layout of Handle&lt;'a, T&gt;</span>
          <div className="vs-memory-row">
            <Block
              tone="blue"
              eyebrow="field 1"
              title="ptr: *const T"
              sub="8 bytes on x86_64"
              mono
              className="vs-byte-block is-8"
            />
            <Block
              tone="dark"
              eyebrow="field 2"
              title={`_marker: ${marker.label}`}
              sub="size_of == 0 · adds no bytes"
              mono
              className="vs-byte-block is-zero"
            />
          </div>
          <div className="vs-memory-total">
            <span>Total size</span>
            <strong>8 bytes</strong>
            <span className="vs-tag-green">same as a raw pointer</span>
          </div>
        </div>

        <div className="vs-compiler-card" key={mode}>
          <span className="vs-caption">What the compiler learns</span>
          <dl className="vs-compiler-list">
            <div>
              <dt>Variance in T</dt>
              <dd>{marker.variance}</dd>
            </div>
            <div>
              <dt>Variance in 'a</dt>
              <dd>{marker.lifetime}</dd>
            </div>
            <div>
              <dt>Owns a T?</dt>
              <dd>{marker.owns}</dd>
            </div>
          </dl>
          <p className={`vs-marker-note tone-${marker.tone}`}>{marker.note}</p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 09 — coherence                                                             */
/* -------------------------------------------------------------------------- */
function CoherenceScene() {
  return (
    <div className="vs-coherence">
      <div className="vs-crate-row">
        <div className="vs-crate">
          <span className="vs-crate-tag">std · foreign crate</span>
          <div className="vs-crate-items">
            <Block tone="dark" eyebrow="foreign trait" title="Display" mono />
            <Block tone="dark" eyebrow="foreign type" title="Vec<u8>" mono />
          </div>
        </div>
        <div className="vs-crate vs-crate-local">
          <span className="vs-crate-tag">your-crate · local</span>
          <div className="vs-crate-items">
            <Block
              tone="peach"
              eyebrow="local type · repr(transparent)"
              title="struct Wrapper(Vec<u8>);"
              sub="Zero runtime cost — same layout as the inner Vec<u8>."
              mono
            />
          </div>
        </div>
      </div>

      <div className="vs-coherence-attempts">
        <div className="vs-attempt is-blocked">
          <div className="vs-attempt-head">
            <code>impl Display for Vec&lt;u8&gt;</code>
            <span className="vs-tag-red">E0117 · blocked</span>
          </div>
          <p>
            Trait is foreign <em>and</em> type is foreign. Accepting this in your crate would let
            another crate add a conflicting impl later.
          </p>
        </div>
        <div className="vs-attempt is-allowed">
          <div className="vs-attempt-head">
            <code>impl Display for Wrapper</code>
            <span className="vs-tag-green">allowed</span>
          </div>
          <p>
            At least one side is local. Coherence now has a unique answer, and the newtype keeps
            the exact memory layout.
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 10 — typestate                                                             */
/* -------------------------------------------------------------------------- */
type ConnectionState = 'closed' | 'open';

function TypestateScene() {
  const [state, setState] = useState<ConnectionState>('closed');
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const open = () => {
    setState('open');
    setMessage({ kind: 'ok', text: 'open() consumed Connection<Closed> and returned Connection<Open>.' });
  };
  const close = () => {
    setState('closed');
    setMessage({ kind: 'ok', text: 'close() consumed Connection<Open> and returned Connection<Closed>.' });
  };
  const tryWrite = () => {
    if (state === 'closed') {
      setMessage({
        kind: 'error',
        text: "error[E0599]: no method named `write` found for struct `Connection<Closed>` in the current scope",
      });
    } else {
      setMessage({ kind: 'ok', text: 'write() called on Connection<Open> — bytes accepted.' });
    }
  };

  return (
    <div className="vs-typestate">
      <div className="vs-state-row">
        <button
          type="button"
          className={`vs-state-node${state === 'closed' ? ' is-active' : ''}`}
          onClick={close}
          aria-pressed={state === 'closed'}
        >
          <span className="vs-state-kicker">state</span>
          <strong>Connection&lt;Closed&gt;</strong>
          <span>fd: i32 · marker: 0 bytes</span>
        </button>

        <div className="vs-state-arrows" aria-hidden="true">
          <span className="vs-state-arrow">
            open() <ArrowRight size={14} />
          </span>
          <span className="vs-state-arrow">
            <ArrowRight size={14} /> close()
          </span>
        </div>

        <button
          type="button"
          className={`vs-state-node is-open${state === 'open' ? ' is-active' : ''}`}
          onClick={open}
          aria-pressed={state === 'open'}
        >
          <span className="vs-state-kicker">state</span>
          <strong>Connection&lt;Open&gt;</strong>
          <span>fd: i32 · marker: 0 bytes</span>
        </button>
      </div>

      <div className="vs-protocol-actions">
        <span className="vs-caption">Methods that exist right now</span>
        <div className="vs-action-list">
          {state === 'closed' ? (
            <button type="button" className="vs-method is-available" onClick={open}>
              <code>open(self) -&gt; Connection&lt;Open&gt;</code>
              <span>available</span>
            </button>
          ) : (
            <>
              <button type="button" className="vs-method is-available" onClick={tryWrite}>
                <code>write(&amp;self, bytes: &amp;[u8])</code>
                <span>available</span>
              </button>
              <button type="button" className="vs-method is-available" onClick={close}>
                <code>close(self) -&gt; Connection&lt;Closed&gt;</code>
                <span>available</span>
              </button>
            </>
          )}
          <button type="button" className="vs-method is-probe" onClick={tryWrite}>
            <code>try write() in the current state</code>
            <span>probe</span>
          </button>
        </div>
      </div>

      <div
        className={`vs-console${message ? (message.kind === 'error' ? ' is-error' : ' is-ok') : ''}`}
        aria-live="polite"
      >
        {message ? (
          <>
            {message.kind === 'error' ? (
              <XCircle size={16} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={16} aria-hidden="true" />
            )}
            <span>{message.text}</span>
          </>
        ) : (
          <span className="vs-console-idle">
            Click a method to run the protocol, or probe the wrong call.
          </span>
        )}
      </div>

      <div className="vs-state-memory">
        <Block
          tone="blue"
          eyebrow="field 1 · 4 bytes"
          title="fd: i32"
          mono
        />
        <Block
          tone="dark"
          eyebrow="field 2 · 0 bytes"
          title={`_state: PhantomData<${state === 'open' ? 'Open' : 'Closed'}>`}
          sub="State is erased at runtime; the method set is not."
          mono
        />
        <span className="vs-memory-total vs-inline-total">
          <span>size</span>
          <strong>4 bytes</strong>
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 11 — dyn layout                                                            */
/* -------------------------------------------------------------------------- */
function DynLayoutScene() {
  return (
    <div className="vs-dyn">
      <div className="vs-dyn-pointer">
        <div className="vs-pointer-cell is-data">
          <span className="vs-caption">word 1 · 8 bytes</span>
          <strong>data ptr</strong>
          <small>points to the concrete value</small>
        </div>
        <div className="vs-pointer-cell is-vtable">
          <span className="vs-caption">word 2 · 8 bytes</span>
          <strong>vtable ptr</strong>
          <small>points to the static method table</small>
        </div>
        <div className="vs-pointer-total">
          <span>fat pointer</span>
          <strong>16 bytes</strong>
        </div>
      </div>

      <div className="vs-dyn-targets">
        <div className="vs-dyn-target">
          <div className="vs-dyn-track">
            <span className="vs-dyn-label">data ptr</span>
            <Arrow label="points to" tone="blue" />
            <Block
              tone="cream"
              eyebrow="concrete value"
              title="Job<Running> { id: 7 }"
              sub="The one value being borrowed or owned by the Box/Arc/&."
              mono
            />
          </div>
        </div>

        <div className="vs-dyn-target">
          <div className="vs-dyn-track vs-dyn-track-table">
            <span className="vs-dyn-label">vtable ptr</span>
            <Arrow label="points to" tone="accent" />
            <div className="vs-vtable">
              <div className="vs-vtable-head">
                <span>vtable for Job&lt;Running&gt;</span>
                <span className="vs-tag-green">static rodata</span>
              </div>
              <div className="vs-vtable-grid">
                <span>drop_in_place</span>
                <span>size</span>
                <span>align</span>
                <span>poll</span>
                <span>stop</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="vs-note-strip">
        <ShieldAlert size={15} aria-hidden="true" />
        <span>
          <code>handle.poll()</code> loads the <code>poll</code> slot and makes an indirect call.
          Every implementor shares this same vtable layout.
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 12 — dispatch                                                              */
/* -------------------------------------------------------------------------- */
type DispatchMode = 'dyn' | 'enum';

function DispatchScene() {
  const [mode, setMode] = useState<DispatchMode>('dyn');

  return (
    <div className="vs-dispatch">
      <div className="vs-tabs" role="tablist" aria-label="Choose dispatch strategy">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'dyn'}
          className={`vs-tab${mode === 'dyn' ? ' is-active' : ''}`}
          onClick={() => setMode('dyn')}
        >
          <code>Box&lt;dyn Handler&gt;</code>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'enum'}
          className={`vs-tab${mode === 'enum' ? ' is-active' : ''}`}
          onClick={() => setMode('enum')}
        >
          <code>enum HandlerKind</code>
        </button>
      </div>

      {mode === 'dyn' ? (
        <div className="vs-dispatch-panel" key="dyn">
          <div className="vs-dispatch-diagram">
            <div className="vs-dispatch-stack">
              <span className="vs-caption">stack / struct field</span>
              <div className="vs-fat-box">
                <div className="vs-fat-half is-data">data ptr</div>
                <div className="vs-fat-half is-vtable">vtable ptr</div>
              </div>
              <span className="vs-caption">16 bytes · open set</span>
            </div>
            <Arrow label="indirect" tone="accent" />
            <div className="vs-dispatch-targets">
              <Block
                tone="blue"
                eyebrow="heap allocation"
                title="Job<Running> { id: 7 }"
                sub="One Box allocation per concrete task."
                mono
              />
              <Block
                tone="peach"
                eyebrow="static rodata"
                title="vtable → poll() → Job::poll"
                sub="The slot is loaded at runtime, then called indirectly."
                mono
              />
            </div>
          </div>

          <div className="vs-cost-grid">
            <div className="vs-cost"><span>Allocation</span><strong>heap, per task</strong></div>
            <div className="vs-cost"><span>Dispatch</span><strong>vtable indirect call</strong></div>
            <div className="vs-cost"><span>Extensible</span><strong>yes — downstream crates can add types</strong></div>
            <div className="vs-cost"><span>Inlining</span><strong>blocked across dyn boundary</strong></div>
          </div>
        </div>
      ) : (
        <div className="vs-dispatch-panel" key="enum">
          <div className="vs-dispatch-diagram">
            <div className="vs-dispatch-stack">
              <span className="vs-caption">stack / struct field</span>
              <div className="vs-enum-box">
                <div className="vs-enum-tag">
                  <span>tag</span>
                  <strong>0 · 1 · 2</strong>
                </div>
                <div className="vs-enum-variants">
                  <span>Http(HttpHandler)</span>
                  <span>Grpc(GrpcHandler)</span>
                  <span>Cron(CronHandler)</span>
                </div>
              </div>
              <span className="vs-caption">largest variant + tag · closed set</span>
            </div>
            <Arrow label="match jump" tone="mint" />
            <div className="vs-dispatch-targets">
              <Block
                tone="mint"
                eyebrow="inline on the stack"
                title="Handler::Http(handler)"
                sub="No heap allocation and no vtable pointer."
                mono
              />
              <Block
                tone="cream"
                eyebrow="direct call"
                title="match self { Http(h) => h.poll() }"
                sub="The compiler sees every variant and can inline the arm."
                mono
              />
            </div>
          </div>

          <div className="vs-cost-grid">
            <div className="vs-cost"><span>Allocation</span><strong>none — lives inline</strong></div>
            <div className="vs-cost"><span>Dispatch</span><strong>tag check + direct branch</strong></div>
            <div className="vs-cost"><span>Extensible</span><strong>closed — adding a variant edits the enum</strong></div>
            <div className="vs-cost"><span>Inlining</span><strong>yes, each match arm is visible</strong></div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

export function TypeSystemScene({ id, onJump }: SceneProps) {
  switch (id) {
    case 'proof':
      return <ProofScene />;
    case 'map':
      return <MapScene onJump={onJump} />;
    case 'gat':
      return <GatScene />;
    case 'lending':
      return <LendingScene />;
    case 'hrtb':
      return <HrtbScene />;
    case 'covariance':
      return <CovarianceScene />;
    case 'invariance':
      return <InvarianceScene />;
    case 'phantom':
      return <PhantomScene />;
    case 'coherence':
      return <CoherenceScene />;
    case 'typestate':
      return <TypestateScene />;
    case 'dyn-layout':
      return <DynLayoutScene />;
    case 'dispatch':
      return <DispatchScene />;
  }
}
