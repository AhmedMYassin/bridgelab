import { BookOpen } from 'lucide-react';
import type { RoadmapQuestion } from '../types';
import { InlineMarkdown, Markdown } from './Markdown';

export function QuestionPrompt({
  question,
  showTitle = true,
}: {
  question: Pick<RoadmapQuestion, 'title' | 'problem' | 'question' | 'questionKind'>;
  showTitle?: boolean;
}) {
  return (
    <div className="prompt-block">
      {showTitle && (
        <h2 className="prompt-title">
          <InlineMarkdown>{question.title}</InlineMarkdown>
        </h2>
      )}
      <section className="problem-brief" aria-label="Roadmap question prompt">
        {question.problem && <Markdown className="problem-markdown">{question.problem}</Markdown>}
        <div className="question-block">
          <div className="section-label">
            {question.questionKind === 'exercise' ? 'Exercise' : 'Interview question'}
          </div>
          <Markdown className="question-markdown">{question.question}</Markdown>
        </div>
      </section>
    </div>
  );
}

export function QuestionContext({ question }: { question: RoadmapQuestion }) {
  return (
    <div className="answer-block">
      <section className="answer-section">
        <div className="section-label">
          <BookOpen size={15} aria-hidden="true" />
          Reference context
        </div>
        <Markdown>{question.answer}</Markdown>
      </section>
    </div>
  );
}
