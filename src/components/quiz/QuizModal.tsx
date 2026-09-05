import React, { useState, useEffect } from 'react';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Award,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { NodeQuiz, QuizQuestion, QuizResult } from '../../types';
import { useLearning } from '../../context/LearningContext';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  quiz: NodeQuiz;
  roadmapId?: string;
  roadmapTitle?: string;
  nodeTitle?: string;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  isOpen,
  onClose,
  quiz,
  roadmapId,
  roadmapTitle,
  nodeTitle,
}) => {
  const { recordQuizResult } = useLearning();

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [firstAttemptCorrect, setFirstAttemptCorrect] = useState<Record<number, boolean>>({});
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [isReviewMode, setIsReviewMode] = useState<boolean>(false);
  const [finalScore, setFinalScore] = useState<{ correct: number; total: number; percent: number } | null>(null);

  // Reset state when opening a new quiz
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(0);
      setSelectedOption(null);
      setIsSubmitted(false);
      setUserAnswers({});
      setFirstAttemptCorrect({});
      setIsFinished(false);
      setIsReviewMode(false);
      setFinalScore(null);
    }
  }, [isOpen, quiz.quizId]);

  if (!quiz || quiz.questions.length === 0) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title={quiz?.title || 'Quiz'} maxWidth="md">
        <div className="p-6 text-center text-slate-500 text-sm">
          No questions available for this topic yet.
        </div>
      </Modal>
    );
  }

  const currentQuestion: QuizQuestion = quiz.questions[currentIndex];
  const totalQuestions = quiz.questions.length;
  const isLastQuestion = currentIndex === totalQuestions - 1;

  const isCorrect = selectedOption === currentQuestion.correctAnswer;

  const handleCheckAnswer = () => {
    if (selectedOption === null) return;
    setIsSubmitted(true);

    const isFirstTry = firstAttemptCorrect[currentIndex] === undefined;
    if (isFirstTry) {
      setFirstAttemptCorrect((prev) => ({
        ...prev,
        [currentIndex]: isCorrect,
      }));
    }

    setUserAnswers((prev) => ({
      ...prev,
      [currentIndex]: selectedOption,
    }));
  };

  const handleTryAgain = () => {
    setIsSubmitted(false);
    setSelectedOption(null);
  };

  const handleNextQuestion = () => {
    if (isLastQuestion) {
      // Calculate final score
      let correctCount = 0;
      for (let i = 0; i < totalQuestions; i++) {
        // Count as correct if user got it or first attempt was correct
        if (firstAttemptCorrect[i] || userAnswers[i] === quiz.questions[i].correctAnswer) {
          correctCount++;
        }
      }
      const percent = Math.round((correctCount / totalQuestions) * 100);
      setFinalScore({ correct: correctCount, total: totalQuestions, percent });
      setIsFinished(true);

      // Persist to localStorage
      recordQuizResult({
        quizId: quiz.quizId,
        nodeId: quiz.nodeId,
        nodeTitle: nodeTitle || quiz.title,
        roadmapId,
        roadmapTitle,
        score: correctCount,
        totalQuestions,
        userAnswers,
      });
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setUserAnswers({});
    setFirstAttemptCorrect({});
    setIsFinished(false);
    setIsReviewMode(false);
    setFinalScore(null);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isFinished ? 'Quiz Complete' : `Quiz — ${nodeTitle || quiz.title}`}
      maxWidth="lg"
    >
      <div className="space-y-6">
        {/* COMPLETED STATE SCREEN */}
        {isFinished && !isReviewMode ? (
          <div className="text-center py-6 space-y-6 animate-fadeIn">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center shadow-sm">
              <Award className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Self-Assessment Complete
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-2">
                Great job testing your knowledge!
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Active recall practice strengthens long-term memory formation.
              </p>
            </div>

            {/* Score Card */}
            <div className="inline-block p-6 bg-slate-50 rounded-2xl border border-slate-200 min-w-[240px]">
              <div className="text-4xl font-extrabold text-slate-900 font-mono">
                {finalScore?.correct} / {finalScore?.total}
              </div>
              <div className="text-lg font-bold text-emerald-600 font-mono mt-1">
                {finalScore?.percent}%
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Score saved to your learning progress
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsReviewMode(true)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Review Answers
              </button>
              <button
                type="button"
                onClick={handleRestartQuiz}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Quiz</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm"
              >
                Return to Roadmap
              </button>
            </div>
          </div>
        ) : isReviewMode ? (
          /* REVIEW ANSWERS MODE */
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="font-bold text-sm text-slate-900">
                Answer Review ({finalScore?.correct}/{finalScore?.total} Correct)
              </h4>
              <button
                type="button"
                onClick={() => setIsReviewMode(false)}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                Back to Score
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              {quiz.questions.map((q, idx) => {
                const userSelected = userAnswers[idx];
                const isItemCorrect = userSelected === q.correctAnswer;

                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-xl border text-xs space-y-2.5 ${
                      isItemCorrect ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/40 border-rose-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        Question {idx + 1}: {q.question}
                      </span>
                      {isItemCorrect ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-700 font-bold shrink-0">
                          <XCircle className="w-3.5 h-3.5" /> Missed
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5 pt-1">
                      {q.options.map((opt, optIdx) => {
                        const isChosen = userSelected === optIdx;
                        const isRightAnswer = q.correctAnswer === optIdx;

                        return (
                          <div
                            key={optIdx}
                            className={`px-3 py-2 rounded-lg font-mono text-[11px] flex items-center justify-between ${
                              isRightAnswer
                                ? 'bg-emerald-100/90 text-emerald-900 font-semibold border border-emerald-300'
                                : isChosen && !isRightAnswer
                                ? 'bg-rose-100 text-rose-900 border border-rose-300 line-through'
                                : 'bg-white/80 text-slate-600 border border-slate-200/60'
                            }`}
                          >
                            <span>{opt}</span>
                            {isRightAnswer && <span className="text-[10px] uppercase font-bold text-emerald-800">Correct Answer</span>}
                            {isChosen && !isRightAnswer && <span className="text-[10px] uppercase font-bold text-rose-700">Your Answer</span>}
                          </div>
                        );
                      })}
                    </div>

                    {q.explanation && (
                      <p className="text-[11px] text-slate-600 pt-1 leading-relaxed italic">
                        Explanation: {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* ACTIVE QUIZ QUESTION RUNNER */
          <div className="space-y-5 animate-fadeIn">
            {/* Progress Header */}
            <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-100">
              <span className="font-bold text-slate-700">
                Question {currentIndex + 1} of {totalQuestions}
              </span>
              <span className="font-mono text-slate-400">
                {Math.round(((currentIndex + 1) / totalQuestions) * 100)}%
              </span>
            </div>

            {/* Question Text */}
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                {currentQuestion.question}
              </h3>
            </div>

            {/* Radio Options */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOption === idx;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setSelectedOption(idx)}
                    className={`w-full text-left p-3.5 rounded-xl text-xs sm:text-sm font-medium transition-all flex items-center gap-3 border ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100/90 text-slate-800 border-slate-200'
                    } ${isSubmitted ? 'cursor-default opacity-90' : ''}`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'border-white bg-white text-slate-900'
                          : 'border-slate-400 bg-white'
                      }`}
                    >
                      {isSelected && <div className="w-2 h-2 rounded-full bg-slate-900" />}
                    </div>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Submission & Feedback Area */}
            {isSubmitted ? (
              <div
                className={`p-4 rounded-xl border animate-fadeIn space-y-3 ${
                  isCorrect
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm">
                      {isCorrect ? 'Correct!' : 'Not quite.'}
                    </h4>
                    {currentQuestion.explanation && (
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {currentQuestion.explanation}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  {!isCorrect && (
                    <button
                      type="button"
                      onClick={handleTryAgain}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors shadow-xs"
                    >
                      Try Again
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-all shadow-sm"
                  >
                    <span>{isLastQuestion ? 'View Results' : 'Next Question'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-400">
                  Select an answer and check when ready.
                </span>

                <button
                  type="button"
                  disabled={selectedOption === null}
                  onClick={handleCheckAnswer}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-40 transition-all shadow-sm active:scale-98"
                >
                  Check Answer
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
