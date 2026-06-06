import type { VercelRequest, VercelResponse } from '@vercel/node';
import { JWT } from 'google-auth-library';

// 受け取るペイロードの最小型（フロントの SubmitPayload と対応）
interface SubmitBody {
  createdAt?: string;
  diagnosisType?: string;
  scores?: Record<string, number>;
  answers?: Record<string, string>;
  companyName?: string;
  name?: string;
  email?: string;
  companyUrl?: string;
  wantsConsultation?: boolean;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  website?: string; // honeypot
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';

// 文字列を最低限サニタイズする（制御文字除去・トリム・長さ制限）
function clean(value: unknown, maxLen = 1000): string {
  if (typeof value !== 'string') return '';
  // 制御文字（C0制御 + DEL: コード32未満と127）を除去する
  let out = '';
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 32 || code === 127) continue;
    out += ch;
  }
  return out.trim().slice(0, maxLen);
}

// CORS ヘッダーを設定する。ALLOWED_ORIGIN がある場合のみ制限する。
function applyCors(req: VercelRequest, res: VercelResponse): void {
  const allowed = process.env.ALLOWED_ORIGIN;
  if (allowed) {
    const origin = req.headers.origin;
    if (origin && origin === allowed) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }
  } else {
    // 未設定なら制限しない（ローカル・初期構築向け）
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// Google スプレッドシートに1行追加する
async function appendToSheet(values: (string | number)[]): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEET_ID!;
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!;
  // 環境変数では改行が \n にエスケープされていることが多いので戻す
  const key = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');

  const client = new JWT({ email, key, scopes: [SHEETS_SCOPE] });
  const { token } = await client.getAccessToken();

  const range = 'A1';
  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}` +
    `/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ values: [values] }),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Google Sheets append failed: ${resp.status} ${text}`);
  }
}

// Slack に通知する
async function notifySlack(body: SubmitBody): Promise<void> {
  const webhook = process.env.SLACK_WEBHOOK_URL!;
  const lines = [
    '*新しい業務ボトルネック診断のリード*',
    `診断タイプ: ${body.diagnosisType}`,
    `会社名: ${body.companyName}`,
    `お名前: ${body.name}`,
    `メール: ${body.email}`,
    body.companyUrl ? `会社URL: ${body.companyUrl}` : null,
    `相談希望: ${body.wantsConsultation ? 'あり' : 'なし'}`,
    body.utmSource ? `utm_source: ${body.utmSource}` : null,
  ].filter(Boolean);

  const resp = await fetch(webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: lines.join('\n') }),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Slack notify failed: ${resp.status} ${text}`);
  }
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  applyCors(req, res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  // body は文字列で来ることがあるのでパースする
  let raw: SubmitBody;
  try {
    raw =
      typeof req.body === 'string'
        ? (JSON.parse(req.body || '{}') as SubmitBody)
        : ((req.body || {}) as SubmitBody);
  } catch {
    res.status(400).json({ error: 'Invalid JSON' });
    return;
  }

  // honeypot に値があれば bot とみなして握りつぶす（成功扱いで返す）
  if (clean(raw.website)) {
    console.log('[submit] honeypot triggered, ignoring submission');
    res.status(200).json({ ok: true });
    return;
  }

  // サニタイズ
  const body: SubmitBody = {
    createdAt: clean(raw.createdAt, 40) || new Date().toISOString(),
    diagnosisType: clean(raw.diagnosisType, 40),
    scores: raw.scores && typeof raw.scores === 'object' ? raw.scores : {},
    answers: raw.answers && typeof raw.answers === 'object' ? raw.answers : {},
    companyName: clean(raw.companyName, 200),
    name: clean(raw.name, 200),
    email: clean(raw.email, 200),
    companyUrl: clean(raw.companyUrl, 500),
    wantsConsultation: Boolean(raw.wantsConsultation),
    referrer: clean(raw.referrer, 500),
    utmSource: clean(raw.utmSource, 200),
    utmMedium: clean(raw.utmMedium, 200),
    utmCampaign: clean(raw.utmCampaign, 200),
  };

  // バリデーション
  const errors: string[] = [];
  if (!body.companyName) errors.push('会社名は必須です。');
  if (!body.name) errors.push('お名前は必須です。');
  if (!body.email) {
    errors.push('メールアドレスは必須です。');
  } else if (!EMAIL_RE.test(body.email)) {
    errors.push('メールアドレスの形式が正しくありません。');
  }
  if (errors.length > 0) {
    res.status(400).json({ error: errors.join(' ') });
    return;
  }

  // スプレッドシートに追加する1行
  const row: (string | number)[] = [
    body.createdAt || '',
    body.diagnosisType || '',
    JSON.stringify(body.scores ?? {}),
    JSON.stringify(body.answers ?? {}),
    body.companyName || '',
    body.name || '',
    body.email || '',
    body.companyUrl || '',
    body.wantsConsultation ? 'はい' : 'いいえ',
    body.referrer || '',
    body.utmSource || '',
    body.utmMedium || '',
    body.utmCampaign || '',
  ];

  // --- Google Sheets 保存 ---
  const hasSheetEnv =
    process.env.GOOGLE_SHEET_ID &&
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_PRIVATE_KEY;

  if (hasSheetEnv) {
    try {
      await appendToSheet(row);
    } catch (err) {
      console.error('[submit] Google Sheets error:', err);
      res.status(502).json({ error: 'データ保存に失敗しました。' });
      return;
    }
  } else {
    // フォールバック: 環境変数未設定ならログ出力のみ
    console.log('[submit] GOOGLE_* env not set, skipping Sheets. Row:', row);
  }

  // --- Slack 通知 ---
  if (process.env.SLACK_WEBHOOK_URL) {
    try {
      await notifySlack(body);
    } catch (err) {
      // Slack 失敗はリード保存をブロックしない（ログのみ）
      console.error('[submit] Slack error:', err);
    }
  } else {
    console.log('[submit] SLACK_WEBHOOK_URL not set, skipping Slack notify.');
  }

  res.status(200).json({ ok: true });
}
