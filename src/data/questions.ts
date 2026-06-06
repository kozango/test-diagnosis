import type { Question } from '../types';

// 診断質問。各選択肢が加算するスコアを scores に定義しておく。
// 集計ロジックは src/lib/diagnosis.ts がこの定義を読んで合算する。
export const questions: Question[] = [
  {
    id: 'q1',
    text: '最も時間を取られている業務は？',
    options: [
      { value: 'aggregation', label: '集計・レポート', scores: { reportScore: 3 } },
      { value: 'customer', label: '顧客対応', scores: { salesFollowScore: 3 } },
      { value: 'billing', label: '請求・経理', scores: { spreadsheetScore: 2 } },
      { value: 'sales', label: '営業管理', scores: { salesFollowScore: 2 } },
    ],
  },
  {
    id: 'q2',
    text: 'スプレッドシート運用はどの程度ありますか？',
    options: [
      { value: 'many', label: 'かなり多い', scores: { spreadsheetScore: 3 } },
      { value: 'some', label: '一部ある', scores: { spreadsheetScore: 1 } },
      { value: 'few', label: 'ほぼない', scores: {} },
    ],
  },
  {
    id: 'q3',
    text: '手作業での転記作業はありますか？',
    options: [
      { value: 'many', label: '多い', scores: { spreadsheetScore: 2, reportScore: 1 } },
      { value: 'some', label: '少しある', scores: { spreadsheetScore: 1 } },
      { value: 'few', label: 'ほぼない', scores: {} },
    ],
  },
  {
    id: 'q4',
    text: '特定の担当者に依存している業務はありますか？',
    options: [
      { value: 'yes', label: 'はい', scores: { dependencyScore: 3 } },
      { value: 'some', label: '少しある', scores: { dependencyScore: 1 } },
      { value: 'no', label: 'いいえ', scores: {} },
    ],
  },
  {
    id: 'q5',
    text: '月次レポートや集計作業の負担はどの程度ですか？',
    options: [
      { value: 'heavy', label: '重い', scores: { reportScore: 3 } },
      { value: 'normal', label: '普通', scores: { reportScore: 1 } },
      { value: 'light', label: '軽い', scores: {} },
    ],
  },
  {
    id: 'q6',
    text: '顧客対応や営業フォローの抜け漏れはありますか？',
    options: [
      { value: 'often', label: 'よくある', scores: { salesFollowScore: 3 } },
      { value: 'some', label: '少しある', scores: { salesFollowScore: 1 } },
      { value: 'few', label: 'ほぼない', scores: {} },
    ],
  },
  {
    id: 'q7',
    text: 'AIや自動化ツールは現在使っていますか？',
    options: [
      { value: 'using', label: '使っている', scores: {} },
      { value: 'partial', label: '一部使っている', scores: {} },
      {
        value: 'none',
        label: 'ほぼ使っていない',
        scores: { spreadsheetScore: 1, reportScore: 1 },
      },
    ],
  },
  {
    id: 'q8',
    text: '今一番改善したいことは？',
    options: [
      { value: 'time', label: '作業時間を減らしたい', scores: { spreadsheetScore: 2 } },
      { value: 'mistake', label: 'ミスを減らしたい', scores: { reportScore: 2 } },
      { value: 'dependency', label: '属人化をなくしたい', scores: { dependencyScore: 2 } },
      { value: 'sales', label: '売上機会を増やしたい', scores: { salesFollowScore: 2 } },
    ],
  },
];
