import { useState } from 'react';
import type { LeadInput } from '../types';

interface Props {
  submitting: boolean;
  errorMessage: string | null;
  onSubmit: (input: LeadInput, honeypot: string) => void;
  onBack: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LeadFormStep({
  submitting,
  errorMessage,
  onSubmit,
  onBack,
}: Props) {
  const [companyName, setCompanyName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [companyUrl, setCompanyUrl] = useState('');
  const [wantsConsultation, setWantsConsultation] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  // honeypot: 通常ユーザーは入力しない。CSSで隠す。
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!companyName.trim()) next.companyName = '会社名を入力してください。';
    if (!name.trim()) next.name = 'お名前を入力してください。';
    if (!email.trim()) {
      next.email = 'メールアドレスを入力してください。';
    } else if (!EMAIL_RE.test(email.trim())) {
      next.email = 'メールアドレスの形式が正しくありません。';
    }
    if (!privacyAgreed) next.privacyAgreed = 'プライバシーポリシーへの同意が必要です。';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!validate()) return;
    onSubmit(
      {
        companyName: companyName.trim(),
        name: name.trim(),
        email: email.trim(),
        companyUrl: companyUrl.trim(),
        wantsConsultation,
        privacyAgreed,
      },
      website
    );
  };

  return (
    <section className="step">
      <h2>詳細レポートのお届け先</h2>
      <p className="lead">
        以下をご入力いただくと、詳細診断結果を表示します。
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="companyName">
            会社名 <span className="required">必須</span>
          </label>
          <input
            id="companyName"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
          {errors.companyName && <p className="error">{errors.companyName}</p>}
        </div>

        <div className="field">
          <label htmlFor="name">
            お名前 <span className="required">必須</span>
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {errors.name && <p className="error">{errors.name}</p>}
        </div>

        <div className="field">
          <label htmlFor="email">
            メールアドレス <span className="required">必須</span>
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {errors.email && <p className="error">{errors.email}</p>}
        </div>

        <div className="field">
          <label htmlFor="companyUrl">会社URL（任意）</label>
          <input
            id="companyUrl"
            type="url"
            placeholder="https://example.com"
            value={companyUrl}
            onChange={(e) => setCompanyUrl(e.target.value)}
          />
        </div>

        <div className="field checkbox">
          <label>
            <input
              type="checkbox"
              checked={wantsConsultation}
              onChange={(e) => setWantsConsultation(e.target.checked)}
            />
            <span>相談を希望する（任意）</span>
          </label>
        </div>

        {/* honeypot: 人間には見えない。botが埋めたら送信を無視する。 */}
        <div className="hp-field" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div className="field checkbox">
          <label>
            <input
              type="checkbox"
              checked={privacyAgreed}
              onChange={(e) => setPrivacyAgreed(e.target.checked)}
            />
            <span>
              プライバシーポリシーに同意する <span className="required">必須</span>
            </span>
          </label>
          {errors.privacyAgreed && (
            <p className="error">{errors.privacyAgreed}</p>
          )}
        </div>

        {errorMessage && <p className="error">{errorMessage}</p>}

        <div className="actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onBack}
            disabled={submitting}
          >
            戻る
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? '送信中…' : '詳細結果を表示'}
          </button>
        </div>
      </form>
    </section>
  );
}
