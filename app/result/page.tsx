"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import type { Metadata } from "next";
import ResultScreen from "../components/ResultScreen";
import { decodeAnswers } from "../lib/shareUtils";
import { scoreQuizWithBottom } from "../lib/scorer";
import { QuizResult } from "../lib/types";

function SharedResultContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [isSharedResult, setIsSharedResult] = useState(false);

  useEffect(() => {
    const encoded = searchParams.get("a");
    if (!encoded) {
      router.push("/");
      return;
    }

    const answers = decodeAnswers(encoded);
    if (!answers) {
      router.push("/");
      return;
    }

    const quizResult = scoreQuizWithBottom(answers);
    setResult(quizResult);
    setIsSharedResult(true);
  }, [searchParams, router]);

  if (!result) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-950 flex items-center justify-center">
        <div className="text-white">読み込み中...</div>
      </div>
    );
  }

  return (
    <ResultScreen
      result={result}
      onRestart={() => router.push("/")}
      isSharedResult={isSharedResult}
    />
  );
}

export default function SharedResultPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-950 flex items-center justify-center">
          <div className="text-white">読み込み中...</div>
        </div>
      }
    >
      <SharedResultContent />
    </Suspense>
  );
}
