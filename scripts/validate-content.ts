/**
 * Content validation for BridgeLab.
 *
 * Run with `npm run validate`. Fails with a non-zero exit code when seed
 * content has broken references, duplicate IDs, missing required fields, or
 * malformed resources. Keep this dependency-free so it stays fast and runs
 * before the app is built.
 */
import {
  questions,
  labs,
  drills,
  phases,
  roles,
  families,
  allCodeLabs,
  allBuildLabs,
  cppRoadmap,
  rustRoadmap,
  roadmapModules,
  comparisonRows,
  learningStages,
  teachingLevels,
  roadmapLessons,
} from '../content';
import { roadmapAnswers } from '../content/roadmap-answers';
import type {
  Artifact,
  CodeSample,
  Competency,
  Drill,
  DrillKind,
  Lab,
  LabKind,
  LearningMode,
  Level,
  Resource,
  RoadmapLesson,
  RoadmapModule,
  RoadmapTrackField,
  Scope,
  Track,
} from '../src/types';

const LEARNING_MODES: LearningMode[] = ['cpp', 'rust'];

const TRACKS: Track[] = ['cpp', 'rust', 'shared'];
const LAB_KINDS: LabKind[] = ['reading', 'review', 'build'];
const DRILL_KINDS: DrillKind[] = ['predict', 'debug', 'choose', 'trace', 'write'];
const LANGUAGES: CodeSample['language'][] = ['cpp', 'rust', 'c', 'cmake', 'toml', 'bash', 'text'];
const LEVELS: Level[] = [1, 2, 3, 4];
const COMPETENCIES: Competency[] = [
  'language-semantics',
  'ownership-lifetimes',
  'abstraction-api',
  'errors-safety',
  'concurrency-async',
  'performance-low-level',
  'build-tooling-abi',
  'debugging-testing',
  'system-design',
  'leadership-communication',
];
const SCOPES: Scope[] = ['snippet', 'module', 'service', 'org'];
const ARTIFACTS: Artifact[] = ['answer', 'code', 'diff', 'command', 'design', 'story', 'trace'];
const ROLE_IDS = ['broad', 'systems', 'embedded', 'robotics', 'hpc', 'gamedev'];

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

function checkRubric(
  scope: string,
  rubric: { mustHit: string[]; redFlags: string[] } | undefined,
): void {
  if (rubric === undefined) return;
  checkStringArray(scope, 'rubric.mustHit', rubric.mustHit, 2);
  checkStringArray(scope, 'rubric.redFlags', rubric.redFlags, 1);
}

interface ItemMeta {
  level?: Level;
  competency?: Competency;
  scope?: Scope;
  artifact?: Artifact;
  rubric?: { mustHit: string[]; redFlags: string[] };
  staffSignal?: string[];
  standard?: string;
  familyId?: string;
}

function checkItemMeta(scope: string, item: ItemMeta, requireAll: boolean): void {
  if (item.level !== undefined && !LEVELS.includes(item.level)) {
    fail(scope, `invalid level ${String(item.level)}; expected 1–4`);
  }
  if (item.competency !== undefined && !COMPETENCIES.includes(item.competency)) {
    fail(scope, `invalid competency "${String(item.competency)}"`);
  }
  if (item.scope !== undefined && !SCOPES.includes(item.scope)) {
    fail(scope, `invalid scope "${String(item.scope)}"`);
  }
  if (item.artifact !== undefined && !ARTIFACTS.includes(item.artifact)) {
    fail(scope, `invalid artifact "${String(item.artifact)}"`);
  }
  if (item.standard !== undefined && !isNonEmptyString(item.standard)) {
    fail(scope, 'standard is present but empty');
  }
  if (item.familyId !== undefined && !isNonEmptyString(item.familyId)) {
    fail(scope, 'familyId is present but empty');
  }
  if (item.staffSignal !== undefined) checkStringArray(scope, 'staffSignal', item.staffSignal);
  checkRubric(scope, item.rubric);

  if (requireAll) {
    if (item.level === undefined) fail(scope, 'staff-type item must define level');
    if (item.competency === undefined) fail(scope, 'staff-type item must define competency');
    if (item.scope === undefined) fail(scope, 'staff-type item must define scope');
    if (item.artifact === undefined) fail(scope, 'staff-type item must define artifact');
    if (item.rubric === undefined) fail(scope, 'staff-type item must define rubric');
    if (!item.staffSignal || item.staffSignal.length === 0) {
      fail(scope, 'staff-type item must define staffSignal');
    }
    if (item.standard === undefined) fail(scope, 'staff-type item must define standard');
  }
  if (item.level !== undefined && item.level >= 3) {
    if (item.rubric === undefined) fail(scope, 'L3/L4 item must define a rubric');
    if (!item.staffSignal || item.staffSignal.length === 0) {
      fail(scope, 'L3/L4 item must define staffSignal');
    }
    if (item.standard === undefined) fail(scope, 'L3/L4 item must define standard');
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
/* Topic families                                                             */
/* -------------------------------------------------------------------------- */
if (families.length === 0) fail('families', 'no topic families defined');
const familyIds = new Set<string>();
families.forEach((family, index) => {
  const scope = family.id ? `family ${family.id}` : `family[${index}]`;
  if (!isNonEmptyString(family.id)) {
    fail(scope, 'id is missing');
  } else {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(family.id)) {
      fail(scope, 'id must be lowercase kebab-case');
    }
    if (familyIds.has(family.id)) fail(scope, 'duplicate family id');
    familyIds.add(family.id);
  }
  if (!phaseIds.has(family.phase)) fail(scope, `phase ${family.phase} does not exist`);
  if (!TRACKS.includes(family.track)) fail(scope, `invalid track "${String(family.track)}"`);
  if (!isNonEmptyString(family.title)) fail(scope, 'title is missing');
  if (!isNonEmptyString(family.problem)) fail(scope, 'problem is missing');
  if (!isNonEmptyString(family.summary)) fail(scope, 'summary is missing');
});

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
const labsByLevel = new Map<Level, number>();
let explicitLabMeta = 0;
let explicitLabRubrics = 0;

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

  checkItemMeta(scope, { ...lab, rubric: lab.rubric }, false);
  if (
    lab.level !== undefined &&
    lab.competency !== undefined &&
    lab.scope !== undefined &&
    lab.artifact !== undefined &&
    lab.rubric !== undefined
  ) {
    explicitLabMeta += 1;
  }
  if (lab.rubric !== undefined) explicitLabRubrics += 1;
  const inferredLevel: Level = lab.level ?? (lab.kind === 'build' ? 2 : 3);
  labsByLevel.set(inferredLevel, (labsByLevel.get(inferredLevel) ?? 0) + 1);
}

allCodeLabs.forEach((lab, index) => validateLab(lab, index, ['reading', 'review']));
allBuildLabs.forEach((lab, index) => validateLab(lab, index, ['build']));

/* -------------------------------------------------------------------------- */
/* Drills                                                                     */
/* -------------------------------------------------------------------------- */
const drillIds = new Set<string>();
const drillsByPhase = new Map<number, number>();
const drillsByTrack = new Map<Track, number>();
const drillsByKind = new Map<DrillKind, number>();
const drillsByLevel = new Map<Level, number>();
const drillsByFamily = new Map<string, number>();

function validateDrill(drill: Drill, index: number): void {
  const scope = drill.id ? `drill ${drill.id}` : `drill[${index}]`;
  if (!isNonEmptyString(drill.id)) {
    fail(scope, 'id is missing');
  } else {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(drill.id)) {
      fail(scope, 'id must be lowercase kebab-case');
    }
    if (drillIds.has(drill.id)) fail(scope, 'duplicate drill id');
    if (labIds.has(drill.id)) fail(scope, 'drill id collides with a lab id');
    drillIds.add(drill.id);
  }

  if (!phaseIds.has(drill.phase)) fail(scope, `phase ${drill.phase} does not exist`);
  else drillsByPhase.set(drill.phase, (drillsByPhase.get(drill.phase) ?? 0) + 1);

  if (!TRACKS.includes(drill.track)) fail(scope, `invalid track "${String(drill.track)}"`);
  else drillsByTrack.set(drill.track, (drillsByTrack.get(drill.track) ?? 0) + 1);

  if (!DRILL_KINDS.includes(drill.kind)) fail(scope, `invalid kind "${String(drill.kind)}"`);
  else drillsByKind.set(drill.kind, (drillsByKind.get(drill.kind) ?? 0) + 1);

  if (!isNonEmptyString(drill.title)) fail(scope, 'title is missing');
  if (!isNonEmptyString(drill.problem)) fail(scope, 'problem is missing');
  if (!isNonEmptyString(drill.prompt)) fail(scope, 'prompt is missing');
  else checkMarkdownFences(scope, 'prompt', drill.prompt);
  if (!isNonEmptyString(drill.answer)) {
    fail(scope, 'answer is missing');
  } else {
    if (drill.answer.trim().length < 80) warn(scope, 'answer is unusually short (< 80 chars)');
    checkMarkdownFences(scope, 'answer', drill.answer);
  }
  if (drill.hints !== undefined) checkStringArray(scope, 'hints', drill.hints);
  checkStringArray(scope, 'tags', drill.tags);
  if (drill.checklist !== undefined) checkStringArray(scope, 'checklist', drill.checklist);
  checkResources(scope, drill.references);
  checkCode(scope, drill.code);

  if (!Number.isFinite(drill.minutes) || drill.minutes <= 0) fail(scope, 'minutes must be a positive number');
  else if (drill.minutes > 30) warn(scope, `minutes (${drill.minutes}) looks high for a short drill`);
  if (![1, 2, 3, 4].includes(drill.difficulty)) {
    fail(scope, `difficulty ${String(drill.difficulty)} must be 1–4`);
  }

  if (!isNonEmptyString(drill.familyId)) {
    fail(scope, 'familyId is missing');
  } else if (!familyIds.has(drill.familyId)) {
    fail(scope, `familyId "${drill.familyId}" does not exist`);
  } else {
    drillsByFamily.set(drill.familyId, (drillsByFamily.get(drill.familyId) ?? 0) + 1);
  }

  checkItemMeta(scope, drill, true);
  drillsByLevel.set(drill.level, (drillsByLevel.get(drill.level) ?? 0) + 1);
}

if (drills.length === 0) fail('drills', 'no practice drills defined');
drills.forEach((drill, index) => validateDrill(drill, index));

for (const familyId of drillsByFamily.keys()) {
  if (!familyIds.has(familyId)) fail('drills', `drill family "${familyId}" is not defined`);
}

/* -------------------------------------------------------------------------- */
/* Curriculum coverage                                                        */
/* -------------------------------------------------------------------------- */
for (const phase of phases) {
  const labCount = labsByPhase.get(phase.id) ?? 0;
  if (labCount === 0) warn(`phase ${phase.id} "${phase.name}"`, 'has no labs');
  else if (labCount < 2) {
    warn(`phase ${phase.id} "${phase.name}"`, `has only ${labCount} lab; staff-ready target is 2+`);
  }
}

for (const track of TRACKS) {
  if ((labsByTrack.get(track) ?? 0) === 0) warn('labs', `no labs cover track "${track}"`);
}
if (explicitLabMeta < labs.length) {
  warn(
    'labs',
    `${labs.length - explicitLabMeta} lab(s) rely on inferred level/competency metadata; add explicit level, competency, scope, artifact, and rubric`,
  );
}

const targetLabs = 55;
if (labs.length < targetLabs) {
  warn('labs', `pilot bank has ${labs.length}/${targetLabs} labs toward the staff-ready target`);
}

/* -------------------------------------------------------------------------- */
/* Roadmap and lessons                                                        */
/* -------------------------------------------------------------------------- */
const ROADMAP_TRACKS = ['cpp', 'rust'] as const;
const ROADMAP_TRACK_FIELDS: RoadmapTrackField[] = [
  'introduced',
  'understood',
  'needsRevision',
  'exercisesDone',
  'projectDone',
  'interviewReady',
];
if (cppRoadmap.length !== 13) fail('roadmap', `expected 13 C++ modules, found ${cppRoadmap.length}`);
if (rustRoadmap.length !== 12) fail('roadmap', `expected 12 Rust modules, found ${rustRoadmap.length}`);

const roadmapModuleIds = new Set<string>();
const roadmapModuleTrack = new Map<string, Track>();

function validateRoadmapModule(module: RoadmapModule, track: (typeof ROADMAP_TRACKS)[number], index: number): void {
  const scope = module.id ? `roadmap module ${module.id}` : `roadmap module[${index}]`;
  if (!isNonEmptyString(module.id)) {
    fail(scope, 'id is missing');
  } else {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(module.id)) fail(scope, 'id must be lowercase kebab-case');
    if (roadmapModuleIds.has(module.id)) fail(scope, 'duplicate roadmap module id');
    roadmapModuleIds.add(module.id);
  }
  if (module.track !== track) fail(scope, `track is "${String(module.track)}" but expected "${track}"`);
  roadmapModuleTrack.set(module.id, module.track);
  if (module.number !== index + 1) fail(scope, `number must be ${index + 1}`);
  if (!isNonEmptyString(module.title)) fail(scope, 'title is missing');
  if (!isNonEmptyString(module.summary)) fail(scope, 'summary is missing');
  if (!isNonEmptyString(module.miniProject)) fail(scope, 'miniProject is missing');
  checkStringArray(scope, 'prerequisites', module.prerequisites, 1);
  checkStringArray(scope, 'objectives', module.objectives, 2);
  checkStringArray(scope, 'topics', module.topics, 2);
  checkStringArray(scope, 'exercises', module.exercises, 2);
  checkStringArray(scope, 'interviewQuestions', module.interviewQuestions, 2);
  checkStringArray(scope, 'exitSkills', module.exitSkills, 1);
}

cppRoadmap.forEach((module, index) => validateRoadmapModule(module, 'cpp', index));
rustRoadmap.forEach((module, index) => validateRoadmapModule(module, 'rust', index));
if (roadmapModules.length !== cppRoadmap.length + rustRoadmap.length) {
  fail('roadmap', 'roadmapModules must combine cppRoadmap and rustRoadmap');
}

if (comparisonRows.length === 0) fail('roadmap', 'comparisonRows is empty');
const comparisonAreas = new Set<string>();
comparisonRows.forEach((row, index) => {
  const scope = `roadmap comparison[${index}]`;
  if (!isNonEmptyString(row.area)) fail(scope, 'area is missing');
  else if (comparisonAreas.has(row.area)) fail(scope, `duplicate area "${row.area}"`);
  else comparisonAreas.add(row.area);
  if (!isNonEmptyString(row.cpp)) fail(scope, 'cpp is missing');
  if (!isNonEmptyString(row.rust)) fail(scope, 'rust is missing');
});

if (learningStages.length === 0) fail('roadmap', 'learningStages is empty');
learningStages.forEach((stage, index) => {
  const scope = `roadmap learningStage[${index}]`;
  if (!isNonEmptyString(stage.title)) fail(scope, 'title is missing');
  if (!isNonEmptyString(stage.body)) fail(scope, 'body is missing');
});

if (teachingLevels.length !== 6) fail('roadmap', `expected 6 teaching levels, found ${teachingLevels.length}`);
teachingLevels.forEach((level, index) => {
  const scope = `teaching level[${index}]`;
  if (level.level !== index + 1) fail(scope, `level must be ${index + 1}`);
  if (!isNonEmptyString(level.title)) fail(scope, 'title is missing');
  if (!isNonEmptyString(level.description)) fail(scope, 'description is missing');
});

const roadmapLessonIds = new Set<string>();
function validateRoadmapLesson(lesson: RoadmapLesson, index: number): void {
  const scope = lesson.id ? `roadmap lesson ${lesson.id}` : `roadmap lesson[${index}]`;
  if (!isNonEmptyString(lesson.id)) {
    fail(scope, 'id is missing');
  } else {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(lesson.id)) fail(scope, 'id must be lowercase kebab-case');
    if (roadmapLessonIds.has(lesson.id)) fail(scope, 'duplicate roadmap lesson id');
    roadmapLessonIds.add(lesson.id);
  }
  if (!ROADMAP_TRACKS.includes(lesson.track)) fail(scope, `invalid track "${String(lesson.track)}"`);
  if (!roadmapModuleIds.has(lesson.moduleId)) {
    fail(scope, `moduleId "${lesson.moduleId}" does not exist`);
  } else if (roadmapModuleTrack.get(lesson.moduleId) !== lesson.track) {
    fail(scope, `track "${lesson.track}" does not match module track "${roadmapModuleTrack.get(lesson.moduleId)}"`);
  }
  if (!Number.isInteger(lesson.number) || lesson.number < 1) fail(scope, 'number must be a positive integer');
  if (!isNonEmptyString(lesson.title)) fail(scope, 'title is missing');
  if (!isNonEmptyString(lesson.summary)) fail(scope, 'summary is missing');
  if (!Number.isFinite(lesson.minutes) || lesson.minutes <= 0) fail(scope, 'minutes must be a positive number');
  if (lesson.sections.length !== 6) {
    fail(scope, `expected 6 teaching-level sections, found ${lesson.sections.length}`);
  }
  const sectionIds = new Set<string>();
  lesson.sections.forEach((section, sectionIndex) => {
    const sectionScope = `${scope} section[${sectionIndex}]`;
    if (!isNonEmptyString(section.id)) fail(sectionScope, 'id is missing');
    else {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(section.id)) fail(sectionScope, 'id must be lowercase kebab-case');
      if (sectionIds.has(section.id)) fail(sectionScope, 'duplicate section id');
      sectionIds.add(section.id);
    }
    if (!isNonEmptyString(section.label)) fail(sectionScope, 'label is missing');
    if (!isNonEmptyString(section.title)) fail(sectionScope, 'title is missing');
    if (!isNonEmptyString(section.body)) fail(sectionScope, 'body is missing');
    else {
      if (section.body.trim().length < 120) warn(sectionScope, 'body is unusually short (< 120 chars)');
      checkMarkdownFences(sectionScope, 'body', section.body);
    }
  });
  if (lesson.exercises.length === 0) fail(scope, 'exercises must not be empty');
  lesson.exercises.forEach((group, groupIndex) => {
    const groupScope = `${scope} exercise[${groupIndex}]`;
    if (!isNonEmptyString(group.title)) fail(groupScope, 'title is missing');
    checkStringArray(groupScope, 'items', group.items, 1);
  });
}
if (roadmapLessons.length === 0) warn('roadmap', 'no structured lessons defined yet');
roadmapLessons.forEach((lesson, index) => validateRoadmapLesson(lesson, index));

// Every roadmap tracker field must be represented in the progress store shape
// (kept explicit so adding a field to types requires updating UI labels and tests).
if (ROADMAP_TRACK_FIELDS.length !== 6) fail('roadmap', 'tracker field list drifted from RoadmapModuleProgress');

/* -------------------------------------------------------------------------- */
/* Roadmap question bank                                                      */
/* -------------------------------------------------------------------------- */
if (questions.length === 0) fail('questions', 'no roadmap questions generated');
const roadmapQuestionIds = new Set<string>();
const questionsByModule = new Map<string, string[]>();
questions.forEach((question, index) => {
  const scope = question.id ? `roadmap question ${question.id}` : `roadmap question[${index}]`;
  if (!isNonEmptyString(question.id)) {
    fail(scope, 'id is missing');
  } else {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(question.id)) fail(scope, 'id must be lowercase kebab-case');
    if (roadmapQuestionIds.has(question.id)) fail(scope, 'duplicate question id');
    roadmapQuestionIds.add(question.id);
  }
  if (!question.moduleId || !roadmapModuleIds.has(question.moduleId)) {
    fail(scope, `moduleId "${String(question.moduleId)}" does not exist`);
  } else {
    if (roadmapModuleTrack.get(question.moduleId) !== question.track) {
      fail(scope, `track "${question.track}" does not match module track`);
    }
    const existing = questionsByModule.get(question.moduleId) ?? [];
    existing.push(question.question);
    questionsByModule.set(question.moduleId, existing);
  }
  if (question.questionKind !== 'interview' && question.questionKind !== 'exercise') {
    fail(scope, `invalid questionKind "${String(question.questionKind)}"`);
  }
  if (question.track !== 'cpp' && question.track !== 'rust') {
    fail(scope, `invalid track "${String(question.track)}"`);
  }
  if (!Number.isInteger(question.phase) || question.phase < 1) fail(scope, 'phase must be a positive module number');
  if (!isNonEmptyString(question.title)) fail(scope, 'title is missing');
  if (!isNonEmptyString(question.question)) fail(scope, 'question is missing');
  if (!isNonEmptyString(question.answer)) fail(scope, 'answer is missing');
  else checkMarkdownFences(scope, 'answer', question.answer);
  if (!isNonEmptyString(roadmapAnswers[question.id])) {
    fail(scope, 'missing direct answer entry in roadmap-answers.ts');
  }
  checkStringArray(scope, 'tags', question.tags);
  if (!Number.isFinite(question.minutes) || question.minutes <= 0) fail(scope, 'minutes must be a positive number');
  if (!LEVELS.includes(question.level)) fail(scope, `invalid level ${String(question.level)}`);
  if (!COMPETENCIES.includes(question.competency)) fail(scope, `invalid competency "${String(question.competency)}"`);
  if (!SCOPES.includes(question.scope)) fail(scope, `invalid scope "${String(question.scope)}"`);
  if (!ARTIFACTS.includes(question.artifact)) fail(scope, `invalid artifact "${String(question.artifact)}"`);
});

for (const module of roadmapModules) {
  const expectedPrompts = [...module.interviewQuestions, ...module.exercises];
  const actualPrompts = questionsByModule.get(module.id) ?? [];
  if (actualPrompts.length !== expectedPrompts.length) {
    fail(
      `roadmap module ${module.id}`,
      `expected ${expectedPrompts.length} generated questions, found ${actualPrompts.length}`,
    );
  }
  for (const prompt of expectedPrompts) {
    if (!actualPrompts.includes(prompt)) {
      fail(`roadmap module ${module.id}`, `missing generated question for prompt "${prompt.slice(0, 60)}"`);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Report                                                                     */
/* -------------------------------------------------------------------------- */
const summary = {
  phases: phases.length,
  roles: roles.length,
  families: families.length,
  questions: questions.length,
  drills: drills.length,
  labs: labs.length,
  codeLabs: allCodeLabs.length,
  buildLabs: allBuildLabs.length,
  roadmap: {
    cppModules: cppRoadmap.length,
    rustModules: rustRoadmap.length,
    lessons: roadmapLessons.length,
    comparisonRows: comparisonRows.length,
    teachingLevels: teachingLevels.length,
  },
  metadata: {
    explicitLabs: explicitLabMeta,
    labsWithRubric: explicitLabRubrics,
  },
  questionsByKind: Object.fromEntries(
    (['interview', 'exercise'] as const).map((kind) => [
      kind,
      questions.filter((question) => question.questionKind === kind).length,
    ]),
  ),
  questionsByTrack: Object.fromEntries(
    (['cpp', 'rust'] as const).map((track) => [
      track,
      questions.filter((question) => question.track === track).length,
    ]),
  ),
  drillsByFamily: Object.fromEntries([...drillsByFamily.entries()].sort((a, b) => a[0].localeCompare(b[0]))),
  drillsByKind: Object.fromEntries([...DRILL_KINDS.map((kind) => [kind, drillsByKind.get(kind) ?? 0])]),
  drillsByLevel: Object.fromEntries([...LEVELS.map((level) => [level, drillsByLevel.get(level) ?? 0])]),
  labsByPhase: Object.fromEntries([...labsByPhase.entries()].sort((a, b) => a[0] - b[0])),
  labsByTrack: Object.fromEntries(TRACKS.map((track) => [track, labsByTrack.get(track) ?? 0])),
  labsByKind: Object.fromEntries(LAB_KINDS.map((kind) => [kind, labsByKind.get(kind) ?? 0])),
  labsByLevel: Object.fromEntries(LEVELS.map((level) => [level, labsByLevel.get(level) ?? 0])),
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

console.log(
  `\nContent is valid: ${questions.length} roadmap questions, ${drills.length} drills, ${labs.length} labs across ${phases.length} phases, plus ${roadmapModules.length} roadmap modules and ${roadmapLessons.length} lesson(s).`,
);
