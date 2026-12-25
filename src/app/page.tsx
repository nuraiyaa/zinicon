import React from "react";
import Link from "next/link";
import { YourCreativeHero } from "@/components/YourCreativeHero";
import { WorkCardArtwork, StoryCardArtwork, ThonikArrow } from "@/components/EditorialArt";
import { WORK_PROJECTS, EDITORIAL_STORIES } from "@/data/content";

export default function HomePage() {
  const featuredStories = EDITORIAL_STORIES.slice(0, 3);

  return (
    <div className="w-full">
      {/* Cloned Hero Section from https://yourcreative.com.au/ (Top down to "Our Work") */}
      <YourCreativeHero />

      {/* Featured Work Grid (2 Columns, 8 Cards) */}
      <section className="px-[16px] pt-[33px] pb-[55px] md:px-[33px] md:pb-[88px]">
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

      {/* Full-Bleed Dark "latest stories" Band (3 Columns) */}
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
