import { useEffect, useMemo, useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Code2,
  Compass,
  Dumbbell,
  FileCode2,
  Hammer,
  LayoutDashboard,
  Map as MapIcon,
  Menu,
  Mic,
  Moon,
  RefreshCw,
  Settings as SettingsIcon,
  Sun,
  Waypoints,
  X,
} from 'lucide-react';
import { questions, drills } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode } from '../lib/mode';
import { buildDrillReviewQueue, buildReviewQueue } from '../lib/progress';
import { ModeSwitch } from './ModeSwitch';
import { ProgressBar } from './ui';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/learn', label: 'Learn', icon: BookOpen },
  { to: '/roadmap', label: 'Roadmap', icon: MapIcon },
  { to: '/playbook', label: 'Playbook', icon: Compass },
  { to: '/review', label: 'Review', icon: RefreshCw },
  { to: '/drills', label: 'Drills', icon: Dumbbell },
  { to: '/labs/code', label: 'Code Lab', icon: FileCode2 },
  { to: '/labs/build', label: 'Build Lab', icon: Hammer },
  { to: '/mock', label: 'Mock Interview', icon: Mic },
];

function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true">
        <Waypoints size={22} strokeWidth={2.2} />
      </span>
      <span className="brand-text">
        <strong>BridgeLab</strong>
        <small>C → C++ / Rust</small>
      </span>
    </div>
  );
}

export function Layout() {
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();
  const { store, updateSettings } = useProgress();
  const mode = store.settings.mode;

  const modeQuestions = useMemo(() => (mode ? filterByMode(questions, mode) : []), [mode]);
  const modeDrills = useMemo(() => (mode ? filterByMode(drills, mode) : []), [mode]);
  const queue = useMemo(() => buildReviewQueue(modeQuestions, store), [modeQuestions, store]);
  const drillQueue = useMemo(() => buildDrillReviewQueue(modeDrills, store), [modeDrills, store]);
  const introduced = modeQuestions.filter((question) => store.cards[question.id]).length;
  const dueCount = queue.totalDue;
  const dueDrills = drillQueue.length;
  const theme = store.settings.theme;
  const isLight =
    theme === 'light' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: light)').matches);

  useEffect(() => {
    setNavOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    document.body.classList.toggle('nav-open', navOpen);
    return () => document.body.classList.remove('nav-open');
  }, [navOpen]);

  const toggleTheme = () => {
    updateSettings({ theme: isLight ? 'dark' : 'light' });
  };

  if (!mode) {
    if (location.pathname !== '/') return <Navigate to="/" replace />;
    return (
      <div className="onboarding-shell">
        <header className="onboarding-topbar">
          <Brand />
        </header>
        <main className="onboarding-main">
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar${navOpen ? ' open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-top">
          <Brand />
          <button
            type="button"
            className="icon-btn mobile-close"
            onClick={() => setNavOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-mode">
          <span className="sidebar-mode-label">Learning mode</span>
          <ModeSwitch variant="sidebar" onSwitch={() => setNavOpen(false)} />
        </div>

        <nav className="nav-list">
          <p className="nav-section-label">Study</p>
          {NAV_ITEMS.slice(0, 5).map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
              {to === '/review' && dueCount > 0 && <span className="nav-badge">{dueCount}</span>}
            </NavLink>
          ))}
          <p className="nav-section-label">Practice</p>
          {NAV_ITEMS.slice(5).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
              {to === '/drills' && dueDrills > 0 && <span className="nav-badge">{dueDrills}</span>}
            </NavLink>
          ))}
          <p className="nav-section-label">Workspace</p>
          <NavLink
            to="/settings"
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <SettingsIcon size={18} aria-hidden="true" />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-progress">
            <div className="sidebar-progress-row">
              <span>
                <Code2 size={14} aria-hidden="true" /> {mode === 'cpp' ? 'C++' : 'Rust'} question bank
              </span>
              <span>{introduced}/{modeQuestions.length}</span>
            </div>
            <ProgressBar value={(introduced / Math.max(1, modeQuestions.length)) * 100} height={5} />
          </div>
          <button type="button" className="theme-toggle" onClick={toggleTheme}>
            {isLight ? <Moon size={15} aria-hidden="true" /> : <Sun size={15} aria-hidden="true" />}
            <span>{isLight ? 'Dark mode' : 'Light mode'}</span>
            <kbd>{theme}</kbd>
          </button>
          <p className="sidebar-note">Local-first. Your progress stays in this browser.</p>
        </div>
      </aside>

      {navOpen && (
        <button
          type="button"
          className="nav-backdrop"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
        />
      )}

      <div className="main-column">
        <header className="mobile-topbar">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNavOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={21} />
          </button>
          <Brand />
          <span className="topbar-spacer" />
          <ModeSwitch variant="topbar" onSwitch={() => setNavOpen(false)} />
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
