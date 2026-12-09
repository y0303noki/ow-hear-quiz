"use client";

import { useState } from "react";
import StartScreen from "./components/StartScreen";
import QuestionScreen from "./components/QuestionScreen";
import ResultScreen from "./components/ResultScreen";
import { Answer } from "./lib/types";

export default function Home() {
  const [screen, setScreen] = useState<"start" | "question" | "result">("start");
  const [answers, setAnswers] = useState<Answer[]>([]);

  const handleStart = () => {
    setScreen("question");
    setAnswers([]);
  };

  const handleComplete = (finalAnswers: Answer[]) => {
    setAnswers(finalAnswers);
    setScreen("result");
  };

  const handleRestart = () => {
    setScreen("start");
    setAnswers([]);
  };

  return (
    <main className="min-h-screen">
      {screen === "start" && <StartScreen onStart={handleStart} />}
      {screen === "question" && <QuestionScreen onComplete={handleComplete} />}
      {screen === "result" && <ResultScreen answers={answers} onRestart={handleRestart} />}
    </main>
  );
}
