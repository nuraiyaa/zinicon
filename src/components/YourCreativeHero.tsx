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
  { label: "Northstar Supply", bg: "#622C14", color: "#FFFFFF", rotate: -5, top: "4%", left: "58%" },
  { label: "Veridian Commerce", bg: "#FFFFFF", color: "#242222", rotate: 6, top: "28%", left: "6%" },
  { label: "Meridian Advisory", bg: "#DA7E57", color: "#FFFFFF", rotate: 9, top: "42%", left: "74%" },
  { label: "Kestrel DevTools", bg: "#242222", color: "#FFFFFF", rotate: -5, top: "74%", left: "16%" },
  { label: "Apex Distributors", bg: "#D0D9D8", color: "#242222", rotate: 4, top: "84%", left: "56%" },
];

export function YourCreativeHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const ourWorkRef = useRef<HTMLElement>(null);
  const cursorElRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<"studio" | "work">("studio");
  const [cursorVisible, setCursorVisible] = useState(false);

  // Lerped rAF cursor refs (ZERO React re-renders on mousemove -> 144fps silk)
  const cursorTargetRef = useRef({ x: 0, y: 0 });
  const cursorCurrentRef = useRef({ x: 0, y: 0 });
  const cursorActiveRef = useRef(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Silky lerped custom cursor loop
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      if (cursorActiveRef.current && cursorElRef.current) {
        const cur = cursorCurrentRef.current;
        const tgt = cursorTargetRef.current;
        cur.x += (tgt.x - cur.x) * 0.16;
        cur.y += (tgt.y - cur.y) * 0.16;
        cursorElRef.current.style.transform = `translate3d(${(cur.x + 18).toFixed(1)}px, ${(cur.y - 20).toFixed(1)}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useGSAP(
    () => {
      const letters = gsap.utils.toArray<HTMLElement>(".yc-letter");
      letters.forEach((el, i) => {
        gsap.fromTo(
          el,
          {
            y: 72 + (i % 4) * 38,
            rotate: i % 2 === 0 ? 4 : -3.5,
            scale: 1.22,
            opacity: 0.2,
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
              end: "top 22%",
              scrub: 1.2,
            },
          }
        );
      });

      const pills = gsap.utils.toArray<HTMLElement>(".yc-pill");
      pills.forEach((pill, i) => {
        gsap.fromTo(
          pill,
          { y: 110 + i * 28, opacity: 0 },
          {
            y: -16 - i * 8,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ourWorkRef.current,
              start: "top 85%",
              end: "bottom 18%",
              scrub: 1.3,
            },
          }
        );
      });
    },
    { scope: containerRef }
  );

  const handleCardMouseEnter = (e: React.MouseEvent, card: "studio" | "work") => {
    setHoveredCard(card);
    if (!cursorActiveRef.current) {
      cursorCurrentRef.current = { x: e.clientX, y: e.clientY };
    }
    cursorTargetRef.current = { x: e.clientX, y: e.clientY };
    cursorActiveRef.current = true;
    setCursorVisible(true);
  };

  const handleCardMouseMove = (e: React.MouseEvent, card: "studio" | "work") => {
    if (hoveredCard !== card) setHoveredCard(card);
    cursorTargetRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleCardsLeave = () => {
    cursorActiveRef.current = false;
    setCursorVisible(false);
  };

  const studioExpanded = hoveredCard === "studio";

  return (
    <div ref={containerRef} className="relative w-full bg-[#F8F7F5] text-[#242222]">
      {/* Subtle 8-column vertical hairline dividers (col 3 & col 6, exact yourcreative.com.au) */}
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
        <HeroRibbon3D />

        {/* Giant Full-Width Edge-to-Edge Wordmark at Top with TGV at bottom-right baseline */}
        <div
          className="relative z-[2] pt-[46px] transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] md:pt-[14px]"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(24px)",
          }}
        >
          <div className="flex w-full items-end gap-[14px] md:gap-[22px]">
            <BrandMark className="mb-[6px] h-[52px] w-[52px] shrink-0 sm:h-[78px] sm:w-[78px] md:mb-[12px] md:h-[124px] md:w-[124px]" />
            <div className="flex select-none items-baseline font-extrabold italic leading-[0.86] tracking-[-0.045em] text-[#242222] text-[clamp(3.8rem,14.2vw,12.5rem)]">
              <span>Zinicon</span>
              <span className="ml-[6px] not-italic text-[0.14em] font-semibold tracking-[0.04em] text-[#242222] md:ml-[10px]">
                TGV
              </span>
            </div>
          </div>
        </div>

        {/* Centered Hero Subcopy */}
        <div
          className="relative z-[2] mx-auto mb-[155px] max-w-[740px] px-[16px] text-center transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] md:mb-[175px]"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(26px)",
            transitionDelay: "320ms",
          }}
        >
          <h1 className="text-[24px] font-normal leading-[1.14] tracking-[-0.015em] text-[#242222] sm:text-[32px]">
            An independent digital agency building websites, custom software &amp; AI automation.
            We solve the complicated.
          </h1>
        </div>
      </section>

      {/* BLOCK 2: Dual Interactive Expanding Cards (TRUE liquid-smooth CSS width + height morph!) */}
      <section
        className="relative z-[2] -mt-[100px] px-[20px] pt-[100px] pb-[60px] md:px-[30px]"
        onMouseLeave={handleCardsLeave}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[260px]"
          style={{
            background:
              "linear-gradient(to bottom, transparent 0%, rgba(248, 247, 245, 0.94) 45%, #F8F7F5 100%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-[2] flex flex-col gap-[20px] md:h-[580px] md:flex-row md:items-center">
          {/* Left Card: STUDIO (/about) */}
          <Link
            href="/about"
            onMouseEnter={(e) => handleCardMouseEnter(e, "studio")}
            onMouseMove={(e) => handleCardMouseMove(e, "studio")}
            style={{
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className={`group relative flex min-h-[290px] w-full flex-col justify-between overflow-hidden rounded-[20px] bg-[#242222] p-[26px] text-white shadow-[0_12px_36px_rgba(36,34,34,0.12)] transition-[width,height,box-shadow] duration-700 md:min-h-0 md:p-[36px] ${
              studioExpanded ? "md:h-[560px] md:w-[63%]" : "md:h-[310px] md:w-[37%]"
            }`}
          >
            {/* Subtle architectural concentric ring artwork inside Studio card */}
            <div
              className="pointer-events-none absolute -right-[90px] -bottom-[90px] h-[340px] w-[340px] rounded-full border-[32px] border-[#622C14] opacity-80 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-[25px] -bottom-[25px] h-[190px] w-[190px] rounded-full bg-[#622C14]/40 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              aria-hidden="true"
            />

            <div className="relative z-[1] flex items-center justify-between text-[13px] font-semibold uppercase tracking-[0.08em] text-white/75">
              <span className="inline-flex items-center gap-[8px]">
                <span className="h-[7px] w-[7px] rounded-full bg-[#DA7E57]" />
                Studio · 01
              </span>
              <span className="rounded-[100px] border border-white/15 px-[12px] py-[4px] text-[11px] text-white/80">
                100% Ownership
              </span>
            </div>

            <div className="relative z-[1] max-w-[490px]">
              <p
                className={`font-bold leading-[1.06] tracking-[-0.025em] text-white transition-all duration-500 ${
                  studioExpanded ? "text-[28px] md:text-[42px]" : "text-[24px] md:text-[26px]"
                }`}
              >
                Websites, custom software &amp; guardrailed AI built under one roof
              </p>
              <p
                className={`mt-[12px] text-[15px] leading-[1.45] text-white/75 transition-opacity duration-500 ${
                  studioExpanded ? "opacity-100" : "md:opacity-70"
                }`}
              >
                Inspect how Zinicon engineers connected growth systems with zero vendor lock-in.
              </p>
            </div>
          </Link>

          {/* Right Card: WORK (/work) */}
          <Link
            href="/work"
            onMouseEnter={(e) => handleCardMouseEnter(e, "work")}
            onMouseMove={(e) => handleCardMouseMove(e, "work")}
            style={{
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className={`group relative flex min-h-[290px] w-full flex-col justify-between overflow-hidden rounded-[20px] bg-[#622C14] p-[26px] text-white shadow-[0_12px_36px_rgba(98,44,20,0.18)] transition-[width,height,box-shadow] duration-700 md:min-h-0 md:p-[36px] ${
              !studioExpanded ? "md:h-[560px] md:w-[63%]" : "md:h-[310px] md:w-[37%]"
            }`}
          >
            {/* Subtle kinetic diagonal bands inside Work card */}
            <div
              className="pointer-events-none absolute -left-[70px] -top-[70px] h-[280px] w-[280px] rounded-full border-[28px] border-white/15 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-[50px] bottom-[40px] h-[160px] w-[160px] rounded-full bg-[#DA7E57]/30 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-115"
              aria-hidden="true"
            />

            <div className="relative z-[1] flex items-center justify-between text-[13px] font-semibold uppercase tracking-[0.08em] text-white/80">
              <span className="inline-flex items-center gap-[8px]">
                <span className="h-[7px] w-[7px] rounded-full bg-white" />
                Work · 02
              </span>
              <span className="rounded-[100px] border border-white/20 px-[12px] py-[4px] text-[11px] text-white/85">
                2026 Reel
              </span>
            </div>

            <div className="relative z-[1] max-w-[490px]">
              <p
                className={`font-bold leading-[1.06] tracking-[-0.025em] text-white transition-all duration-500 ${
                  !studioExpanded ? "text-[28px] md:text-[42px]" : "text-[24px] md:text-[26px]"
                }`}
              >
                42-second AI lead triage, 0.7s web speed &amp; unified ops portals
              </p>
              <p
                className={`mt-[12px] text-[15px] leading-[1.45] text-white/80 transition-opacity duration-500 ${
                  !studioExpanded ? "opacity-100" : "md:opacity-75"
                }`}
              >
                Explore 8 verified production architectures and measurable outcomes.
              </p>
            </div>
          </Link>
        </div>

        {/* Silky rAF-lerped Floating Custom Cursor Pill + Circle */}
        <div
          ref={cursorElRef}
          className={`pointer-events-none fixed left-0 top-0 z-50 hidden items-center gap-[6px] transition-opacity duration-200 will-change-transform md:flex ${
            cursorVisible ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden="true"
        >
          <span className="relative flex h-[40px] w-[98px] items-center justify-center overflow-hidden rounded-[20px] bg-white px-[16px] text-[14px] font-semibold uppercase tracking-[0.4px] text-[#242222] shadow-[0_4px_16px_rgba(0,0,0,0.18)]">
            <span
              className="flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: studioExpanded ? "translateY(10px)" : "translateY(-10px)",
              }}
            >
              <span className="flex h-[20px] items-center justify-center">STUDIO</span>
              <span className="flex h-[20px] items-center justify-center">WORK</span>
            </span>
          </span>
          <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-[#622C14] text-white shadow-[0_4px_16px_rgba(98,44,20,0.28)]">
            <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
        </div>
      </section>

      {/* BLOCK 3: "Our Work" Intro Boundary */}
      <section
        ref={ourWorkRef}
        className="relative z-[2] overflow-hidden px-[20px] pt-[60px] pb-[80px] md:px-[30px] md:pt-[80px] md:pb-[100px]"
      >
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

          <div className="pointer-events-none absolute inset-0 z-[3] hidden md:block" aria-hidden="true">
            {CLIENT_PILLS.map((pill) => (
              <div
                key={pill.label}
                className="yc-pill absolute rounded-[100px] px-[28px] py-[15px] text-[15px] font-bold tracking-[-0.01em] shadow-[0_6px_24px_rgba(0,0,0,0.1)]"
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
