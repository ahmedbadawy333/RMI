import React, { useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, RotateCcw } from 'lucide-react';
import { courseTotals, lectures, totalQuestions } from '../data';
import { AppView, LectureTab } from '../types/course';
import { StudyProgressState } from '../hooks/useStudyProgress';

interface HeroOverviewProps {
  progress: StudyProgressState;
  onOpenLecture: (lectureId: number, tab?: LectureTab) => void;
  onNavigate: (view: AppView) => void;
}

const HERO_IMAGE = '/src/assets/images/course_hero_insurance_1797962937214.jpg';

export const HeroOverview: React.FC<HeroOverviewProps> = ({
  progress,
  onOpenLecture,
  onNavigate,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const totalAnswered =
    Object.keys(progress.trueFalseAnswers).length +
    Object.keys(progress.mcqAnswers).length;

  const overallPercent =
    totalQuestions > 0 ? Math.round((totalAnswered / totalQuestions) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Editorial split hero */}
      <section className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 py-2 lg:col-span-7">
          <div>
            <p className="text-sm font-medium text-blue-700">
            مقرر ثالثة نظم 
            </p>
            <h1
              className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem]"
              style={{ textWrap: 'balance' }}
            >
              كتاب التأمين وإدارة المخاطر في عشر محاضرات تفاعلية
            </h1>
            <h2 className="mt-4 max-w-5xl text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              (badawy)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenLecture(progress.lastLectureId, 'summary')}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap cursor-pointer"
            >
              {totalAnswered > 0 ? (
                <>
                  <RotateCcw className="h-4 w-4" />
                  <span>تابع المحاضرة {progress.lastLectureId}</span>
                </>
              ) : (
                <>
                  <BookOpen className="h-4 w-4" />
                  <span>ابدأ المحاضرة الأولى</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('exam')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50/40 whitespace-nowrap cursor-pointer"
            >
              <span>ابدأ اختباراً شاملاً</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 lg:h-full lg:min-h-[300px]">
            {!imgFailed ? (
              <img
                src={HERO_IMAGE}
                alt="رسم توضيحي معماري لمقرر التأمين وإدارة المخاطر"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-800 p-8 text-center text-white">
                <BookOpen className="h-12 w-12 text-blue-200" />
                <p className="mt-4 font-display text-xl font-bold">
                  التأمين وإدارة المخاطر
                </p>
                <p className="mt-1 text-sm text-blue-100/80">10 محاضرات · 89 صفحة</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-width 4-column summary strip */}
      <section className="mt-10 grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-y-0 sm:divide-x sm:divide-x-reverse">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">المحاضرات</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {courseTotals.lectureCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">كاملة حسب فهرس الكتاب</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">صح وخطأ</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {courseTotals.trueFalseCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">سؤالاً مع التعليل</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">اختيار من متعدد</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {courseTotals.mcqCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">بأربعة اختيارات وتفسير</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">التعاريف والمقارنات</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {courseTotals.definitionCount + courseTotals.comparisonCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {courseTotals.definitionCount} تعريفاً · {courseTotals.comparisonCount} مقارنة
          </p>
        </div>
      </section>

      {/* Subtle overall progress bar when student started */}
      {totalAnswered > 0 && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-slate-900">تقدمك في بنك الأسئلة</span>
            <span className="text-slate-600 tabular-nums">
              {totalAnswered} من {totalQuestions} سؤالاً ({overallPercent}%)
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-700 transition-all duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* 10 Lectures Grid */}
      <section className="mt-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              المحاضرات العشر للمقرر
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              اختر أي محاضرة للانتقال إلى الملخص، أو مباشرةً إلى أسئلة الصح والخطأ والاختيارات والتعاريف والمقارنات.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {lectures.map((lecture) => {
            const tfDone = lecture.trueFalse.filter(
              (q) => q.id in progress.trueFalseAnswers
            ).length;
            const mcqDone = lecture.mcq.filter(
              (q) => q.id in progress.mcqAnswers
            ).length;
            const totalLectureQ = lecture.trueFalse.length + lecture.mcq.length;
            const doneLectureQ = tfDone + mcqDone;
            const isComplete = totalLectureQ > 0 && doneLectureQ === totalLectureQ;

            return (
              <article
                key={lecture.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-blue-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span className="font-medium text-blue-700">
                      {lecture.numberLabel} · {lecture.pdfPages}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      {isComplete && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                      )}
                      <span className={isComplete ? 'font-semibold text-emerald-700' : ''}>
                        {doneLectureQ} / {totalLectureQ} محلول
                      </span>
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                    <button
                      type="button"
                      onClick={() => onOpenLecture(lecture.id, 'summary')}
                      className="text-right hover:text-blue-700 transition-colors cursor-pointer"
                    >
                      {lecture.title}
                    </button>
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-2">
                    {lecture.overview}
                  </p>

                  <p className="mt-4 text-xs text-slate-500 tabular-nums">
                    {lecture.trueFalse.length} صح وخطأ · {lecture.mcq.length} اختيار من متعدد · {lecture.definitions.length} تعريفاً · {lecture.comparisons.length} مقارنات
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-600">
                    <button
                      type="button"
                      onClick={() => onOpenLecture(lecture.id, 'trueFalse')}
                      className="hover:text-blue-700 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      صح وخطأ
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLecture(lecture.id, 'mcq')}
                      className="hover:text-blue-700 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      الاختيارات
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLecture(lecture.id, 'definitions')}
                      className="hover:text-blue-700 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      التعاريف
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLecture(lecture.id, 'comparisons')}
                      className="hover:text-blue-700 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      المقارنات
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenLecture(lecture.id, 'summary')}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap cursor-pointer"
                  >
                    <span>فتح المحاضرة</span>
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
