import type { Lab } from '../src/types';
import { md } from './format';

/** Labs that close the phase 0/4/5/8 gaps and add staff-scope work. */
export const staffCodeLabs: Lab[] = [
  {
    id: 'lab-cpp-concept-diagnostic',
    phase: 4,
    track: 'cpp',
    kind: 'reading',
    level: 3,
    competency: 'abstraction-api',
    scope: 'snippet',
    artifact: 'answer',
    familyId: 'constraints',
    title: 'The template that only fails at the call site',
    scenario:
      'A library author constrains `summarize` with a concept that checks `t.size()`. A new `Report` type has `length()` instead, and the application gets a “constraint not satisfied” error pointing at the call. The author proposes adding a fake `size()` that returns `length() + 1`.',
    code: {
      language: 'cpp',
      caption: 'The concept is checkable; the semantic contract is not.',
      content: `template <typename T>
concept HasSize = requires(const T& t) {
    t.size();
};

template <HasSize T>
std::size_t total(const T& values) {
    return values.size() + 1;
}

struct Report {
    std::size_t length() const { return 3; }
};

int main() {
    Report r;
    std::cout << total(r) << '\\n';
}`,
    },
    prompt: md(
      'Explain what the compiler can and cannot check here. Why is the proposed `size()` adapter dangerous, and what are two better designs?',
      '',
      'Include what you would test and what the API should document about `size()`/`length()`.',
    ),
    hints: [
      'A concept checks expressions and maybe return types; it does not check what the number means.',
      'Look at the `+ 1` as part of the contract, not just the constraint.',
    ],
    modelAnswer: md(
      'The compiler reports that `Report` does not satisfy `HasSize` because the required expression `t.size()` is invalid. It does not know that `length()` means the same thing, or what `size()` is supposed to count. The concept is a syntactic/expression constraint plus whatever return-type requirement you explicitly write.',
      '',
      'Adding `size() { return length() + 1; }` makes the constraint pass while changing the value and hiding a semantic mismatch. It is especially dangerous because `total` adds one, so the result is now off by two relative to the obvious domain meaning. A fake member is not a bridge; it is an adapter that silently changes the contract.',
      '',
      'Better designs: (1) if the abstraction genuinely means “has a number of elements,” express the real requirement (`requires(const T& t) { { t.size() } -> std::convertible_to<std::size_t>; }`) and implement a named adapter at the boundary that returns the correct count, with tests; (2) rename the operation to the domain concept (`summary_length`) and provide the requirement in a named concept; or (3) accept an explicit projection/function from the caller (`total(r, [](const Report& x){ return x.length(); })`) so the mapping is visible. If `Report` is a third-party type, a local adapter or overload is better than modifying its meaning.',
      '',
      'Tests should cover the value semantics (`Report` with 3 entries should produce the documented total), empty input, and a static assertion/diagnostic test for the constraint. The API should document that `size()` is expected to be a count, not a byte size or capacity, and whether it is cheap and consistent.',
    ),
    checklist: [
      'Is the missing capability syntactic or semantic?',
      'Does any adapter preserve the domain meaning and return value?',
      'Is the requirement named and documented?',
      'Are value, boundary, and constraint-diagnostic tests included?',
    ],
    references: [
      { label: 'cppreference: constraints and concepts', url: 'https://en.cppreference.com/w/cpp/language/constraints' },
      { label: 'C++ Core Guidelines: concepts', url: 'https://isocpp.github.io/CppCoreGuidelines/' },
    ],
    tags: ['concepts', 'templates', 'api-design', 'diagnostics'],
    minutes: 15,
    standard: 'C++20/23',
    rubric: {
      mustHit: [
        'Explains that a concept checks expressions, not meaning.',
        'Shows why the +1 adapter changes the contract/values.',
        'Proposes a correct adapter, explicit projection, or renamed concept.',
      ],
      redFlags: [
        'Suggests adding a fake size() without addressing semantics.',
        'Claims concepts prove the type is a container.',
      ],
    },
    staffSignal: ['Protects semantic contracts while using compile-time checks'],
  },
  {
    id: 'lab-rust-unsound-iterator',
    phase: 5,
    track: 'rust',
    kind: 'review',
    level: 4,
    competency: 'errors-safety',
    scope: 'module',
    artifact: 'diff',
    familyId: 'unsafe-soundness',
    title: 'The safe iterator that can read past its buffer',
    scenario:
      'A performance-focused contributor adds a safe `next()` shortcut using `get_unchecked`. The happy-path benchmark is faster and all current tests pass with non-empty buffers. Review the API and tests before merge.',
    code: {
      language: 'rust',
      caption: 'A safe method with an unchecked precondition.',
      content: `pub struct Cursor<'a> {
    data: &'a [u8],
    pos: usize,
}

impl<'a> Cursor<'a> {
    pub fn new(data: &'a [u8]) -> Self {
        Self { data, pos: 0 }
    }

    pub fn next_byte(&mut self) -> u8 {
        let byte = unsafe { *self.data.get_unchecked(self.pos) };
        self.pos += 1;
        byte
    }
}`,
    },
    prompt: md(
      'Is `next_byte` sound as a safe API? Describe a safe caller that causes UB, then propose the smallest safe API change. What tests would you require, and which parts of soundness can tests not prove?',
    ),
    hints: [
      'Think about an empty cursor and a caller that calls `next_byte` one time too many.',
      'Soundness is about all safe inputs, not just the benchmark input.',
    ],
    modelAnswer: md(
      'No. `next_byte` is safe, so every safe caller must be unable to cause undefined behavior. A safe caller can construct `Cursor::new(&[])` and call `next_byte()`; `get_unchecked(0)` on an empty slice violates the precondition and is UB. Even with non-empty input, repeated calls after `pos == data.len()` create the same problem. Incrementing `pos` after the read does not restore the missing bound check.',
      '',
      'The smallest safe API change is to return `Option<u8>` and use checked indexing (`self.data.get(self.pos).copied()`), incrementing only on `Some`. If the cursor is guaranteed non-empty by construction, encode that in a separate type/constructor that cannot represent an empty buffer and document the unsafe invariant; even then, an exhausted cursor has no next byte and must not read past the end. Keep `unsafe` only where the proof is real, and add a `SAFETY` comment naming the checked invariant.',
      '',
      'Tests must cover empty, one-byte, exact-boundary, repeated-exhaustion, and randomized lengths; Miri/proptest are useful because they can catch some invalid accesses, but Miri does not prove soundness for untested paths. Soundness is a universal proof obligation about every safe caller and public constructor. Review the whole public API for other unchecked indexing or arithmetic; a safe wrapper must not expose a precondition callers cannot be forced to satisfy.',
    ),
    checklist: [
      'Can safe code violate the unchecked operation’s precondition?',
      'Is the fix checked indexing, an encoded non-empty invariant, or `unsafe fn`?',
      'Does every unsafe block have a precise safety contract?',
      'Do tests cover empty, boundary, and adversarial lengths beyond happy paths?',
    ],
    references: [
      { label: 'Rustonomicon: what unsafe means', url: 'https://doc.rust-lang.org/nomicon/what-unsafe-does.html' },
      { label: 'std: slice::get_unchecked', url: 'https://doc.rust-lang.org/std/primitive.slice.html#method.get_unchecked' },
    ],
    tags: ['unsafe', 'soundness', 'review', 'ub', 'testing'],
    minutes: 18,
    standard: 'Rust 2021/2024',
    rubric: {
      mustHit: [
        'Calls the safe API unsound via empty/exhausted cursor.',
        'Proposes Option/checked indexing or a real non-empty invariant.',
        'Separates test evidence from soundness proof and covers boundary cases.',
      ],
      redFlags: [
        'Accepts the API because benchmarks and existing tests pass.',
        'Says the caller must not call it when empty while keeping a safe signature.',
      ],
    },
    staffSignal: ['Audits soundness at the public contract level and demands proof-appropriate evidence'],
  },
  {
    id: 'lab-cpp-staff-pr-review',
    phase: 8,
    track: 'cpp',
    kind: 'review',
    level: 4,
    competency: 'debugging-testing',
    scope: 'service',
    artifact: 'diff',
    familyId: 'pr-review',
    title: 'PR review: the cache that never evicts',
    scenario:
      'A PR adds an in-memory cache to reduce database lookups. It passes the single-threaded unit tests. The author asks for a quick approval before the service is deployed at 10x current traffic.',
    code: {
      language: 'cpp',
      caption: 'The proposed cache and its use site.',
      content: `class UserCache {
public:
    std::shared_ptr<User> get(const UserId& id) {
        std::lock_guard<std::mutex> lock(mu_);
        auto it = users_.find(id);
        if (it == users_.end()) return nullptr;
        return it->second;
    }

    void put(const UserId& id, std::shared_ptr<User> user) {
        std::lock_guard<std::mutex> lock(mu_);
        users_[id] = std::move(user);
    }
private:
    std::mutex mu_;
    std::unordered_map<UserId, std::shared_ptr<User>> users_;
};

// call site
auto user = cache.get(id);
if (!user) {
    user = std::make_shared<User>(load_user(id));
    cache.put(id, user);
}`,
    },
    prompt: md(
      'Write the review you would send. List blocking issues, non-blocking design questions, required tests, and how you would re-check after fixes. Separate correctness and operations from style.',
    ),
    modelAnswer: md(
      '**Blocking:** (1) `users_` has no eviction, TTL, or size cap, so memory grows with unique user IDs and the service can OOM under the stated traffic. (2) The miss-then-load-then-put path is a check-then-act race across the cache and database; duplicates are possible, and concurrent misses can stampede the database. (3) `get` returning `nullptr` needs a documented “absence” API; decide whether a cached null is valid and how callers distinguish “not cached” from “user does not exist.” (4) Returning `shared_ptr<User>` extends lifetime beyond cache eviction; verify callers do not retain stale mutable users. Document whether `User` is immutable after publication.',
      '',
      '**Design/questions:** Is the cache request-scoped, per-tenant, or global? What is the invalidation mechanism when a user is updated/deleted? Does `put` overwrite a newer entry with an older load? What is the memory budget and per-entry size? Would a single-flight/loader API (`get_or_load`) make the race and error path explicit? Is the mutex held only for the map operation (it is now, which is good), and are there any callback/lock-order issues as this grows?',
      '',
      '**Tests:** concurrent get/put with TSan, eviction/size-bound test, load failure (must not insert partial state), stale/overwrite ordering, duplicate-miss behavior, cache-hit/miss metrics, and a soak test with high-cardinality IDs. Benchmark p99 and memory under 10x traffic. Re-review the eviction policy, loader/commit point, and metrics before approval; ask for an ADR if the invalidation semantics are nontrivial. Avoid approving “for now” without a bounded memory guard and a rollback plan.',
    ),
    checklist: [
      'Is memory bounded, and what is the eviction/invalidation contract?',
      'Is the miss/load/put path atomic enough for the required semantics?',
      'Are absence, stale values, and shared ownership explicit to callers?',
      'What concurrency/failure/soak tests and metrics are required?',
    ],
    references: [
      { label: 'C++ Core Guidelines: concurrency', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-concurrency' },
    ],
    tags: ['review', 'cache', 'concurrency', 'system-design', 'interview'],
    minutes: 20,
    standard: 'C++17/20',
    rubric: {
      mustHit: [
        'Finds unbounded growth and miss/load/put race.',
        'Questions invalidation/staleness/shared_ptr lifetime and API absence semantics.',
        'Requests concurrency/failure/capacity tests and an operational bound.',
      ],
      redFlags: [
        'Approves because unit tests pass.',
        'Only comments on naming/formatting.',
        'Proposes a lock around the entire load without discussing blocking/contention.',
      ],
    },
    staffSignal: ['Reviews for production failure modes and asks for evidence before scaling'],
  },
  {
    id: 'lab-shared-incident-triage',
    phase: 8,
    track: 'shared',
    kind: 'review',
    level: 4,
    competency: 'debugging-testing',
    scope: 'service',
    artifact: 'trace',
    familyId: 'incident-response',
    title: 'Incident review: the retry storm after deploy',
    scenario:
      'A service begins timing out two minutes after a deploy, then containers are OOM-killed. The on-call engineer wants to restart everything immediately and investigate later. You have only the telemetry below and one engineer available.',
    code: {
      language: 'text',
      caption: 'Telemetry from the incident window.',
      content: `14:02:08 deploy app@sha-9f3c2
14:02:11 WARN  pool saturated active=64 queued=12000
14:02:12 ERROR upstream payments p99=3.1s status=503
14:02:13 WARN  retries=41% queue_growth=+900/s
14:02:14 ERROR container OOMKilled memory=2GiB limit=2GiB
14:02:15 INFO  cache entries=1.8M (yesterday 220k)
14:02:20 WARN  p99 latency=8.4s success_rate=61%`,
    },
    prompt: md(
      'Write your first-five-minutes plan and a postmortem skeleton. What do you do before restarting, what is your immediate mitigation, which hypotheses fit the telemetry, and which follow-up actions would prevent recurrence?',
    ),
    modelAnswer: md(
      '**First five minutes:** confirm user impact/severity and start an incident channel; freeze or roll back the deploy if the timing and diff support it, rather than restarting all instances at once. Preserve evidence from one affected instance (logs, metrics, heap profile/core if possible) before recycling it. Reduce the amplifing load: disable/tighten retries, shed or bound new work, lower concurrency, or use the feature/rollback switch. Communicate an initial status and next-update time.',
      '',
      '**Hypotheses from the telemetry:** the deploy introduced a cache growth/leak or changed batching/concurrency (cache entries jumped from 220k to 1.8M and memory hit the limit). Upstream 503s raised retries, which increased queue growth and latency, creating a feedback loop. The pool saturation and queue depth suggest either blocking on upstream calls or retry amplification. A race/UB or async runtime starvation is also possible but is not the first hypothesis without evidence; preserve profiles/sanitizer or debug info if safe.',
      '',
      '**Postmortem skeleton:** impact (users, duration, error rate), timeline with deploy and signal onset, contributing factors (unbounded cache/retry policy, missing load shedding, inadequate memory/queue alerts, rollout without canary), what went well (correlation and fast telemetry), and action items with owners/dates: bound cache/TTL, cap retries with jitter/circuit breaker, add queue/memory/retry alerts, canary + automatic rollback, load test at 10x, and verify each action. Blameless: focus on system conditions and controls, not a person. Re-check with a game day or staged load test.',
    ),
    checklist: [
      'Does the plan stabilize the user impact without destroying all evidence?',
      'Is the deploy correlation tested with rollback/canary rather than assumed?',
      'Are retry amplification, memory growth, and queueing separated as hypotheses?',
      'Are postmortem actions owned, measurable, and verified?',
    ],
    references: [
      { label: 'Google SRE Book: postmortem culture', url: 'https://sre.google/sre-book/postmortem-culture/' },
    ],
    tags: ['incident', 'reliability', 'debugging', 'leadership', 'interview'],
    minutes: 20,
    standard: 'Tooling-agnostic',
    rubric: {
      mustHit: [
        'Mitigates and preserves evidence; questions restart-all.',
        'Connects deploy, cache growth, upstream 503s, and retry/queue amplification.',
        'Produces a blameless postmortem with verifiable prevention and owners.',
      ],
      redFlags: [
        'Restarts everything before capturing any evidence.',
        'Declares one root cause without testing alternatives.',
        'Lists action items with no owner, metric, or verification.',
      ],
    },
    staffSignal: ['Leads incident response and turns it into durable system improvements'],
  },
];

export const staffBuildLabs: Lab[] = [
  {
    id: 'lab-build-triage-runner',
    phase: 0,
    track: 'shared',
    kind: 'build',
    level: 2,
    competency: 'debugging-testing',
    scope: 'module',
    artifact: 'answer',
    familyId: 'build-triage',
    title: 'It builds on your laptop, but not on CI',
    scenario:
      'The same commit passes locally and fails on one CI runner. Developers have been changing compiler flags in three places. You have five minutes before the release train leaves.',
    code: {
      language: 'text',
      caption: 'The failing CI job and the only local difference.',
      content: `CI runner: ubuntu-22.04, gcc 13, cmake preset: release
Local:      ubuntu-24.04, gcc 14, cmake preset: debug

CI:
  /usr/bin/ld: undefined reference to
    geo::detail::project(geo::Point const&)
  collect2: error: ld returned 1 exit status

Local: cmake --build build-debug && ctest --test-dir build-debug  # passes`,
    },
    prompt: md(
      'Produce a triage tree: what do you inspect first, which hypotheses fit the evidence, and what single comparison would you run next? What is your immediate release decision?',
    ),
    hints: [
      'The linker error is evidence about the link graph, not necessarily about the call site.',
      'Compare build configuration before changing source.',
    ],
    modelAnswer: md(
      'First establish that local and CI are different builds: compiler versions, CMake preset/config, build type, compile definitions, linked libraries, and target graph. The source did not change; the build inputs did. A debug build may include a source file/library or use different optimization/inlining/ABI configuration than the release job. The missing symbol has a `geo::detail::project` name; check whether the source defining it is in the CI target, whether it was in a library linked `PRIVATE`/not linked at all, and whether the release configuration selects a different file/library via a generator expression or compile definition.',
      '',
      'A good immediate comparison is to build and link with the same preset as CI locally (`cmake --preset release` or equivalent) and print the actual link command (`cmake --build ... --verbose`). If that reproduces, compare the target graph and preprocessor definitions, not the IDE. If it does not, compare toolchain versions and generated build files. Do not “fix” by adding a random library or disabling optimization without knowing why.',
      '',
      'Release decision: pause the release train until the CI failure is explained and a deterministic build/test passes. If there is a post-merge rollback or an earlier green artifact, prefer a known-good artifact; do not ship a build whose link contract is not understood. Add CI coverage for the affected preset once fixed so local/CI drift is caught.',
    ),
    checklist: [
      'Are local and CI actually building the same configuration?',
      'Which target/translation unit or library should define the symbol?',
      'What is the actual link line and target graph?',
      'What is the release/rollback decision while unresolved?',
    ],
    references: [
      { label: 'CMake: presets', url: 'https://cmake.org/cmake/help/latest/manual/cmake-presets.7.html' },
    ],
    tags: ['build', 'cmake', 'triage', 'toolchain', 'ci'],
    minutes: 12,
    rubric: {
      mustHit: [
        'Compares build configuration/toolchain before editing source.',
        'Names target graph, linked library, compile definitions, or toolchain as hypotheses.',
        'Makes an explicit release/rollback decision and adds a regression guard.',
      ],
      redFlags: [
        'Starts by changing function signatures or adding arbitrary libraries.',
        'Assumes debug and release configurations build the same targets.',
        'Ships anyway because local tests pass.',
      ],
    },
    staffSignal: ['Triages build failures from evidence and protects the release'],
  },
];
