"use client";

import React, { useEffect, useState } from "react";
import { BrandMark } from "./BrandMark";

const SLIDES = [
  {
    index: "01",
    discipline: "websites",
    headline: "sub-second conversion engines built for google & ai search",
    bg: "#141414",
    accent: "#622C14",
    text: "#FFFFFF",
  },
  {
    index: "02",
    discipline: "custom software",
    headline: "internal portals, databases & apis with 100% client ownership",
    bg: "#622C14",
    accent: "#FFFFFF",
    text: "#FFFFFF",
  },
  {
    index: "03",
    discipline: "ai automation",
    headline: "guardrailed n8n & llm workflows with human approval gates",
    bg: "#231F20",
    accent: "#622C14",
    text: "#FFFFFF",
  },
];

/**
 * Full-bleed editorial showreel canvas matching thonik.nl's rounded-lg (11px) hero media frame.
 * Kinetic Dutch-modernist typography & geometric Zinicon brand motion in Black, Brown (#622C14), and White.
 */
export function HeroShowcase() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);

  const slide = SLIDES[active];

  return (
    <div
      className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-[11px] p-[22px] transition-colors duration-500 md:aspect-[16/9] md:p-[55px]"
      style={{
        backgroundColor: slide.bg,
        color: slide.text,
      }}
    >
      {/* Top row: Brand mark + live discipline switcher */}
      <div className="relative z-10 flex items-center justify-between gap-[16px]">
        <div className="inline-flex items-center gap-[11px]">
          <span className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-full bg-white p-[2px]">
            <BrandMark className="h-full w-full" />
          </span>
          <span className="text-[16px] font-bold lowercase tracking-wide text-white/90">
            zinicon studio · {slide.index}
          </span>
        </div>

        <div className="flex items-center gap-[6px]">
          {SLIDES.map((s, idx) => (
            <button
              key={s.index}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Show ${s.discipline} showcase`}
              className="h-[11px] rounded-full transition-all duration-150"
              style={{
                width: active === idx ? "33px" : "11px",
                backgroundColor: active === idx ? "#FFFFFF" : "rgba(255,255,255,0.35)",
              }}
            />
          ))}
        </div>
      </div>

      {/* Geometric Zinicon brand motif in background */}
      <div
        className="pointer-events-none absolute -right-[60px] top-1/2 h-[340px] w-[340px] -translate-y-1/2 rounded-full opacity-25 md:h-[520px] md:w-[520px]"
        style={{
          border: `38px solid ${slide.accent}`,
        }}
        aria-hidden="true"
      />

      {/* Center giant editorial statement */}
      <div className="relative z-10 my-auto max-w-[920px] py-[22px]">
        <p className="text-[16px] font-bold lowercase tracking-wide text-white/70 md:text-[22px]">
          {slide.discipline}
        </p>
        <p className="mt-[11px] text-[30px] font-bold leading-[1.06] tracking-[-0.025em] lowercase text-white sm:text-[48px] md:text-[64px]">
          {slide.headline}
        </p>
      </div>

      {/* Bottom discipline bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-[11px] border-t border-white/20 pt-[16px] text-[14px] font-bold lowercase text-white/80 md:text-[16px]">
        <span>websites · custom software · ai automation</span>
        <span>100% client ownership · 30-day warranty</span>
      </div>
    </div>
  );
}
