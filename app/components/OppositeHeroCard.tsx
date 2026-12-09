import { ScoredHero } from "../lib/types";
import HeroImage from "./HeroImage";
import Link from "next/link";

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
    <div className={`rounded-lg border p-3 ${roleColor}`}>
      <div className="flex items-center gap-3">
        {/* Hero image (smaller) */}
        <div className="flex-shrink-0">
          <HeroImage heroId={hero.id} heroName={hero.name_ja} role={hero.role} size="small" />
        </div>

        {/* Hero info and reason */}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-baseline gap-2">
            <Link href={`/hero/${hero.id}`} className="hover:opacity-80 transition-opacity">
              <h3 className="text-base font-bold">{hero.name_ja}</h3>
            </Link>
            <p className={`text-xs ${roleTextColor} font-semibold`}>{hero.role_ja}</p>
          </div>
          
          {/* Opposite reason */}
          {hero.reasons.length > 0 && (
            <p className="text-xs text-gray-400 leading-snug">
              {hero.reasons[0]}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
