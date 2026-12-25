import React from "react";
import Link from "next/link";

/**
 * Exact thonik.nl lower CTA ("Let's connect / Get in touch") + 3-column minimal footer
 */
export function Footer() {
  return (
    <div className="bg-[#F3F3F3] text-[#141414]">
      {/* Section 4: Let's connect / Get in touch */}
      <section className="px-[16px] pt-[55px] pb-[44px] md:px-[33px] md:pt-[88px] md:pb-[55px]">
        <h2 className="text-[40px] font-normal leading-[1.05] tracking-[-0.015em] md:text-[64px]">
          Let&apos;s connect
        </h2>
        <p className="mt-[6px] text-[40px] font-light leading-[1.05] tracking-[-0.015em] md:text-[64px]">
          <Link href="/contact" className="thonik-underline">
            Get in touch
          </Link>
        </p>
      </section>

      {/* Section 5: 3-column minimal footer matching thonik.nl */}
      <footer className="px-[16px] pt-[22px] pb-[132px] text-[16px] text-[#999999] md:px-[33px] md:pb-[132px]">
        <div className="grid w-full grid-cols-1 gap-[16px] md:grid-cols-2 lg:grid-cols-3">
          {/* Col 1: Contact & Careers */}
          <div className="flex flex-wrap items-center gap-x-[22px] gap-y-[6px]">
            <a
              href="mailto:hello@zinicon.com"
              className="transition-colors duration-150 hover:text-[#622C14]"
            >
              hello@zinicon.com
            </a>
            <Link href="/contact" className="transition-colors duration-150 hover:text-[#622C14]">
              Start a project
            </Link>
            <Link href="/about" className="transition-colors duration-150 hover:text-[#622C14]">
              About
            </Link>
          </div>

          {/* Col 2: Center links */}
          <div className="flex flex-wrap items-center gap-x-[22px] gap-y-[6px] lg:justify-center">
            <Link href="/stories" className="transition-colors duration-150 hover:text-[#622C14]">
              Subscribe to engineering notes
            </Link>
            <span className="text-[#999999]">100% client code ownership</span>
          </div>

          {/* Col 3: Socials */}
          <div className="flex flex-wrap items-center gap-x-[22px] gap-y-[6px] lg:justify-end">
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-150 hover:text-[#622C14]"
            >
              linkedin
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-150 hover:text-[#622C14]"
            >
              github
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-150 hover:text-[#622C14]"
            >
              instagram
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
