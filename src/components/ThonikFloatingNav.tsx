"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

interface RingDef {
  index: number; // 6 (outer) down to 1 (center ×)
  label: string;
  href?: string;
  isClose?: boolean;
  isBrown: boolean;
}

const RINGS: RingDef[] = [
  { index: 6, label: "work", href: "/work", isBrown: false },
  { index: 5, label: "stories", href: "/stories", isBrown: true },
  { index: 4, label: "about", href: "/about", isBrown: false },
  { index: 3, label: "contact", href: "/contact", isBrown: true },
  { index: 2, label: "home", href: "/", isBrown: false },
  { index: 1, label: "close", isClose: true, isBrown: true },
];

// Exact Vue 3 Spring parameters extracted from https://thonik.nl/
const STIFFNESS = 200;
const DAMPING = 26;
const DT = 1 / 60;
const EPSILON = 0.01;

interface SpringVal {
  current: number;
  target: number;
  velocity: number;
}

interface RingSpringState {
  size: SpringVal;
  scale: SpringVal;
  translate: SpringVal;
}

function stepSpring(s: SpringVal, mass: number): boolean {
  const force = -STIFFNESS * (s.current - s.target) - DAMPING * s.velocity;
  s.velocity += (force / mass) * DT;
  s.current += s.velocity * DT;

  if (Math.abs(s.velocity) < EPSILON && Math.abs(s.current - s.target) < EPSILON) {
    s.current = s.target;
    s.velocity = 0;
    return false;
  }
  return true;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function ThonikFloatingNav() {
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [wrapperHovered, setWrapperHovered] = useState(false);
  const [justClosed, setJustClosed] = useState(false);
  const [scrollOffsetP, setScrollOffsetP] = useState(-40);
  const [atBottom, setAtBottom] = useState(false);

  const outerLagRef = useRef<HTMLDivElement>(null);
  const ringElRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelWrapRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const labelInnerRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Per-ring spring state (size, label scale, label translateY)
  const springsRef = useRef<RingSpringState[]>(
    RINGS.map((r) => ({
      size: { current: 20 * r.index, target: 20 * r.index, velocity: 0 },
      scale: { current: 1, target: 1, velocity: 0 },
      translate: { current: 0, target: 0, velocity: 0 },
    }))
  );

  const rafRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const closedBase = isDesktop ? 20 : 15;
  const openBase = isDesktop ? 130 : 120;
  const baseSize = open ? openBase : closedBase;

  // Responsive breakpoint (<768 vs >=768, exact thonik.nl rule)
  useEffect(() => {
    const updateBp = () => setIsDesktop(window.innerWidth >= 768);
    updateBp();
    window.addEventListener("resize", updateBp);
    return () => window.removeEventListener("resize", updateBp);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setOpen(false);
    setHoveredIndex(null);
  }, [pathname]);

  // Escape key closes open menu
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        triggerClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Exact thonik.nl scroll behavior + 10-frame scroll velocity lag
  useEffect(() => {
    let lastScrollY = window.scrollY;
    const deltas: number[] = [];
    let lagRaf: number | null = null;

    const updateScrollState = () => {
      const sy = window.scrollY;
      const vh = window.innerHeight || 800;
      const docH = document.documentElement.scrollHeight;
      const reachedBottom = sy + vh >= docH - 8;
      setAtBottom(reachedBottom);

      if (reachedBottom) {
        setScrollOffsetP(-40);
      } else if (pathname === "/") {
        const mapped = -40 + (clamp(sy, 0, vh) / vh) * 40;
        setScrollOffsetP(clamp(mapped, -40, 0));
      } else {
        setScrollOffsetP(0);
      }
    };

    const tickLag = () => {
      const sy = window.scrollY;
      const delta = sy - lastScrollY;
      lastScrollY = sy;

      if (Math.abs(delta) < window.innerHeight) {
        deltas.push(delta);
        if (deltas.length > 10) deltas.shift();
      }

      const avg = deltas.length > 0 ? deltas.reduce((a, b) => a + b, 0) / deltas.length : 0;
      if (outerLagRef.current) {
        const lagY = Math.abs(avg) < 0.05 ? 0 : -0.2 * avg;
        outerLagRef.current.style.transform = `translateY(${lagY.toFixed(2)}px)`;
      }

      if (Math.abs(avg) >= 0.05) {
        lagRaf = requestAnimationFrame(tickLag);
      } else {
        deltas.length = 0;
        lagRaf = null;
      }
    };

    const onScroll = () => {
      updateScrollState();
      if (lagRaf === null) {
        lagRaf = requestAnimationFrame(tickLag);
      }
    };

    updateScrollState();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (lagRaf !== null) cancelAnimationFrame(lagRaf);
    };
  }, [pathname]);

  // Update spring targets whenever open, baseSize, or hoveredIndex changes
  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const hoverGrow = isDesktop ? baseSize / 2 : 0; // +10px closed, +65px open on desktop
    const hoverTranslate = open ? baseSize / 2 / 4 / 1.4 : 0; // ~11.61px at 130px

    RINGS.forEach((ring, i) => {
      const sp = springsRef.current[i];
      const shouldGrow = hoveredIndex !== null && ring.index >= hoveredIndex;
      const isDirectlyHovered = open && hoveredIndex === ring.index;

      sp.size.target = baseSize * ring.index + (shouldGrow ? hoverGrow : 0);
      sp.scale.target = isDirectlyHovered ? 1.5 : 1;
      sp.translate.target = isDirectlyHovered && !ring.isClose ? hoverTranslate : 0;

      if (reducedMotion) {
        sp.size.current = sp.size.target;
        sp.size.velocity = 0;
        sp.scale.current = sp.scale.target;
        sp.scale.velocity = 0;
        sp.translate.current = sp.translate.target;
        sp.translate.velocity = 0;
      }
    });

    const applyDom = () => {
      RINGS.forEach((ring, i) => {
        const sp = springsRef.current[i];
        const el = ringElRefs.current[i];
        if (el) {
          const d = Math.max(0, Math.round(sp.size.current * 100) / 100);
          el.style.width = `${d}px`;
          el.style.height = `${d}px`;
        }
        const wrap = labelWrapRefs.current[i];
        if (wrap && !ring.isClose) {
          const ty = Math.round(sp.translate.current * 100) / 100;
          wrap.style.transform = `translateY(${ty}px)`;
        }
        const inner = labelInnerRefs.current[i];
        if (inner) {
          const sc = Math.round(sp.scale.current * 1000) / 1000;
          inner.style.transform = `scale(${sc})`;
        }
      });
    };

    if (reducedMotion) {
      applyDom();
      return;
    }

    const animate = () => {
      let anyMoving = false;
      RINGS.forEach((ring, i) => {
        const mass = ring.index / 2; // Exact thonik.nl: 3.0, 2.5, 2.0, 1.5, 1.0, 0.5
        const sp = springsRef.current[i];
        const m1 = stepSpring(sp.size, mass);
        const m2 = stepSpring(sp.scale, mass);
        const m3 = stepSpring(sp.translate, mass);
        if (m1 || m2 || m3) anyMoving = true;
      });

      applyDom();

      if (anyMoving) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        rafRef.current = null;
      }
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [open, baseSize, hoveredIndex, isDesktop]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const triggerClose = () => {
    setOpen(false);
    setHoveredIndex(null);
    setJustClosed(true);
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setJustClosed(false);
    }, 300);
  };

  const handleRingClick = (e: React.MouseEvent, ring: RingDef) => {
    e.stopPropagation();
    if (!open) {
      setOpen(true);
      setHoveredIndex(null);
      return;
    }
    if (ring.isClose) {
      triggerClose();
      return;
    }
    if (ring.href) {
      triggerClose();
      if (ring.href !== pathname) {
        router.push(ring.href);
      }
    }
  };

  // Closed hover swaps Brown ↔ White cleanly (exact thonik.nl md:invert spirit, pure Brown & White)
  const swapClosedColors = !open && !justClosed && wrapperHovered && isDesktop;

  // Exact thonik.nl vertical shift formula:
  // Open: baseSize * -0.5 (-65px desktop / -60px mobile)
  // Closed: scrollOffsetP + closedBase * -3 (-100px at top of /, -60px scrolled, -100px at bottom)
  const containerTranslateY = open ? openBase * -0.5 : scrollOffsetP + closedBase * -3;

  const labelBandHeight = openBase / 2;     // 65px desktop, 60px mobile
  const labelFontSize = openBase / 5.5;     // 23.6364px desktop, 21.8182px mobile
  const closeIconSize = openBase / 3.5;     // 37.1429px desktop, 34.2857px mobile

  return (
    <div
      ref={outerLagRef}
      onClick={() => {
        if (open) triggerClose();
      }}
      className={`fixed bottom-0 left-0 z-50 h-full w-full text-center ${
        open ? "pointer-events-auto" : "pointer-events-none"
      }`}
      aria-label="Site navigation"
    >
      <div className="flex h-full w-full -translate-y-4 items-end justify-center text-center">
        {/* Ring stack */}
        <div
          className="relative z-10"
          onMouseEnter={() => setWrapperHovered(true)}
          onMouseLeave={() => {
            setWrapperHovered(false);
            setHoveredIndex(null);
          }}
        >
          <div
            className="relative transition-transform duration-500"
            style={{
              transform: `translateY(${containerTranslateY}px)`,
              transitionTimingFunction: "var(--ease-thonik)",
            }}
          >
            {RINGS.map((ring, idx) => {
              const showBrown = swapClosedColors ? !ring.isBrown : ring.isBrown;
              const isCurrentRoute = ring.href === pathname;

              return (
                <button
                  key={ring.label}
                  ref={(el) => {
                    ringElRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={(e) => handleRingClick(e, ring)}
                  onMouseEnter={() => setHoveredIndex(ring.index)}
                  aria-label={
                    !open
                      ? "Open navigation menu"
                      : ring.isClose
                        ? "Close navigation menu"
                        : `Navigate to ${ring.label}`
                  }
                  aria-expanded={!open && idx === 0 ? false : open && idx === 0 ? true : undefined}
                  tabIndex={!open && idx !== 0 ? -1 : 0}
                  className="pointer-events-auto absolute left-0 top-0 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#622C14]"
                  style={{
                    width: `${closedBase * ring.index}px`,
                    height: `${closedBase * ring.index}px`,
                    backgroundColor: showBrown ? "var(--thonik-brown)" : "var(--thonik-white)",
                    color: showBrown ? "var(--thonik-white)" : "var(--thonik-brown)",
                    transition: "background-color 100ms ease-in-out, color 100ms ease-in-out",
                    border: idx === 0 ? "1px solid rgba(98, 44, 20, 0.16)" : "none",
                    boxShadow:
                      idx === 0
                        ? open
                          ? "0 -8px 42px rgba(98, 44, 20, 0.22)"
                          : "0 4px 18px rgba(98, 44, 20, 0.16)"
                        : "none",
                  }}
                >
                  {open &&
                    (ring.isClose ? (
                      <span className="flex h-full w-full items-center justify-center">
                        <span
                          ref={(el) => {
                            labelInnerRefs.current[idx] = el;
                          }}
                          className="inline-flex origin-center items-center justify-center"
                          style={{
                            width: `${closeIconSize}px`,
                            height: `${closeIconSize}px`,
                          }}
                        >
                          <svg
                            viewBox="0 0 13 13"
                            className="h-full w-full rotate-45 stroke-current"
                            fill="none"
                            aria-hidden="true"
                          >
                            <line x1="6.5" y1="0.5" x2="6.5" y2="12.5" strokeWidth="1" />
                            <line x1="0.5" y1="6.5" x2="12.5" y2="6.5" strokeWidth="1" />
                          </svg>
                        </span>
                      </span>
                    ) : (
                      <span
                        ref={(el) => {
                          labelWrapRefs.current[idx] = el;
                        }}
                        className="pointer-events-none absolute top-0 flex origin-center items-center justify-center font-bold tracking-wide lowercase"
                        style={{
                          height: `${labelBandHeight}px`,
                          fontSize: `${labelFontSize}px`,
                          lineHeight: 1,
                        }}
                      >
                        <span
                          ref={(el) => {
                            labelInnerRefs.current[idx] = el;
                          }}
                          className="inline-block origin-center"
                          style={{
                            textDecoration: isCurrentRoute ? "underline" : "none",
                            textUnderlineOffset: "4px",
                          }}
                        >
                          {ring.label}
                        </span>
                      </span>
                    ))}
                </button>
              );
            })}
          </div>
        </div>

        {/* Exact thonik.nl "menu" label (hidden at page bottom so it never clashes with footer) */}
        <div
          className={`pointer-events-none absolute -translate-y-1 font-bold lowercase transition-opacity duration-150 ${
            open || atBottom ? "opacity-0" : "opacity-100 delay-300"
          }`}
          style={{
            color: "var(--thonik-brown)",
            fontSize: "16px",
            lineHeight: "25.5px",
          }}
        >
          menu
        </div>
      </div>
    </div>
  );
}
