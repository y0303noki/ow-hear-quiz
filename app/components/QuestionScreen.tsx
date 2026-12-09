"use client";

import { useState } from "react";
import quizData from "@/data/quiz-data.json";
import { Answer, Question, QuestionChoice } from "../lib/types";
import { ORDER } from "../lib/scorer";

const data = quizData as any;
const questions = data.questions;

interface QuestionScreenProps {
  onComplete: (answers: Answer[]) => void;
}

export default function QuestionScreen({ onComplete }: QuestionScreenProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);

  // Display order: combined Q1, then Q12, ... q2/q3/q8 kept as ID gaps for share URL compatibility
  const questionOrder = ORDER;
  const currentQuestionId = questionOrder[currentQuestionIndex];
  const currentQuestion = questions.find(
    (q: Question) => q.id === currentQuestionId
  );

  const handleAnswer = (choiceId: string, choiceLabel: string) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    const newAnswers = [
      ...answers,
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
      setAnswers(answers.slice(0, -1));
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  if (!currentQuestion) {
    return <div>Loading...</div>;
  }

  const options: QuestionChoice[] = currentQuestion.choices || [];
  const progress =
    ((currentQuestionIndex + 1) / questionOrder.length) * 100;

  const isGroupedByRole =
    currentQuestionId === "q1" &&
    options.some((o) => o.role) &&
    Array.isArray(currentQuestion.role_order);

  const roleGroups = isGroupedByRole
    ? (currentQuestion.role_order as string[])
        .map((roleId) => ({
          roleId,
          roleJa:
            currentQuestion.role_ja?.[roleId] ||
            options.find((o) => o.role === roleId)?.role_ja ||
            roleId,
          choices: options.filter((o) => o.role === roleId),
        }))
        .filter((g) => g.choices.length > 0)
    : [];

  const renderChoiceButton = (option: QuestionChoice) => (
    <button
      key={option.id}
      onClick={() => handleAnswer(option.id, option.label)}
      className="w-full text-left p-4 bg-gray-700 rounded-lg transition-all border-2 border-transparent choice-button"
    >
      <span className="text-base sm:text-lg leading-snug break-words">
        {option.label}
      </span>
    </button>
  );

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
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="bg-gray-800 rounded-lg p-6 md:p-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">
            {currentQuestion.text}
          </h2>

          <div key={currentQuestionId} className="space-y-5">
            {isGroupedByRole
              ? roleGroups.map((group) => (
                  <div key={group.roleId} className="space-y-2">
                    <h3 className="text-sm font-semibold text-gray-400 tracking-wide pt-1">
                      {group.roleJa}
                    </h3>
                    <div className="space-y-2">{group.choices.map(renderChoiceButton)}</div>
                  </div>
                ))
              : options.map(renderChoiceButton)}
          </div>
        </div>

        {/* Back button */}
        {currentQuestionIndex > 0 && (
          <button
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
