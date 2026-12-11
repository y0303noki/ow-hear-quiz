import quizData from "@/data/quiz-data.json";
import { Hero } from "../lib/types";
import Link from "next/link";

const data = quizData as any;
const heroes = data.heroes as Hero[];

const roleOrder = ["tank", "damage", "support"];
const roleLabels: { [key: string]: string } = {
  tank: "タンク",
  damage: "ダメージ",
  support: "サポート",
};

const roleColors: { [key: string]: string } = {
  tank: "border-blue-400 bg-blue-500/10",
  damage: "border-red-400 bg-red-500/10",
  support: "border-green-400 bg-green-500/10",
};

const roleTextColors: { [key: string]: string } = {
  tank: "text-blue-400",
  damage: "text-red-400",
  support: "text-green-400",
};

export default function HeroesPage() {
  // Group heroes by role
  const herosByRole = heroes.reduce((acc, hero) => {
    if (!acc[hero.role]) {
      acc[hero.role] = [];
    }
    acc[hero.role].push(hero);
    return acc;
  }, {} as { [key: string]: Hero[] });

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-6xl w-full mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold">
            全ヒーロー一覧
          </h1>
          <p className="text-gray-400">
            気になるヒーローをタップして詳細を見る
          </p>
        </div>

        {/* Heroes by role */}
        {roleOrder.map((role) => {
          const roleHeroes = herosByRole[role] || [];
          if (roleHeroes.length === 0) return null;

          return (
            <div key={role} className="space-y-4">
              <h2 className="text-2xl font-bold text-center md:text-left">
                {roleLabels[role]}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {roleHeroes.map((hero) => (
                  <div
                    key={hero.id}
                    className={`rounded-lg border-2 p-4 ${roleColors[hero.role]} hover:border-opacity-80 transition-all space-y-3`}
                  >
                    <Link href={`/hero/${hero.id}`} className="block space-y-2">
                      <div className="text-center">
                        <p className="font-bold text-lg">{hero.name_ja}</p>
                        <p className="text-xs text-gray-400">{hero.name_en}</p>
                      </div>
                    </Link>
                    {hero.officialUrl && (
                      <a
                        href={hero.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`block text-center text-xs px-2 py-1 rounded border ${roleColors[hero.role]} ${roleTextColors[hero.role]} hover:bg-opacity-20 transition-all`}
                      >
                        公式 →
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Back button */}
        <div className="text-center pt-4">
          <Link
            href="/"
            className="inline-block bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-8 rounded-lg transition-all"
          >
            トップに戻る
          </Link>
        </div>

        {/* Footer */}
        <footer className="text-xs text-gray-500 text-center pt-8">
          非公式ファンメイド診断です。
        </footer>
      </div>
    </div>
  );
}
