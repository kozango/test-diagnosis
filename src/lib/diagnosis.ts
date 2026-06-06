import type { Answers, DiagnosisType, PreviewResult, Scores } from '../types';
import { questions } from '../data/questions';
import { typeNames, typeSummaries } from '../data/results';

// 同点時の優先順位（先頭ほど優先）
const TYPE_PRIORITY: DiagnosisType[] = [
  'spreadsheet',
  'dependency',
  'report',
  'salesFollow',
];

// スコアキーと診断タイプの対応
const SCORE_KEY: Record<DiagnosisType, keyof Scores> = {
  spreadsheet: 'spreadsheetScore',
  dependency: 'dependencyScore',
  report: 'reportScore',
  salesFollow: 'salesFollowScore',
};

// 回答からスコアを合算する
export function calcScores(answers: Answers): Scores {
  const scores: Scores = {
    spreadsheetScore: 0,
    dependencyScore: 0,
    reportScore: 0,
    salesFollowScore: 0,
  };

  for (const question of questions) {
    const selected = answers[question.id];
    if (!selected) continue;
    const option = question.options.find((o) => o.value === selected);
    if (!option) continue;
    for (const [key, value] of Object.entries(option.scores)) {
      scores[key as keyof Scores] += value ?? 0;
    }
  }

  return scores;
}

// 最高スコアの診断タイプを決める（同点は優先順位で決定）
export function determineType(scores: Scores): DiagnosisType {
  let best: DiagnosisType = TYPE_PRIORITY[0];
  let bestScore = -Infinity;

  for (const type of TYPE_PRIORITY) {
    const value = scores[SCORE_KEY[type]];
    // 厳密に大きいときだけ更新するので、同点は先に評価した（=優先順位が高い）方が残る
    if (value > bestScore) {
      bestScore = value;
      best = type;
    }
  }

  return best;
}

// 簡易診断結果を組み立てる
export function diagnose(answers: Answers): PreviewResult {
  const scores = calcScores(answers);
  const type = determineType(scores);
  return {
    type,
    typeName: typeNames[type],
    summary: typeSummaries[type],
    scores,
  };
}
