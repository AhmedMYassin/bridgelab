import type { Card, Lab, LearningMode, ProgressStore, RoleOverlay } from '../types';
import { cardCompetency, cardLevel, labLevel, qualityScore } from './ui';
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

export function isRetainedCard(progress: ProgressStore['cards'][string] | undefined): boolean {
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
  cards: Card[],
  labs: Lab[],
  store: ProgressStore,
  mode?: LearningMode,
): ReadinessGate[] {
  const retainedCards = cards.filter((card) => isRetainedCard(store.cards[card.id]));
  const solvedLabs = labs.filter((lab) => isSolvedLab(store.labs[lab.id]));

  const conceptTarget = Math.max(10, Math.ceil(cards.length * 0.6));
  const conceptGate = makeGate(
    'knowledge',
    'Concept knowledge',
    'Cards answered Good/Easy at least twice, so recall is retained rather than recognized once.',
    retainedCards.length,
    conceptTarget,
  );

  const readingReview = [
    ...retainedCards.filter((card) => card.type === 'reading' || card.type === 'review'),
    ...solvedLabs.filter((lab) => lab.kind === 'reading' || lab.kind === 'review'),
  ];
  const readingTarget = Math.max(6, Math.ceil(readingReview.length * 0.4));
  const readingGate = makeGate(
    'reading-review',
    'Code reading & review',
    'Reading/review cards and labs solved at Good or above; explain invariants, failure paths, and fixes.',
    readingReview.length,
    readingTarget,
  );

  const buildDebug = [
    ...retainedCards.filter((card) => {
      const competency = cardCompetency(card);
      return card.type === 'debug' || competency === 'debugging-testing';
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
    ...retainedCards.filter((card) => cardLevel(card) >= 3),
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
    ...retainedCards.filter((card) =>
      selectedRoles.some(
        (role) =>
          selectedRoleBoost(
            {
              tags: card.tags,
              title: card.title,
              type: card.type,
              competency: cardCompetency(card),
              track: card.track,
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
              competency: cardCompetency(lab),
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

export const ROLE_IDS: RoleOverlay['id'][] = ['broad', 'systems', 'embedded', 'gamedev'];
