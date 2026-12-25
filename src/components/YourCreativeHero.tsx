"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import { BrandMark } from "./BrandMark";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const HeroRibbon3D = dynamic(
  () => import("./HeroRibbon3D").then((m) => m.HeroRibbon3D),
  { ssr: false }
);

const CLIENT_PILLS = [
  { label: "Northstar Supply", bg: "#622C14", color: "#FFFFFF", rotate: -5, top: "6%", left: "54%" },
  { label: "Veridian Commerce", bg: "#FFFFFF", color: "#242222", rotate: 7, top: "24%", left: "12%" },
  { label: "Meridian Advisory", bg: "#DA7E57", color: "#FFFFFF", rotate: 10, top: "48%", left: "62%" },
  { label: "Kestrel DevTools", bg: "#242222", color: "#FFFFFF", rotate: -6, top: "66%", left: "24%" },
  { label: "Apex Distributors", bg: "#D0D9D8", color: "#242222", rotate: 5, top: "78%", left: "58%" },
];

export function YourCreativeHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const ourWorkRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<"studio" | "work">("studio");
  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useGSAP(
    () => {
      // Animate "OUR WORK" letters & floating client pills on scroll (exact yourcreative.com.au feel)
      const letters = gsap.utils.toArray<HTMLElement>(".yc-letter");
      letters.forEach((el, i) => {
        gsap.fromTo(
          el,
          {
            y: 80 + (i % 4) * 45,
            rotate: i % 2 === 0 ? 5 : -4,
            scale: 1.28,
            opacity: 0.25,
          },
          {
            y: 0,
            rotate: 0,
            scale: 1,
            opacity: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ourWorkRef.current,
              start: "top 88%",
              end: "top 25%",
              scrub: 0.8,
            },
          }
        );
      });

      const pills = gsap.utils.toArray<HTMLElement>(".yc-pill");
      pills.forEach((pill, i) => {
        gsap.fromTo(
          pill,
          { y: 120 + i * 35, opacity: 0 },
          {
            y: -20 - i * 10,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ourWorkRef.current,
              start: "top 85%",
              end: "bottom 20%",
              scrub: 1,
            },
          }
        );
      });
    },
    { scope: containerRef }
  );

  const handleCardMouseMove = (e: React.MouseEvent, card: "studio" | "work") => {
    setHoveredCard(card);
    setCursorVisible(true);
    setCursorPos({ x: e.clientX, y: e.clientY });
  };

  return (
    <div ref={containerRef} className="relative w-full bg-[#F8F7F5] text-[#242222]">
      {/* Fixed-feel subtle 8-column vertical hairline dividers (col 3 & col 6, exact yourcreative.com.au) */}
      <div
        className="pointer-events-none absolute inset-0 z-0 mx-auto grid grid-cols-8 gap-[20px] px-[20px] md:px-[30px]"
        aria-hidden="true"
      >
        <div className="col-span-3 border-r border-[#E8E8E6]" />
        <div className="col-span-2" />
        <div className="col-span-3 border-l border-[#E8E8E6]" />
      </div>

      {/* BLOCK 1: Full-Viewport Hero (100svh) */}
      <section className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden px-[20px] py-[20px] md:px-[35px]">
        {/* Full-bleed undulating 3D ribbon canvas */}
        <HeroRibbon3D />

        {/* Giant Full-Width Edge-to-Edge Wordmark at Top */}
        <div
          className="relative z-[2] pt-[44px] transition-all duration-1000 md:pt-[8px]"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(20px)",
          }}
        >
          <div className="flex items-center justify-between gap-[16px]">
            <div className="flex w-full items-center gap-[16px] md:gap-[24px]">
              <BrandMark className="h-[52px] w-[52px] shrink-0 sm:h-[76px] sm:w-[76px] md:h-[118px] md:w-[118px]" />
              <div className="select-none font-extrabold leading-[0.88] tracking-[-0.045em] text-[#242222] text-[clamp(3.6rem,13.2vw,11.5rem)]">
                Zinicon
                <sup className="ml-[2px] align-super text-[0.22em] font-semibold tracking-normal text-[#622C14]">
                  TM
                </sup>
              </div>
            </div>
          </div>
        </div>

        {/* Centered Hero Subcopy (lifted cleanly above concentric menu with subtle frosted legibility backing) */}
        <div
          className="relative z-[2] mx-auto mb-[155px] max-w-[760px] rounded-[20px] bg-[#F8F7F5]/75 px-[24px] py-[14px] text-center backdrop-blur-[4px] transition-all duration-1000 md:mb-[185px]"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(22px)",
            transitionDelay: "350ms",
          }}
        >
          <h1 className="text-[24px] font-normal leading-[1.15] tracking-[-0.015em] text-[#242222] sm:text-[32px]">
            An independent digital agency building websites, custom software &amp; AI automation.
            We solve the complicated.
          </h1>
        </div>
      </section>

      {/* BLOCK 2: Dual Interactive Expanding Cards (overlapping bottom of Hero by 100px) */}
      <section
        className="relative z-[2] -mt-[100px] px-[20px] pt-[100px] pb-[60px] md:px-[30px]"
        onMouseLeave={() => setCursorVisible(false)}
      >
        {/* Soft top fade mask blending out the bottom of the 3D Hero ribbon */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[260px]"
          style={{
            background:
              "linear-gradient(to bottom, transparent 0%, rgba(248, 247, 245, 0.92) 42%, #F8F7F5 100%)",
          }}
          aria-hidden="true"
        />

        {/* Desktop 8-col × 3-row interactive swap grid (stacks cleanly on mobile) */}
        <div className="relative z-[2] grid grid-cols-1 gap-[20px] md:h-[580px] md:grid-cols-8 md:grid-rows-[0.22fr_0.56fr_0.22fr]">
          {/* Left Card: STUDIO (/about) */}
          <Link
            href="/about"
            onMouseEnter={() => setHoveredCard("studio")}
            onMouseMove={(e) => handleCardMouseMove(e, "studio")}
            className={`group relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-[15px] bg-[#242222] p-[25px] text-white transition-all duration-500 ease-out md:min-h-0 md:p-[35px] ${
              hoveredCard === "studio"
                ? "md:col-start-1 md:col-end-6 md:row-start-1 md:row-end-4"
                : "md:col-start-1 md:col-end-4 md:row-start-2 md:row-end-3"
            }`}
          >
            <div
              className="pointer-events-none absolute -right-16 -bottom-16 h-[280px] w-[280px] rounded-full bg-[#622C14] opacity-75 transition-transform duration-500 group-hover:scale-110"
              aria-hidden="true"
            />
            <div className="relative z-[1] flex items-center justify-between text-[14px] font-semibold uppercase tracking-[0.06em] text-white/75">
              <span>Studio · 01</span>
              <span>100% Ownership</span>
            </div>

            <div className="relative z-[1] max-w-[460px]">
              <p className="text-[26px] font-bold leading-[1.08] tracking-[-0.02em] text-white md:text-[38px]">
                Websites, custom software &amp; guardrailed AI built under one roof
              </p>
              <p className="mt-[10px] text-[15px] text-white/75">
                Inspect how Zinicon engineers connected growth systems with zero vendor lock-in.
              </p>
            </div>
          </Link>

          {/* Right Card: WORK (/work) */}
          <Link
            href="/work"
            onMouseEnter={() => setHoveredCard("work")}
            onMouseMove={(e) => handleCardMouseMove(e, "work")}
            className={`group relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-[15px] bg-[#622C14] p-[25px] text-white transition-all duration-500 ease-out md:min-h-0 md:p-[35px] ${
              hoveredCard === "work"
                ? "md:col-start-4 md:col-end-9 md:row-start-1 md:row-end-4"
                : "md:col-start-6 md:col-end-9 md:row-start-2 md:row-end-3"
            }`}
          >
            <div
              className="pointer-events-none absolute -left-14 -top-14 h-[220px] w-[220px] rounded-full border-[26px] border-white/15 transition-transform duration-500 group-hover:scale-110"
              aria-hidden="true"
            />
            <div className="relative z-[1] flex items-center justify-between text-[14px] font-semibold uppercase tracking-[0.06em] text-white/80">
              <span>Work · 02</span>
              <span>2026 Reel</span>
            </div>

            <div className="relative z-[1] max-w-[460px]">
              <p className="text-[26px] font-bold leading-[1.08] tracking-[-0.02em] text-white md:text-[38px]">
                42-second AI lead triage, 0.7s web speed &amp; unified ops portals
              </p>
              <p className="mt-[10px] text-[15px] text-white/80">
                Explore 8 verified production architectures and measurable outcomes.
              </p>
            </div>
          </Link>
        </div>

        {/* Floating Custom Cursor Pill + Circle (exact yourcreative.com.au STUDIO / WORK → cursor) */}
        <div
          className={`pointer-events-none fixed left-0 top-0 z-50 hidden items-center gap-[6px] transition-opacity duration-200 md:flex ${
            cursorVisible ? "opacity-100" : "opacity-0"
          }`}
          style={{
            transform: `translate3d(${cursorPos.x + 16}px, ${cursorPos.y - 20}px, 0)`,
          }}
          aria-hidden="true"
        >
          <span className="flex h-[40px] min-w-[96px] items-center justify-center rounded-[20px] bg-white px-[16px] text-[14px] font-semibold uppercase tracking-[0.4px] text-[#242222] shadow-[0_2px_8px_rgba(0,0,0,0.2)]">
            {hoveredCard === "studio" ? "STUDIO" : "WORK"}
          </span>
          <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-[#622C14] text-white shadow-[0_2px_8px_rgba(0,0,0,0.2)]">
            <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
        </div>
      </section>

      {/* BLOCK 3: "Our Work" Intro Boundary (Cols 6-7 Client Statement + Giant OUR WORK + Floating Pills) */}
      <section
        ref={ourWorkRef}
        className="relative z-[2] overflow-hidden px-[20px] pt-[60px] pb-[80px] md:px-[30px] md:pt-[80px] md:pb-[100px]"
      >
        {/* Cols 6-7 Intro Copy */}
        <div className="grid grid-cols-1 gap-[20px] md:grid-cols-8">
          <div className="md:col-start-6 md:col-end-9">
            <span
              className="mb-[20px] inline-block h-[16px] w-[16px] rounded-full bg-[#622C14]"
              aria-hidden="true"
            />
            <p className="text-[20px] leading-[1.2] text-[#242222] md:text-[22px]">
              <em className="font-extrabold not-italic">Our clients —</em> are ambitious founders,
              scaling teams &amp; global brands making measurable progress.
            </p>
          </div>
        </div>

        {/* Giant Animated "OUR WORK" Display Heading + Floating Client Pills */}
        <div className="relative mt-[60px] min-h-[320px] select-none md:mt-[80px] md:min-h-[460px]">
          <h2
            aria-label="Our Work"
            className="relative z-[2] grid grid-cols-1 font-extrabold uppercase leading-[0.88] tracking-[-0.04em] text-[#242222] text-[clamp(4.5rem,16vw,14.5rem)]"
          >
            <span className="flex flex-wrap">
              {"OUR".split("").map((ch, idx) => (
                <span key={`our-${idx}`} className="yc-letter inline-block">
                  {ch}
                </span>
              ))}
            </span>
            <span className="flex flex-wrap md:justify-end">
              {"WORK".split("").map((ch, idx) => (
                <span key={`work-${idx}`} className="yc-letter inline-block">
                  {ch}
                </span>
              ))}
            </span>
          </h2>

          {/* Floating Rotated Pill Badges (exact yourcreative.com.au pill-badge motion) */}
          <div className="pointer-events-none absolute inset-0 z-[3] hidden md:block" aria-hidden="true">
            {CLIENT_PILLS.map((pill) => (
              <div
                key={pill.label}
                className="yc-pill absolute rounded-[100px] px-[30px] py-[16px] text-[16px] font-bold tracking-[-0.01em] shadow-[0_3px_20px_rgba(0,0,0,0.1)]"
                style={{
                  backgroundColor: pill.bg,
                  color: pill.color,
                  top: pill.top,
                  left: pill.left,
                  transform: `rotate(${pill.rotate}deg)`,
                }}
              >
                {pill.label}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
