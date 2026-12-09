import { ScoredHero } from "../lib/types";
import HeroImage from "./HeroImage";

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

export default function OppositeHeroCard({ hero, rank }: OppositeHeroCardProps) {
  const roleColor = roleColors[hero.role as keyof typeof roleColors] || roleColors.damage;
  const roleTextColor = roleTextColors[hero.role as keyof typeof roleTextColors] || roleTextColors.damage;

  return (
    <div className={`rounded-lg border p-4 ${roleColor}`}>
      <div className="flex flex-col items-center space-y-3">
        {/* Hero image */}
        <HeroImage heroId={hero.id} heroName={hero.name_ja} role={hero.role} size="small" />

        {/* Hero name and role */}
        <div className="text-center space-y-1">
          <h3 className="text-lg font-bold">{hero.name_ja}</h3>
          <p className={`text-xs ${roleTextColor} font-semibold`}>{hero.role_ja}</p>
        </div>

        {/* Opposite reason */}
        {hero.reasons.length > 0 && (
          <p className="text-xs text-gray-400 text-center leading-relaxed">
            {hero.reasons[0]}
          </p>
        )}
      </div>
    </div>
  );
}
