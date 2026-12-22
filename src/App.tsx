/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AppView, LectureTab } from './types/course';
import { getLectureById } from './data';
import { useStudyProgress } from './hooks/useStudyProgress';
import { Header } from './components/Header';
import { HeroOverview } from './components/HeroOverview';
import { LectureView } from './components/LectureView';
import { QuestionBankView } from './components/QuestionBankView';
import { GlossaryView } from './components/GlossaryView';
import { ComparisonsView } from './components/ComparisonsView';
import { ExamModeView } from './components/ExamModeView';
import { Footer } from './components/Footer';

export default function App() {
  const {
    progress,
    setTrueFalseAnswer,
    setMcqAnswer,
    toggleMasteredDefinition,
    toggleBookmark,
    setLastLectureId,
    resetLectureQuestions,
    resetAllProgress,
  } = useStudyProgress();

  const [currentView, setCurrentView] = useState<AppView>('overview');
  const [selectedLectureId, setSelectedLectureId] = useState<number>(
    progress.lastLectureId
  );
  const [activeLectureTab, setActiveLectureTab] = useState<LectureTab>('summary');

  const handleOpenLecture = (lectureId: number, tab: LectureTab = 'summary') => {
    setSelectedLectureId(lectureId);
    setActiveLectureTab(tab);
    setLastLectureId(lectureId);
    setCurrentView('lecture');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeLecture = getLectureById(selectedLectureId);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header currentView={currentView} onNavigate={setCurrentView} />

      <div className="flex-1">
        {currentView === 'overview' && (
          <HeroOverview
            progress={progress}
            onOpenLecture={handleOpenLecture}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'lecture' && (
          <LectureView
            lecture={activeLecture}
            activeTab={activeLectureTab}
            progress={progress}
            onSelectTab={setActiveLectureTab}
            onSelectLecture={handleOpenLecture}
            onAnswerTrueFalse={setTrueFalseAnswer}
            onAnswerMcq={setMcqAnswer}
            onToggleMastered={toggleMasteredDefinition}
            onToggleBookmark={toggleBookmark}
            onResetLecture={resetLectureQuestions}
          />
        )}

        {currentView === 'bank' && (
          <QuestionBankView
            progress={progress}
            onAnswerTrueFalse={setTrueFalseAnswer}
            onAnswerMcq={setMcqAnswer}
            onToggleBookmark={toggleBookmark}
          />
        )}

        {currentView === 'glossary' && (
          <GlossaryView
            progress={progress}
            onToggleMastered={toggleMasteredDefinition}
          />
        )}

        {currentView === 'comparisons' && <ComparisonsView />}

        {currentView === 'exam' && <ExamModeView />}
      </div>

      <Footer onNavigate={setCurrentView} onResetProgress={resetAllProgress} />
    </div>
  );
}
