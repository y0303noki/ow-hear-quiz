"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ResultScreen from "@/app/components/ResultScreen";
import { decodeAnswers } from "@/app/lib/shareUtils";
import { scoreQuizWithBottom } from "@/app/lib/scorer";
import { QuizResult } from "@/app/lib/types";

export default function SharedResultClient({ code }: { code: string }) {
  const router = useRouter();
  const [result, setResult] = useState<QuizResult | null>(null);

  useEffect(() => {
    const answers = decodeAnswers(decodeURIComponent(code));
    if (!answers) {
      router.push("/");
      return;
    }

    const quizResult = scoreQuizWithBottom(answers);
    setResult(quizResult);
  }, [code, router]);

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
      isSharedResult={true}
    />
  );
}
