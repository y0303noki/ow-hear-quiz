import { ScoredHero } from "../lib/types";

interface HeroCardProps {
  hero: ScoredHero;
  rank: number;
  isTop: boolean;
}

const roleColors = {
  tank: "border-blue-400 bg-blue-500/10",
  damage: "border-red-400 bg-red-500/10",
  support: "border-green-400 bg-green-500/10",
};

const roleTextColors = {
  tank: "text-blue-400",
  damage: "text-red-400",
  support: "text-green-400",
};

const roleBgColors = {
  tank: "bg-blue-500/20",
  damage: "bg-red-500/20",
  support: "bg-green-500/20",
};

export default function HeroCard({ hero, rank, isTop }: HeroCardProps) {
  const roleColor = roleColors[hero.role as keyof typeof roleColors] || roleColors.damage;
  const roleTextColor = roleTextColors[hero.role as keyof typeof roleTextColors] || roleTextColors.damage;
  const roleBgColor = roleBgColors[hero.role as keyof typeof roleBgColors] || roleBgColors.damage;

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

        {/* Hero name card */}
        <div className={`w-full max-w-md rounded-lg ${roleBgColor} border-2 ${roleColor} p-6 text-center space-y-3`}>
          <h2 className={`${isTop ? "text-4xl" : "text-3xl"} font-bold`}>{hero.name_ja}</h2>
          <p className={`${roleTextColor} font-semibold text-lg`}>{hero.role_ja}</p>
          
          {/* Official link */}
          {hero.officialUrl && (
            <a
              href={hero.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-block mt-3 px-6 py-2 rounded-lg border-2 ${roleColor} ${roleTextColor} hover:${roleBgColor} transition-all font-semibold`}
            >
              公式ページで見る →
            </a>
          )}
        </div>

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
