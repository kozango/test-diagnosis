import type { SubmitPayload } from '../types';

// URLクエリ・リファラからトラッキング情報を取得する
export function getTrackingContext(): {
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
} {
  if (typeof window === 'undefined') {
    return { referrer: '', utmSource: '', utmMedium: '', utmCampaign: '' };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    referrer: document.referrer || '',
    utmSource: params.get('utm_source') || '',
    utmMedium: params.get('utm_medium') || '',
    utmCampaign: params.get('utm_campaign') || '',
  };
}

// /api/submit にPOSTする
export async function submitLead(
  payload: SubmitPayload
): Promise<{ ok: boolean }> {
  const res = await fetch('/api/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let message = `送信に失敗しました (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return res.json();
}
