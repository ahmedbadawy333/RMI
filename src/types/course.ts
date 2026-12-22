export interface SummarySection {
  title: string;
  points: string[];
}

export interface TrueFalseQuestion {
  id: string;
  statement: string;
  answer: boolean;
  explanation: string;
}

export interface MultipleChoiceQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface DefinitionItem {
  id: string;
  term: string;
  englishTerm?: string;
  definition: string;
  note?: string;
}

export interface ComparisonTable {
  id: string;
  title: string;
  headers: string[];
  rows: string[][];
}

export interface Lecture {
  id: number;
  numberLabel: string;
  title: string;
  shortTitle: string;
  bookPages?: string;
  pdfPages: string;
  overview: string;
  topics: string[];
  summary: SummarySection[];
  trueFalse: TrueFalseQuestion[];
  mcq: MultipleChoiceQuestion[];
  definitions: DefinitionItem[];
  comparisons: ComparisonTable[];
}

export type AppView =
  | 'overview'
  | 'lecture'
  | 'bank'
  | 'glossary'
  | 'comparisons'
  | 'exam';

export type LectureTab =
  | 'summary'
  | 'trueFalse'
  | 'mcq'
  | 'definitions'
  | 'comparisons';
