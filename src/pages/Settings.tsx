import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CodeXml,
  Cog,
  Database,
  Download,
  Info,
  Layers,
  Monitor,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  Upload,
  UserRound,
} from 'lucide-react';
import { labs, questions, roles } from '../../content';
import { useProgress } from '../context/ProgressContext';
import { filterByMode, LEARNING_MODES, MODE_META } from '../lib/mode';
import { downloadProgress, EXPORT_VERSION, STORAGE_KEY } from '../lib/progress';
import type { LearningMode, Settings, ThemeMode } from '../types';
import { PageHeader, ProgressBar } from '../components/ui';

const MODE_ICONS: Record<LearningMode, typeof CodeXml> = {
  cpp: CodeXml,
  rust: Cog,
};

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'light', label: 'Light', icon: Sun },
];

const NEW_LIMIT_OPTIONS = [5, 10, 15, 20];

interface Notice {
  tone: 'good' | 'warn';
  text: string;
}

export function SettingsPage() {
  const { store, updateSettings, reset, importStore } = useProgress();
  const [notice, setNotice] = useState<Notice | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeMode = store.settings.mode ?? 'cpp';
  const modeQuestions = filterByMode(questions, activeMode);
  const introduced = modeQuestions.filter((question) => store.cards[question.id]).length;
  const questionReviews = modeQuestions.reduce(
    (sum, question) => sum + (store.cards[question.id]?.history.length ?? 0),
    0,
  );
  const labsAttempted = Object.values(store.labs).filter((lab) => lab.attempts > 0).length;
  const storageKb = Math.max(1, Math.round(new Blob([JSON.stringify(store)]).size / 1024));

  const toggleRole = (roleId: Settings['roles'][number]) => {
    const selected = store.settings.roles.includes(roleId);
    updateSettings({
      roles: selected
        ? store.settings.roles.filter((id) => id !== roleId)
        : [...store.settings.roles, roleId],
    });
    setNotice(null);
  };

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        (parsed as { version?: unknown }).version !== EXPORT_VERSION
      ) {
        setNotice({ tone: 'warn', text: 'That file is not a BridgeLab progress export (version 1).' });
        return;
      }
      if (
        !window.confirm(
          'Importing replaces all current progress in this browser. Export a backup first if needed. Continue?',
        )
      ) {
        return;
      }
      importStore(parsed);
      setNotice({ tone: 'good', text: 'Progress imported. Your reviews, labs, and mock history are restored.' });
    } catch {
      setNotice({ tone: 'warn', text: 'Could not read that file as JSON. Nothing was changed.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReset = () => {
    if (
      !window.confirm(
        'Reset all BridgeLab progress in this browser? Questions, labs, mock sessions, and settings will be cleared.',
      )
    ) {
      return;
    }
    reset();
    setNotice({ tone: 'good', text: 'All local progress was reset. You are starting from a clean slate.' });
  };

  return (
    <div className="settings-page">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Choose your C++ or Rust learning mode, tune your study rhythm, choose interview overlays, and manage the progress stored in this browser."
      />

      {notice && (
        <div className={`notice notice-${notice.tone}`} role="status">
          {notice.tone === 'good' ? <CheckCircle2 size={17} aria-hidden="true" /> : <AlertTriangle size={17} aria-hidden="true" />}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="settings-grid">
        <div className="settings-main">
          <section className="panel settings-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Curriculum</p>
                <h2>Learning mode</h2>
              </div>
              <Layers size={18} className="muted" aria-hidden="true" />
            </div>
            <div className="segmented" role="group" aria-label="Learning mode">
              {LEARNING_MODES.map((mode) => {
                const Icon = MODE_ICONS[mode];
                return (
                  <button
                    key={mode}
                    type="button"
                    className={store.settings.mode === mode ? 'selected' : ''}
                    onClick={() => updateSettings({ mode })}
                    aria-pressed={store.settings.mode === mode}
                  >
                    <Icon size={16} aria-hidden="true" />
                    {MODE_META[mode].title}
                  </button>
                );
              })}
            </div>
            <p className="panel-note">
              C++ mode shows C++ roadmap questions, labs, and shared bridge material; Rust mode shows
              Rust roadmap questions, labs, and shared bridge material. Switching changes the home page,
              question bank, review queue, drills, labs, and mocks. Progress and schedules
              stay shared across both modes, so nothing is lost.
            </p>
          </section>

          <section className="panel settings-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Appearance</p>
                <h2>Theme</h2>
              </div>
              <Monitor size={18} className="muted" aria-hidden="true" />
            </div>
            <div className="segmented" role="group" aria-label="Theme">
              {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  className={store.settings.theme === value ? 'selected' : ''}
                  onClick={() => updateSettings({ theme: value })}
                  aria-pressed={store.settings.theme === value}
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
            <p className="panel-note">System follows your operating system’s light/dark preference.</p>
          </section>

          <section className="panel settings-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Review queue</p>
                <h2>New questions per day</h2>
              </div>
              <RefreshCw size={18} className="muted" aria-hidden="true" />
            </div>
            <div className="segmented" role="group" aria-label="New questions per day">
              {NEW_LIMIT_OPTIONS.map((limit) => (
                <button
                  key={limit}
                  type="button"
                  className={store.settings.dailyNewLimit === limit ? 'selected' : ''}
                  onClick={() => updateSettings({ dailyNewLimit: limit })}
                  aria-pressed={store.settings.dailyNewLimit === limit}
                >
                  {limit}
                </button>
              ))}
            </div>
            <p className="panel-note">
              Limits how many never-seen roadmap questions enter the Review queue each day. You can always open new questions
              directly from the Dashboard question bank; the limit only paces scheduled intake. Current setting:{' '}
              <strong>{store.settings.dailyNewLimit} new questions/day</strong>.
            </p>
          </section>

          <section className="panel settings-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Interview capstone</p>
                <h2>Role overlays</h2>
              </div>
              <UserRound size={18} className="muted" aria-hidden="true" />
            </div>
            <p className="panel-note settings-intro">
              Select every role you are preparing for. The core curriculum is the same; overlays tell you where to
              spend extra debrief and mock-interview time.
            </p>
            <div className="role-options">
              {roles.map((role) => {
                const selected = store.settings.roles.includes(role.id);
                return (
                  <label key={role.id} className={`role-option${selected ? ' selected' : ''}`}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleRole(role.id)}
                    />
                    <span className="role-check" aria-hidden="true">
                      {selected && <CheckCircle2 size={15} />}
                    </span>
                    <span className="role-option-copy">
                      <strong>{role.name}</strong>
                      <small>{role.description}</small>
                      <span className="role-topics">{role.topics.join(' · ')}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            {store.settings.roles.length === 0 && (
              <p className="panel-note">
                <AlertTriangle size={13} aria-hidden="true" /> No overlay selected—the universal core still applies.
              </p>
            )}
          </section>
        </div>

        <aside className="settings-side">
          <section className="panel settings-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Local data</p>
                <h2>Your progress</h2>
              </div>
              <Database size={18} className="muted" aria-hidden="true" />
            </div>
            <div className="local-stats">
              <div>
                <strong>{introduced}<span> / {modeQuestions.length}</span></strong>
                <small>roadmap questions introduced</small>
              </div>
              <div>
                <strong>{labsAttempted}<span> / {labs.length}</span></strong>
                <small>labs attempted</small>
              </div>
              <div>
                <strong>{questionReviews}</strong>
                <small>review events</small>
              </div>
              <div>
                <strong>{store.sessions.length}</strong>
                <small>mock sessions</small>
              </div>
            </div>
            <div className="storage-meter">
              <div className="storage-row">
                <span>Browser storage used</span>
                <strong>{storageKb} KB</strong>
              </div>
              <ProgressBar value={Math.min(100, (storageKb / 5120) * 100)} height={5} tone="teal" />
            </div>
            <div className="data-actions">
              <button type="button" className="btn btn-secondary" onClick={() => downloadProgress(store)}>
                <Download size={16} aria-hidden="true" />
                Export progress
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
                <Upload size={16} aria-hidden="true" />
                Import progress
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(event) => void handleImport(event.target.files?.[0])}
                aria-label="Import progress JSON"
              />
            </div>
            <p className="panel-note">
              Stored under <code>{STORAGE_KEY}</code> in this browser only. Export before switching machines or
              clearing site data.
            </p>
          </section>

          <section className="panel settings-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Privacy</p>
                <h2>Local-first by design</h2>
              </div>
              <ShieldCheck size={18} className="muted" aria-hidden="true" />
            </div>
            <ul className="info-list">
              <li>
                <Info size={15} aria-hidden="true" />
                No account, analytics, or backend. All scheduling happens in this tab.
              </li>
              <li>
                <Info size={15} aria-hidden="true" />
                Progress is saved after every grade, reveal, mock, and settings change.
              </li>
              <li>
                <Info size={15} aria-hidden="true" />
                Opening the app in another browser starts with a fresh, empty store.
              </li>
            </ul>
          </section>

          <section className="panel settings-panel danger-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Danger zone</p>
                <h2>Reset progress</h2>
              </div>
              <AlertTriangle size={18} className="muted" aria-hidden="true" />
            </div>
            <p className="panel-note">
              Clears all review scheduling, mastery, lab progress, mock sessions, and settings. This cannot be undone
              unless you exported a backup.
            </p>
            <button type="button" className="btn btn-danger" onClick={handleReset}>
              <RefreshCw size={16} aria-hidden="true" />
              Reset all progress
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
