import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ThonikArrow } from "@/components/EditorialArt";

export const metadata: Metadata = {
  title: "about",
  description: "Strategy, systems, impact — how Zinicon engineers websites, software, and AI automation.",
};

const DISCIPLINES = [
  {
    name: "strategy",
    detail:
      "Before writing a single line of code, we audit your data, map manual bottlenecks, and define measurable ROI with transparent third-party cost estimates.",
  },
  {
    name: "websites",
    detail:
      "Fast, editorial Next.js conversion engines built for sub-second speed, interactive lead qualification, and visibility across Google and AI search.",
  },
  {
    name: "software",
    detail:
      "Focused internal portals, PostgreSQL databases, and CRM/ERP bridges that replace fragile spreadsheets and give your team one source of truth.",
  },
  {
    name: "ai automation",
    detail:
      "Self-hosted n8n and schema-locked LLM pipelines with human-in-the-loop approval gates, fallback models, and hard monthly token spend caps.",
  },
];

export default function AboutPage() {
  return (
    <div className="px-[16px] pb-[55px] md:px-[33px]">
      {/* Exact thonik.nl/about oversized intro */}
      <div className="pt-[33px] pb-[44px] md:pt-[55px] md:pb-[55px]">
        <h1 className="text-[48px] font-normal leading-[1] tracking-[-0.02em] text-[#141414] sm:text-[72px] md:text-[96px]">
          Strategy, systems, impact
        </h1>
      </div>

      {/* 2-Column Editorial Philosophy */}
      <section className="grid grid-cols-1 gap-[22px] border-t border-[#E5E7EB] py-[44px] md:grid-cols-2 md:gap-[41px] md:py-[55px]">
        <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.015em] text-[#141414] md:text-[48px]">
          We are systems engineers at heart
        </h2>
        <div className="space-y-[22px] text-[18px] leading-[1.55] text-[#141414] md:text-[22px]">
          <p>
            Most agencies split your digital presence across disconnected vendors—one builds a slow
            brochure website, another maintains spreadsheets, and a third bolts on brittle AI
            scripts that break in production.
          </p>
          <p>
            Zinicon builds all three layers as one coherent architecture. Every repository, cloud
            account, database, and automation instance belongs 100% to your organization from day
            one, backed by a 30-day post-launch warranty.
          </p>
        </div>
      </section>

      {/* 4 Discipline Bands (matching thonik.nl/about discipline bands) */}
      <section className="border-t border-[#E5E7EB] py-[44px] md:py-[55px]">
        <div className="divide-y divide-[#E5E7EB]">
          {DISCIPLINES.map((item) => (
            <div
              key={item.name}
              className="grid grid-cols-1 gap-[16px] py-[22px] md:grid-cols-2 md:gap-[41px] md:py-[33px]"
            >
              <h3 className="text-[32px] font-bold leading-[1.1] lowercase text-[#622C14] md:text-[44px]">
                {item.name}
              </h3>
              <p className="text-[18px] leading-[1.55] text-[#141414] md:text-[22px]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Global Reach Band */}
      <section className="rounded-[16.5px] bg-[#622C14] p-[22px] text-white md:p-[55px]">
        <div className="grid grid-cols-1 gap-[22px] md:grid-cols-2 md:gap-[41px]">
          <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.015em] md:text-[48px]">
            Based in Dhaka, working worldwide
          </h2>
          <div className="flex flex-col items-start gap-[22px]">
            <p className="text-[18px] leading-[1.5] text-white/90 md:text-[22px]">
              We partner directly with founders and operations leaders across North America, Europe,
              the Middle East, and Bangladesh—starting with 14-day quick-win sprints or full
              connected system builds.
            </p>
            <Link href="/contact" className="thonik-btn">
              <span>start a conversation</span>
              <ThonikArrow />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
