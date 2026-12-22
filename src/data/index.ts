import { Lecture } from '../types/course';
import { lecture1 } from './lectures/lecture1';
import { lecture2 } from './lectures/lecture2';
import { lecture3 } from './lectures/lecture3';
import { lecture4 } from './lectures/lecture4';
import { lecture5 } from './lectures/lecture5';
import { lecture6 } from './lectures/lecture6';
import { lecture7 } from './lectures/lecture7';
import { lecture8 } from './lectures/lecture8';
import { lecture9 } from './lectures/lecture9';
import { lecture10 } from './lectures/lecture10';

export const lectures: Lecture[] = [
  lecture1,
  lecture2,
  lecture3,
  lecture4,
  lecture5,
  lecture6,
  lecture7,
  lecture8,
  lecture9,
  lecture10,
];

export const courseTotals = {
  lectureCount: lectures.length,
  trueFalseCount: lectures.reduce((sum, l) => sum + l.trueFalse.length, 0),
  mcqCount: lectures.reduce((sum, l) => sum + l.mcq.length, 0),
  definitionCount: lectures.reduce((sum, l) => sum + l.definitions.length, 0),
  comparisonCount: lectures.reduce((sum, l) => sum + l.comparisons.length, 0),
};

export const totalQuestions = courseTotals.trueFalseCount + courseTotals.mcqCount;

export function getLectureById(id: number): Lecture {
  return lectures.find((l) => l.id === id) ?? lectures[0];
}
