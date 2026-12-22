import { useState, useEffect, useCallback } from 'react';

export interface StudyProgressState {
  trueFalseAnswers: Record<string, boolean>;
  mcqAnswers: Record<string, number>;
  masteredDefinitions: Record<string, boolean>;
  bookmarkedQuestions: Record<string, boolean>;
  lastLectureId: number;
}

const STORAGE_KEY = 'insurance_risk_course_progress_v1';

const defaultState: StudyProgressState = {
  trueFalseAnswers: {},
  mcqAnswers: {},
  masteredDefinitions: {},
  bookmarkedQuestions: {},
  lastLectureId: 1,
};

function readInitialState(): StudyProgressState {
  if (typeof window === 'undefined') return defaultState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<StudyProgressState>;
    return {
      trueFalseAnswers: parsed.trueFalseAnswers ?? {},
      mcqAnswers: parsed.mcqAnswers ?? {},
      masteredDefinitions: parsed.masteredDefinitions ?? {},
      bookmarkedQuestions: parsed.bookmarkedQuestions ?? {},
      lastLectureId:
        typeof parsed.lastLectureId === 'number' &&
        parsed.lastLectureId >= 1 &&
        parsed.lastLectureId <= 10
          ? parsed.lastLectureId
          : 1,
    };
  } catch {
    return defaultState;
  }
}

export function useStudyProgress() {
  const [progress, setProgress] = useState<StudyProgressState>(readInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const setTrueFalseAnswer = useCallback((questionId: string, value: boolean) => {
    setProgress((prev) => ({
      ...prev,
      trueFalseAnswers: {
        ...prev.trueFalseAnswers,
        [questionId]: value,
      },
    }));
  }, []);

  const setMcqAnswer = useCallback((questionId: string, optionIndex: number) => {
    setProgress((prev) => ({
      ...prev,
      mcqAnswers: {
        ...prev.mcqAnswers,
        [questionId]: optionIndex,
      },
    }));
  }, []);

  const toggleMasteredDefinition = useCallback((definitionId: string) => {
    setProgress((prev) => {
      const next = { ...prev.masteredDefinitions };
      if (next[definitionId]) {
        delete next[definitionId];
      } else {
        next[definitionId] = true;
      }
      return { ...prev, masteredDefinitions: next };
    });
  }, []);

  const toggleBookmark = useCallback((questionId: string) => {
    setProgress((prev) => {
      const next = { ...prev.bookmarkedQuestions };
      if (next[questionId]) {
        delete next[questionId];
      } else {
        next[questionId] = true;
      }
      return { ...prev, bookmarkedQuestions: next };
    });
  }, []);

  const setLastLectureId = useCallback((lectureId: number) => {
    setProgress((prev) => ({ ...prev, lastLectureId: lectureId }));
  }, []);

  const resetLectureQuestions = useCallback(
    (tfIds: string[], mcqIds: string[], mode: 'trueFalse' | 'mcq' | 'both') => {
      setProgress((prev) => {
        const nextTf = { ...prev.trueFalseAnswers };
        const nextMcq = { ...prev.mcqAnswers };
        if (mode === 'trueFalse' || mode === 'both') {
          tfIds.forEach((id) => delete nextTf[id]);
        }
        if (mode === 'mcq' || mode === 'both') {
          mcqIds.forEach((id) => delete nextMcq[id]);
        }
        return {
          ...prev,
          trueFalseAnswers: nextTf,
          mcqAnswers: nextMcq,
        };
      });
    },
    []
  );

  const resetAllProgress = useCallback(() => {
    setProgress(defaultState);
  }, []);

  return {
    progress,
    setTrueFalseAnswer,
    setMcqAnswer,
    toggleMasteredDefinition,
    toggleBookmark,
    setLastLectureId,
    resetLectureQuestions,
    resetAllProgress,
  };
}
