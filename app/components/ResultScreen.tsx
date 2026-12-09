"use client";

import { useEffect, useState } from "react";
import { Answer, ScoredHero, QuizResult } from "../lib/types";
import { scoreQuizWithBottom } from "../lib/scorer";
import HeroCard from "./HeroCard";
import OppositeHeroCard from "./OppositeHeroCard";

interface ResultScreenProps {
  answers: Answer[];
  onRestart: () => void;
}

export default function ResultScreen({ answers, onRestart }: ResultScreenProps) {
  const [result, setResult] = useState<QuizResult | null>(null);

  useEffect(() => {
    const scored = scoreQuizWithBottom(answers, "web");
    setResult(scored);
  }, [answers]);

  if (!result) {
    return <div className="min-h-screen flex items-center justify-center">計算中...</div>;
  }

  const topHero = result.top3[0];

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
          {result.top3.slice(1, 3).map((hero) => (
            <HeroCard key={hero.id} hero={hero} rank={hero.rank} isTop={false} />
          ))}
        </div>

        {/* Opposite heroes section */}
        <div className="space-y-4 pt-8">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              真逆のヒーロー TOP3
            </h2>
            <p className="text-sm text-gray-400 mt-2">
              あなたのプレイスタイルとは対照的なヒーロー
            </p>
          </div>
          <div className="space-y-3">
            {result.bottom3.map((hero, idx) => (
              <OppositeHeroCard key={hero.id} hero={hero} rank={idx + 1} />
            ))}
          </div>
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
          非公式ファンメイド診断です。イラストは非公式のファンアートです。
          <br />
          OverwatchはBlizzard Entertainment、VALORANTはRiot Gamesの商標です。
        </footer>
      </div>
    </div>
  );
}
