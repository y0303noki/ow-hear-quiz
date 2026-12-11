import { ScoredHero } from "../lib/types";

interface OppositeHeroCardProps {
  hero: ScoredHero;
  rank: number;
}

const roleColors = {
  tank: "border-blue-500 bg-blue-500/5",
  damage: "border-red-500 bg-red-500/5",
  support: "border-green-500 bg-green-500/5",
};

const roleTextColors = {
  tank: "text-blue-400",
  damage: "text-red-400",
  support: "text-green-400",
};

const roleBadgeColors = {
  tank: "bg-blue-500/20 border-blue-500",
  damage: "bg-red-500/20 border-red-500",
  support: "bg-green-500/20 border-green-500",
};

export default function OppositeHeroCard({ hero, rank }: OppositeHeroCardProps) {
  const roleColor = roleColors[hero.role as keyof typeof roleColors] || roleColors.damage;
  const roleTextColor = roleTextColors[hero.role as keyof typeof roleTextColors] || roleTextColors.damage;
  const roleBadgeColor = roleBadgeColors[hero.role as keyof typeof roleBadgeColors] || roleBadgeColors.damage;

  return (
    <div className={`rounded-lg border p-4 ${roleColor}`}>
      <div className="flex items-start gap-3">
        {/* Role badge */}
        <div className={`flex-shrink-0 w-16 h-16 rounded-lg border-2 ${roleBadgeColor} flex items-center justify-center`}>
          <span className={`text-2xl font-bold ${roleTextColor}`}>{rank}</span>
        </div>

        {/* Hero info and reason */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="space-y-1">
            <h3 className="text-lg font-bold">{hero.name_ja}</h3>
            <p className={`text-sm ${roleTextColor} font-semibold`}>{hero.role_ja}</p>
          </div>
          
          {/* Opposite reason */}
          {hero.reasons.length > 0 && (
            <p className="text-sm text-gray-400 leading-snug">
              {hero.reasons[0]}
            </p>
          )}

          {/* Official link */}
          {hero.officialUrl && (
            <a
              href={hero.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-block text-xs px-3 py-1 rounded border ${roleColor} ${roleTextColor} hover:bg-opacity-20 transition-all`}
            >
              公式ページで見る →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
