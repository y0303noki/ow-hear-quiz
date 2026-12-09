import { ScoredHero } from "../lib/types";
import HeroImage from "./HeroImage";
import Link from "next/link";

interface HeroCardProps {
  hero: ScoredHero;
  rank: number;
  isTop: boolean;
}

const roleColors = {
  tank: "border-blue-500 bg-blue-500/10",
  damage: "border-red-500 bg-red-500/10",
  support: "border-green-500 bg-green-500/10",
};

const roleTextColors = {
  tank: "text-blue-400",
  damage: "text-red-400",
  support: "text-green-400",
};

export default function HeroCard({ hero, rank, isTop }: HeroCardProps) {
  const roleColor = roleColors[hero.role as keyof typeof roleColors] || roleColors.damage;
  const roleTextColor = roleTextColors[hero.role as keyof typeof roleTextColors] || roleTextColors.damage;

  return (
    <div
      className={`rounded-lg border-2 p-6 ${roleColor} ${
        isTop ? "md:p-8" : ""
      }`}
    >
      <div className="flex flex-col items-center space-y-4">
        {/* Rank badge */}
        <div className="flex items-center gap-2">
          <span className={`text-2xl font-bold ${roleTextColor}`}>
            {rank === 1 ? "🥇" : rank === 2 ? "🥈" : "🥉"} {rank}位
          </span>
        </div>

        {/* Hero image */}
        <HeroImage heroId={hero.id} heroName={hero.name_ja} role={hero.role} size={isTop ? "large" : "medium"} />

        {/* Hero name and role */}
        <div className="text-center space-y-1">
          <Link href={`/hero/${hero.id}`} className="hover:opacity-80 transition-opacity">
            <h2 className={`${isTop ? "text-3xl" : "text-2xl"} font-bold`}>{hero.name_ja}</h2>
          </Link>
          <p className={`${roleTextColor} font-semibold`}>{hero.role_ja}</p>
        </div>

        {/* Score (for debugging, can be removed) */}
        {/* <p className="text-sm text-gray-500">スコア: {hero.score}点</p> */}

        {/* Blurb */}
        <p className="text-gray-300 text-sm md:text-base text-center leading-relaxed">{hero.blurb}</p>

        {/* Reasons */}
        {hero.reasons.length > 0 && (
          <div className="w-full space-y-2 pt-2">
            <h3 className="font-semibold text-sm text-gray-400">選ばれた理由:</h3>
            <ul className="space-y-1">
              {hero.reasons.slice(0, isTop ? 4 : 2).map((reason, idx) => (
                <li key={idx} className="text-sm text-gray-300 flex items-start">
                  <span className="mr-2">•</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
