import quizData from "@/data/quiz-data.json";
import { Hero } from "../lib/types";
import Link from "next/link";
import HeroImage from "../components/HeroImage";

const data = quizData as any;
const heroes = data.heroes as Hero[];

const roleOrder = ["tank", "damage", "support"];
const roleLabels: { [key: string]: string } = {
  tank: "タンク",
  damage: "ダメージ",
  support: "サポート",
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
                  <Link
                    key={hero.id}
                    href={`/hero/${hero.id}`}
                    className="flex flex-col items-center space-y-2 p-3 rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    <HeroImage
                      heroId={hero.id}
                      heroName={hero.name_ja}
                      role={hero.role}
                      size="medium"
                    />
                    <div className="text-center">
                      <p className="font-bold">{hero.name_ja}</p>
                      <p className="text-xs text-gray-400">{hero.name_en}</p>
                    </div>
                  </Link>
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
          非公式ファンメイド診断です。イラストは非公式のファンアートです。
        </footer>
      </div>
    </div>
  );
}
