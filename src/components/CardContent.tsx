import { ArrowRight, BookOpen, ExternalLink, ListChecks } from 'lucide-react';
import type { Card } from '../types';
import { CodeBlock } from './CodeBlock';
import { InlineMarkdown, Markdown } from './Markdown';
import { RubricChecklist } from './AnswerCapture';

export function CardPrompt({
  card,
  showTitle = true,
}: {
  card: Pick<Card, 'title' | 'question' | 'code'>;
  showTitle?: boolean;
}) {
  return (
    <div className="prompt-block">
      {showTitle && <h2 className="prompt-title">{card.title}</h2>}
      <Markdown className="question-markdown">{card.question}</Markdown>
      {card.code && <CodeBlock code={card.code} />}
    </div>
  );
}

export function CardAnswer({ card }: { card: Card }) {
  return (
    <div className="answer-block">
      <section className="answer-section">
        <div className="section-label">
          <BookOpen size={15} aria-hidden="true" />
          Model answer
        </div>
        <Markdown>{card.answer}</Markdown>
      </section>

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
