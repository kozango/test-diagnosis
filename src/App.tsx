import { useState } from 'react';
import type {
  Answers,
  LeadInput,
  PreviewResult,
  SubmitPayload,
} from './types';
import { diagnose } from './lib/diagnosis';
import { getTrackingContext, submitLead } from './lib/api';
import { IntroStep } from './components/IntroStep';
import { QuestionStep } from './components/QuestionStep';
import { PreviewResultStep } from './components/PreviewResultStep';
import { LeadFormStep } from './components/LeadFormStep';
import { DetailResultStep } from './components/DetailResultStep';

type Step = 'intro' | 'questions' | 'preview' | 'lead' | 'detail';

export default function App() {
  const [step, setStep] = useState<Step>('intro');
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<PreviewResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleQuestionsComplete = (a: Answers) => {
    setAnswers(a);
    setResult(diagnose(a));
    setStep('preview');
  };

  const handleSubmit = async (input: LeadInput, honeypot: string) => {
    if (!result) return;
    setErrorMessage(null);
    setSubmitting(true);

    const tracking = getTrackingContext();
    const payload: SubmitPayload = {
      createdAt: new Date().toISOString(),
      diagnosisType: result.type,
      scores: result.scores,
      answers,
      companyName: input.companyName,
      name: input.name,
      email: input.email,
      companyUrl: input.companyUrl,
      wantsConsultation: input.wantsConsultation,
      referrer: tracking.referrer,
      utmSource: tracking.utmSource,
      utmMedium: tracking.utmMedium,
      utmCampaign: tracking.utmCampaign,
      website: honeypot,
    };

    try {
      await submitLead(payload);
      setStep('detail');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : '送信に失敗しました。時間をおいて再度お試しください。'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="app">
      <div className="container">
        {step === 'intro' && (
          <IntroStep onStart={() => setStep('questions')} />
        )}

        {step === 'questions' && (
          <QuestionStep
            onComplete={handleQuestionsComplete}
            onBack={() => setStep('intro')}
          />
        )}

        {step === 'preview' && result && (
          <PreviewResultStep
            result={result}
            onSeeDetail={() => setStep('lead')}
          />
        )}

        {step === 'lead' && (
          <LeadFormStep
            submitting={submitting}
            errorMessage={errorMessage}
            onSubmit={handleSubmit}
            onBack={() => setStep('preview')}
          />
        )}

        {step === 'detail' && result && (
          <DetailResultStep type={result.type} />
        )}
      </div>
    </main>
  );
}
