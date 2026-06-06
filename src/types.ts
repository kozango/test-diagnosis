// 診断タイプ
export type DiagnosisType =
  | 'spreadsheet' // スプレッドシート限界型
  | 'dependency' // 属人化ブラックボックス型
  | 'report' // レポート・集計疲弊型
  | 'salesFollow'; // 顧客対応・営業機会ロス型

// 各スコア
export interface Scores {
  spreadsheetScore: number;
  dependencyScore: number;
  reportScore: number;
  salesFollowScore: number;
}

// 質問の選択肢。選んだときに加算されるスコアを持つ。
export interface AnswerOption {
  value: string;
  label: string;
  scores: Partial<Scores>;
}

// 質問
export interface Question {
  id: string;
  text: string;
  options: AnswerOption[];
}

// 回答（質問ID -> 選択肢のvalue）
export type Answers = Record<string, string>;

// 簡易診断結果
export interface PreviewResult {
  type: DiagnosisType;
  typeName: string;
  summary: string;
  scores: Scores;
}

// 詳細診断結果テキスト
export interface DetailResult {
  typeName: string;
  analysis: string; // 詳しい課題分析
  priorityWork: string; // 優先して改善すべき業務
  firstTool: string; // 最初に作るべき小ツール案
  goodForAi: string; // AI・自動化に向いている業務
  notForAi: string; // まだAI化しない方がよい業務
  thirtyDaySteps: string[]; // 30日以内にやるべき改善ステップ
}

// リード獲得フォームの入力
export interface LeadInput {
  companyName: string;
  name: string;
  email: string;
  companyUrl: string;
  wantsConsultation: boolean;
  privacyAgreed: boolean;
}

// /api/submit に送るペイロード
export interface SubmitPayload {
  createdAt: string;
  diagnosisType: DiagnosisType;
  scores: Scores;
  answers: Answers;
  companyName: string;
  name: string;
  email: string;
  companyUrl: string;
  wantsConsultation: boolean;
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  // botよけのhoneypot。通常は空。
  website?: string;
}
