import { useEffect, useState } from 'react';
import { CheckCircle2, PenLine, ShieldAlert, Target } from 'lucide-react';
import type { Rubric } from '../types';
import { InlineMarkdown } from './Markdown';

export function AnswerCapture({
  id,
  value,
  onChange,
  onBlur,
  label = 'Your answer',
  hint = 'Write the mechanism, why it exists, a failure mode, and what you would check in review.',
  placeholder = 'Name the rule or invariant, trace what happens, give a failure mode, and propose a fix or test…',
  rows = 5,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  label?: string;
  hint?: string;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <section className="notes-section answer-capture">
      <label htmlFor={id}>
        <span className="section-label">
          <PenLine size={15} aria-hidden="true" />
          {label}
        </span>
        <span className="muted small">{hint}</span>
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        rows={rows}
      />
    </section>
  );
}

export function RubricChecklist({
  rubric,
  staffSignal,
  standard,
  title = 'Self-check against the rubric',
}: {
  rubric?: Rubric;
  staffSignal?: string[];
  standard?: string;
  title?: string;
}) {
  const rubricKey = rubric ? rubric.mustHit.join('|') : '';
  const [checked, setChecked] = useState<Set<number>>(new Set());

  useEffect(() => {
    setChecked(new Set());
  }, [rubricKey]);

  if (!rubric && (!staffSignal || staffSignal.length === 0) && !standard) return null;

  const toggle = (index: number) => {
    setChecked((previous) => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <section className="answer-card answer-rubric">
      <div className="section-label">
        <CheckCircle2 size={15} aria-hidden="true" />
        {title}
        {rubric && rubric.mustHit.length > 0 && (
          <span className="rubric-count">
            {checked.size} / {rubric.mustHit.length} hit
          </span>
        )}
      </div>

      {rubric && rubric.mustHit.length > 0 && (
        <ul className="rubric-list">
          {rubric.mustHit.map((item, index) => (
            <li key={item}>
              <label className={checked.has(index) ? 'rubric-hit' : undefined}>
                <input
                  type="checkbox"
                  checked={checked.has(index)}
                  onChange={() => toggle(index)}
                />
                <span>
                  <InlineMarkdown>{item}</InlineMarkdown>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}

      {rubric && rubric.redFlags.length > 0 && (
        <div className="rubric-flags">
          <div className="rubric-flags-title">
            <ShieldAlert size={14} aria-hidden="true" />
            Red flags in a weak answer
          </div>
          <ul>
            {rubric.redFlags.map((item) => (
              <li key={item}>
                <InlineMarkdown>{item}</InlineMarkdown>
              </li>
            ))}
          </ul>
        </div>
      )}

      {staffSignal && staffSignal.length > 0 && (
        <div className="staff-signal">
          <div className="rubric-flags-title">
            <Target size={14} aria-hidden="true" />
            Staff-level signal
          </div>
          <div className="staff-signal-list">
            {staffSignal.map((signal) => (
              <span key={signal}>{signal}</span>
            ))}
          </div>
        </div>
      )}

      {standard && (
        <p className="rubric-standard">
          <strong>Version / standard:</strong> {standard}
        </p>
      )}
    </section>
  );
}
