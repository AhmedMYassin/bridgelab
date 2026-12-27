export type Track = 'cpp' | 'rust' | 'shared';

/** The learner-facing lens over the common curriculum. */
export type LearningMode = 'cpp' | 'rust';

export type CardType =
  | 'concept'
  | 'contrast'
  | 'predict'
  | 'reading'
  | 'review'
  | 'interview'
  | 'debug'
  | 'design'
  | 'incident'
  | 'behavioral';

export type LabKind = 'reading' | 'review' | 'build';

export type DrillKind = 'predict' | 'debug' | 'choose' | 'trace' | 'write';

export type Level = 1 | 2 | 3 | 4;

export type Competency =
  | 'language-semantics'
  | 'ownership-lifetimes'
  | 'abstraction-api'
  | 'errors-safety'
  | 'concurrency-async'
  | 'performance-low-level'
  | 'build-tooling-abi'
  | 'debugging-testing'
  | 'system-design'
  | 'leadership-communication';

export type Scope = 'snippet' | 'module' | 'service' | 'org';

export type Artifact = 'answer' | 'code' | 'diff' | 'command' | 'design' | 'story' | 'trace';

export interface Rubric {
  mustHit: string[];
  redFlags: string[];
}

export type Grade = 0 | 1 | 2 | 3;

export interface CodeSample {
  language: 'cpp' | 'rust' | 'c' | 'cmake' | 'toml' | 'bash' | 'text';
  content: string;
  caption?: string;
}

/** A code sample that changes with the learner's C++ or Rust mode. */
export type ModeCodeSamples = Partial<Record<LearningMode, CodeSample>>;

/** Either one code sample for all modes, or a mode-specific pair. */
export type ModeAwareCode = CodeSample | ModeCodeSamples;

export interface Resource {
  label: string;
  url: string;
}

/**
 * One way to implement a concept. A concept card may be satisfied by several
 * designs; each has a situation where it fits and a cost to accept.
 */
export interface Solution {
  approach: string;
  useWhen: string;
  tradeoff: string;
}

/**
 * A category of related questions that build on one another. The family
 * states the shared problem once; each member card asks a single, focused
 * question that adds one step toward solving it.
 */
export interface ConceptFamily {
  id: string;
  title: string;
  phase: number;
  track: Track;
  problem: string;
  summary: string;
}

export type RoadmapTrack = 'cpp' | 'rust';

export type RoadmapTrackField =
  | 'introduced'
  | 'understood'
  | 'needsRevision'
  | 'exercisesDone'
  | 'projectDone'
  | 'interviewReady';

/** One module in the C++ or Rust learning roadmap. */
export interface RoadmapModule {
  id: string;
  track: RoadmapTrack;
  number: number;
  title: string;
  summary: string;
  prerequisites: string[];
  objectives: string[];
  topics: string[];
  exercises: string[];
  miniProject: string;
  interviewQuestions: string[];
  exitSkills: string[];
}

export interface RoadmapComparisonRow {
  area: string;
  cpp: string;
  rust: string;
}

export interface RoadmapLearningStage {
  title: string;
  body: string;
}

export interface TeachingLevel {
  level: number;
  title: string;
  description: string;
}

export interface LessonSection {
  id: string;
  label: string;
  title: string;
  /** Markdown body rendered by the lesson page. */
  body: string;
}

export interface LessonExerciseGroup {
  title: string;
  items: string[];
}

/** A structured lesson attached to a roadmap module. */
export interface RoadmapLesson {
  id: string;
  moduleId: string;
  track: RoadmapTrack;
  number: number;
  title: string;
  summary: string;
  minutes: number;
  sections: LessonSection[];
  exercises: LessonExerciseGroup[];
}

/** Manual study tracker for a roadmap module. Mastery still requires evidence. */
export interface RoadmapModuleProgress {
  introduced: boolean;
  understood: boolean;
  needsRevision: boolean;
  exercisesDone: boolean;
  projectDone: boolean;
  interviewReady: boolean;
  updatedAt: string;
}

export interface Phase {
  id: number;
  name: string;
  weeks: string;
  description: string;
  focus: string[];
}

export interface Card {
  id: string;
  phase: number;
  track: Track;
  type: CardType;
  title: string;
  /** The situation, tension, or failing case that motivates the question. */
  problem?: string;
  /** One focused question. Additional sub-questions belong in followUps or sibling cards. */
  question: string;
  /** Code needed to ask the question (code reading, diagnostics, prediction). */
  code?: ModeAwareCode;
  answer: string;
  /** Illustrative code shown with the revealed answer, in the active mode. */
  answerCode?: ModeAwareCode;
  /** Alternative designs that solve the same problem under different constraints. */
  solutions?: Solution[];
  cContrast?: string;
  checklist?: string[];
  followUps?: string[];
  references?: Resource[];
  tags: string[];
  difficulty: 1 | 2 | 3 | 4;
  minutes: number;
  level?: Level;
  competency?: Competency;
  scope?: Scope;
  artifact?: Artifact;
  rubric?: Rubric;
  staffSignal?: string[];
  familyId?: string;
  /** Build-up position of this card within its family (1-based). */
  step?: number;
  standard?: string;
}

export interface Lab {
  id: string;
  phase: number;
  track: Track;
  kind: LabKind;
  title: string;
  scenario: string;
  code?: CodeSample;
  prompt: string;
  hints?: string[];
  modelAnswer: string;
  checklist?: string[];
  tags: string[];
  minutes: number;
  references?: Resource[];
  level?: Level;
  competency?: Competency;
  scope?: Scope;
  artifact?: Artifact;
  rubric?: Rubric;
  staffSignal?: string[];
  familyId?: string;
  standard?: string;
}

export interface Drill {
  id: string;
  phase: number;
  track: Track;
  kind: DrillKind;
  title: string;
  problem: string;
  prompt: string;
  code?: CodeSample;
  hints?: string[];
  answer: string;
  checklist?: string[];
  references?: Resource[];
  tags: string[];
  minutes: number;
  difficulty: 1 | 2 | 3 | 4;
  level: Level;
  competency: Competency;
  scope: Scope;
  artifact: Artifact;
  rubric: Rubric;
  staffSignal?: string[];
  familyId: string;
  cardId?: string;
  standard: string;
}

export interface RoleOverlay {
  id: 'broad' | 'systems' | 'embedded' | 'gamedev';
  name: string;
  description: string;
  topics: string[];
}

export type ThemeMode = 'system' | 'dark' | 'light';

export interface Settings {
  theme: ThemeMode;
  dailyNewLimit: number;
  roles: RoleOverlay['id'][];
  /** Null means the learner has not picked a mode from the home page yet. */
  mode: LearningMode | null;
}

export interface ReviewEvent {
  at: string;
  grade: Grade;
}

export interface CardProgress {
  cardId: string;
  reps: number;
  lapses: number;
  interval: number;
  ease: number;
  due: string;
  lastGrade: Grade;
  lastReviewedAt: string;
  history: ReviewEvent[];
}

export interface LabProgress {
  labId: string;
  attempts: number;
  lastGrade: Grade;
  lastAttemptAt: string;
  notes: string;
  /** Spaced-review schedule for the lab (optional for older saved progress). */
  due?: string;
  interval?: number;
  reps?: number;
}

export interface DrillProgress {
  drillId: string;
  attempts: number;
  lastGrade: Grade;
  lastAttemptAt: string;
  notes: string;
  /** Spaced-review schedule for the drill (optional for older saved progress). */
  due?: string;
  interval?: number;
  reps?: number;
}

export interface MockQuestionResult {
  itemId: string;
  title: string;
  note: string;
  grade: Grade;
}

export interface MockSession {
  id: string;
  startedAt: string;
  finishedAt: string;
  seconds: number;
  focus: 'mixed' | Track;
  mode?: 'quick' | 'staff-loop';
  /** Which learning mode was active when the session ran. */
  learningMode?: LearningMode;
  results: MockQuestionResult[];
}

export interface ProgressStore {
  version: 1;
  cards: Record<string, CardProgress>;
  cardAnswers: Record<string, string>;
  drills: Record<string, DrillProgress>;
  labs: Record<string, LabProgress>;
  roadmap: Record<string, RoadmapModuleProgress>;
  sessions: MockSession[];
  settings: Settings;
}

export interface ReviewQueueItem {
  card: Card;
  progress?: CardProgress;
  isNew: boolean;
}
