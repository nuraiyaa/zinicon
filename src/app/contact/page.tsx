"use client";

import React, { useState } from "react";
import { ThonikArrow } from "@/components/EditorialArt";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [service, setService] = useState("Full Connected System");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          services: [service],
          budgetRange: "Scoped on kickoff",
          timeline: "Flexible",
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please complete all required fields (message min 10 chars).");
      } else {
        setReferenceCode(data.referenceCode);
      }
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="px-[16px] pb-[55px] md:px-[33px]">
      <div className="pt-[33px] pb-[44px] md:pt-[55px] md:pb-[55px]">
        <h1 className="text-[48px] font-normal leading-[1] tracking-[-0.02em] text-[#141414] sm:text-[72px] md:text-[96px]">
          Let&apos;s connect
        </h1>
      </div>

      {/* Exact thonik.nl/contact 3-column layout */}
      <div className="grid grid-cols-1 gap-[33px] border-t border-[#E5E7EB] pt-[33px] lg:grid-cols-3 lg:gap-[41px]">
        {/* Col 1: Studio details */}
        <div className="space-y-[22px] text-[18px] leading-[1.5]">
          <div>
            <p className="font-bold text-[#141414]">Zinicon</p>
            <p className="text-[#999999]">Dhaka, Bangladesh · Remote Worldwide</p>
          </div>
          <div className="space-y-[6px]">
            <p>
              <a href="mailto:hello@zinicon.com" className="thonik-underline font-bold">
                hello@zinicon.com
              </a>
            </p>
            <p className="text-[#999999]">Response within 24 hours by a lead engineer</p>
          </div>
        </div>

        {/* Col 2: Department contacts */}
        <div className="space-y-[22px] text-[18px] leading-[1.5]">
          <div>
            <p className="font-bold text-[#141414]">Work with us</p>
            <p className="text-[#999999]">Websites, custom software &amp; guardrailed AI</p>
          </div>
          <div>
            <p className="font-bold text-[#141414]">14-day Quick-Win Sprint</p>
            <p className="text-[#999999]">Fixed-scope build starting at $1,800 · 100% ownership</p>
          </div>
          <div>
            <p className="font-bold text-[#141414]">Careers &amp; Collaborations</p>
            <p className="text-[#999999]">Full-stack engineers &amp; automation architects</p>
          </div>
        </div>

        {/* Col 3: Full-Stack Inquiry Card */}
        <div className="rounded-[16.5px] bg-white p-[22px] md:p-[33px]">
          {referenceCode ? (
            <div className="space-y-[16px]">
              <p className="text-[16px] font-bold text-[#622C14]">Inquiry received</p>
              <h2 className="text-[28px] font-bold leading-[1.15] text-[#141414]">
                Reference: {referenceCode}
              </h2>
              <p className="text-[16px] text-[#999999]">
                Thank you, {name}. Our engineering team will review your brief and respond to{" "}
                {email} within 24 hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-[16px]">
              <h2 className="text-[22px] font-bold text-[#141414]">Start a project</h2>

              <div>
                <label htmlFor="c-name" className="block text-[14px] font-bold text-[#999999]">
                  Name
                </label>
                <input
                  id="c-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-[6px] h-[44px] w-full rounded-[5.5px] border border-[#E5E7EB] bg-[#F3F3F3] px-[11px] text-[16px] text-[#141414]"
                />
              </div>

              <div>
                <label htmlFor="c-email" className="block text-[14px] font-bold text-[#999999]">
                  Work email
                </label>
                <input
                  id="c-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="mt-[6px] h-[44px] w-full rounded-[5.5px] border border-[#E5E7EB] bg-[#F3F3F3] px-[11px] text-[16px] text-[#141414]"
                />
              </div>

              <div className="grid grid-cols-1 gap-[11px] sm:grid-cols-2">
                <div>
                  <label htmlFor="c-company" className="block text-[14px] font-bold text-[#999999]">
                    Company
                  </label>
                  <input
                    id="c-company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Optional"
                    className="mt-[6px] h-[44px] w-full rounded-[5.5px] border border-[#E5E7EB] bg-[#F3F3F3] px-[11px] text-[16px] text-[#141414]"
                  />
                </div>
                <div>
                  <label htmlFor="c-service" className="block text-[14px] font-bold text-[#999999]">
                    Focus
                  </label>
                  <select
                    id="c-service"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="mt-[6px] h-[44px] w-full rounded-[5.5px] border border-[#E5E7EB] bg-[#F3F3F3] px-[11px] text-[16px] text-[#141414]"
                  >
                    <option>Full Connected System</option>
                    <option>Website Engineering</option>
                    <option>Custom Software</option>
                    <option>AI Automation</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="c-msg" className="block text-[14px] font-bold text-[#999999]">
                  Tell us about your project
                </label>
                <textarea
                  id="c-msg"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What are we building or automating together?"
                  className="mt-[6px] w-full rounded-[5.5px] border border-[#E5E7EB] bg-[#F3F3F3] p-[11px] text-[16px] text-[#141414]"
                />
              </div>

              {error && <p className="text-[14px] font-bold text-[#622C14]">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-[44px] w-full items-center justify-center gap-[11px] rounded-[5.5px] bg-[#622C14] px-[22px] text-[18px] text-white transition-opacity duration-150 hover:opacity-90 disabled:opacity-50"
              >
                <span>{submitting ? "sending..." : "send brief"}</span>
                <ThonikArrow />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
