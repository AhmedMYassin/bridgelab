export type Track = 'cpp' | 'rust' | 'shared';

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

export interface Resource {
  label: string;
  url: string;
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
  question: string;
  code?: CodeSample;
  answer: string;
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
  results: MockQuestionResult[];
}

export interface ProgressStore {
  version: 1;
  cards: Record<string, CardProgress>;
  cardAnswers: Record<string, string>;
  labs: Record<string, LabProgress>;
  sessions: MockSession[];
  settings: Settings;
}

export interface ReviewQueueItem {
  card: Card;
  progress?: CardProgress;
  isNew: boolean;
}
