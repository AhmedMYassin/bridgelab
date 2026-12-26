import { ArrowRight, BookOpen, ExternalLink, GitBranch, ListChecks } from 'lucide-react';
import type { Card, LearningMode } from '../types';
import { resolveCode } from '../lib/code';
import { CodeBlock } from './CodeBlock';
import { InlineMarkdown, Markdown } from './Markdown';
import { RubricChecklist } from './AnswerCapture';

export function CardPrompt({
  card,
  mode,
  showTitle = true,
}: {
  card: Pick<Card, 'title' | 'problem' | 'question' | 'code'>;
  mode: LearningMode;
  showTitle?: boolean;
}) {
  const questionCode = resolveCode(card.code, mode);
  return (
    <div className="prompt-block">
      {showTitle && <h2 className="prompt-title">{card.title}</h2>}
      <section className="problem-brief" aria-label="Problem and question">
        {card.problem && <Markdown className="problem-markdown">{card.problem}</Markdown>}
        <div className="question-block">
          <div className="section-label">Question</div>
          <Markdown className="question-markdown">{card.question}</Markdown>
        </div>
      </section>
      {questionCode && <CodeBlock code={questionCode} />}
    </div>
  );
}

export function CardAnswer({ card, mode }: { card: Card; mode: LearningMode }) {
  const answerCode = resolveCode(card.answerCode, mode);
  return (
    <div className="answer-block">
      <section className="answer-section">
        <div className="section-label">
          <BookOpen size={15} aria-hidden="true" />
          Model answer
        </div>
        <Markdown>{card.answer}</Markdown>
      </section>

      {answerCode && (
        <section className="answer-section answer-code">
          <div className="section-label">Code example</div>
          <CodeBlock code={answerCode} />
        </section>
      )}

      {card.solutions && card.solutions.length > 0 && (
        <section className="solutions-block">
          <div className="section-label">
            <GitBranch size={15} aria-hidden="true" />
            Ways to implement it
          </div>
          <div className="solutions-grid">
            {card.solutions.map((solution) => (
              <article className="solution-card" key={solution.approach}>
                <h4>
                  <InlineMarkdown>{solution.approach}</InlineMarkdown>
                </h4>
                <dl>
                  <div>
                    <dt>Use when</dt>
                    <dd>
                      <InlineMarkdown>{solution.useWhen}</InlineMarkdown>
                    </dd>
                  </div>
                  <div>
                    <dt>Trade-off</dt>
                    <dd>
                      <InlineMarkdown>{solution.tradeoff}</InlineMarkdown>
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      )}

      {card.cContrast && (
        <section className="c-contrast">
          <div className="section-label">The C contrast</div>
          <Markdown className="c-contrast-copy">{card.cContrast}</Markdown>
        </section>
      )}

      <RubricChecklist
        rubric={card.rubric}
        staffSignal={card.staffSignal}
        standard={card.standard}
      />

      {(card.checklist?.length || card.followUps?.length) && (
        <div className="answer-columns">
          {card.checklist && card.checklist.length > 0 && (
            <section className="answer-card">
              <div className="section-label">
                <ListChecks size={15} aria-hidden="true" />
                Review checklist
              </div>
              <ul className="check-list">
                {card.checklist.map((item) => (
                  <li key={item}>
                    <InlineMarkdown>{item}</InlineMarkdown>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {card.followUps && card.followUps.length > 0 && (
            <section className="answer-card answer-followups">
              <div className="section-label">
                <ArrowRight size={15} aria-hidden="true" />
                Follow-up questions
              </div>
              <ul className="followup-list">
                {card.followUps.map((item) => (
                  <li key={item}>
                    <InlineMarkdown>{item}</InlineMarkdown>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {card.references && card.references.length > 0 && (
        <section className="references">
          <div className="section-label">Go deeper</div>
          <div className="reference-links">
            {card.references.map((reference) => (
              <a key={reference.url} href={reference.url} target="_blank" rel="noreferrer noopener">
                {reference.label}
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
