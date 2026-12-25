"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
const SUBSTEP_DT = 1 / 60;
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

function stepSpring(s: SpringVal, mass: number, dt: number): boolean {
  // Semi-implicit Euler with exact thonik.nl spring equation, frame-rate independent
  const force = -STIFFNESS * (s.current - s.target) - DAMPING * s.velocity;
  s.velocity += (force / mass) * dt;
  s.current += s.velocity * dt;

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
  const [wrapperHovered, setWrapperHovered] = useState(false);
  const [justClosed, setJustClosed] = useState(false);
  const [scrollOffsetP, setScrollOffsetP] = useState(-40);
  const [atBottom, setAtBottom] = useState(false);

  const outerLagRef = useRef<HTMLDivElement>(null);
  const ringElRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelWrapRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const labelInnerRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Mutable refs so hover & open/close NEVER cause React to overwrite spring DOM styles
  const openRef = useRef(false);
  const isDesktopRef = useRef(true);
  const hoveredIndexRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const springsRef = useRef<RingSpringState[]>(
    RINGS.map((r) => ({
      size: { current: 20 * r.index, target: 20 * r.index, velocity: 0 },
      scale: { current: 1, target: 1, velocity: 0 },
      translate: { current: 0, target: 0, velocity: 0 },
    }))
  );

  const applyDom = useCallback(() => {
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
  }, []);

  const syncTargetsAndRun = useCallback(() => {
    const isOpen = openRef.current;
    const desktop = isDesktopRef.current;
    const hIdx = hoveredIndexRef.current;

    const closedBase = desktop ? 20 : 15;
    const openBase = desktop ? 130 : 120;
    const baseSize = isOpen ? openBase : closedBase;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const hoverGrow = desktop ? baseSize / 2 : 0; // +10px closed, +65px open on desktop
    const hoverTranslate = isOpen ? baseSize / 2 / 4 / 1.4 : 0; // ~11.61px at 130px

    RINGS.forEach((ring, i) => {
      const sp = springsRef.current[i];
      const shouldGrow = hIdx !== null && ring.index >= hIdx;
      const isDirectlyHovered = isOpen && hIdx === ring.index;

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

    if (reducedMotion) {
      applyDom();
      return;
    }

    if (rafRef.current !== null) return; // Loop already running smoothly — let it seamlessly steer to new targets

    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const prev = lastTimeRef.current ?? now;
      lastTimeRef.current = now;
      // Frame-rate independent accumulator clamped to max 33ms so 60Hz/120Hz/144Hz/240Hz feel identical
      const frameDt = Math.min((now - prev) / 1000, 0.033);
      let remaining = frameDt > 0 ? frameDt : SUBSTEP_DT;
      let anyMoving = false;

      while (remaining > 0.0001) {
        const step = Math.min(remaining, SUBSTEP_DT);
        anyMoving = false;
        RINGS.forEach((ring, i) => {
          const mass = ring.index / 2; // 3.0, 2.5, 2.0, 1.5, 1.0, 0.5
          const sp = springsRef.current[i];
          const m1 = stepSpring(sp.size, mass, step);
          const m2 = stepSpring(sp.scale, mass, step);
          const m3 = stepSpring(sp.translate, mass, step);
          if (m1 || m2 || m3) anyMoving = true;
        });
        remaining -= step;
      }

      applyDom();

      if (anyMoving) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        lastTimeRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyDom]);

  // Initial mount sizing + responsive breakpoint (<768 vs >=768)
  useEffect(() => {
    const updateBp = (snap = false) => {
      const desktop = window.innerWidth >= 768;
      isDesktopRef.current = desktop;
      setIsDesktop(desktop);

      if (snap) {
        const initBase = desktop ? 20 : 15;
        RINGS.forEach((ring, i) => {
          const d = initBase * ring.index;
          springsRef.current[i].size = { current: d, target: d, velocity: 0 };
        });
        applyDom();
      } else {
        syncTargetsAndRun();
      }
    };

    updateBp(true);
    const onResize = () => updateBp(false);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, [applyDom, syncTargetsAndRun]);

  // Re-apply label transforms right after open state mounts the label DOM nodes
  useEffect(() => {
    openRef.current = open;
    syncTargetsAndRun();
    applyDom();
  }, [open, applyDom, syncTargetsAndRun]);

  // Close menu on route change
  useEffect(() => {
    openRef.current = false;
    hoveredIndexRef.current = null;
    setOpen(false);
    syncTargetsAndRun();
  }, [pathname, syncTargetsAndRun]);

  const triggerClose = useCallback(() => {
    openRef.current = false;
    hoveredIndexRef.current = null;
    setOpen(false);
    setJustClosed(true);
    syncTargetsAndRun();

    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setJustClosed(false);
    }, 300);
  }, [syncTargetsAndRun]);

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
  }, [open, triggerClose]);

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

  const handleRingClick = (e: React.MouseEvent, ring: RingDef) => {
    e.stopPropagation();
    if (!openRef.current) {
      openRef.current = true;
      hoveredIndexRef.current = null;
      setOpen(true);
      syncTargetsAndRun();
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

  const closedBase = isDesktop ? 20 : 15;
  const openBase = isDesktop ? 130 : 120;
  const swapClosedColors = !open && !justClosed && wrapperHovered && isDesktop;
  const containerTranslateY = open ? openBase * -0.5 : scrollOffsetP + closedBase * -3;

  const labelBandHeight = openBase / 2;
  const labelFontSize = openBase / 5.5;
  const closeIconSize = openBase / 3.5;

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
        <div
          className="relative z-10"
          onMouseEnter={() => setWrapperHovered(true)}
          onMouseLeave={() => {
            setWrapperHovered(false);
            hoveredIndexRef.current = null;
            syncTargetsAndRun();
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
                  onMouseEnter={() => {
                    hoveredIndexRef.current = ring.index;
                    syncTargetsAndRun();
                  }}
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
                    /* IMPORTANT: width/height are managed exclusively by the rAF spring via ref so React re-renders never snap/reset them */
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
