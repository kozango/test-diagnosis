import type { DiagnosisType } from '../types';
import { detailResults } from '../data/results';

interface Props {
  type: DiagnosisType;
  // 無料相談CTAのリンク先（任意）
  ctaHref?: string;
}

export function DetailResultStep({ type, ctaHref }: Props) {
  const detail = detailResults[type];

  return (
    <section className="step">
      <p className="eyebrow">詳細診断結果</p>
      <h2>{detail.typeName}</h2>

      <div className="detail-block">
        <h3>詳しい課題分析</h3>
        <p>{detail.analysis}</p>
      </div>

      <div className="detail-block">
        <h3>優先して改善すべき業務</h3>
        <p>{detail.priorityWork}</p>
      </div>

      <div className="detail-block">
        <h3>最初に作るべき小ツール案</h3>
        <p>{detail.firstTool}</p>
      </div>

      <div className="detail-block">
        <h3>AI・自動化に向いている業務</h3>
        <p>{detail.goodForAi}</p>
      </div>

      <div className="detail-block">
        <h3>まだAI化しない方がよい業務</h3>
        <p>{detail.notForAi}</p>
      </div>

      <div className="detail-block">
        <h3>30日以内にやるべき改善ステップ</h3>
        <ol className="steps">
          {detail.thirtyDaySteps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </div>

      <div className="cta">
        <p>診断結果をもとに、具体的な進め方を一緒に整理しませんか？</p>
        <a
          className="btn-primary"
          href={ctaHref || '#'}
          target="_blank"
          rel="noopener noreferrer"
        >
          無料で相談する
        </a>
      </div>
    </section>
  );
}
