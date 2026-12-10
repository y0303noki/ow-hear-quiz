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

interface RoleGroup {
  roleId: string;
  roleJa: string;
  choices: QuestionChoice[];
}

export default function QuestionScreen({ onComplete }: QuestionScreenProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  // Accordion: undefined = derive from existing answer; null = all collapsed; string = open role
  const [expandedRole, setExpandedRole] = useState<string | null | undefined>(
    undefined
  );

  const questionOrder = ORDER;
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
      setExpandedRole(undefined);
    } else {
      onComplete(newAnswers);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      const prevIndex = currentQuestionIndex - 1;
      setCurrentQuestionIndex(prevIndex);
      // Let Q1 derive open panel from the kept answer; other questions clear accordion
      setExpandedRole(undefined);
    }
  };

  const toggleRole = (roleId: string) => {
    setExpandedRole((current) => {
      const open =
        current === undefined
          ? selectedRoleFromAnswer()
          : current;
      return open === roleId ? null : roleId;
    });
  };

  const selectedRoleFromAnswer = (): string | null => {
    const prev = answers.find((a) => a.questionId === "q1");
    const q1 = questions.find((q: Question) => q.id === "q1");
    const choice = q1?.choices?.find(
      (c: QuestionChoice) => c.id === prev?.choiceId
    );
    return choice?.role ?? null;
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

  const roleGroups: RoleGroup[] = isGroupedByRole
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

  // When landing on Q1 with an existing answer (e.g. after back), expand that role
  const selectedQ1Choice =
    currentQuestionId === "q1" && existingAnswer
      ? options.find((o) => o.id === existingAnswer.choiceId)
      : undefined;
  const effectiveExpandedRole =
    expandedRole === undefined
      ? (selectedQ1Choice?.role ?? null)
      : expandedRole;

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
            {isGroupedByRole
              ? roleGroups.map((group) => {
                  const isOpen = effectiveExpandedRole === group.roleId;
                  const panelId = `q1-role-panel-${group.roleId}`;
                  const hasSelectedInGroup = group.choices.some(
                    (c) => c.id === existingAnswer?.choiceId
                  );

                  return (
                    <div
                      key={group.roleId}
                      className={[
                        "rounded-lg border transition-colors",
                        isOpen
                          ? "border-cyan-400/50 bg-gray-900/40"
                          : hasSelectedInGroup
                            ? "border-cyan-500/30 bg-gray-800"
                            : "border-gray-600/60 bg-gray-800/60",
                      ].join(" ")}
                    >
                      <button
                        type="button"
                        onClick={() => toggleRole(group.roleId)}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        className="w-full flex items-center justify-between gap-3 text-left px-4 py-4 choice-button rounded-lg border-2 border-transparent"
                      >
                        <span className="text-lg font-semibold tracking-wide">
                          {group.roleJa}
                        </span>
                        <span
                          className={[
                            "text-cyan-300/90 text-sm transition-transform duration-200",
                            isOpen ? "rotate-180" : "",
                          ].join(" ")}
                          aria-hidden="true"
                        >
                          ▾
                        </span>
                      </button>

                      <div
                        id={panelId}
                        role="region"
                        aria-label={`${group.roleJa}のタイプ`}
                        hidden={!isOpen}
                        className={
                          isOpen
                            ? "px-3 pb-3 pt-0 space-y-2 border-t border-cyan-400/20"
                            : undefined
                        }
                      >
                        {isOpen &&
                          group.choices.map((option) =>
                            renderChoiceButton(option, {
                              selected: existingAnswer?.choiceId === option.id,
                              nested: true,
                            })
                          )}
                      </div>
                    </div>
                  );
                })
              : options.map((option) =>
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
