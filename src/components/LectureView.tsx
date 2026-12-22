import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import { Lecture, LectureTab } from '../types/course';
import { lectures } from '../data';
import { StudyProgressState } from '../hooks/useStudyProgress';

interface LectureViewProps {
  lecture: Lecture;
  activeTab: LectureTab;
  progress: StudyProgressState;
  onSelectTab: (tab: LectureTab) => void;
  onSelectLecture: (lectureId: number, tab?: LectureTab) => void;
  onAnswerTrueFalse: (questionId: string, value: boolean) => void;
  onAnswerMcq: (questionId: string, optionIndex: number) => void;
  onToggleMastered: (definitionId: string) => void;
  onToggleBookmark: (questionId: string) => void;
  onResetLecture: (
    tfIds: string[],
    mcqIds: string[],
    mode: 'trueFalse' | 'mcq' | 'both'
  ) => void;
}

const arabicOptionLetters = ['أ', 'ب', 'ج', 'د'];

export const LectureView: React.FC<LectureViewProps> = ({
  lecture,
  activeTab,
  progress,
  onSelectTab,
  onSelectLecture,
  onAnswerTrueFalse,
  onAnswerMcq,
  onToggleMastered,
  onToggleBookmark,
  onResetLecture,
}) => {
  const [revealAllTf, setRevealAllTf] = useState(false);
  const [revealAllMcq, setRevealAllMcq] = useState(false);
  const [defSearch, setDefSearch] = useState('');
  const [hideDefinitions, setHideDefinitions] = useState(false);
  const [revealedDefIds, setRevealedDefIds] = useState<Record<string, boolean>>({});

  const tfStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    lecture.trueFalse.forEach((q) => {
      if (q.id in progress.trueFalseAnswers) {
        answered += 1;
        if (progress.trueFalseAnswers[q.id] === q.answer) correct += 1;
      }
    });
    return { answered, correct, total: lecture.trueFalse.length };
  }, [lecture.trueFalse, progress.trueFalseAnswers]);

  const mcqStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    lecture.mcq.forEach((q) => {
      if (q.id in progress.mcqAnswers) {
        answered += 1;
        if (progress.mcqAnswers[q.id] === q.correctIndex) correct += 1;
      }
    });
    return { answered, correct, total: lecture.mcq.length };
  }, [lecture.mcq, progress.mcqAnswers]);

  const filteredDefs = useMemo(() => {
    const query = defSearch.trim().toLowerCase();
    if (!query) return lecture.definitions;
    return lecture.definitions.filter(
      (d) =>
        d.term.toLowerCase().includes(query) ||
        d.definition.toLowerCase().includes(query) ||
        (d.englishTerm?.toLowerCase().includes(query) ?? false)
    );
  }, [lecture.definitions, defSearch]);

  const prevLecture = lecture.id > 1 ? lectures[lecture.id - 2] : null;
  const nextLecture = lecture.id < lectures.length ? lectures[lecture.id] : null;

  const tabs: { key: LectureTab; label: string; count?: number }[] = [
    { key: 'summary', label: 'ملخص المحاضرة' },
    { key: 'trueFalse', label: 'صح وخطأ', count: lecture.trueFalse.length },
    { key: 'mcq', label: 'اختيار من متعدد', count: lecture.mcq.length },
    { key: 'definitions', label: 'التعاريف', count: lecture.definitions.length },
    { key: 'comparisons', label: 'المقارنات', count: lecture.comparisons.length },
  ];

  const handleToggleSingleDef = (id: string) => {
    setRevealedDefIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sidebar: 10 Lectures Index */}
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <p className="mb-3 font-display text-sm font-bold text-slate-900">
              فهرس المحاضرات العشر
            </p>
            <nav
              aria-label="قائمة المحاضرات"
              className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0"
            >
              {lectures.map((item) => {
                const isActive = item.id === lecture.id;
                const total = item.trueFalse.length + item.mcq.length;
                const done =
                  item.trueFalse.filter((q) => q.id in progress.trueFalseAnswers)
                    .length +
                  item.mcq.filter((q) => q.id in progress.mcqAnswers).length;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setRevealAllTf(false);
                      setRevealAllMcq(false);
                      setDefSearch('');
                      onSelectLecture(item.id, activeTab);
                    }}
                    className={`flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-right text-sm transition-colors cursor-pointer lg:w-full ${
                      isActive
                        ? 'bg-blue-700 font-semibold text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40 lg:border-transparent lg:bg-transparent'
                    }`}
                  >
                    <span className="truncate whitespace-nowrap">
                      {item.id}. {item.shortTitle}
                    </span>
                    <span
                      className={`text-xs tabular-nums ${
                        isActive ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {done}/{total}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Lecture Content */}
        <main className="lg:col-span-9">
          {/* Lecture Header */}
          <div className="border-b border-slate-200 pb-6">
            <p className="text-xs font-medium text-blue-700 tabular-nums">
              {lecture.numberLabel}
              {lecture.bookPages ? ` · صفحات الكتاب ${lecture.bookPages}` : ''} · ملف PDF ({lecture.pdfPages})
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {lecture.title}
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
              {lecture.overview}
            </p>
            <p className="mt-3 text-xs text-slate-500 tabular-nums">
              {lecture.trueFalse.length} سؤال صح وخطأ · {lecture.mcq.length} اختيار من متعدد · {lecture.definitions.length} تعريفاً · {lecture.comparisons.length} جداول مقارنة
            </p>
          </div>

          {/* Segmented Tab Controls */}
          <div className="mt-6 flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-100/80 p-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onSelectTab(tab.key)}
                  className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-blue-700 font-semibold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && (
                    <span
                      className={`text-xs tabular-nums ${
                        active ? 'text-blue-600' : 'text-slate-400'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB 1: SUMMARY */}
          {activeTab === 'summary' && (
            <div className="mt-8 space-y-8">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  عناصر المحاضرة الأساسية
                </h2>
                <ul className="mt-4 grid gap-2.5 text-sm text-slate-700 sm:grid-cols-2">
                  {lecture.topics.map((topic, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 text-xs font-semibold text-blue-700 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="leading-relaxed">{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-6">
                {lecture.summary.map((sec, idx) => (
                  <section
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-white p-6"
                  >
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {sec.title}
                    </h3>
                    <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-slate-700">
                      {sec.points.map((point, pIdx) => (
                        <li
                          key={pIdx}
                          className="border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>

              {/* Quick jump strip to practice */}
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onSelectTab('trueFalse')}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 text-right transition-colors hover:border-blue-300 cursor-pointer"
                >
                  <div>
                    <p className="font-display text-base font-bold text-slate-900">
                      تدرب على أسئلة الصح والخطأ
                    </p>
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">
                      {tfStats.answered} محلول من {tfStats.total} سؤالاً
                    </p>
                  </div>
                  <ArrowLeft className="h-5 w-5 text-blue-700 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTab('mcq')}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 text-right transition-colors hover:border-blue-300 cursor-pointer"
                >
                  <div>
                    <p className="font-display text-base font-bold text-slate-900">
                      تدرب على الاختيار من متعدد
                    </p>
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">
                      {mcqStats.answered} محلول من {mcqStats.total} سؤالاً
                    </p>
                  </div>
                  <ArrowLeft className="h-5 w-5 text-blue-700 shrink-0" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: TRUE / FALSE */}
          {activeTab === 'trueFalse' && (
            <div className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4">
                <div className="text-sm text-slate-700 tabular-nums">
                  <span className="font-semibold text-slate-900">النتيجة الحالية: </span>
                  {tfStats.correct} صحيح من {tfStats.answered} محلول (إجمالي {tfStats.total} سؤالاً)
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRevealAllTf((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                  >
                    {revealAllTf ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>إخفاء الإجابات النموذجية</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>عرض الإجابات النموذجية</span>
                      </>
                    )}
                  </button>

                  {tfStats.answered > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onResetLecture(
                          lecture.trueFalse.map((q) => q.id),
                          [],
                          'trueFalse'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-200 hover:text-rose-700 whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>إعادة المحاولة</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {lecture.trueFalse.map((q, index) => {
                  const userAnswer = progress.trueFalseAnswers[q.id];
                  const isAnswered = typeof userAnswer === 'boolean';
                  const isCorrect = isAnswered && userAnswer === q.answer;
                  const showExplanation = isAnswered || revealAllTf;
                  const bookmarked = Boolean(progress.bookmarkedQuestions[q.id]);

                  return (
                    <article
                      key={q.id}
                      className="rounded-xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-[15px] font-medium leading-relaxed text-slate-900">
                          <span className="ml-2 font-display text-sm font-bold text-blue-700 tabular-nums">
                            {index + 1}.
                          </span>
                          {q.statement}
                        </p>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(q.id)}
                          aria-label={bookmarked ? 'إزالة العلامة' : 'حفظ السؤال للمراجعة'}
                          className={`shrink-0 rounded-lg p-1.5 transition-colors cursor-pointer ${
                            bookmarked
                              ? 'text-blue-700 bg-blue-50'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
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
                          onClick={() => onAnswerTrueFalse(q.id, true)}
                          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                            userAnswer === true
                              ? q.answer === true
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                                : 'border-rose-600 bg-rose-50 text-rose-800'
                              : revealAllTf && q.answer === true
                              ? 'border-emerald-500 bg-emerald-50/70 text-emerald-800'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>صح</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onAnswerTrueFalse(q.id, false)}
                          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                            userAnswer === false
                              ? q.answer === false
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                                : 'border-rose-600 bg-rose-50 text-rose-800'
                              : revealAllTf && q.answer === false
                              ? 'border-emerald-500 bg-emerald-50/70 text-emerald-800'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                          }`}
                        >
                          <XCircle className="h-4 w-4" />
                          <span>خطأ</span>
                        </button>

                        {isAnswered && (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold ${
                              isCorrect ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {isCorrect ? 'إجابة صحيحة' : `إجابة خاطئة · الصواب: ${q.answer ? 'صح' : 'خطأ'}`}
                          </span>
                        )}
                      </div>

                      {showExplanation && (
                        <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
                          <span className="font-semibold text-slate-900">
                            التفسير ({q.answer ? 'صح' : 'خطأ'}):{' '}
                          </span>
                          {q.explanation}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: MULTIPLE CHOICE */}
          {activeTab === 'mcq' && (
            <div className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4">
                <div className="text-sm text-slate-700 tabular-nums">
                  <span className="font-semibold text-slate-900">النتيجة الحالية: </span>
                  {mcqStats.correct} صحيح من {mcqStats.answered} محلول (إجمالي {mcqStats.total} سؤالاً)
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRevealAllMcq((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                  >
                    {revealAllMcq ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>إخفاء الإجابات النموذجية</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>عرض الإجابات النموذجية</span>
                      </>
                    )}
                  </button>

                  {mcqStats.answered > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onResetLecture(
                          [],
                          lecture.mcq.map((q) => q.id),
                          'mcq'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-200 hover:text-rose-700 whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>إعادة المحاولة</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 space-y-5">
                {lecture.mcq.map((q, index) => {
                  const selected = progress.mcqAnswers[q.id];
                  const isAnswered = typeof selected === 'number';
                  const isCorrect = isAnswered && selected === q.correctIndex;
                  const showFeedback = isAnswered || revealAllMcq;
                  const bookmarked = Boolean(progress.bookmarkedQuestions[q.id]);

                  return (
                    <article
                      key={q.id}
                      className="rounded-xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-[15px] font-semibold leading-relaxed text-slate-900">
                          <span className="ml-2 font-display text-sm font-bold text-blue-700 tabular-nums">
                            {index + 1}.
                          </span>
                          {q.question}
                        </p>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(q.id)}
                          aria-label={bookmarked ? 'إزالة العلامة' : 'حفظ السؤال للمراجعة'}
                          className={`shrink-0 rounded-lg p-1.5 transition-colors cursor-pointer ${
                            bookmarked
                              ? 'text-blue-700 bg-blue-50'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`}
                          />
                        </button>
                      </div>

                      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = selected === optIdx;
                          const isRightOption = optIdx === q.correctIndex;

                          let style =
                            'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40';
                          if (showFeedback) {
                            if (isRightOption) {
                              style =
                                'border-emerald-600 bg-emerald-50 text-emerald-900 font-medium';
                            } else if (isSelected && !isRightOption) {
                              style =
                                'border-rose-600 bg-rose-50 text-rose-900 font-medium';
                            }
                          } else if (isSelected) {
                            style =
                              'border-blue-700 bg-blue-50 text-blue-900 font-medium';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => onAnswerMcq(q.id, optIdx)}
                              className={`flex min-h-[44px] items-start gap-2.5 rounded-lg border px-4 py-3 text-right text-sm transition-colors cursor-pointer ${style}`}
                            >
                              <span className="shrink-0 font-display text-xs font-bold opacity-80">
                                ({arabicOptionLetters[optIdx]})
                              </span>
                              <span className="flex-1 leading-relaxed">{opt}</span>
                              {showFeedback && isRightOption && (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                              )}
                              {showFeedback && isSelected && !isRightOption && (
                                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {showFeedback && (
                        <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
                          <span
                            className={`font-semibold ${
                              isAnswered
                                ? isCorrect
                                  ? 'text-emerald-700'
                                  : 'text-rose-700'
                                : 'text-slate-900'
                            }`}
                          >
                            {isAnswered
                              ? isCorrect
                                ? 'إجابة صحيحة · '
                                : `إجابة خاطئة (الصواب: ${arabicOptionLetters[q.correctIndex]}) · `
                              : `الإجابة الصحيحة (${arabicOptionLetters[q.correctIndex]}): `}
                          </span>
                          {q.explanation}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: DEFINITIONS */}
          {activeTab === 'definitions' && (
            <div className="mt-8">
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={defSearch}
                    onChange={(e) => setDefSearch(e.target.value)}
                    placeholder="ابحث في تعاريف هذه المحاضرة..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setHideDefinitions((prev) => !prev);
                    setRevealedDefIds({});
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                >
                  {hideDefinitions ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>إظهار كل التعاريف</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>وضع البطاقات (إخفاء للحفظ)</span>
                    </>
                  )}
                </button>
              </div>

              {filteredDefs.length === 0 ? (
                <div className="mt-6 rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                  لا توجد تعاريف مطابقة لعبارة البحث.
                </div>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {filteredDefs.map((def) => {
                    const mastered = Boolean(progress.masteredDefinitions[def.id]);
                    const isHidden = hideDefinitions && !revealedDefIds[def.id];
                    return (
                      <article
                        key={def.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-base font-bold text-slate-900">
                              {def.term}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onToggleMastered(def.id)}
                              className={`shrink-0 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                                mastered
                                  ? 'text-emerald-700'
                                  : 'text-slate-400 hover:text-slate-700'
                              }`}
                            >
                              {mastered ? 'تم الحفظ ✓' : 'تحديد كمحفوظ'}
                            </button>
                          </div>

                          {def.englishTerm && (
                            <p
                              dir="ltr"
                              className="mt-1 text-right font-mono text-xs text-slate-500"
                            >
                              {def.englishTerm}
                            </p>
                          )}

                          {isHidden ? (
                            <button
                              type="button"
                              onClick={() => handleToggleSingleDef(def.id)}
                              className="mt-4 w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm font-medium text-blue-700 hover:border-blue-400 hover:bg-blue-50/40 cursor-pointer"
                            >
                              اضغط لإظهار التعريف
                            </button>
                          ) : (
                            <p className="mt-3 text-sm leading-relaxed text-slate-700">
                              {def.definition}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: COMPARISONS */}
          {activeTab === 'comparisons' && (
            <div className="mt-8 space-y-8">
              {lecture.comparisons.map((cmp) => (
                <section
                  key={cmp.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="border-b border-slate-200 px-6 py-4">
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {cmp.title}
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[540px] border-collapse text-right text-sm">
                      <thead>
                        <tr className="bg-slate-50">
                          {cmp.headers.map((header, hIdx) => (
                            <th
                              key={hIdx}
                              className="border-b border-slate-200 px-5 py-3.5 font-display text-sm font-bold text-slate-900"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cmp.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50/60">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-5 py-3.5 leading-relaxed ${
                                  cIdx === 0
                                    ? 'font-semibold text-slate-900'
                                    : 'text-slate-700'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Next / Previous Lecture Navigation */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
            {prevLecture ? (
              <button
                type="button"
                onClick={() => onSelectLecture(prevLecture.id, 'summary')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
                <span>السابقة: {prevLecture.shortTitle}</span>
              </button>
            ) : (
              <span />
            )}

            {nextLecture && (
              <button
                type="button"
                onClick={() => onSelectLecture(nextLecture.id, 'summary')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer"
              >
                <span>التالية: {nextLecture.shortTitle}</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
