import { useLocation, useNavigate } from 'react-router-dom';
import { CodeXml, Cog } from 'lucide-react';
import { allBuildLabs, allCodeLabs, questions, drills, roadmapByTrack } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { LEARNING_MODES, MODE_META, modeIncludesTrack } from '../lib/mode';
import type { LearningMode, Track } from '../types';

const MODE_ICONS: Record<LearningMode, typeof CodeXml> = {
  cpp: CodeXml,
  rust: Cog,
};

function detailRouteFor(pathname: string): { listPath: string; track: Track } | null {
  if (pathname.startsWith('/questions/')) {
    const id = decodeURIComponent(pathname.slice('/questions/'.length));
    const question = questions.find((item) => item.id === id);
    return question ? { listPath: '/', track: question.track } : null;
  }
  if (pathname.startsWith('/labs/code/')) {
    const id = decodeURIComponent(pathname.slice('/labs/code/'.length));
    const lab = allCodeLabs.find((item) => item.id === id);
    return lab ? { listPath: '/labs/code', track: lab.track } : null;
  }
  if (pathname.startsWith('/labs/build/')) {
    const id = decodeURIComponent(pathname.slice('/labs/build/'.length));
    const lab = allBuildLabs.find((item) => item.id === id);
    return lab ? { listPath: '/labs/build', track: lab.track } : null;
  }
  if (pathname.startsWith('/drills/')) {
    const id = decodeURIComponent(pathname.slice('/drills/'.length));
    const drill = drills.find((item) => item.id === id);
    return drill ? { listPath: '/drills', track: drill.track } : null;
  }
  return null;
}

export function ModeSwitch({
  variant = 'sidebar',
  onSwitch,
}: {
  variant?: 'sidebar' | 'topbar' | 'hero' | 'onboarding';
  onSwitch?: () => void;
}) {
  const { store, updateSettings } = useProgress();
  const location = useLocation();
  const navigate = useNavigate();
  const current = store.settings.mode;

  const switchMode = (next: LearningMode) => {
    if (next === current) {
      onSwitch?.();
      return;
    }

    updateSettings({ mode: next });
    onSwitch?.();

    // If the current page belongs to the other mode, land on the matching
    // list instead of leaving a stale detail view on screen.
    const detail = detailRouteFor(location.pathname);
    if (detail && !modeIncludesTrack(next, detail.track)) {
      navigate(detail.listPath, { replace: true });
      return;
    }

    // Dashboard question-bank filters live in the URL. Drop only a module
    // filter that no longer exists in the next mode; kind, status, and search
    // stay intact.
    if (location.pathname === '/') {
      const params = new URLSearchParams(location.search);
      const moduleId = params.get('module');
      if (
        moduleId &&
        moduleId !== 'all' &&
        !roadmapByTrack[next].some((module) => module.id === moduleId)
      ) {
        params.delete('module');
      }
      const search = params.toString();
      navigate({ pathname: '/', search: search ? `?${search}` : '' }, { replace: true });
    }
  };

  return (
    <div
      className={`mode-switch mode-switch-${variant}`}
      role="group"
      aria-label="Learning mode"
    >
      {LEARNING_MODES.map((mode) => {
        const Icon = MODE_ICONS[mode];
        const selected = current === mode;
        return (
          <button
            key={mode}
            type="button"
            className={`mode-option mode-option-${mode}${selected ? ' selected' : ''}`}
            onClick={() => switchMode(mode)}
            aria-pressed={selected}
            title={`Switch to ${MODE_META[mode].title}`}
          >
            <Icon size={14} aria-hidden="true" />
            <span>{MODE_META[mode].label}</span>
          </button>
        );
      })}
    </div>
  );
}
