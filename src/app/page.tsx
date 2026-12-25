import React from "react";
import Link from "next/link";
import { HeroShowcase } from "@/components/HeroShowcase";
import { WorkCardArtwork, StoryCardArtwork, ThonikArrow } from "@/components/EditorialArt";
import { WORK_PROJECTS, EDITORIAL_STORIES } from "@/data/content";

/**
 * Exact 1:1 structural clone of https://thonik.nl/ homepage:
 * 1. Oversized lowercase editorial headline ("the power of systems")
 * 2. Full-width rounded (11px) hero showcase frame
 * 3. Two-column "go for impact" split + white rounded CTA ("how we work →")
 * 4. "work" header + "go to work →" + 2-column 8-card editorial project grid
 * 5. Full-bleed dark (#141414) "latest stories" band + "go to stories →" + 3-column story grid
 * (Followed by Footer's "Let's connect / Get in touch" + 3-col footer + floating Brown & White concentric ring menu)
 */
export default function HomePage() {
  const featuredStories = EDITORIAL_STORIES.slice(0, 3);

  return (
    <div className="w-full">
      {/* SECTION 1: Hero + "go for impact" */}
      <section className="px-[16px] pb-[33px] md:px-[33px]">
        {/* Giant Hero Headline */}
        <div className="pt-[33px] pb-[33px] md:pt-[55px] md:pb-[55px]">
          <h1 className="text-[48px] font-normal leading-[1] tracking-[-0.02em] lowercase text-[#141414] sm:text-[72px] md:text-[96px]">
            the power of systems
          </h1>
        </div>

        {/* Full-Width Rounded Hero Showcase */}
        <HeroShowcase />

        {/* "go for impact" 2-Column Editorial Split */}
        <div className="grid grid-cols-1 gap-[22px] pt-[55px] pb-[55px] md:grid-cols-2 md:gap-[41px] md:pt-[132px] md:pb-[132px]">
          <div>
            <h2 className="text-[42px] font-bold leading-[1] tracking-[-0.015em] lowercase text-[#141414] md:text-[64px]">
              go for impact
            </h2>
          </div>

          <div className="flex flex-col items-start gap-[22px]">
            <p className="text-[24px] font-normal leading-[1.25] tracking-[-0.01em] text-[#141414] md:text-[38px]">
              Your ambitions get realised through websites, custom software, and guardrailed AI
              automation. Together we unite your tools to accelerate your impact.
            </p>
            <Link href="/about" className="thonik-btn">
              <span>how we work</span>
              <ThonikArrow />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 2: Featured Work Grid (2 Columns, 8 Cards) */}
      <section className="px-[16px] pb-[55px] md:px-[33px] md:pb-[88px]">
        <div className="mb-[22px] flex items-center justify-between gap-[16px]">
          <h2 className="text-[42px] font-normal leading-[1] tracking-[-0.015em] lowercase text-[#141414] md:text-[64px]">
            work
          </h2>
          <Link href="/work" className="thonik-btn">
            <span>go to work</span>
            <ThonikArrow />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-[33px] md:grid-cols-2 md:gap-[41px]">
          {WORK_PROJECTS.map((project) => (
            <Link key={project.slug} href={`/work?project=${project.slug}`} className="group block">
              <WorkCardArtwork project={project} />
              <div className="mt-[11px] text-[18px] leading-[1.35] md:text-[22px]">
                <p className="font-bold text-[#141414] transition-colors duration-150 group-hover:text-[#622C14]">
                  {project.title}
                </p>
                <p className="font-bold text-[#999999]">{project.client}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 3: Full-Bleed Dark "latest stories" Band (3 Columns) */}
      <section className="w-full bg-[#141414] px-[16px] py-[44px] text-white md:px-[33px] md:py-[55px]">
        <div className="mb-[22px] flex items-center justify-between gap-[16px]">
          <h2 className="text-[42px] font-normal leading-[1] tracking-[-0.015em] lowercase text-white md:text-[64px]">
            latest stories
          </h2>
          <Link href="/stories" className="thonik-btn">
            <span>go to stories</span>
            <ThonikArrow />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-[22px] lg:grid-cols-3">
          {featuredStories.map((story) => (
            <Link key={story.slug} href="/stories" className="group block">
              <StoryCardArtwork story={story} />
              <div className="mt-[11px] text-[18px] leading-[1.35] md:text-[22px]">
                <p className="font-bold text-white transition-opacity duration-150 group-hover:opacity-80">
                  {story.title}
                </p>
                <p className="font-bold text-[#999999]">{story.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
