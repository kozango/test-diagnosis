interface Props {
  onStart: () => void;
}

export function IntroStep({ onStart }: Props) {
  return (
    <section className="step">
      <h1>業務ボトルネック診断</h1>
      <p className="lead">
        3分で、貴社の業務ボトルネックと、AI・自動化・業務整理で最初に見直すべき領域を診断します。
      </p>
      <button type="button" className="btn-primary" onClick={onStart}>
        診断を始める
      </button>
    </section>
  );
}
