import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Search } from 'lucide-react';
import { lectures } from '../data';
import { StudyProgressState } from '../hooks/useStudyProgress';

interface GlossaryViewProps {
  progress: StudyProgressState;
  onToggleMastered: (definitionId: string) => void;
}

export const GlossaryView: React.FC<GlossaryViewProps> = ({
  progress,
  onToggleMastered,
}) => {
  const [lectureFilter, setLectureFilter] = useState<number>(0);
  const [query, setQuery] = useState('');
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const allDefs = useMemo(() => {
    return lectures.flatMap((lecture) =>
      lecture.definitions.map((def) => ({
        ...def,
        lectureId: lecture.id,
        lectureLabel: lecture.numberLabel,
        lectureShortTitle: lecture.shortTitle,
      }))
    );
  }, []);

  const filteredDefs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allDefs.filter((item) => {
      if (lectureFilter !== 0 && item.lectureId !== lectureFilter) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        (item.englishTerm?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [allDefs, lectureFilter, query]);

  const masteredCount = allDefs.filter(
    (d) => progress.masteredDefinitions[d.id]
  ).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-extrabold text-slate-900">
          معجم التعاريف والمصطلحات
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base tabular-nums">
          جميع التعاريف الرسمية المستخرجة من المحاضرات العشر ({allDefs.length} تعريفاً · تم حفظ {masteredCount}).
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن مصطلح بالعربية أو الإنجليزية..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={lectureFilter}
          onChange={(e) => setLectureFilter(Number(e.target.value))}
          aria-label="تصفية التعاريف حسب المحاضرة"
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
        >
          <option value={0}>جميع المحاضرات</option>
          {lectures.map((l) => (
            <option key={l.id} value={l.id}>
              {l.id}. {l.shortTitle}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setFlashcardMode((prev) => !prev);
            setRevealedIds({});
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
        >
          {flashcardMode ? (
            <>
              <Eye className="h-4 w-4" />
              <span>إظهار جميع التعاريف</span>
            </>
          ) : (
            <>
              <EyeOff className="h-4 w-4" />
              <span>وضع البطاقات للحفظ</span>
            </>
          )}
        </button>
      </div>

      {filteredDefs.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          لا توجد مصطلحات مطابقة لبحثك.
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredDefs.map((def) => {
            const mastered = Boolean(progress.masteredDefinitions[def.id]);
            const hidden = flashcardMode && !revealedIds[def.id];
            return (
              <article
                key={def.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {def.lectureLabel} · {def.lectureShortTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleMastered(def.id)}
                      className={`font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        mastered
                          ? 'text-emerald-700'
                          : 'text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      {mastered ? 'تم الحفظ ✓' : 'تحديد كمحفوظ'}
                    </button>
                  </div>

                  <h2 className="mt-2 font-display text-lg font-bold text-slate-900">
                    {def.term}
                  </h2>

                  {def.englishTerm && (
                    <p
                      dir="ltr"
                      className="mt-0.5 text-right font-mono text-xs text-slate-500"
                    >
                      {def.englishTerm}
                    </p>
                  )}

                  {hidden ? (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => ({ ...prev, [def.id]: true }))
                      }
                      className="mt-4 w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm font-medium text-blue-700 hover:border-blue-400 cursor-pointer"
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
  );
};
