"use client";

import React, { useState } from "react";
import Link from "next/link";
import { WORK_PROJECTS, type WorkProject } from "@/data/content";
import { WorkCardArtwork, ThonikArrow } from "@/components/EditorialArt";

const FIELDS = ["All", "Full Systems", "Websites", "Software", "AI Automation"] as const;

export default function WorkPage() {
  const [selectedField, setSelectedField] = useState<(typeof FIELDS)[number]>("All");
  const [activeProject, setActiveProject] = useState<WorkProject | null>(null);

  const filtered =
    selectedField === "All"
      ? WORK_PROJECTS
      : WORK_PROJECTS.filter((p) => p.field === selectedField);

  return (
    <div className="px-[16px] pb-[55px] md:px-[33px]">
      {/* Exact thonik.nl/work oversized headline */}
      <div className="pt-[33px] pb-[44px] md:pt-[55px] md:pb-[55px]">
        <h1 className="text-[48px] font-normal leading-[1] tracking-[-0.02em] lowercase text-[#141414] sm:text-[72px] md:text-[96px]">
          we love to build
          <br />
          a lot
        </h1>
      </div>

      {/* Exact thonik.nl "Fields" filter bar */}
      <div className="mb-[33px] flex flex-wrap items-center gap-[11px] border-b border-[#E5E7EB] pb-[22px]">
        <span className="mr-[11px] text-[16px] font-bold text-[#999999]">Fields</span>
        {FIELDS.map((field) => {
          const active = selectedField === field;
          return (
            <button
              key={field}
              type="button"
              onClick={() => setSelectedField(field)}
              className="rounded-[5.5px] px-[16px] py-[6px] text-[16px] font-normal transition-colors duration-150"
              style={{
                backgroundColor: active ? "#622C14" : "#FFFFFF",
                color: active ? "#FFFFFF" : "#141414",
              }}
            >
              {field}
            </button>
          );
        })}
      </div>

      {/* 2-Column Editorial Project Grid */}
      <div className="grid grid-cols-1 gap-[33px] md:grid-cols-2 md:gap-[41px]">
        {filtered.map((project) => (
          <button
            key={project.slug}
            type="button"
            onClick={() => setActiveProject(project)}
            className="group block text-left"
          >
            <WorkCardArtwork project={project} />
            <div className="mt-[11px] text-[18px] leading-[1.35] md:text-[22px]">
              <p className="font-bold text-[#141414] transition-colors duration-150 group-hover:text-[#622C14]">
                {project.title}
              </p>
              <p className="font-bold text-[#999999]">{project.client}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Clean Case Study Drawer */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
          onClick={() => setActiveProject(null)}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#141414]/60 p-[16px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[680px] rounded-[16.5px] bg-white p-[22px] text-[#141414] md:p-[44px]"
          >
            <div className="flex items-center justify-between text-[16px] font-bold text-[#999999]">
              <span>
                {activeProject.field} · {activeProject.year}
              </span>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="rounded-[5.5px] px-[11px] py-[6px] text-[#141414] hover:bg-[#F3F3F3]"
              >
                close
              </button>
            </div>
            <h2 className="mt-[16px] text-[30px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[40px]">
              {activeProject.title}
            </h2>
            <p className="mt-[6px] text-[18px] font-bold text-[#622C14]">
              {activeProject.client} — {activeProject.metric}
            </p>
            <p className="mt-[22px] text-[18px] leading-[1.55] text-[#141414]">
              {activeProject.summary}
            </p>
            <div className="mt-[33px]">
              <Link
                href="/contact"
                onClick={() => setActiveProject(null)}
                className="inline-flex h-[44px] items-center gap-[11px] rounded-[5.5px] bg-[#622C14] px-[22px] text-[18px] text-white transition-opacity hover:opacity-90"
              >
                <span>build a similar system</span>
                <ThonikArrow />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
