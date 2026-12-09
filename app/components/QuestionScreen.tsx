"use client";

import { useState, useEffect } from "react";
import quizData from "@/data/quiz-data.json";
import { Answer, Question, AgentOption } from "../lib/types";

const data = quizData as any;
const questions = data.questions;

interface QuestionScreenProps {
  onComplete: (answers: Answer[]) => void;
}

export default function QuestionScreen({ onComplete }: QuestionScreenProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);

  // Display order: Q12 3rd (after Q2), Q11 8th (after Q6). Internal IDs kept for share-code compatibility.
  // q3 / q8 removed (IDs kept as gaps for share URL compatibility)
  const questionOrder = ["q1", "q2", "q12", "q4", "q5", "q6", "q11", "q7", "q9", "q10"];
  const currentQuestionId = questionOrder[currentQuestionIndex];
  const currentQuestion = questions.find((q: Question) => q.id === currentQuestionId);

  const getOptions = () => {
    if (!currentQuestion) return [];

    if (currentQuestion.id === "q2") {
      const q1Answer = answers.find((a) => a.questionId === "q1");
      if (!q1Answer || !currentQuestion.branches) return [];
      const branch = currentQuestion.branches[q1Answer.choiceId];
      if (!branch) return [];
      // Use agent_options for web display
      return branch.agent_options.map((opt: AgentOption) => ({
        id: opt.id,
        label: opt.label,
      }));
    }

    return currentQuestion.choices || [];
  };

  const handleAnswer = (choiceId: string, choiceLabel: string) => {
    // Blur the active element to prevent sticky focus on mobile
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    const newAnswers = [...answers, { questionId: currentQuestionId, choiceId, choiceLabel }];
    setAnswers(newAnswers);

    if (currentQuestionIndex < questionOrder.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      onComplete(newAnswers);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      const newAnswers = answers.slice(0, -1);
      setAnswers(newAnswers);
      setCurrentQuestionIndex(currentQuestionIndex - 1);

      // If going back from Q3 to Q2, and Q1 was changed, need to handle that
      // For now, simple back navigation
    }
  };

  useEffect(() => {
    // If on Q2 and Q1 answer changed, reset Q2 answer
    if (currentQuestionId === "q2" && currentQuestionIndex === 1) {
      const hasQ2Answer = answers.find((a) => a.questionId === "q2");
      if (hasQ2Answer) {
        // Q1 was changed after Q2 was answered, reset
        const withoutQ2 = answers.filter((a) => a.questionId !== "q2");
        setAnswers(withoutQ2);
      }
    }
  }, [currentQuestionId, answers, currentQuestionIndex]);

  if (!currentQuestion) {
    return <div>Loading...</div>;
  }

  const options = getOptions();
  const progress = ((currentQuestionIndex + 1) / questionOrder.length) * 100;

  return (
    <div className="min-h-screen flex flex-col px-4 py-8">
      <div className="max-w-3xl w-full mx-auto space-y-6">
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-400">
            <span>質問 {currentQuestionIndex + 1} / {questionOrder.length}</span>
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
          <h2 className="text-2xl md:text-3xl font-bold mb-6">{currentQuestion.text}</h2>

          <div key={currentQuestionId} className="space-y-3">
            {options.map((option: any) => (
              <button
                key={option.id}
                onClick={() => handleAnswer(option.id, option.label)}
                className="w-full text-left p-4 bg-gray-700 rounded-lg transition-all border-2 border-transparent choice-button"
              >
                <span className="text-lg">{option.label}</span>
              </button>
            ))}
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
