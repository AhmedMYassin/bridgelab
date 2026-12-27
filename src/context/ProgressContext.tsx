import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Grade, MockSession, ProgressStore, RoadmapTrackField, Settings } from '../types';
import {
  addMockSession,
  createEmptyStore,
  gradeCard,
  gradeDrill,
  gradeLab,
  loadStore,
  sanitizeStore,
  saveCardAnswer,
  saveDrillNotes,
  saveLabNotes,
  saveStore,
  setRoadmapField,
  STORAGE_KEY,
} from '../lib/progress';

interface ProgressContextValue {
  store: ProgressStore;
  grade: (cardId: string, value: Grade) => void;
  setCardAnswer: (cardId: string, answer: string) => void;
  gradeDrillAttempt: (drillId: string, value: Grade, notes: string) => void;
  setDrillNotes: (drillId: string, notes: string) => void;
  gradeLabAttempt: (labId: string, value: Grade, notes: string) => void;
  setLabNotes: (labId: string, notes: string) => void;
  setRoadmapModuleField: (moduleId: string, field: RoadmapTrackField, value: boolean) => void;
  saveMock: (session: MockSession) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  reset: () => void;
  importStore: (raw: unknown) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<ProgressStore>(() => loadStore());

  useEffect(() => {
    saveStore(store);
  }, [store]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      setStore(loadStore());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      const mode = store.settings.theme;
      const resolved = mode === 'system' ? (media.matches ? 'light' : 'dark') : mode;
      root.dataset.theme = resolved;
      root.style.colorScheme = resolved;
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [store.settings.theme]);

  const grade = useCallback((cardId: string, value: Grade) => {
    setStore((current) => gradeCard(current, cardId, value));
  }, []);

  const setCardAnswer = useCallback((cardId: string, answer: string) => {
    setStore((current) => saveCardAnswer(current, cardId, answer));
  }, []);

  const gradeDrillAttempt = useCallback((drillId: string, value: Grade, notes: string) => {
    setStore((current) => gradeDrill(current, drillId, value, notes));
  }, []);

  const setDrillNotes = useCallback((drillId: string, notes: string) => {
    setStore((current) => saveDrillNotes(current, drillId, notes));
  }, []);

  const gradeLabAttempt = useCallback((labId: string, value: Grade, notes: string) => {
    setStore((current) => gradeLab(current, labId, value, notes));
  }, []);

  const setLabNotes = useCallback((labId: string, notes: string) => {
    setStore((current) => saveLabNotes(current, labId, notes));
  }, []);

  const setRoadmapModuleField = useCallback(
    (moduleId: string, field: RoadmapTrackField, value: boolean) => {
      setStore((current) => setRoadmapField(current, moduleId, field, value));
    },
    [],
  );

  const saveMock = useCallback((session: MockSession) => {
    setStore((current) => addMockSession(current, session));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setStore((current) => ({
      ...current,
      settings: { ...current.settings, ...patch },
    }));
  }, []);

  const reset = useCallback(() => {
    setStore(createEmptyStore());
  }, []);

  const importStore = useCallback((raw: unknown) => {
    setStore(sanitizeStore(raw));
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      store,
      grade,
      setCardAnswer,
      gradeDrillAttempt,
      setDrillNotes,
      gradeLabAttempt,
      setLabNotes,
      setRoadmapModuleField,
      saveMock,
      updateSettings,
      reset,
      importStore,
    }),
    [
      store,
      grade,
      setCardAnswer,
      gradeDrillAttempt,
      setDrillNotes,
      gradeLabAttempt,
      setLabNotes,
      setRoadmapModuleField,
      saveMock,
      updateSettings,
      reset,
      importStore,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside ProgressProvider');
  return context;
}
