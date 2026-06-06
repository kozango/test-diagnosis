import { useState } from 'react';
import type { Answers } from '../types';
import { questions } from '../data/questions';

interface Props {
  onComplete: (answers: Answers) => void;
  onBack: () => void;
}

export function QuestionStep({ onComplete, onBack }: Props) {
  const [answers, setAnswers] = useState<Answers>({});

  const allAnswered = questions.every((q) => answers[q.id]);

  const select = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) return;
    onComplete(answers);
  };

  return (
    <section className="step">
      <h2>診断質問</h2>
      <p className="lead">当てはまるものを選んでください。</p>

      <form onSubmit={handleSubmit}>
        {questions.map((q, index) => (
          <fieldset key={q.id} className="question">
            <legend>
              {index + 1}. {q.text}
            </legend>
            <div className="options">
              {q.options.map((opt) => (
                <label key={opt.value} className="option">
                  <input
                    type="radio"
                    name={q.id}
                    value={opt.value}
                    checked={answers[q.id] === opt.value}
                    onChange={() => select(q.id, opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <div className="actions">
          <button type="button" className="btn-secondary" onClick={onBack}>
            戻る
          </button>
          <button type="submit" className="btn-primary" disabled={!allAnswered}>
            診断結果を見る
          </button>
        </div>
        {!allAnswered && (
          <p className="hint">すべての質問に回答すると診断できます。</p>
        )}
      </form>
    </section>
  );
}
