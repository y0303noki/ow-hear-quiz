"use client";

import { useState, useMemo } from "react";
import quizData from "@/data/quiz-data.json";
import { Answer, Question, QuestionChoice } from "../lib/types";
import { POOL_QUESTIONS } from "../lib/scorer";

const data = quizData as any;
const questions = data.questions;

interface QuestionScreenProps {
  onComplete: (answers: Answer[]) => void;
}

// Fisher-Yates shuffle
function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default function QuestionScreen({ onComplete }: QuestionScreenProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);

  // Randomly select 9 questions from the pool on mount (memoized so it doesn't change on re-render)
  const questionOrder = useMemo(() => {
    const selectedPool = shuffleArray(POOL_QUESTIONS).slice(0, 9);
    return ["q1", ...selectedPool]; // q1 always first
  }, []);
  const currentQuestionId = questionOrder[currentQuestionIndex];
  const currentQuestion = questions.find(
    (q: Question) => q.id === currentQuestionId
  );

  const existingAnswer = answers.find((a) => a.questionId === currentQuestionId);

  const handleAnswer = (choiceId: string, choiceLabel: string) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    // Replace answer at this index and drop any later answers
    const newAnswers = [
      ...answers.slice(0, currentQuestionIndex),
      { questionId: currentQuestionId, choiceId, choiceLabel },
    ];
    setAnswers(newAnswers);

    if (currentQuestionIndex < questionOrder.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      onComplete(newAnswers);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      const prevIndex = currentQuestionIndex - 1;
      setCurrentQuestionIndex(prevIndex);
    }
  };

  if (!currentQuestion) {
    return <div>Loading...</div>;
  }

  const options: QuestionChoice[] = currentQuestion.choices || [];
  const progress =
    ((currentQuestionIndex + 1) / questionOrder.length) * 100;

  const renderChoiceButton = (
    option: QuestionChoice,
    opts?: { selected?: boolean; nested?: boolean }
  ) => {
    const selected = opts?.selected ?? false;
    const nested = opts?.nested ?? false;
    return (
      <button
        key={option.id}
        type="button"
        onClick={() => handleAnswer(option.id, option.label)}
        aria-pressed={selected}
        className={[
          "w-full text-left transition-all border-2 choice-button",
          nested ? "p-3.5 rounded-md text-base sm:text-lg" : "p-4 rounded-lg text-base sm:text-lg",
          selected
            ? "bg-gray-700/80 border-cyan-400/80 shadow-[0_0_12px_rgba(34,211,238,0.25)]"
            : "bg-gray-700 border-transparent",
        ].join(" ")}
      >
        <span className="leading-snug break-words">{option.label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col px-4 py-8">
      <div className="max-w-3xl w-full mx-auto space-y-6">
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-400">
            <span>
              質問 {currentQuestionIndex + 1} / {questionOrder.length}
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-cyan-400 to-fuchsia-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="bg-gray-800/90 rounded-lg p-6 md:p-8 border border-gray-700/80">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">
            {currentQuestion.text}
          </h2>

          <div key={currentQuestionId} className="space-y-3">
            {options.map((option) =>
              renderChoiceButton(option, {
                selected: existingAnswer?.choiceId === option.id,
              })
            )}
          </div>
        </div>

        {/* Back button */}
        {currentQuestionIndex > 0 && (
          <button
            type="button"
            onClick={handleBack}
            className="text-gray-400 hover:text-gray-200 transition-colors"
          >
            ← 前の質問に戻る
          </button>
        )}
      </div>
    </div>
  );
}
