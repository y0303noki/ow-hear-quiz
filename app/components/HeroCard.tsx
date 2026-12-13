import { ScoredHero } from "../lib/types";
import RoleEmblem from "./RoleEmblem";

interface HeroCardProps {
  hero: ScoredHero;
  rank: number;
  isTop: boolean;
}

const roleTheme = {
  tank: {
    accent: "from-blue-400 via-blue-500 to-blue-600",
    glow: "bg-blue-500/25",
    border: "border-blue-400/50",
    ring: "shadow-[0_0_0_1px_rgba(96,165,250,0.35),0_12px_40px_-12px_rgba(37,99,235,0.55)]",
    text: "text-blue-300",
    pill: "bg-blue-500/15 text-blue-200 border-blue-400/40",
    chip: "bg-blue-500/10 border-blue-400/25 text-blue-100/90",
    sheen: "from-blue-400/15 via-transparent to-transparent",
    button:
      "border-blue-400/50 text-blue-200 hover:bg-blue-500/20 hover:border-blue-300",
  },
  damage: {
    accent: "from-rose-400 via-red-500 to-red-700",
    glow: "bg-red-500/25",
    border: "border-red-400/50",
    ring: "shadow-[0_0_0_1px_rgba(248,113,113,0.35),0_12px_40px_-12px_rgba(220,38,38,0.55)]",
    text: "text-red-300",
    pill: "bg-red-500/15 text-red-200 border-red-400/40",
    chip: "bg-red-500/10 border-red-400/25 text-red-100/90",
    sheen: "from-red-400/15 via-transparent to-transparent",
    button:
      "border-red-400/50 text-red-200 hover:bg-red-500/20 hover:border-red-300",
  },
  support: {
    accent: "from-emerald-400 via-green-500 to-emerald-700",
    glow: "bg-emerald-500/25",
    border: "border-emerald-400/50",
    ring: "shadow-[0_0_0_1px_rgba(52,211,153,0.35),0_12px_40px_-12px_rgba(16,185,129,0.5)]",
    text: "text-emerald-300",
    pill: "bg-emerald-500/15 text-emerald-200 border-emerald-400/40",
    chip: "bg-emerald-500/10 border-emerald-400/25 text-emerald-100/90",
    sheen: "from-emerald-400/15 via-transparent to-transparent",
    button:
      "border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/20 hover:border-emerald-300",
  },
} as const;

function getTheme(role: string) {
  return roleTheme[role as keyof typeof roleTheme] || roleTheme.damage;
}

export default function HeroCard({ hero, rank, isTop }: HeroCardProps) {
  const theme = getTheme(hero.role);
  const reasonLimit = isTop ? 4 : 2;
  const reasons = hero.reasons.slice(0, reasonLimit);

  return (
    <article
      className={`relative overflow-hidden rounded-xl border ${theme.border} ${theme.ring} ${
        isTop ? "p-0" : "p-0"
      } bg-gradient-to-br from-slate-900 via-[#0c1220] to-slate-950`}
    >
      {/* Top accent bar */}
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${theme.accent}`}
        aria-hidden="true"
      />

      {/* Diagonal sheen */}
      <div
        className={`pointer-events-none absolute -inset-x-8 -top-16 h-40 rotate-[-12deg] bg-gradient-to-r ${theme.sheen}`}
        aria-hidden="true"
      />

      {/* Geometric corner lines */}
      <div
        className="pointer-events-none absolute right-0 top-0 h-24 w-24 opacity-30"
        aria-hidden="true"
      >
        <svg viewBox="0 0 96 96" className={`h-full w-full ${theme.text}`}>
          <path
            d="M96 0 L96 48 M96 0 L48 0 M80 16 L96 16 M80 16 L80 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Header banner */}
      <div
        className={`relative ${
          isTop ? "px-6 pt-16 pb-5 md:px-8 md:pt-20 md:pb-6" : "px-5 pt-16 pb-4"
        }`}
      >
        {/* Role-tinted radial glow */}
        <div
          className={`pointer-events-none absolute ${
            isTop ? "-left-8 -top-10 h-48 w-48" : "-left-6 -top-8 h-36 w-36"
          } rounded-full ${theme.glow} blur-3xl`}
          aria-hidden="true"
        />

        {/* Rank typographic watermark (top-left) */}
        <div
          className={`pointer-events-none absolute select-none ${
            isTop ? "left-3 top-2 md:left-5 md:top-3" : "left-2 top-1.5"
          } ${theme.text} ${isTop ? "opacity-[0.18]" : "opacity-[0.16]"}`}
          aria-hidden="true"
        >
          <span
            className={`font-black italic tracking-tighter leading-none ${
              isTop ? "text-7xl md:text-8xl" : "text-5xl"
            }`}
          >
            {String(rank).padStart(2, "0")}
          </span>
        </div>

        {/* Large watermark emblem (top-right) */}
        <div
          className={`pointer-events-none absolute ${
            isTop ? "right-2 top-2 md:right-4 md:top-3" : "right-1 top-2"
          } ${theme.text} opacity-[0.12]`}
          aria-hidden="true"
        >
          <RoleEmblem
            role={hero.role}
            variant="watermark"
            className={isTop ? "h-28 w-28 md:h-36 md:w-36" : "h-20 w-20"}
          />
        </div>

        <div
          className={`relative flex ${
            isTop ? "flex-col items-center text-center" : "items-start"
          }`}
        >
          <div className={`min-w-0 ${isTop ? "w-full space-y-3" : "w-full space-y-2"}`}>
            <div className={isTop ? "space-y-1.5" : "space-y-1"}>
              <h2
                className={`font-bold leading-tight text-white ${
                  isTop ? "text-3xl md:text-5xl" : "text-2xl"
                }`}
              >
                {hero.name_ja}
              </h2>
              <p
                className={`font-semibold uppercase tracking-[0.22em] text-slate-400 ${
                  isTop ? "text-xs md:text-sm" : "text-[10px]"
                }`}
              >
                {hero.name_en}
              </p>
            </div>

            {/* Role pill + emblem badge */}
            <div className={`flex ${isTop ? "justify-center" : "justify-start"}`}>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${theme.pill}`}
              >
                <RoleEmblem role={hero.role} className="h-3.5 w-3.5" />
                {hero.role_ja}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div
        className={`mx-5 h-px bg-gradient-to-r from-transparent via-slate-600/60 to-transparent ${
          isTop ? "md:mx-8" : ""
        }`}
        aria-hidden="true"
      />

      {/* Body */}
      <div className={`space-y-4 ${isTop ? "px-6 py-5 md:px-8 md:py-6" : "px-5 py-4"}`}>
        <p
          className={`leading-relaxed text-slate-300 ${
            isTop ? "text-center text-sm md:text-base" : "text-sm"
          }`}
        >
          {hero.blurb}
        </p>

        {reasons.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              選ばれた理由
            </h3>
            <ul className={`flex flex-col gap-2 ${isTop ? "" : ""}`}>
              {reasons.map((reason, idx) => (
                <li
                  key={idx}
                  className={`rounded-md border px-3 py-2 text-sm leading-snug ${theme.chip}`}
                >
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        )}

        {hero.officialUrl && (
          <div className={isTop ? "pt-1 text-center" : "pt-0.5"}>
            <a
              href={hero.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-md border px-4 py-2 text-sm font-semibold transition-colors ${theme.button}`}
            >
              公式ページで見る
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
