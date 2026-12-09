"use client";

import { useState } from "react";

interface HeroImageProps {
  heroId: string;
  heroName: string;
  role: string;
  size: "small" | "medium" | "large";
}

const sizeClasses = {
  small: "w-24 h-24",
  medium: "w-32 h-32",
  large: "w-48 h-48",
};

const roleColors = {
  tank: "bg-blue-500",
  damage: "bg-red-500",
  support: "bg-green-500",
};

export default function HeroImage({ heroId, heroName, role, size }: HeroImageProps) {
  const [imageError, setImageError] = useState(false);
  const imagePath = `/heroes/${heroId}.webp`;
  const initial = heroName.charAt(0);
  const roleColor = roleColors[role as keyof typeof roleColors] || roleColors.damage;

  if (imageError) {
    return (
      <div
        className={`${sizeClasses[size]} ${roleColor} rounded-full flex items-center justify-center text-white font-bold ${
          size === "large" ? "text-6xl" : size === "medium" ? "text-4xl" : "text-2xl"
        }`}
      >
        {initial}
      </div>
    );
  }

  return (
    <div className={`${sizeClasses[size]} rounded-full overflow-hidden bg-gray-700`}>
      <img
        src={imagePath}
        alt={heroName}
        className="w-full h-full object-cover"
        onError={() => setImageError(true)}
      />
    </div>
  );
}
