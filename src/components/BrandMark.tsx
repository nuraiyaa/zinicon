import React from "react";

interface BrandMarkProps {
  className?: string;
}

/**
 * Official Zinicon circular emblem (White Z + Charcoal Black #231F20 + Mahogany Brown #622C14).
 * Renders natively on white & light surfaces without any artificial background box.
 */
export function BrandMark({ className = "h-8 w-8" }: BrandMarkProps) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${className}`}>
      <img
        src="/zinicon-mark.png"
        alt="Zinicon logo"
        className="h-full w-full object-contain"
      />
    </span>
  );
}
