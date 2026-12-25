import React from "react";
import Link from "next/link";
import { BrandMark } from "./BrandMark";

/**
 * Exact thonik.nl minimal top header:
 * Left-aligned bold lowercase brand mark + wordmark; zero top-bar clutter.
 * All primary navigation lives in the bottom-center concentric-ring menu.
 */
export function Navbar() {
  return (
    <header
      id="header"
      className="w-full px-[16px] pt-[22px] pb-[11px] md:px-[33px] md:pt-[22px]"
    >
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-[11px] rounded-[5.5px] text-[#141414] transition-opacity duration-150 hover:opacity-75"
        >
          <BrandMark className="h-[33px] w-[33px]" />
          <span className="text-[28px] font-bold leading-none tracking-[-0.02em] lowercase md:text-[36px]">
            zinicon
          </span>
        </Link>
      </div>
    </header>
  );
}
