import type { PreviewResult } from '../types';

interface Props {
  result: PreviewResult;
  onSeeDetail: () => void;
}

export function PreviewResultStep({ result, onSeeDetail }: Props) {
  const { scores } = result;
  const scoreRows: { label: string; value: number }[] = [
    { label: 'スプレッドシート', value: scores.spreadsheetScore },
    { label: '属人化', value: scores.dependencyScore },
    { label: 'レポート・集計', value: scores.reportScore },
    { label: '顧客対応・営業', value: scores.salesFollowScore },
  ];

  return (
    <section className="step">
      <p className="eyebrow">あなたの診断タイプ</p>
      <h2>{result.typeName}</h2>
      <p className="lead">{result.summary}</p>

      <div className="scores">
        <h3>各スコア</h3>
        <ul className="score-list">
          {scoreRows.map((row) => (
            <li key={row.label}>
              <span className="score-label">{row.label}</span>
              <span className="score-value">{row.value}</span>
            </li>
          ))}
        </ul>
      </div>

      <button type="button" className="btn-primary" onClick={onSeeDetail}>
        詳細レポートを見る
      </button>
      <p className="hint">
        詳細レポートでは、優先して改善すべき業務・最初に作るべきツール・30日の改善ステップをご覧いただけます。
      </p>
    </section>
  );
}
