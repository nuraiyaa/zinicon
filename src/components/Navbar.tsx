"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { BrandMark } from "./BrandMark";

/**
 * Fixed top header matching yourcreative.com.au on Home (/):
 * - Left: Compact Zinicon monogram fades in once scrolled past the giant Hero wordmark
 *   (always visible on subpages /work, /stories, /about, /contact).
 * - Right: Frosted pill CONTACT → button matching yourcreative.com.au top-right controls.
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
      } z-40 flex h-[77px] w-full items-center justify-between px-[20px] md:px-[35px] pointer-events-none`}
    >
      <Link
        href="/"
        className={`pointer-events-auto inline-flex items-center gap-[10px] rounded-[100px] px-[10px] py-[5px] text-[#242222] transition-all duration-300 ${
          showLeftLogo
            ? "translate-y-0 opacity-100 bg-[#F8F7F5]/80 backdrop-blur-[3px]"
            : "-translate-y-2 opacity-0 pointer-events-none"
        }`}
      >
        <BrandMark className="h-[30px] w-[30px]" />
        <span className="text-[20px] font-bold leading-none tracking-[-0.02em] lowercase">
          zinicon
        </span>
      </Link>

      <div className="pointer-events-auto flex items-center gap-[8px]">
        <Link
          href="/contact"
          className="inline-flex h-[37px] items-center gap-[8px] rounded-[100px] border border-[#242222] bg-[#F8F7F5]/75 px-[18px] text-[14px] font-semibold uppercase tracking-[0.04em] text-[#242222] backdrop-blur-[2px] transition-colors duration-200 hover:border-[#622C14] hover:bg-[#622C14] hover:text-white"
        >
          <span>Contact</span>
          <ArrowRight className="h-[14px] w-[14px]" strokeWidth={2} />
        </Link>
      </div>
    </header>
  );
}
