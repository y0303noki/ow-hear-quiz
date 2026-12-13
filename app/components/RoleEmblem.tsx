type Role = "tank" | "damage" | "support" | string;

interface RoleEmblemProps {
  role: Role;
  className?: string;
  /** Decorative watermark: softer stroke, no fill emphasis */
  variant?: "badge" | "watermark";
}

export default function RoleEmblem({
  role,
  className = "w-5 h-5",
  variant = "badge",
}: RoleEmblemProps) {
  const stroke = variant === "watermark" ? 1.25 : 1.75;
  const common = {
    fill: "none" as const,
    stroke: "currentColor",
    strokeWidth: stroke,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (role === "tank") {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        {/* Shield */}
        <path
          {...common}
          d="M16 3.5 L26 7.5 V15.5 C26 22 21.5 26.5 16 28.5 C10.5 26.5 6 22 6 15.5 V7.5 Z"
        />
        <path {...common} d="M11 15.5 L14.5 19 L21.5 12" />
      </svg>
    );
  }

  if (role === "support") {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        {/* Plus / beacon */}
        <circle {...common} cx="16" cy="16" r="10.5" />
        <path {...common} d="M16 9.5 V22.5 M9.5 16 H22.5" />
        <circle cx="16" cy="16" r="2.25" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // damage (default): crosshair + chevron
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle {...common} cx="16" cy="16" r="7.5" />
      <circle {...common} cx="16" cy="16" r="2.5" />
      <path
        {...common}
        d="M16 3.5 V8.5 M16 23.5 V28.5 M3.5 16 H8.5 M23.5 16 H28.5"
      />
      <path {...common} d="M11 11 L16 6.5 L21 11" />
    </svg>
  );
}
