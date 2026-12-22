import React from 'react';
import { AppView } from '../types/course';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onResetProgress: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onResetProgress }) => {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-display text-base font-bold text-slate-900">
            التأمين وإدارة المخاطر
          </p>
          <p className="mt-1 text-sm text-slate-500">
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600">
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="hover:text-blue-700 transition-colors cursor-pointer"
          >
            المحاضرات
          </button>
          <button
            type="button"
            onClick={() => onNavigate('bank')}
            className="hover:text-blue-700 transition-colors cursor-pointer"
          >
            بنك الأسئلة
          </button>
          <button
            type="button"
            onClick={() => onNavigate('glossary')}
            className="hover:text-blue-700 transition-colors cursor-pointer"
          >
            التعاريف
          </button>
          <button
            type="button"
            onClick={() => onNavigate('comparisons')}
            className="hover:text-blue-700 transition-colors cursor-pointer"
          >
            المقارنات
          </button>
          <button
            type="button"
            onClick={() => {
              onResetProgress();
            }}
            className="text-slate-500 hover:text-rose-700 transition-colors cursor-pointer"
          >
            مسح التقدم المحفوظ
          </button>
        </div>
      </div>
    </footer>
  );
};
