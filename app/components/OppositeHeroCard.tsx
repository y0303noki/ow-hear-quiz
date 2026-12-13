import { ScoredHero } from "../lib/types";
import RoleEmblem from "./RoleEmblem";

interface OppositeHeroCardProps {
  hero: ScoredHero;
  rank: number;
}

const roleTheme = {
  tank: {
    accent: "bg-blue-500/60",
    text: "text-blue-300/90",
    pill: "bg-blue-500/10 text-blue-200/80 border-blue-500/30",
    border: "border-slate-600/70",
  },
  damage: {
    accent: "bg-red-500/60",
    text: "text-red-300/90",
    pill: "bg-red-500/10 text-red-200/80 border-red-500/30",
    border: "border-slate-600/70",
  },
  support: {
    accent: "bg-emerald-500/60",
    text: "text-emerald-300/90",
    pill: "bg-emerald-500/10 text-emerald-200/80 border-emerald-500/30",
    border: "border-slate-600/70",
  },
} as const;

function getTheme(role: string) {
  return roleTheme[role as keyof typeof roleTheme] || roleTheme.damage;
}

export default function OppositeHeroCard({ hero, rank }: OppositeHeroCardProps) {
  const theme = getTheme(hero.role);
  const reason = hero.reasons[0];

  return (
    <article
      className={`relative overflow-hidden rounded-lg border ${theme.border} bg-gradient-to-br from-slate-950 via-slate-900/90 to-[#0a0f1a]`}
    >
      {/* Cool muted frame sheen */}
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(148,163,184,0.08)_0%,transparent_40%,transparent_60%,rgba(100,116,139,0.06)_100%)]"
        aria-hidden="true"
      />

      {/* Left role accent */}
      <div
        className={`absolute inset-y-0 left-0 w-1 ${theme.accent}`}
        aria-hidden="true"
      />

      {/* Watermark */}
      <div
        className={`pointer-events-none absolute -right-1 top-1 ${theme.text} opacity-[0.08]`}
        aria-hidden="true"
      >
        <RoleEmblem role={hero.role} variant="watermark" className="h-16 w-16" />
      </div>

      <div className="relative flex items-start gap-3 p-4 pl-5">
        {/* Rank + 真逆 badge stack */}
        <div className="flex shrink-0 flex-col items-center gap-1.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-slate-600/80 bg-slate-950/80">
            <span className="text-lg font-black tracking-tight text-slate-300">
              #{rank}
            </span>
          </div>
          <span className="rounded border border-slate-500/40 bg-slate-800/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
            真逆
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-slate-100">{hero.name_ja}</h3>
              <span
                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-semibold ${theme.pill}`}
              >
                <RoleEmblem role={hero.role} className="h-3 w-3" />
                {hero.role_ja}
              </span>
            </div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {hero.name_en}
            </p>
          </div>

          {reason && (
            <p className="text-sm leading-snug text-slate-400">{reason}</p>
          )}

          {hero.officialUrl && (
            <a
              href={hero.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-slate-600/70 px-2.5 py-1 text-xs font-semibold text-slate-300 transition-colors hover:border-slate-400 hover:bg-slate-800/60 hover:text-white"
            >
              公式ページで見る
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
