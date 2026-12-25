import React from "react";
import type { WorkProject, EditorialStory } from "@/data/content";

export function ThonikArrow({ className = "h-[13px] w-[15px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 15 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M0.5 6.5H13.5M13.5 6.5L8 1M13.5 6.5L8 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function WorkCardArtwork({ project }: { project: WorkProject }) {
  const aspectClass = project.aspect === "tall" ? "aspect-[4/3.2]" : "aspect-[16/10]";

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[16.5px] transition-transform duration-300 group-hover:scale-[1.01] ${aspectClass}`}
      style={{
        backgroundColor:
          project.variant.startsWith("brown")
            ? "#622C14"
            : project.variant.startsWith("black")
              ? "#141414"
              : "#FFFFFF",
      }}
    >
      {project.variant === "brown-grid" && (
        <div className="flex h-full w-full flex-col justify-between p-[22px] text-white md:p-[33px]">
          <div className="flex items-center justify-between text-[14px] font-bold tracking-wide lowercase opacity-80">
            <span>{project.field}</span>
            <span>{project.year}</span>
          </div>
          <div className="grid grid-cols-3 gap-[11px] py-[16px]">
            <div className="h-[64px] rounded-[11px] bg-white md:h-[96px]" />
            <div className="h-[64px] rounded-[11px] border-2 border-white/40 md:h-[96px]" />
            <div className="h-[64px] rounded-[11px] bg-[#141414] md:h-[96px]" />
          </div>
          <div className="text-[28px] font-bold leading-none tracking-[-0.02em] md:text-[42px]">
            {project.metric}
          </div>
        </div>
      )}

      {project.variant === "black-monolith" && (
        <div className="flex h-full w-full flex-col justify-between p-[22px] text-white md:p-[33px]">
          <div className="flex items-center justify-between text-[14px] font-bold lowercase text-[#999999]">
            <span>{project.field}</span>
            <span>{project.year}</span>
          </div>
          <div className="flex items-center gap-[16px]">
            <div className="h-[88px] w-[88px] rounded-full bg-[#622C14] md:h-[120px] md:w-[120px]" />
            <div className="h-[88px] flex-1 rounded-[11px] bg-white md:h-[120px]" />
          </div>
          <div className="text-[28px] font-bold leading-none tracking-[-0.02em] md:text-[42px]">
            {project.metric}
          </div>
        </div>
      )}

      {project.variant === "white-rings" && (
        <div className="flex h-full w-full flex-col justify-between border border-[#E5E7EB] p-[22px] text-[#141414] md:p-[33px]">
          <div className="flex items-center justify-between text-[14px] font-bold lowercase text-[#999999]">
            <span>{project.field}</span>
            <span>{project.year}</span>
          </div>
          <div className="my-auto flex items-center justify-center py-[16px]">
            <svg viewBox="0 0 220 220" className="h-[150px] w-[150px] md:h-[190px] md:w-[190px]" aria-hidden="true">
              <circle cx="110" cy="110" r="100" fill="#622C14" />
              <circle cx="110" cy="110" r="76" fill="#FFFFFF" />
              <circle cx="110" cy="110" r="52" fill="#141414" />
              <circle cx="110" cy="110" r="28" fill="#FFFFFF" />
              <circle cx="110" cy="110" r="12" fill="#622C14" />
            </svg>
          </div>
          <div className="text-[28px] font-bold leading-none tracking-[-0.02em] text-[#622C14] md:text-[42px]">
            {project.metric}
          </div>
        </div>
      )}

      {project.variant === "brown-split" && (
        <div className="grid h-full w-full grid-cols-2">
          <div className="flex flex-col justify-between bg-[#622C14] p-[22px] text-white md:p-[33px]">
            <span className="text-[14px] font-bold lowercase opacity-80">{project.field}</span>
            <span className="text-[32px] font-bold leading-[0.95] tracking-[-0.02em] md:text-[48px]">
              0.7s
            </span>
          </div>
          <div className="flex flex-col justify-between bg-[#141414] p-[22px] text-white md:p-[33px]">
            <span className="text-right text-[14px] font-bold text-[#999999]">{project.year}</span>
            <span className="text-[18px] font-bold leading-snug text-white md:text-[22px]">
              {project.metric}
            </span>
          </div>
        </div>
      )}

      {project.variant === "black-bars" && (
        <div className="flex h-full w-full flex-col justify-between p-[22px] text-white md:p-[33px]">
          <div className="flex items-center justify-between text-[14px] font-bold lowercase text-[#999999]">
            <span>{project.field}</span>
            <span>{project.year}</span>
          </div>
          <div className="space-y-[11px]">
            <div className="h-[18px] w-full rounded-[5.5px] bg-white" />
            <div className="h-[18px] w-4/5 rounded-[5.5px] bg-[#622C14]" />
            <div className="h-[18px] w-3/5 rounded-[5.5px] bg-white/30" />
          </div>
          <div className="text-[28px] font-bold leading-none tracking-[-0.02em] md:text-[40px]">
            {project.metric}
          </div>
        </div>
      )}

      {project.variant === "white-typo" && (
        <div className="flex h-full w-full flex-col justify-between border border-[#E5E7EB] p-[22px] text-[#141414] md:p-[33px]">
          <div className="flex items-center justify-between text-[14px] font-bold lowercase text-[#999999]">
            <span>{project.field}</span>
            <span>{project.year}</span>
          </div>
          <div className="text-[48px] font-bold leading-[0.92] tracking-[-0.03em] text-[#141414] md:text-[68px]">
            99.98%
          </div>
          <div className="text-[18px] font-bold text-[#622C14]">{project.metric}</div>
        </div>
      )}

      {project.variant === "brown-nodes" && (
        <div className="flex h-full w-full flex-col justify-between p-[22px] text-white md:p-[33px]">
          <div className="flex items-center justify-between text-[14px] font-bold lowercase opacity-80">
            <span>{project.field}</span>
            <span>{project.year}</span>
          </div>
          <div className="flex items-center justify-between gap-[11px]">
            <span className="h-[22px] w-[22px] rounded-full bg-white" />
            <span className="h-[2px] flex-1 bg-white/40" />
            <span className="h-[36px] w-[36px] rounded-full border-4 border-white bg-[#141414]" />
            <span className="h-[2px] flex-1 bg-white/40" />
            <span className="h-[22px] w-[22px] rounded-full bg-white" />
          </div>
          <div className="text-[26px] font-bold leading-none tracking-[-0.02em] md:text-[38px]">
            {project.metric}
          </div>
        </div>
      )}

      {project.variant === "black-diagonal" && (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden p-[22px] text-white md:p-[33px]">
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-[220px] w-[220px] rotate-45 bg-[#622C14]"
            aria-hidden="true"
          />
          <div className="relative flex items-center justify-between text-[14px] font-bold lowercase text-[#999999]">
            <span>{project.field}</span>
            <span className="text-white">{project.year}</span>
          </div>
          <div className="relative text-[40px] font-bold leading-none tracking-[-0.03em] md:text-[56px]">
            {project.metric}
          </div>
        </div>
      )}
    </div>
  );
}

export function StoryCardArtwork({ story }: { story: EditorialStory }) {
  return (
    <div
      className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-[16.5px] p-[22px] transition-transform duration-300 group-hover:scale-[1.01]"
      style={{
        backgroundColor:
          story.variant === "brown-blocks"
            ? "#622C14"
            : story.variant === "white-grid"
              ? "#FFFFFF"
              : "#231F20",
        color: story.variant === "white-grid" ? "#141414" : "#FFFFFF",
      }}
    >
      <div className="flex items-center justify-between text-[14px] font-bold opacity-70">
        <span>{story.date}</span>
        <span>{story.readTime}</span>
      </div>
      <div className="text-[28px] font-bold leading-[1.05] tracking-[-0.02em] md:text-[34px]">
        {story.title}
      </div>
    </div>
  );
}
