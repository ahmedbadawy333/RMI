import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Search, XCircle } from 'lucide-react';
import { lectures } from '../data';
import { StudyProgressState } from '../hooks/useStudyProgress';

interface QuestionBankViewProps {
  progress: StudyProgressState;
  onAnswerTrueFalse: (questionId: string, value: boolean) => void;
  onAnswerMcq: (questionId: string, optionIndex: number) => void;
  onToggleBookmark: (questionId: string) => void;
}

type QuestionTypeFilter = 'all' | 'trueFalse' | 'mcq';
type StatusFilter = 'all' | 'unanswered' | 'wrong' | 'bookmarked';

const arabicOptionLetters = ['أ', 'ب', 'ج', 'د'];

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  progress,
  onAnswerTrueFalse,
  onAnswerMcq,
  onToggleBookmark,
}) => {
  const [lectureFilter, setLectureFilter] = useState<number>(0);
  const [typeFilter, setTypeFilter] = useState<QuestionTypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(40);

  const allItems = useMemo(() => {
    const list: Array<
      | {
          kind: 'trueFalse';
          id: string;
          lectureId: number;
          lectureLabel: string;
          text: string;
          answer: boolean;
          explanation: string;
        }
      | {
          kind: 'mcq';
          id: string;
          lectureId: number;
          lectureLabel: string;
          text: string;
          options: [string, string, string, string];
          correctIndex: number;
          explanation: string;
        }
    > = [];

    lectures.forEach((lecture) => {
      lecture.trueFalse.forEach((q) => {
        list.push({
          kind: 'trueFalse',
          id: q.id,
          lectureId: lecture.id,
          lectureLabel: lecture.numberLabel,
          text: q.statement,
          answer: q.answer,
          explanation: q.explanation,
        });
      });
      lecture.mcq.forEach((q) => {
        list.push({
          kind: 'mcq',
          id: q.id,
          lectureId: lecture.id,
          lectureLabel: lecture.numberLabel,
          text: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
        });
      });
    });

    return list;
  }, []);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (lectureFilter !== 0 && item.lectureId !== lectureFilter) return false;
      if (typeFilter !== 'all' && item.kind !== typeFilter) return false;

      if (statusFilter === 'unanswered') {
        if (item.kind === 'trueFalse' && item.id in progress.trueFalseAnswers) {
          return false;
        }
        if (item.kind === 'mcq' && item.id in progress.mcqAnswers) {
          return false;
        }
      } else if (statusFilter === 'wrong') {
        if (item.kind === 'trueFalse') {
          const ans = progress.trueFalseAnswers[item.id];
          if (typeof ans !== 'boolean' || ans === item.answer) return false;
        } else {
          const ans = progress.mcqAnswers[item.id];
          if (typeof ans !== 'number' || ans === item.correctIndex) return false;
        }
      } else if (statusFilter === 'bookmarked') {
        if (!progress.bookmarkedQuestions[item.id]) return false;
      }

      if (query) {
        const inText = item.text.toLowerCase().includes(query);
        const inExp = item.explanation.toLowerCase().includes(query);
        const inOpts =
          item.kind === 'mcq' &&
          item.options.some((o) => o.toLowerCase().includes(query));
        if (!inText && !inExp && !inOpts) return false;
      }

      return true;
    });
  }, [allItems, lectureFilter, typeFilter, statusFilter, searchQuery, progress]);

  const displayed = filteredItems.slice(0, visibleLimit);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-extrabold text-slate-900">
          بنك الأسئلة الشامل
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          استعرض وفلتر جميع أسئلة الصح والخطأ والاختيار من متعدد من المحاضرات العشر، وراجع الأسئلة الخاطئة أو المحفوظة بسهولة.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleLimit(40);
              }}
              placeholder="ابحث داخل نص السؤال أو التفسير..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={lectureFilter}
              onChange={(e) => {
                setLectureFilter(Number(e.target.value));
                setVisibleLimit(40);
              }}
              aria-label="تصفية حسب المحاضرة"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value={0}>جميع المحاضرات (1 - 10)</option>
              {lectures.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.id}. {l.shortTitle}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as StatusFilter);
                setVisibleLimit(40);
              }}
              aria-label="تصفية حسب الحالة"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="all">كل الحالات</option>
              <option value="unanswered">لم يُجب عنها</option>
              <option value="wrong">إجابات خاطئة فقط</option>
              <option value="bookmarked">الأسئلة المحفوظة</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {(
              [
                ['all', 'الكل'],
                ['trueFalse', 'صح وخطأ'],
                ['mcq', 'اختيار من متعدد'],
              ] as [QuestionTypeFilter, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setTypeFilter(val);
                  setVisibleLimit(40);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  typeFilter === val
                    ? 'bg-white text-blue-700 font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-500 tabular-nums">
            النتائج: {filteredItems.length} سؤالاً
          </p>
        </div>
      </div>

      {/* Results list */}
      {filteredItems.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          لا توجد أسئلة مطابقة للفلاتر الحالية.
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {displayed.map((item, idx) => {
            const bookmarked = Boolean(progress.bookmarkedQuestions[item.id]);

            if (item.kind === 'trueFalse') {
              const userAns = progress.trueFalseAnswers[item.id];
              const isAnswered = typeof userAns === 'boolean';
              const isCorrect = isAnswered && userAns === item.answer;

              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {item.lectureLabel} · صح وخطأ
                      </p>
                      <p className="mt-1.5 text-[15px] font-medium leading-relaxed text-slate-900">
                        <span className="ml-2 font-display text-sm font-bold text-blue-700 tabular-nums">
                          {idx + 1}.
                        </span>
                        {item.text}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(item.id)}
                      aria-label={bookmarked ? 'إزالة العلامة' : 'حفظ السؤال'}
                      className={`shrink-0 rounded-lg p-1.5 cursor-pointer ${
                        bookmarked
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-slate-400 hover:bg-slate-50 hover:text-slate-700'
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`}
                      />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onAnswerTrueFalse(item.id, true)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-5 py-2 text-sm font-semibold cursor-pointer ${
                        userAns === true
                          ? item.answer === true
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : 'border-rose-600 bg-rose-50 text-rose-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>صح</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onAnswerTrueFalse(item.id, false)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-5 py-2 text-sm font-semibold cursor-pointer ${
                        userAns === false
                          ? item.answer === false
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : 'border-rose-600 bg-rose-50 text-rose-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <XCircle className="h-4 w-4" />
                      <span>خطأ</span>
                    </button>

                    {isAnswered && (
                      <span
                        className={`text-xs font-semibold ${
                          isCorrect ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isCorrect
                          ? 'إجابة صحيحة'
                          : `إجابة خاطئة · الصواب: ${item.answer ? 'صح' : 'خطأ'}`}
                      </span>
                    )}
                  </div>

                  {isAnswered && (
                    <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
                      <span className="font-semibold text-slate-900">التفسير: </span>
                      {item.explanation}
                    </div>
                  )}
                </article>
              );
            }

            const selected = progress.mcqAnswers[item.id];
            const isAnswered = typeof selected === 'number';
            const isCorrect = isAnswered && selected === item.correctIndex;

            return (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {item.lectureLabel} · اختيار من متعدد
                    </p>
                    <p className="mt-1.5 text-[15px] font-semibold leading-relaxed text-slate-900">
                      <span className="ml-2 font-display text-sm font-bold text-blue-700 tabular-nums">
                        {idx + 1}.
                      </span>
                      {item.text}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(item.id)}
                    aria-label={bookmarked ? 'إزالة العلامة' : 'حفظ السؤال'}
                    className={`shrink-0 rounded-lg p-1.5 cursor-pointer ${
                      bookmarked
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-400 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                  >
                    <Bookmark
                      className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`}
                    />
                  </button>
                </div>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {item.options.map((opt, optIdx) => {
                    const isSelected = selected === optIdx;
                    const isRight = optIdx === item.correctIndex;
                    let cls =
                      'border-slate-200 bg-white text-slate-700 hover:border-blue-300';
                    if (isAnswered) {
                      if (isRight) {
                        cls =
                          'border-emerald-600 bg-emerald-50 text-emerald-900 font-medium';
                      } else if (isSelected) {
                        cls = 'border-rose-600 bg-rose-50 text-rose-900 font-medium';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => onAnswerMcq(item.id, optIdx)}
                        className={`flex min-h-[44px] items-start gap-2.5 rounded-lg border px-4 py-3 text-right text-sm transition-colors cursor-pointer ${cls}`}
                      >
                        <span className="shrink-0 font-display text-xs font-bold opacity-80">
                          ({arabicOptionLetters[optIdx]})
                        </span>
                        <span className="flex-1 leading-relaxed">{opt}</span>
                        {isAnswered && isRight && (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                        )}
                        {isAnswered && isSelected && !isRight && (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
                    <span
                      className={`font-semibold ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect
                        ? 'إجابة صحيحة · '
                        : `إجابة خاطئة (الصواب: ${arabicOptionLetters[item.correctIndex]}) · `}
                    </span>
                    {item.explanation}
                  </div>
                )}
              </article>
            );
          })}

          {filteredItems.length > visibleLimit && (
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 40)}
                className="rounded-lg border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 hover:border-blue-300 hover:bg-blue-50/40 cursor-pointer"
              >
                عرض المزيد ({filteredItems.length - visibleLimit} سؤالاً متبقياً)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
