import type { Lab, LearningMode, ProgressStore, RoadmapQuestion, RoleOverlay } from '../types';
import { itemCompetency, questionLevel, labLevel, qualityScore } from './ui';
import { selectedRoleBoost } from './roles';
import { sessionBelongsToMode } from './mode';

export type GateStatus = 'missing' | 'building' | 'met';

export interface ReadinessGate {
  id: string;
  label: string;
  description: string;
  current: number;
  target: number;
  pct: number;
  status: GateStatus;
}

export function isRetainedQuestion(progress: ProgressStore['cards'][string] | undefined): boolean {
  return !!progress && progress.lastGrade >= 2 && progress.reps >= 2;
}

export function isSolvedLab(progress: ProgressStore['labs'][string] | undefined): boolean {
  return !!progress && progress.attempts > 0 && progress.lastGrade >= 2;
}

function makeGate(
  id: string,
  label: string,
  description: string,
  current: number,
  target: number,
): ReadinessGate {
  const status: GateStatus = current === 0 ? 'missing' : current >= target ? 'met' : 'building';
  return {
    id,
    label,
    description,
    current,
    target,
    pct: Math.min(100, Math.round((current / Math.max(1, target)) * 100)),
    status,
  };
}

/**
 * Evidence gates replace the old "one Good self-grade = 85% ready" signal.
 * A gate with zero evidence is shown as missing rather than failed.
 */
export function computeReadinessGates(
  questions: RoadmapQuestion[],
  labs: Lab[],
  store: ProgressStore,
  mode?: LearningMode,
): ReadinessGate[] {
  const retainedQuestions = questions.filter((question) => isRetainedQuestion(store.cards[question.id]));
  const solvedLabs = labs.filter((lab) => isSolvedLab(store.labs[lab.id]));

  const conceptTarget = Math.max(10, Math.ceil(questions.length * 0.6));
  const conceptGate = makeGate(
    'knowledge',
    'Question knowledge',
    'Roadmap questions answered Good/Easy at least twice, so recall is retained rather than recognized once.',
    retainedQuestions.length,
    conceptTarget,
  );

  const readingReview = solvedLabs.filter(
    (lab) => lab.kind === 'reading' || lab.kind === 'review',
  );
  const readingTarget = Math.max(6, Math.ceil(readingReview.length * 0.4));
  const readingGate = makeGate(
    'reading-review',
    'Code reading & review',
    'Reading/review labs solved at Good or above; explain invariants, failure paths, and fixes.',
    readingReview.length,
    readingTarget,
  );

  const buildDebug = [
    ...retainedQuestions.filter((question) => {
      const competency = itemCompetency(question);
      return (
        competency === 'debugging-testing' ||
        question.tags.some((tag) => /debug|sanitiz|diagnos/.test(tag))
      );
    }),
    ...solvedLabs.filter((lab) => lab.kind === 'build'),
  ];
  const buildGate = makeGate(
    'build-debug',
    'Build, debug & diagnosis',
    'Build labs and debugging/diagnostic prompts solved at Good or above using evidence, not guesses.',
    buildDebug.length,
    5,
  );

  const seniorStaff = [
    ...retainedQuestions.filter((question) => questionLevel(question) >= 3),
    ...solvedLabs.filter((lab) => labLevel(lab) >= 3),
  ];
  const seniorGate = makeGate(
    'senior-scope',
    'L3/L4 senior & staff scope',
    'Senior/staff items answered at Good or above: review, design, incident, performance, and migration judgment.',
    seniorStaff.length,
    12,
  );

  const selectedRoles = store.settings.roles.filter((role) => role !== 'broad');
  const roleEvidence = [
    ...retainedQuestions.filter((question) =>
      selectedRoles.some(
        (role) =>
          selectedRoleBoost(
            {
              tags: question.tags,
              title: question.title,
              type: question.questionKind,
              competency: itemCompetency(question),
              track: question.track,
            },
            role,
          ) > 0,
      ),
    ),
    ...solvedLabs.filter((lab) =>
      selectedRoles.some(
        (role) =>
          selectedRoleBoost(
            {
              tags: lab.tags,
              title: lab.title,
              competency: itemCompetency(lab),
              track: lab.track,
            },
            role,
          ) > 0,
      ),
    ),
  ];
  const roleTarget = Math.max(3, selectedRoles.length * 3);
  const roleGate = makeGate(
    'role-depth',
    'Role overlay depth',
    selectedRoles.length > 0
      ? `Good+ evidence in prompts relevant to your selected overlays (${selectedRoles.join(', ')}).`
      : 'Select a role overlay in Settings to add depth evidence beyond broad coverage.',
    selectedRoles.length > 0 ? roleEvidence.length : 0,
    selectedRoles.length > 0 ? roleTarget : 3,
  );

  const staffLoops = store.sessions.filter(
    (session) =>
      session.mode === 'staff-loop' &&
      (!mode || sessionBelongsToMode(session, mode)) &&
      session.results.length >= 6 &&
      qualityScore(session.results.map((result) => result.grade)) >= 70,
  );
  const loopGate = makeGate(
    'staff-loop',
    'Staff-loop simulations',
    'Completed staff-loop mocks (6+ prompts, 70%+ quality) that combine reading, design, incident, and behavioral rounds.',
    staffLoops.length,
    2,
  );

  return [conceptGate, readingGate, buildGate, seniorGate, roleGate, loopGate];
}

export function gateStatusLabel(status: GateStatus): string {
  if (status === 'met') return 'Gate met';
  if (status === 'building') return 'Building';
  return 'Evidence missing';
}

export const ROLE_IDS: RoleOverlay['id'][] = ['broad', 'systems', 'embedded', 'robotics', 'hpc', 'gamedev'];
