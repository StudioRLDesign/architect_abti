export type Language = 'zh' | 'en';

export interface QuestionContent {
  text: string;
  options: {
    text: string;
    score: number;
  }[];
}

export interface Question {
  id: number;
  dimension: 'Role' | 'Focus' | 'Rhythm' | 'Mental';
  zh: QuestionContent;
  en: QuestionContent;
}

export interface ResultContent {
  name: string;
  englishName: string;
  sketch: string;
  catchphrase: string;
  features: string;
  percentage: string;
  advice: string;
  star: string;
}

export interface Result {
  code: string;
  color: string;
  avatar: string;
  zh: ResultContent;
  en: ResultContent;
}

export type AppState = 'landing' | 'quiz' | 'loading' | 'result';
