import { useLocation, useNavigate } from 'react-router-dom';
import { CodeXml, Cog } from 'lucide-react';
import { allBuildLabs, allCodeLabs, cards, drills } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { LEARNING_MODES, MODE_META, modeIncludesTrack } from '../lib/mode';
import type { LearningMode, Track } from '../types';

const MODE_ICONS: Record<LearningMode, typeof CodeXml> = {
  cpp: CodeXml,
  rust: Cog,
};

function detailRouteFor(pathname: string): { listPath: string; track: Track } | null {
  if (pathname.startsWith('/learn/')) {
    const id = decodeURIComponent(pathname.slice('/learn/'.length));
    const card = cards.find((item) => item.id === id);
    return card ? { listPath: '/learn', track: card.track } : null;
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

    // Learn filters live in the URL. Drop only the filters that no longer make
    // sense; phase, type, level, status, and search stay intact.
    if (location.pathname === '/learn') {
      const params = new URLSearchParams(location.search);
      const track = params.get('track');
      if (track && track !== 'all' && !modeIncludesTrack(next, track as Track)) {
        params.delete('track');
      }
      const familyId = params.get('family');
      if (
        familyId &&
        familyId !== 'all' &&
        !cards.some(
          (card) => card.familyId === familyId && modeIncludesTrack(next, card.track),
        )
      ) {
        params.delete('family');
      }
      const search = params.toString();
      navigate({ pathname: '/learn', search: search ? `?${search}` : '' }, { replace: true });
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
