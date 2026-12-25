import React from "react";
import type { Metadata } from "next";
import { EDITORIAL_STORIES } from "@/data/content";
import { StoryCardArtwork } from "@/components/EditorialArt";

export const metadata: Metadata = {
  title: "stories",
  description: "Engineering notes on websites, custom software, and guardrailed AI automation.",
};

export default function StoriesPage() {
  return (
    <div className="px-[16px] pb-[55px] md:px-[33px]">
      <div className="pt-[33px] pb-[44px] md:pt-[55px] md:pb-[55px]">
        <h1 className="text-[48px] font-normal leading-[1] tracking-[-0.02em] lowercase text-[#141414] sm:text-[72px] md:text-[96px]">
          latest stories
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-[33px] md:grid-cols-2 lg:grid-cols-3 lg:gap-[22px]">
        {EDITORIAL_STORIES.map((story) => (
          <article key={story.slug} className="group">
            <StoryCardArtwork story={story} />
            <div className="mt-[11px]">
              <h2 className="text-[22px] font-bold leading-[1.3] text-[#141414] transition-colors duration-150 group-hover:text-[#622C14]">
                {story.title}
              </h2>
              <p className="text-[20px] font-bold leading-[1.3] text-[#999999]">{story.subtitle}</p>
              <p className="mt-[11px] text-[16px] leading-[1.55] text-[#141414]/80">
                {story.excerpt}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
