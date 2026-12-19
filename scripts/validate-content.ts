/**
 * Content validation for BridgeLab.
 *
 * Run with `npm run validate`. Fails with a non-zero exit code when seed
 * content has broken references, duplicate IDs, missing required fields, or
 * malformed resources. Keep this dependency-free so it stays fast and runs
 * before the app is built.
 */
import { cards, labs, phases, roles, allCodeLabs, allBuildLabs } from '../content';
import type { Card, CardType, CodeSample, Lab, LabKind, Resource, Track } from '../src/types';

const TRACKS: Track[] = ['cpp', 'rust', 'shared'];
const CARD_TYPES: CardType[] = ['concept', 'contrast', 'predict', 'reading', 'review', 'interview'];
const LAB_KINDS: LabKind[] = ['reading', 'review', 'build'];
const LANGUAGES: CodeSample['language'][] = ['cpp', 'rust', 'c', 'cmake', 'toml', 'bash', 'text'];
const ROLE_IDS = ['broad', 'systems', 'embedded', 'gamedev'];

const errors: string[] = [];
const warnings: string[] = [];

function fail(scope: string, message: string): void {
  errors.push(`${scope}: ${message}`);
}

function warn(scope: string, message: string): void {
  warnings.push(`${scope}: ${message}`);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isHttpUrl(value: unknown): value is string {
  if (!isNonEmptyString(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function checkStringArray(scope: string, field: string, value: unknown, minLength = 1): void {
  if (!Array.isArray(value)) {
    fail(scope, `${field} must be an array`);
    return;
  }
  if (value.length < minLength) {
    fail(scope, `${field} must contain at least ${minLength} item(s)`);
  }
  value.forEach((entry, index) => {
    if (!isNonEmptyString(entry)) fail(scope, `${field}[${index}] must be a non-empty string`);
  });
  const normalized = value
    .filter((entry): entry is string => typeof entry === 'string')
    .map((entry) => entry.trim().toLowerCase());
  if (new Set(normalized).size !== normalized.length) {
    fail(scope, `${field} contains duplicate entries`);
  }
}

function checkResources(scope: string, resources: Resource[] | undefined): void {
  if (resources === undefined) return;
  if (!Array.isArray(resources)) {
    fail(scope, 'references must be an array when present');
    return;
  }
  resources.forEach((resource, index) => {
    if (!isNonEmptyString(resource.label)) fail(scope, `references[${index}].label is missing`);
    if (!isHttpUrl(resource.url)) fail(scope, `references[${index}].url is not an http(s) URL`);
  });
}

function checkCode(scope: string, code: CodeSample | undefined): void {
  if (code === undefined) return;
  if (!isNonEmptyString(code.content)) fail(scope, 'code.content is empty');
  if (!LANGUAGES.includes(code.language)) {
    fail(scope, `code.language "${String(code.language)}" is not a supported language`);
  }
  if (code.caption !== undefined && !isNonEmptyString(code.caption)) {
    warn(scope, 'code.caption is present but empty');
  }
}

function checkMarkdownFences(scope: string, field: string, markdown: string): void {
  const fenceCount = (markdown.match(/^```/gm) ?? []).length;
  if (fenceCount % 2 !== 0) {
    fail(scope, `${field} has unbalanced triple-backtick code fences`);
  }
}

/* -------------------------------------------------------------------------- */
/* Phases and roles                                                           */
/* -------------------------------------------------------------------------- */
if (phases.length === 0) fail('curriculum', 'no phases defined');
const phaseIds = new Set<number>();
phases.forEach((phase, index) => {
  if (phase.id !== index) fail('curriculum', `phase at index ${index} has id ${phase.id}; expected sequential ids`);
  if (phaseIds.has(phase.id)) fail('curriculum', `duplicate phase id ${phase.id}`);
  phaseIds.add(phase.id);
  if (!isNonEmptyString(phase.name)) fail(`phase ${phase.id}`, 'name is missing');
  if (!isNonEmptyString(phase.weeks)) fail(`phase ${phase.id}`, 'weeks is missing');
  if (!isNonEmptyString(phase.description)) fail(`phase ${phase.id}`, 'description is missing');
  checkStringArray(`phase ${phase.id}`, 'focus', phase.focus);
});

const roleIds = new Set<string>();
roles.forEach((role) => {
  if (!ROLE_IDS.includes(role.id)) fail(`role ${role.id}`, 'unknown role id');
  if (roleIds.has(role.id)) fail(`role ${role.id}`, 'duplicate role id');
  roleIds.add(role.id);
  if (!isNonEmptyString(role.name)) fail(`role ${role.id}`, 'name is missing');
  if (!isNonEmptyString(role.description)) fail(`role ${role.id}`, 'description is missing');
  checkStringArray(`role ${role.id}`, 'topics', role.topics);
});
for (const roleId of ROLE_IDS) {
  if (!roleIds.has(roleId)) fail('curriculum', `required role overlay "${roleId}" is missing`);
}

/* -------------------------------------------------------------------------- */
/* Cards                                                                      */
/* -------------------------------------------------------------------------- */
if (cards.length < 40) warn('cards', `only ${cards.length} cards defined; the pilot target is 55+`);
const cardIds = new Set<string>();
const cardsByPhase = new Map<number, number>();
const cardsByTrack = new Map<Track, number>();
const cardsByType = new Map<CardType, number>();

cards.forEach((card: Card, index: number) => {
  const scope = card.id ? `card ${card.id}` : `card[${index}]`;
  if (!isNonEmptyString(card.id)) {
    fail(scope, 'id is missing');
  } else {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(card.id)) {
      fail(scope, 'id must be lowercase kebab-case');
    }
    if (cardIds.has(card.id)) fail(scope, 'duplicate card id');
    cardIds.add(card.id);
  }

  if (!phaseIds.has(card.phase)) fail(scope, `phase ${card.phase} does not exist`);
  else cardsByPhase.set(card.phase, (cardsByPhase.get(card.phase) ?? 0) + 1);

  if (!TRACKS.includes(card.track)) fail(scope, `invalid track "${String(card.track)}"`);
  else cardsByTrack.set(card.track, (cardsByTrack.get(card.track) ?? 0) + 1);

  if (!CARD_TYPES.includes(card.type)) fail(scope, `invalid type "${String(card.type)}"`);
  else cardsByType.set(card.type, (cardsByType.get(card.type) ?? 0) + 1);

  if (!isNonEmptyString(card.title)) fail(scope, 'title is missing');
  if (!isNonEmptyString(card.question)) fail(scope, 'question is missing');
  if (!isNonEmptyString(card.answer)) {
    fail(scope, 'answer is missing');
  } else {
    if (card.answer.trim().length < 80) warn(scope, 'answer is unusually short (< 80 chars)');
    checkMarkdownFences(scope, 'answer', card.answer);
  }
  if (!isNonEmptyString(card.question)) {
    // already reported
  } else {
    checkMarkdownFences(scope, 'question', card.question);
  }

  if (card.cContrast !== undefined && !isNonEmptyString(card.cContrast)) {
    fail(scope, 'cContrast is present but empty');
  }
  checkStringArray(scope, 'tags', card.tags);
  if (card.checklist !== undefined) checkStringArray(scope, 'checklist', card.checklist);
  if (card.followUps !== undefined) checkStringArray(scope, 'followUps', card.followUps);
  checkResources(scope, card.references);
  checkCode(scope, card.code);

  if (![1, 2, 3, 4].includes(card.difficulty)) fail(scope, `difficulty ${String(card.difficulty)} must be 1–4`);
  if (!Number.isFinite(card.minutes) || card.minutes <= 0) fail(scope, 'minutes must be a positive number');
  else if (card.minutes > 60) warn(scope, `minutes (${card.minutes}) looks high for a concept card`);
});

if (cardIds.size !== cards.length) fail('cards', 'card IDs are not globally unique');

/* -------------------------------------------------------------------------- */
/* Labs                                                                       */
/* -------------------------------------------------------------------------- */
if (labs.length < 8) warn('labs', `only ${labs.length} labs defined; the pilot target is 11+`);
if (allCodeLabs.length === 0) fail('labs', 'no code-reading labs defined');
if (allBuildLabs.length === 0) fail('labs', 'no build labs defined');

const labIds = new Set<string>();
const labsByPhase = new Map<number, number>();
const labsByTrack = new Map<Track, number>();
const labsByKind = new Map<LabKind, number>();

function validateLab(lab: Lab, index: number, expectedKinds?: LabKind[]): void {
  const scope = lab.id ? `lab ${lab.id}` : `lab[${index}]`;
  if (!isNonEmptyString(lab.id)) {
    fail(scope, 'id is missing');
  } else {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(lab.id)) {
      fail(scope, 'id must be lowercase kebab-case');
    }
    if (labIds.has(lab.id)) fail(scope, 'duplicate lab id');
    labIds.add(lab.id);
  }

  if (!phaseIds.has(lab.phase)) fail(scope, `phase ${lab.phase} does not exist`);
  else labsByPhase.set(lab.phase, (labsByPhase.get(lab.phase) ?? 0) + 1);

  if (!TRACKS.includes(lab.track)) fail(scope, `invalid track "${String(lab.track)}"`);
  else labsByTrack.set(lab.track, (labsByTrack.get(lab.track) ?? 0) + 1);

  if (!LAB_KINDS.includes(lab.kind)) {
    fail(scope, `invalid kind "${String(lab.kind)}"`);
  } else {
    labsByKind.set(lab.kind, (labsByKind.get(lab.kind) ?? 0) + 1);
    if (expectedKinds && !expectedKinds.includes(lab.kind)) {
      fail(scope, `kind is "${lab.kind}" but expected ${expectedKinds.join(' or ')} for this list`);
    }
  }

  if (!isNonEmptyString(lab.title)) fail(scope, 'title is missing');
  if (!isNonEmptyString(lab.scenario)) fail(scope, 'scenario is missing');
  if (!isNonEmptyString(lab.prompt)) fail(scope, 'prompt is missing');
  if (!isNonEmptyString(lab.modelAnswer)) {
    fail(scope, 'modelAnswer is missing');
  } else {
    if (lab.modelAnswer.trim().length < 100) warn(scope, 'modelAnswer is unusually short (< 100 chars)');
    checkMarkdownFences(scope, 'modelAnswer', lab.modelAnswer);
  }
  if (isNonEmptyString(lab.prompt)) checkMarkdownFences(scope, 'prompt', lab.prompt);

  checkStringArray(scope, 'tags', lab.tags);
  if (lab.hints !== undefined) checkStringArray(scope, 'hints', lab.hints);
  if (lab.checklist !== undefined) checkStringArray(scope, 'checklist', lab.checklist);
  checkResources(scope, lab.references);
  checkCode(scope, lab.code);

  if (!Number.isFinite(lab.minutes) || lab.minutes <= 0) fail(scope, 'minutes must be a positive number');
  else if (lab.minutes > 90) warn(scope, `minutes (${lab.minutes}) is long for a lab`);

  if (lab.kind === 'build' && !lab.code) {
    warn(scope, 'build lab has no code sample; a build snippet usually makes the scenario concrete');
  }
  if ((lab.kind === 'reading' || lab.kind === 'review') && !lab.code) {
    fail(scope, 'code-reading lab must include a code sample');
  }
}

allCodeLabs.forEach((lab, index) => validateLab(lab, index, ['reading', 'review']));
allBuildLabs.forEach((lab, index) => validateLab(lab, index, ['build']));

/* -------------------------------------------------------------------------- */
/* Curriculum coverage                                                        */
/* -------------------------------------------------------------------------- */
for (const phase of phases) {
  const cardCount = cardsByPhase.get(phase.id) ?? 0;
  const labCount = labsByPhase.get(phase.id) ?? 0;
  if (cardCount === 0) fail(`phase ${phase.id} "${phase.name}"`, 'has no concept cards');
  if (labCount === 0) warn(`phase ${phase.id} "${phase.name}"`, 'has no labs');
}

for (const track of TRACKS) {
  if ((cardsByTrack.get(track) ?? 0) === 0) fail('cards', `no cards cover track "${track}"`);
  if ((labsByTrack.get(track) ?? 0) === 0) warn('labs', `no labs cover track "${track}"`);
}

for (const type of CARD_TYPES) {
  if ((cardsByType.get(type) ?? 0) === 0) warn('cards', `no cards use type "${type}"`);
}

/* -------------------------------------------------------------------------- */
/* Report                                                                     */
/* -------------------------------------------------------------------------- */
const summary = {
  phases: phases.length,
  roles: roles.length,
  cards: cards.length,
  labs: labs.length,
  codeLabs: allCodeLabs.length,
  buildLabs: allBuildLabs.length,
  cardsByPhase: Object.fromEntries([...cardsByPhase.entries()].sort((a, b) => a[0] - b[0])),
  cardsByTrack: Object.fromEntries(TRACKS.map((track) => [track, cardsByTrack.get(track) ?? 0])),
  cardsByType: Object.fromEntries(CARD_TYPES.map((type) => [type, cardsByType.get(type) ?? 0])),
  labsByPhase: Object.fromEntries([...labsByPhase.entries()].sort((a, b) => a[0] - b[0])),
  labsByTrack: Object.fromEntries(TRACKS.map((track) => [track, labsByTrack.get(track) ?? 0])),
  labsByKind: Object.fromEntries(LAB_KINDS.map((kind) => [kind, labsByKind.get(kind) ?? 0])),
};

console.log('BridgeLab content summary');
console.log(JSON.stringify(summary, null, 2));

if (warnings.length > 0) {
  console.warn(`\n${warnings.length} warning(s):`);
  for (const warning of warnings) console.warn(`  - ${warning}`);
}

if (errors.length > 0) {
  console.error(`\n${errors.length} validation error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(`\nContent is valid: ${cards.length} cards, ${labs.length} labs across ${phases.length} phases.`);
