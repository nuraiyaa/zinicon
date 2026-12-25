"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { BrandMark } from "./BrandMark";

/**
 * Fixed top header matching yourcreative.com.au:
 * - Left: Compact Zinicon monogram fades in once scrolled past the giant Hero wordmark
 *   (always visible on subpages /work, /stories, /about, /contact).
 * - Right: Frosted pill CONTACT → button + 3 circular social icon buttons (Instagram, Facebook, WhatsApp).
 */
export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 180);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showLeftLogo = !isHome || scrolled;

  return (
    <header
      id="header"
      className={`${
        isHome ? "fixed top-0 left-0" : "sticky top-0"
      } pointer-events-none z-40 flex h-[77px] w-full items-center justify-between px-[20px] md:px-[35px]`}
    >
      <Link
        href="/"
        className={`pointer-events-auto inline-flex items-center gap-[10px] rounded-[100px] px-[10px] py-[5px] text-[#242222] transition-all duration-300 ${
          showLeftLogo
            ? "translate-y-0 bg-[#F8F7F5]/80 opacity-100 backdrop-blur-[3px]"
            : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <BrandMark className="h-[30px] w-[30px]" />
        <span className="text-[20px] font-bold leading-none tracking-[-0.02em] lowercase">
          zinicon
        </span>
      </Link>

      <div className="pointer-events-auto flex items-center gap-[6px]">
        <Link
          href="/contact"
          className="inline-flex h-[37px] items-center gap-[8px] rounded-[100px] border border-[#242222] bg-[#F8F7F5]/75 px-[18px] text-[14px] font-semibold uppercase tracking-[0.04em] text-[#242222] backdrop-blur-[2px] transition-colors duration-200 hover:border-[#622C14] hover:bg-[#622C14] hover:text-white"
        >
          <span>Contact</span>
          <ArrowRight className="h-[14px] w-[14px]" strokeWidth={2} />
        </Link>

        {/* Instagram */}
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noreferrer"
          aria-label="Zinicon on Instagram"
          className="inline-flex h-[37px] w-[37px] items-center justify-center rounded-full border border-[#242222] bg-[#F8F7F5]/75 text-[#242222] backdrop-blur-[2px] transition-colors duration-200 hover:border-[#622C14] hover:bg-[#622C14] hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-[16px] w-[16px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
            <circle cx="12" cy="12" r="4.2" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
        </a>

        {/* Facebook */}
        <a
          href="https://facebook.com"
          target="_blank"
          rel="noreferrer"
          aria-label="Zinicon on Facebook"
          className="inline-flex h-[37px] w-[37px] items-center justify-center rounded-full border border-[#242222] bg-[#F8F7F5]/75 text-[#242222] backdrop-blur-[2px] transition-colors duration-200 hover:border-[#622C14] hover:bg-[#622C14] hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-[16px] w-[16px]" fill="currentColor" aria-hidden="true">
            <path d="M13.5 21v-8.2h2.75l.42-3.2H13.5V7.55c0-.93.26-1.56 1.59-1.56h1.7V3.13c-.3-.04-1.31-.13-2.49-.13-2.46 0-4.15 1.5-4.15 4.26V9.6H7.4v3.2h2.75V21h3.35z" />
          </svg>
        </a>

        {/* WhatsApp */}
        <a
          href="https://wa.me/"
          target="_blank"
          rel="noreferrer"
          aria-label="Message Zinicon on WhatsApp"
          className="inline-flex h-[37px] w-[37px] items-center justify-center rounded-full border border-[#242222] bg-[#F8F7F5]/75 text-[#242222] backdrop-blur-[2px] transition-colors duration-200 hover:border-[#622C14] hover:bg-[#622C14] hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-[16px] w-[16px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.5 11.8a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.8Z" />
            <path d="M9.4 9.1c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.5-.1.7l-.5.6c-.1.1-.2.3-.1.5.4.8 1.2 1.6 2 2 .2.1.4 0 .5-.1l.6-.5c.2-.2.5-.2.7-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-.5.3-1.4.4-2.5 0-1.5-.5-3.4-2.1-4.3-4.1-.5-1.1-.4-2-.1-2.5Z" />
          </svg>
        </a>
      </div>
    </header>
  );
}
