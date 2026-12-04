import React from "react";

interface NavyaLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
}

export function NavyaLogo({
  variant = "dark",
  compact = false,
}: NavyaLogoProps) {
  const isLight = variant === "light";

  return (
    <span className="inline-flex items-center gap-2 select-none">
      <img
        src={isLight ? "/images/logo-light.png" : "/images/logo.png"}
        alt="Navya Grand"
        className={`object-contain transition-transform ${
          compact
            ? "h-9 sm:h-11 max-w-[140px] sm:max-w-[170px]"
            : "h-11 sm:h-14 max-w-[180px] sm:max-w-[220px]"
        }`}
      />
    </span>
  );
}
