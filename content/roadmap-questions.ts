import type { Competency, Level, QuestionKind, RoadmapModule, RoadmapQuestion } from '../src/types';
import { cppRoadmap, rustRoadmap } from './roadmap';
import { roadmapAnswers } from './roadmap-answers';

/**
 * Question bank derived directly from the roadmap.
 *
 * Every module contributes its interview questions and exercises. Each prompt
 * has a direct answer in roadmap-answers.ts; the module still owns the prompts
 * so the curriculum remains the single source of truth.
 */

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function levelFor(module: RoadmapModule, kind: QuestionKind): Level {
  if (module.number <= 3) return 2;
  if (module.number <= 8) return 3;
  return kind === 'interview' ? 4 : 3;
}

function competencyFor(module: RoadmapModule): Competency {
  const text = `${module.title} ${module.topics.join(' ')}`.toLowerCase();
  if (/concurrency|async|thread|lock-free|parallel/.test(text)) return 'concurrency-async';
  if (/build|cargo|cmake|ffi|package|abi|toolchain|link/.test(text)) return 'build-tooling-abi';
  if (/performance|optimization|allocator|layout|cache|low-level|simd/.test(text)) {
    return 'performance-low-level';
  }
  if (/unsafe|soundness|error|exception|panic|safety/.test(text)) return 'errors-safety';
  if (/template|generic|trait|metaprogram|macro|type system|abstraction/.test(text)) {
    return 'abstraction-api';
  }
  if (/system design|architecture|scal|interview|career|review|code quality|process/.test(text)) {
    return 'system-design';
  }
  if (/ownership|borrow|lifetime|memory|move|destructor|raii|initialization|pointer/.test(text)) {
    return 'ownership-lifetimes';
  }
  return 'language-semantics';
}

function buildQuestions(module: RoadmapModule): RoadmapQuestion[] {
  const competency = competencyFor(module);
  const tags = Array.from(
    new Set([
      'roadmap',
      module.track,
      competency,
      ...module.topics.slice(0, 5).map(slug),
    ]),
  );
  const items: RoadmapQuestion[] = [];

  module.interviewQuestions.forEach((question, index) => {
    const id = `${module.id}-interview-${index + 1}`;
    items.push({
      id,
      moduleId: module.id,
      questionKind: 'interview',
      phase: module.number,
      track: module.track,
      title: `${module.title}: interview question ${index + 1}`,
      problem: module.summary,
      question,
      answer: roadmapAnswers[id] ?? question,
      tags: [...tags, 'interview'],
      difficulty: 3,
      minutes: 5,
      level: levelFor(module, 'interview'),
      competency,
      scope: 'module',
      artifact: 'answer',
    });
  });

  module.exercises.forEach((exercise, index) => {
    const id = `${module.id}-exercise-${index + 1}`;
    items.push({
      id,
      moduleId: module.id,
      questionKind: 'exercise',
      phase: module.number,
      track: module.track,
      title: `${module.title}: exercise ${index + 1}`,
      problem: module.summary,
      question: exercise,
      answer: roadmapAnswers[id] ?? exercise,
      tags: [...tags, 'exercise'],
      difficulty: 2,
      minutes: 15,
      level: levelFor(module, 'exercise'),
      competency,
      scope: 'module',
      artifact: 'code',
    });
  });

  return items;
}

function buildTrack(modules: RoadmapModule[]): RoadmapQuestion[] {
  const result: RoadmapQuestion[] = [];
  for (const module of modules) {
    result.push(...buildQuestions(module));
  }
  return result;
}

export const cppQuestions: RoadmapQuestion[] = buildTrack(cppRoadmap);
export const rustQuestions: RoadmapQuestion[] = buildTrack(rustRoadmap);
export const roadmapQuestions: RoadmapQuestion[] = [...cppQuestions, ...rustQuestions];
export const roadmapQuestionsByModule = new Map<string, RoadmapQuestion[]>();
for (const question of roadmapQuestions) {
  if (!question.moduleId) continue;
  const existing = roadmapQuestionsByModule.get(question.moduleId) ?? [];
  existing.push(question);
  roadmapQuestionsByModule.set(question.moduleId, existing);
}
export const roadmapQuestionById = new Map(roadmapQuestions.map((question) => [question.id, question]));
