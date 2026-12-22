import React, { useMemo, useState } from 'react';
import { lectures } from '../data';

export const ComparisonsView: React.FC = () => {
  const [lectureFilter, setLectureFilter] = useState<number>(0);

  const tables = useMemo(() => {
    return lectures.flatMap((lecture) =>
      lecture.comparisons.map((cmp) => ({
        ...cmp,
        lectureId: lecture.id,
        lectureLabel: lecture.numberLabel,
        lectureShortTitle: lecture.shortTitle,
      }))
    );
  }, []);

  const filtered = useMemo(() => {
    if (lectureFilter === 0) return tables;
    return tables.filter((t) => t.lectureId === lectureFilter);
  }, [tables, lectureFilter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            دليل المقارنات الشامل
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base tabular-nums">
            جميع جداول المقارنة المهمة للامتحان من المحاضرات العشر ({tables.length} جدول مقارنة).
          </p>
        </div>

        <select
          value={lectureFilter}
          onChange={(e) => setLectureFilter(Number(e.target.value))}
          aria-label="تصفية المقارنات حسب المحاضرة"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
        >
          <option value={0}>جميع المحاضرات</option>
          {lectures.map((l) => (
            <option key={l.id} value={l.id}>
              {l.id}. {l.shortTitle}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-8 space-y-8">
        {filtered.map((cmp) => (
          <section
            key={cmp.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <div className="border-b border-slate-200 px-6 py-4">
              <p className="text-xs font-medium text-blue-700">
                {cmp.lectureLabel} · {cmp.lectureShortTitle}
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                {cmp.title}
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-right text-sm">
                <thead>
                  <tr className="bg-slate-50">
                    {cmp.headers.map((header, idx) => (
                      <th
                        key={idx}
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
    </div>
  );
};
