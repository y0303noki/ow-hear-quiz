"use client";

import { useEffect, useState } from "react";
import { Answer, ScoredHero } from "../lib/types";
import { scoreQuiz } from "../lib/scorer";
import HeroCard from "./HeroCard";

interface ResultScreenProps {
  answers: Answer[];
  onRestart: () => void;
}

export default function ResultScreen({ answers, onRestart }: ResultScreenProps) {
  const [results, setResults] = useState<ScoredHero[]>([]);

  useEffect(() => {
    const scored = scoreQuiz(answers, "web");
    setResults(scored);
  }, [answers]);

  if (results.length === 0) {
    return <div className="min-h-screen flex items-center justify-center">計算中...</div>;
  }

  const topHero = results[0];

  return (
    <div className="min-h-screen flex flex-col px-4 py-8">
      <div className="max-w-4xl w-full mx-auto space-y-8">
        {/* Title */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold">診断結果</h1>
          <p className="text-gray-400">あなたにおすすめのヒーロー</p>
        </div>

        {/* Top result */}
        <div className="space-y-4">
          <HeroCard hero={topHero} rank={1} isTop={true} />
        </div>

        {/* 2nd and 3rd */}
        <div className="grid md:grid-cols-2 gap-4">
          {results.slice(1, 3).map((hero) => (
            <HeroCard key={hero.id} hero={hero} rank={hero.rank} isTop={false} />
          ))}
        </div>

        {/* Restart button */}
        <div className="text-center pt-4">
          <button
            onClick={onRestart}
            className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-8 rounded-lg transition-all"
          >
            やり直す
          </button>
        </div>

        {/* Footer */}
        <footer className="text-xs text-gray-500 text-center pt-8">
          非公式ファンメイド診断です。
          <br />
          OverwatchはBlizzard Entertainment、VALORANTはRiot Gamesの商標です。
        </footer>
      </div>
    </div>
  );
}
