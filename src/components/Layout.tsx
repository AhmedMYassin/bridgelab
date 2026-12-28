import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Code2,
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
  type LucideIcon,
} from 'lucide-react';
import { questions, drills } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode } from '../lib/mode';
import { buildDrillReviewQueue, buildReviewQueue } from '../lib/progress';
import { ModeSwitch } from './ModeSwitch';
import { ProgressBar } from './ui';

type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean };

const STUDY_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/roadmap', label: 'Roadmap', icon: MapIcon },
  { to: '/review', label: 'Review', icon: RefreshCw },
  { to: '/drills', label: 'Drills', icon: Dumbbell },
];

const PRACTICE_ITEMS: NavItem[] = [
  { to: '/labs/code', label: 'Code Lab', icon: FileCode2 },
  { to: '/labs/build', label: 'Build Lab', icon: Hammer },
  { to: '/mock', label: 'Mock Interview', icon: Mic },
];

const NAV_ITEMS: NavItem[] = [...STUDY_ITEMS, ...PRACTICE_ITEMS];

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="BridgeLab dashboard">
      <span className="brand-mark" aria-hidden="true">
        <Waypoints size={22} strokeWidth={2.2} />
      </span>
      <span className="brand-text">
        <strong>BridgeLab</strong>
        <small>C → C++ / Rust</small>
      </span>
    </Link>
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

  const badgeFor = (to: string) => {
    if (to === '/review' && dueCount > 0) return dueCount;
    if (to === '/drills' && dueDrills > 0) return dueDrills;
    return null;
  };

  if (!mode) {
    if (location.pathname !== '/') return <Navigate to="/" replace />;
    return (
      <div className="onboarding-shell">
        <header className="app-header onboarding-header">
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
      <header className="app-header">
        <button
          type="button"
          className="icon-btn app-menu-btn"
          onClick={() => setNavOpen(true)}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <Brand />

        <nav className="app-tabs" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => {
            const badge = badgeFor(to);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `app-tab${isActive ? ' is-active' : ''}`}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{label}</span>
                {badge !== null && <span className="app-tab-badge">{badge}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="app-header-actions">
          <div className="app-header-mode">
            <ModeSwitch variant="topbar" onSwitch={() => setNavOpen(false)} />
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            title={isLight ? 'Dark theme' : 'Light theme'}
          >
            {isLight ? <Moon size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}
          </button>
          <NavLink
            to="/settings"
            className={({ isActive }) => `icon-btn app-settings-link${isActive ? ' is-active' : ''}`}
            aria-label="Settings"
            title="Settings"
          >
            <SettingsIcon size={17} aria-hidden="true" />
          </NavLink>
        </div>
      </header>

      {navOpen && (
        <button
          type="button"
          className="app-drawer-backdrop"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
        />
      )}

      <aside className={`app-drawer${navOpen ? ' open' : ''}`} aria-label="Main navigation">
        <div className="app-drawer-head">
          <Brand />
          <button
            type="button"
            className="icon-btn app-drawer-close"
            onClick={() => setNavOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <div className="app-drawer-mode">
          <span className="app-drawer-label">Learning mode</span>
          <ModeSwitch variant="sidebar" onSwitch={() => setNavOpen(false)} />
        </div>

        <nav className="app-drawer-nav">
          <p className="app-drawer-label">Study</p>
          {STUDY_ITEMS.map(({ to, label, icon: Icon, end }) => {
            const badge = badgeFor(to);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `app-drawer-item${isActive ? ' active' : ''}`}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{label}</span>
                {badge !== null && <span className="nav-badge">{badge}</span>}
              </NavLink>
            );
          })}
          <p className="app-drawer-label">Practice</p>
          {PRACTICE_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `app-drawer-item${isActive ? ' active' : ''}`}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
          <p className="app-drawer-label">Workspace</p>
          <NavLink
            to="/settings"
            className={({ isActive }) => `app-drawer-item${isActive ? ' active' : ''}`}
          >
            <SettingsIcon size={17} aria-hidden="true" />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="app-drawer-foot">
          <div className="sidebar-progress">
            <div className="sidebar-progress-row">
              <span>
                <Code2 size={13} aria-hidden="true" /> {mode === 'cpp' ? 'C++' : 'Rust'} question bank
              </span>
              <span>
                {introduced}/{modeQuestions.length}
              </span>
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

      <div className="app-main">
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
