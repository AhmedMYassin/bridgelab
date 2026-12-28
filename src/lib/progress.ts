import type {
  CardProgress,
  DrillProgress,
  Grade,
  LabProgress,
  MockSession,
  ProgressStore,
  ReviewQueueItem,
  RoadmapModuleProgress,
  RoadmapQuestion,
  RoadmapTrackField,
  Settings,
} from '../types';

export const STORAGE_KEY = 'bridgelab.progress.v1';
export const EXPORT_VERSION = 1;

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

export const defaultSettings: Settings = {
  theme: 'system',
  dailyNewLimit: 10,
  roles: ['broad', 'systems', 'embedded', 'robotics', 'hpc', 'gamedev'],
  mode: null,
};

export function createEmptyStore(): ProgressStore {
  return {
    version: EXPORT_VERSION,
    cards: {},
    cardAnswers: {},
    drills: {},
    labs: {},
    roadmap: {},
    sessions: [],
    settings: { ...defaultSettings, roles: [...defaultSettings.roles] },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function loadStore(): ProgressStore {
  if (typeof window === 'undefined') return createEmptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyStore();
    return sanitizeStore(JSON.parse(raw));
  } catch {
    return createEmptyStore();
  }
}

export function saveStore(store: ProgressStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Storage can be full or blocked (private mode). Progress stays in memory.
  }
}

/** Accept only the shape we understand; fall back to safe defaults per field. */
export function sanitizeStore(raw: unknown): ProgressStore {
  const empty = createEmptyStore();
  if (!isRecord(raw)) return empty;

  const cards: Record<string, CardProgress> = {};
  if (isRecord(raw.cards)) {
    for (const [id, value] of Object.entries(raw.cards)) {
      if (
        isRecord(value) &&
        typeof value.reps === 'number' &&
        typeof value.interval === 'number' &&
        typeof value.ease === 'number' &&
        typeof value.due === 'string' &&
        typeof value.lastReviewedAt === 'string' &&
        typeof value.lastGrade === 'number'
      ) {
        cards[id] = {
          cardId: typeof value.cardId === 'string' ? value.cardId : id,
          reps: value.reps,
          lapses: typeof value.lapses === 'number' ? value.lapses : 0,
          interval: value.interval,
          ease: value.ease,
          due: value.due,
          lastGrade: Math.max(0, Math.min(3, value.lastGrade)) as Grade,
          lastReviewedAt: value.lastReviewedAt,
          history: Array.isArray(value.history)
            ? value.history
                .filter(
                  (event): event is { at: string; grade: Grade } =>
                    isRecord(event) &&
                    typeof event.at === 'string' &&
                    typeof event.grade === 'number',
                )
                .map((event) => ({
                  at: event.at,
                  grade: Math.max(0, Math.min(3, event.grade)) as Grade,
                }))
            : [],
        };
      }
    }
  }

  const cardAnswers: Record<string, string> = {};
  if (isRecord(raw.cardAnswers)) {
    for (const [cardId, value] of Object.entries(raw.cardAnswers)) {
      if (typeof value === 'string' && value.length <= 20_000) {
        cardAnswers[cardId] = value;
      }
    }
  }

  const drills: Record<string, DrillProgress> = {};
  if (isRecord(raw.drills)) {
    for (const [id, value] of Object.entries(raw.drills)) {
      if (isRecord(value) && typeof value.lastAttemptAt === 'string') {
        drills[id] = {
          drillId: typeof value.drillId === 'string' ? value.drillId : id,
          attempts: typeof value.attempts === 'number' ? value.attempts : 1,
          lastGrade: Math.max(0, Math.min(3, Number(value.lastGrade) || 0)) as Grade,
          lastAttemptAt: value.lastAttemptAt,
          notes: typeof value.notes === 'string' ? value.notes : '',
          ...(typeof value.due === 'string' ? { due: value.due } : {}),
          ...(typeof value.interval === 'number' ? { interval: value.interval } : {}),
          ...(typeof value.reps === 'number' ? { reps: value.reps } : {}),
        };
      }
    }
  }

  const labs: Record<string, LabProgress> = {};
  if (isRecord(raw.labs)) {
    for (const [id, value] of Object.entries(raw.labs)) {
      if (isRecord(value) && typeof value.lastAttemptAt === 'string') {
        labs[id] = {
          labId: typeof value.labId === 'string' ? value.labId : id,
          attempts: typeof value.attempts === 'number' ? value.attempts : 1,
          lastGrade: Math.max(0, Math.min(3, Number(value.lastGrade) || 0)) as Grade,
          lastAttemptAt: value.lastAttemptAt,
          notes: typeof value.notes === 'string' ? value.notes : '',
          ...(typeof value.due === 'string' ? { due: value.due } : {}),
          ...(typeof value.interval === 'number' ? { interval: value.interval } : {}),
          ...(typeof value.reps === 'number' ? { reps: value.reps } : {}),
        };
      }
    }
  }

  const roadmap: Record<string, RoadmapModuleProgress> = {};
  if (isRecord(raw.roadmap)) {
    for (const [id, value] of Object.entries(raw.roadmap)) {
      if (isRecord(value)) {
        roadmap[id] = {
          introduced: value.introduced === true,
          understood: value.understood === true,
          needsRevision: value.needsRevision === true,
          exercisesDone: value.exercisesDone === true,
          projectDone: value.projectDone === true,
          interviewReady: value.interviewReady === true,
          updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : '',
        };
      }
    }
  }

  const sessions: MockSession[] = [];
  if (Array.isArray(raw.sessions)) {
    for (const value of raw.sessions) {
      if (
        isRecord(value) &&
        typeof value.id === 'string' &&
        typeof value.startedAt === 'string' &&
        typeof value.finishedAt === 'string' &&
        Array.isArray(value.results)
      ) {
        sessions.push({
          id: value.id,
          startedAt: value.startedAt,
          finishedAt: value.finishedAt,
          seconds: typeof value.seconds === 'number' ? value.seconds : 0,
          focus:
            value.focus === 'cpp' ||
            value.focus === 'rust' ||
            value.focus === 'shared' ||
            value.focus === 'mixed'
              ? value.focus
              : 'mixed',
          ...(value.mode === 'quick' || value.mode === 'staff-loop' ? { mode: value.mode } : {}),
          ...(value.learningMode === 'cpp' || value.learningMode === 'rust'
            ? { learningMode: value.learningMode }
            : {}),
          results: value.results
            .filter(
              (result): result is Record<string, unknown> =>
                isRecord(result) && typeof result.itemId === 'string',
            )
            .map((result) => ({
              itemId: String(result.itemId),
              title: typeof result.title === 'string' ? result.title : '',
              note: typeof result.note === 'string' ? result.note : '',
              grade: Math.max(0, Math.min(3, Number(result.grade) || 0)) as Grade,
            })),
        });
      }
    }
  }

  const settings: Settings = { ...empty.settings };
  if (isRecord(raw.settings)) {
    if (
      raw.settings.theme === 'dark' ||
      raw.settings.theme === 'light' ||
      raw.settings.theme === 'system'
    ) {
      settings.theme = raw.settings.theme;
    }
    if (typeof raw.settings.dailyNewLimit === 'number') {
      settings.dailyNewLimit = Math.max(0, Math.min(50, Math.round(raw.settings.dailyNewLimit)));
    }
    if (Array.isArray(raw.settings.roles)) {
      const allowed = new Set(['broad', 'systems', 'embedded', 'robotics', 'hpc', 'gamedev']);
      const roles = raw.settings.roles.filter(
        (role): role is Settings['roles'][number] => typeof role === 'string' && allowed.has(role),
      );
      settings.roles = Array.from(new Set(roles));
    }
    if (raw.settings.mode === 'cpp' || raw.settings.mode === 'rust') {
      settings.mode = raw.settings.mode;
    }
  }

  return {
    version: EXPORT_VERSION,
    cards,
    cardAnswers,
    drills,
    labs,
    roadmap,
    sessions,
    settings,
  };
}

export function saveCardAnswer(store: ProgressStore, cardId: string, answer: string): ProgressStore {
  const trimmed = answer.slice(0, 20_000);
  if ((store.cardAnswers[cardId] ?? '') === trimmed) return store;
  return {
    ...store,
    cardAnswers: {
      ...store.cardAnswers,
      [cardId]: trimmed,
    },
  };
}

export function setRoadmapField(
  store: ProgressStore,
  moduleId: string,
  field: RoadmapTrackField,
  value: boolean,
  now: Date = new Date(),
): ProgressStore {
  const previous = store.roadmap[moduleId];
  const next: RoadmapModuleProgress = {
    introduced: previous?.introduced ?? false,
    understood: previous?.understood ?? false,
    needsRevision: previous?.needsRevision ?? false,
    exercisesDone: previous?.exercisesDone ?? false,
    projectDone: previous?.projectDone ?? false,
    interviewReady: previous?.interviewReady ?? false,
    [field]: value,
    updatedAt: now.toISOString(),
  };
  return {
    ...store,
    roadmap: {
      ...store.roadmap,
      [moduleId]: next,
    },
  };
}

export function gradeCard(
  store: ProgressStore,
  cardId: string,
  grade: Grade,
  now: Date = new Date(),
): ProgressStore {
  const previous = store.cards[cardId];
  const next = scheduleCard(previous, cardId, grade, now);
  return {
    ...store,
    cards: {
      ...store.cards,
      [cardId]: next,
    },
  };
}

/**
 * A compact SM-2-style scheduler tuned for spaced repetition.
 * 0 Again: ~10 minutes, reset repetitions.
 * 1 Hard: short step, lower ease.
 * 2 Good: normal interval growth.
 * 3 Easy: longer interval, higher ease.
 */
export function scheduleCard(
  previous: CardProgress | undefined,
  cardId: string,
  grade: Grade,
  now: Date = new Date(),
): CardProgress {
  const isNew = !previous;
  const ease = Math.max(1.3, Math.min(3.0, (previous?.ease ?? 2.5) + (grade === 0 ? -0.2 : grade === 1 ? -0.12 : grade === 3 ? 0.15 : 0)));
  const previousInterval = previous?.interval ?? 0;
  const previousReps = previous?.reps ?? 0;
  let interval: number;
  let reps: number;

  if (grade === 0) {
    interval = 10 / (24 * 60);
    reps = 0;
  } else if (grade === 1) {
    interval = isNew || previousInterval < 1 ? 0.5 : Math.min(3650, Math.max(0.5, previousInterval * 1.2));
    reps = previousReps + 1;
  } else if (grade === 2) {
    if (isNew) interval = 1;
    else if (previousInterval < 1) interval = 1;
    else if (previousReps <= 1) interval = 3;
    else interval = previousInterval * ease;
    reps = previousReps + 1;
  } else {
    if (isNew) interval = 3;
    else if (previousInterval < 1) interval = 2;
    else interval = previousInterval * ease * 1.3;
    reps = previousReps + 1;
  }

  interval = Math.min(3650, Math.round(interval * 1000) / 1000);
  const due = new Date(now.getTime() + interval * DAY_MS);
  const history = [
    ...(previous?.history ?? []),
    { at: now.toISOString(), grade },
  ].slice(-100);

  return {
    cardId,
    reps,
    lapses: (previous?.lapses ?? 0) + (grade === 0 ? 1 : 0),
    interval,
    ease: Math.round(ease * 100) / 100,
    due: due.toISOString(),
    lastGrade: grade,
    lastReviewedAt: now.toISOString(),
    history,
  };
}

/**
 * Labs use the same idea as questions, but the first successful attempt returns
 * after one day and later successes stretch the interval. Failed attempts
 * come back quickly. A variant is encouraged on the next pass.
 */
export function scheduleLab(
  previous: LabProgress | undefined,
  labId: string,
  grade: Grade,
  notes: string,
  now: Date = new Date(),
): LabProgress {
  const isNew = !previous || previous.attempts === 0;
  const previousInterval = previous?.interval ?? 0;
  const previousReps = previous?.reps ?? 0;
  let interval: number;
  let reps: number;
  if (grade === 0) {
    interval = 10 / (24 * 60);
    reps = 0;
  } else if (grade === 1) {
    interval = isNew ? 0.5 : Math.max(0.5, previousInterval * 1.1);
    reps = previousReps + 1;
  } else if (grade === 2) {
    interval = isNew ? 1 : previousInterval < 1 ? 1 : previousReps <= 1 ? 3 : previousInterval * 2;
    reps = previousReps + 1;
  } else {
    interval = isNew ? 2 : previousInterval < 1 ? 2 : previousInterval * 2.6;
    reps = previousReps + 1;
  }
  interval = Math.min(365, Math.round(interval * 1000) / 1000);
  return {
    labId,
    attempts: (previous?.attempts ?? 0) + 1,
    lastGrade: grade,
    lastAttemptAt: now.toISOString(),
    notes,
    due: new Date(now.getTime() + interval * DAY_MS).toISOString(),
    interval,
    reps,
  };
}

export function gradeLab(
  store: ProgressStore,
  labId: string,
  grade: Grade,
  notes: string,
  now: Date = new Date(),
): ProgressStore {
  return {
    ...store,
    labs: {
      ...store.labs,
      [labId]: scheduleLab(store.labs[labId], labId, grade, notes, now),
    },
  };
}

export function scheduleDrill(
  previous: DrillProgress | undefined,
  drillId: string,
  grade: Grade,
  notes: string,
  now: Date = new Date(),
): DrillProgress {
  const isNew = !previous || previous.attempts === 0;
  const previousInterval = previous?.interval ?? 0;
  const previousReps = previous?.reps ?? 0;
  let interval: number;
  let reps: number;
  if (grade === 0) {
    interval = 10 / (24 * 60);
    reps = 0;
  } else if (grade === 1) {
    interval = isNew ? 0.5 : Math.max(0.5, previousInterval * 1.1);
    reps = previousReps + 1;
  } else if (grade === 2) {
    interval = isNew ? 1 : previousInterval < 1 ? 1 : previousReps <= 1 ? 3 : previousInterval * 2;
    reps = previousReps + 1;
  } else {
    interval = isNew ? 2 : previousInterval < 1 ? 2 : previousInterval * 2.6;
    reps = previousReps + 1;
  }
  interval = Math.min(120, Math.round(interval * 1000) / 1000);
  return {
    drillId,
    attempts: (previous?.attempts ?? 0) + 1,
    lastGrade: grade,
    lastAttemptAt: now.toISOString(),
    notes,
    due: new Date(now.getTime() + interval * DAY_MS).toISOString(),
    interval,
    reps,
  };
}

export function gradeDrill(
  store: ProgressStore,
  drillId: string,
  grade: Grade,
  notes: string,
  now: Date = new Date(),
): ProgressStore {
  return {
    ...store,
    drills: {
      ...store.drills,
      [drillId]: scheduleDrill(store.drills[drillId], drillId, grade, notes, now),
    },
  };
}

export function buildDrillReviewQueue<T extends { id: string }>(
  drills: T[],
  store: ProgressStore,
  now: Date = new Date(),
): { drill: T; progress: DrillProgress }[] {
  return drills
    .map((drill) => ({ drill, progress: store.drills[drill.id] }))
    .filter(
      (entry): entry is { drill: T; progress: DrillProgress } =>
        !!entry.progress &&
        entry.progress.attempts > 0 &&
        !!entry.progress.due &&
        new Date(entry.progress.due).getTime() <= now.getTime(),
    )
    .sort((a, b) => new Date(a.progress.due!).getTime() - new Date(b.progress.due!).getTime());
}

export function saveDrillNotes(store: ProgressStore, drillId: string, notes: string): ProgressStore {
  const previous = store.drills[drillId];
  return {
    ...store,
    drills: {
      ...store.drills,
      [drillId]: previous
        ? { ...previous, notes }
        : {
            drillId,
            attempts: 0,
            lastGrade: 0,
            lastAttemptAt: '',
            notes,
          },
    },
  };
}

export function buildLabReviewQueue<T extends { id: string }>(
  labs: T[],
  store: ProgressStore,
  now: Date = new Date(),
): { lab: T; progress: LabProgress }[] {
  return labs
    .map((lab) => ({ lab, progress: store.labs[lab.id] }))
    .filter(
      (entry): entry is { lab: T; progress: LabProgress } =>
        !!entry.progress &&
        entry.progress.attempts > 0 &&
        !!entry.progress.due &&
        new Date(entry.progress.due).getTime() <= now.getTime(),
    )
    .sort((a, b) => new Date(a.progress.due!).getTime() - new Date(b.progress.due!).getTime());
}

export function saveLabNotes(store: ProgressStore, labId: string, notes: string): ProgressStore {
  const previous = store.labs[labId];
  return {
    ...store,
    labs: {
      ...store.labs,
      [labId]: previous
        ? { ...previous, notes }
        : {
            labId,
            attempts: 0,
            lastGrade: 0,
            lastAttemptAt: '',
            notes,
          },
    },
  };
}

export function addMockSession(store: ProgressStore, session: MockSession): ProgressStore {
  return {
    ...store,
    sessions: [...store.sessions, session].slice(-50),
  };
}

export function localDateKey(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function isSameLocalDay(a: Date | string, b: Date | string): boolean {
  return localDateKey(a) === localDateKey(b);
}

function startOfLocalDay(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function isCardNew(progress: CardProgress | undefined): boolean {
  return !progress;
}

export function isConfident(progress: CardProgress | undefined): boolean {
  return !!progress && progress.lastGrade >= 2;
}

export function isMastered(progress: CardProgress | undefined): boolean {
  return !!progress && progress.lastGrade >= 2 && progress.reps >= 2;
}

interface QueueResult {
  queue: ReviewQueueItem[];
  dueReviews: number;
  newRemaining: number;
  newIntroducedToday: number;
  totalDue: number;
}

export function buildReviewQueue(
  questions: RoadmapQuestion[],
  store: ProgressStore,
  now: Date = new Date(),
): QueueResult {
  const dueProgress = questions
    .map((question) => ({ question, progress: store.cards[question.id] }))
    .filter(
      (entry): entry is { question: RoadmapQuestion; progress: CardProgress } =>
        !!entry.progress && new Date(entry.progress.due).getTime() <= now.getTime(),
    )
    .sort((a, b) => new Date(a.progress.due).getTime() - new Date(b.progress.due).getTime());

  const newQuestions = questions.filter((question) => !store.cards[question.id]);
  const newIntroducedToday = questions.filter((question) => {
    const first = store.cards[question.id]?.history[0]?.at;
    return !!first && isSameLocalDay(first, now);
  }).length;
  const newRemaining = Math.max(0, store.settings.dailyNewLimit - newIntroducedToday);

  const queue: ReviewQueueItem[] = [
    ...dueProgress.map(({ question, progress }) => ({ question, progress, isNew: false })),
    ...newQuestions.slice(0, newRemaining).map((question) => ({ question, isNew: true })),
  ];

  return {
    queue,
    dueReviews: dueProgress.length,
    newRemaining,
    newIntroducedToday,
    totalDue: queue.length,
  };
}

export function getNextDue(
  store: ProgressStore,
  now: Date = new Date(),
  items?: { id: string }[],
): string | null {
  const allowed = items ? new Set(items.map((item) => item.id)) : null;
  const dueTimes = Object.entries(store.cards)
    .filter(([cardId]) => !allowed || allowed.has(cardId))
    .map(([, progress]) => new Date(progress.due).getTime())
    .filter((time) => time > now.getTime());
  if (dueTimes.length === 0) return null;
  return new Date(Math.min(...dueTimes)).toISOString();
}

export function formatDue(iso: string, now: Date = new Date()): string {
  const target = new Date(iso).getTime();
  const diff = target - now.getTime();
  if (diff <= 0) return 'now';
  const minutes = Math.round(diff / MINUTE_MS);
  if (minutes < 60) return `in ${Math.max(1, minutes)} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `in ${hours} h`;
  const days = Math.round(diff / DAY_MS);
  if (days === 1) return 'tomorrow';
  if (days < 30) return `in ${days} days`;
  const months = Math.round(days / 30);
  if (months < 12) return `in ${months} months`;
  return `in ${Math.round(months / 12)} years`;
}

export function formatRelative(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  const diff = now.getTime() - date.getTime();
  if (diff < MINUTE_MS) return 'just now';
  if (diff < 60 * MINUTE_MS) return `${Math.floor(diff / MINUTE_MS)} min ago`;
  if (diff < 24 * 60 * MINUTE_MS) return `${Math.floor(diff / (60 * MINUTE_MS))} h ago`;
  const days = Math.floor(diff / DAY_MS);
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function activityByDay(
  store: ProgressStore,
  days = 14,
  now: Date = new Date(),
  questions?: { id: string }[],
): { date: string; count: number }[] {
  const allowed = questions ? new Set(questions.map((item) => item.id)) : null;
  const counts = new Map<string, number>();
  for (const progress of Object.values(store.cards)) {
    if (allowed && !allowed.has(progress.cardId)) continue;
    for (const event of progress.history) {
      const key = localDateKey(event.at);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  for (const drill of Object.values(store.drills)) {
    if (drill.attempts > 0 && drill.lastAttemptAt) {
      const key = localDateKey(drill.lastAttemptAt);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  for (const lab of Object.values(store.labs)) {
    if (lab.attempts > 0 && lab.lastAttemptAt) {
      const key = localDateKey(lab.lastAttemptAt);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  for (const session of store.sessions) {
    const key = localDateKey(session.finishedAt);
    counts.set(key, (counts.get(key) ?? 0) + Math.max(1, session.results.length));
  }

  const today = startOfLocalDay(now);
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today.getTime() - (days - 1 - index) * DAY_MS);
    const key = localDateKey(date);
    return { date: key, count: counts.get(key) ?? 0 };
  });
}

export function computeStreak(
  store: ProgressStore,
  now: Date = new Date(),
  questions?: { id: string }[],
): number {
  const allowed = questions ? new Set(questions.map((item) => item.id)) : null;
  const active = new Set<string>();
  for (const progress of Object.values(store.cards)) {
    if (allowed && !allowed.has(progress.cardId)) continue;
    for (const event of progress.history) active.add(localDateKey(event.at));
  }
  for (const drill of Object.values(store.drills)) {
    if (drill.attempts > 0 && drill.lastAttemptAt) active.add(localDateKey(drill.lastAttemptAt));
  }
  for (const lab of Object.values(store.labs)) {
    if (lab.attempts > 0 && lab.lastAttemptAt) active.add(localDateKey(lab.lastAttemptAt));
  }
  for (const session of store.sessions) active.add(localDateKey(session.finishedAt));

  const today = startOfLocalDay(now);
  let cursor = new Date(today);
  if (!active.has(localDateKey(cursor))) {
    cursor = new Date(today.getTime() - DAY_MS);
    if (!active.has(localDateKey(cursor))) return 0;
  }
  let streak = 0;
  while (active.has(localDateKey(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - DAY_MS);
  }
  return streak;
}

export function totalReviews(store: ProgressStore, items?: { id: string }[]): number {
  const allowed = items ? new Set(items.map((item) => item.id)) : null;
  return Object.values(store.cards).reduce(
    (sum, progress) => sum + (!allowed || allowed.has(progress.cardId) ? progress.history.length : 0),
    0,
  );
}

export function todayReviews(
  store: ProgressStore,
  now: Date = new Date(),
  items?: { id: string }[],
): number {
  const allowed = items ? new Set(items.map((item) => item.id)) : null;
  return Object.values(store.cards).reduce(
    (sum, progress) =>
      sum +
      (!allowed || allowed.has(progress.cardId)
        ? progress.history.filter((event) => isSameLocalDay(event.at, now)).length
        : 0),
    0,
  );
}

export function downloadProgress(store: ProgressStore): void {
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const date = localDateKey(new Date());
  anchor.href = url;
  anchor.download = `bridgelab-progress-${date}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
