import React, { useState } from 'react';
import { CheckCircle2, Play, RotateCcw, XCircle } from 'lucide-react';
import { lectures } from '../data';

type ExamQuestion =
  | {
      kind: 'trueFalse';
      id: string;
      lectureLabel: string;
      text: string;
      answer: boolean;
      explanation: string;
    }
  | {
      kind: 'mcq';
      id: string;
      lectureLabel: string;
      text: string;
      options: [string, string, string, string];
      correctIndex: number;
      explanation: string;
    };

const arabicOptionLetters = ['أ', 'ب', 'ج', 'د'];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const ExamModeView: React.FC = () => {
  const [selectedLectureIds, setSelectedLectureIds] = useState<number[]>(
    lectures.map((l) => l.id)
  );
  const [questionType, setQuestionType] = useState<'both' | 'trueFalse' | 'mcq'>(
    'both'
  );
  const [questionCount, setQuestionCount] = useState<number>(20);

  const [examQuestions, setExamQuestions] = useState<ExamQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, boolean | number>>({});
  const [submitted, setSubmitted] = useState(false);

  const toggleLecture = (id: number) => {
    setSelectedLectureIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAllLectures = () => {
    setSelectedLectureIds(lectures.map((l) => l.id));
  };

  const clearLectures = () => {
    setSelectedLectureIds([]);
  };

  const startExam = () => {
    const pool: ExamQuestion[] = [];
    lectures
      .filter((l) => selectedLectureIds.includes(l.id))
      .forEach((lecture) => {
        if (questionType === 'both' || questionType === 'trueFalse') {
          lecture.trueFalse.forEach((q) => {
            pool.push({
              kind: 'trueFalse',
              id: q.id,
              lectureLabel: lecture.numberLabel,
              text: q.statement,
              answer: q.answer,
              explanation: q.explanation,
            });
          });
        }
        if (questionType === 'both' || questionType === 'mcq') {
          lecture.mcq.forEach((q) => {
            pool.push({
              kind: 'mcq',
              id: q.id,
              lectureLabel: lecture.numberLabel,
              text: q.question,
              options: q.options,
              correctIndex: q.correctIndex,
              explanation: q.explanation,
            });
          });
        }
      });

    const chosen = shuffleArray(pool).slice(0, questionCount);
    setExamQuestions(chosen);
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!examQuestions) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            مولّد الاختبار الشامل
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            اختر المحاضرات التي تريد التدرب عليها ونوع وعدد الأسئلة لإنشاء امتحان عشوائي وتصحيحه فوراً مع التفسير الكامل.
          </p>
        </div>

        <div className="mt-8 space-y-6 rounded-xl border border-slate-200 bg-white p-6">
          {/* Lecture selector */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900">
                1. اختر المحاضرات ({selectedLectureIds.length} من 10)
              </h2>
              <div className="flex items-center gap-3 text-xs font-medium">
                <button
                  type="button"
                  onClick={selectAllLectures}
                  className="text-blue-700 hover:underline cursor-pointer"
                >
                  تحديد الكل
                </button>
                <span className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={clearLectures}
                  className="text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
                >
                  إلغاء التحديد
                </button>
              </div>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {lectures.map((lecture) => {
                const checked = selectedLectureIds.includes(lecture.id);
                return (
                  <button
                    key={lecture.id}
                    type="button"
                    onClick={() => toggleLecture(lecture.id)}
                    className={`flex items-center justify-between rounded-lg border px-4 py-3 text-right text-sm transition-colors cursor-pointer ${
                      checked
                        ? 'border-blue-600 bg-blue-50 text-blue-900 font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span>
                      {lecture.id}. {lecture.shortTitle}
                    </span>
                    <span className="text-xs tabular-nums opacity-75">
                      {checked ? 'محدد ✓' : 'غير محدد'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Type and count */}
          <div className="grid gap-6 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                2. نوع الأسئلة
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-slate-100 p-1">
                {(
                  [
                    ['both', 'مختلط'],
                    ['trueFalse', 'صح وخطأ'],
                    ['mcq', 'اختيارات'],
                  ] as ['both' | 'trueFalse' | 'mcq', string][]
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setQuestionType(val)}
                    className={`rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      questionType === val
                        ? 'bg-white text-blue-700 font-semibold shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                3. عدد الأسئلة
              </h2>
              <div className="mt-3 grid grid-cols-4 gap-2 rounded-lg bg-slate-100 p-1">
                {[10, 20, 30, 50].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setQuestionCount(num)}
                    className={`rounded-md py-2 text-xs font-medium transition-colors tabular-nums cursor-pointer ${
                      questionCount === num
                        ? 'bg-white text-blue-700 font-semibold shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <button
              type="button"
              disabled={selectedLectureIds.length === 0}
              onClick={startExam}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer sm:w-auto"
            >
              <Play className="h-4 w-4" />
              <span>ابدأ الاختبار الآن</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const answeredCount = examQuestions.filter((q) => q.id in answers).length;
  const correctCount = examQuestions.filter((q) => {
    const a = answers[q.id];
    return q.kind === 'trueFalse' ? a === q.answer : a === q.correctIndex;
  }).length;
  const percent =
    examQuestions.length > 0
      ? Math.round((correctCount / examQuestions.length) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {submitted ? 'نتيجة الاختبار' : 'الاختبار قيد الحل'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            أجبت على {answeredCount} من {examQuestions.length} سؤالاً
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExamQuestions(null)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>إعداد اختبار جديد</span>
        </button>
      </div>

      {submitted && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">درجتك النهائية</p>
              <p className="mt-1 font-display text-4xl font-extrabold text-slate-900 tabular-nums">
                {correctCount} / {examQuestions.length} ({percent}%)
              </p>
            </div>
            <p
              className={`text-base font-bold ${
                percent >= 75
                  ? 'text-emerald-700'
                  : percent >= 50
                  ? 'text-amber-700'
                  : 'text-rose-700'
              }`}
            >
              {percent >= 85
                ? 'ممتاز — مستوى رائع في المقرر'
                : percent >= 70
                ? 'جيد جداً — راجع الأخطاء القليلة بالأسفل'
                : percent >= 50
                ? 'جيد — تحتاج مراجعة إضافية للأسئلة الخاطئة'
                : 'راجع ملخصات المحاضرات ثم أعد الاختبار'}
            </p>
          </div>
          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${
                percent >= 75
                  ? 'bg-emerald-600'
                  : percent >= 50
                  ? 'bg-amber-500'
                  : 'bg-rose-600'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      )}

      <div className="mt-6 space-y-5">
        {examQuestions.map((q, idx) => {
          const userAns = answers[q.id];
          const isCorrect =
            q.kind === 'trueFalse'
              ? userAns === q.answer
              : userAns === q.correctIndex;

          return (
            <article
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <p className="text-xs text-slate-500 tabular-nums">
                سؤال {idx + 1} · {q.lectureLabel} ·{' '}
                {q.kind === 'trueFalse' ? 'صح وخطأ' : 'اختيار من متعدد'}
              </p>
              <p className="mt-1.5 text-[15px] font-semibold leading-relaxed text-slate-900">
                {q.text}
              </p>

              {q.kind === 'trueFalse' ? (
                <div className="mt-4 flex flex-wrap gap-3">
                  {[true, false].map((val) => {
                    const selected = userAns === val;
                    let cls =
                      'border-slate-200 bg-white text-slate-700 hover:border-blue-300';
                    if (submitted) {
                      if (val === q.answer) {
                        cls =
                          'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold';
                      } else if (selected && val !== q.answer) {
                        cls =
                          'border-rose-600 bg-rose-50 text-rose-900 font-semibold';
                      }
                    } else if (selected) {
                      cls =
                        'border-blue-700 bg-blue-50 text-blue-900 font-semibold';
                    }

                    return (
                      <button
                        key={String(val)}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: val }))
                        }
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-5 py-2 text-sm transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        {val ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <XCircle className="h-4 w-4" />
                        )}
                        <span>{val ? 'صح' : 'خطأ'}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = userAns === optIdx;
                    let cls =
                      'border-slate-200 bg-white text-slate-700 hover:border-blue-300';
                    if (submitted) {
                      if (optIdx === q.correctIndex) {
                        cls =
                          'border-emerald-600 bg-emerald-50 text-emerald-900 font-medium';
                      } else if (selected && optIdx !== q.correctIndex) {
                        cls =
                          'border-rose-600 bg-rose-50 text-rose-900 font-medium';
                      }
                    } else if (selected) {
                      cls =
                        'border-blue-700 bg-blue-50 text-blue-900 font-medium';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`flex min-h-[44px] items-start gap-2.5 rounded-lg border px-4 py-3 text-right text-sm transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span className="shrink-0 font-display text-xs font-bold opacity-80">
                          ({arabicOptionLetters[optIdx]})
                        </span>
                        <span className="flex-1 leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {submitted && (
                <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
                  <span
                    className={`font-semibold ${
                      isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {isCorrect ? 'إجابة صحيحة · ' : 'إجابة خاطئة · '}
                  </span>
                  {q.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {!submitted && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setSubmitted(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="rounded-lg bg-blue-700 px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer"
          >
            تصحيح الاختبار وعرض النتيجة
          </button>
        </div>
      )}
    </div>
  );
};
