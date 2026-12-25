import { NextResponse } from "next/server";
import { z } from "zod";

const ScopeRequestSchema = z.object({
  problem: z.string().min(12, "Describe your operational bottleneck in at least 12 characters").max(1200),
  industry: z.string().max(80).optional().default("General B2B"),
});

interface ScopeRecommendation {
  mode: "live_llm" | "architecture_engine";
  summary: string;
  timelineWeeks: string;
  estimatedRange: string;
  estimatedMonthlyApiCost: string;
  layers: {
    layer: string;
    title: string;
    detail: string;
    stack: string[];
  }[];
  guardrails: string[];
}

function buildDeterministicScope(problem: string, industry: string): ScopeRecommendation {
  const lower = problem.toLowerCase();

  const isLeadOrSales =
    lower.includes("lead") ||
    lower.includes("whatsapp") ||
    lower.includes("sales") ||
    lower.includes("quote") ||
    lower.includes("crm") ||
    lower.includes("follow");

  const isInvoiceOrOps =
    lower.includes("invoice") ||
    lower.includes("pdf") ||
    lower.includes("sheet") ||
    lower.includes("data") ||
    lower.includes("report") ||
    lower.includes("billing") ||
    lower.includes("accounting");

  const isSupport =
    lower.includes("support") ||
    lower.includes("ticket") ||
    lower.includes("customer") ||
    lower.includes("order") ||
    lower.includes("chat");

  if (isLeadOrSales) {
    return {
      mode: "architecture_engine",
      summary: `Unified intake and qualification architecture for ${industry}—capturing structured leads on your site, scoring intent automatically, and routing high-value replies through a human approval gate.`,
      timelineWeeks: "3–4 weeks",
      estimatedRange: "$4,500 – $8,500",
      estimatedMonthlyApiCost: "$35 – $80 / mo (Hosting + n8n + LLM tokens)",
      layers: [
        {
          layer: "01 Website Layer",
          title: "Interactive Qualification & Instant Quote Funnel",
          detail: "Replace generic contact forms with a structured Next.js intake that captures budget, urgency, and service scope cleanly.",
          stack: ["Next.js", "TypeScript", "Zod Validation"],
        },
        {
          layer: "02 Software Layer",
          title: "Centralized Deal Desk & CRM Sync",
          detail: "Single PostgreSQL lead ledger synced bi-directionally with your CRM so no inquiry drops across WhatsApp, email, or web.",
          stack: ["PostgreSQL", "Prisma", "Webhook API"],
        },
        {
          layer: "03 Guardrailed AI",
          title: "Intent Classifier & Draft Responder",
          detail: "Enriches lead domain, scores fit against your ICP, and drafts tailored replies—holding custom pricing quotes for one-click human approval.",
          stack: ["n8n Self-Hosted", "Structured JSON LLM", "Slack / WhatsApp Gate"],
        },
      ],
      guardrails: [
        "Strict JSON schema validation before any CRM write",
        "Human-in-the-loop approval for quotes above your threshold",
        "Hard monthly LLM token cap + automatic fallback model",
        "100% client ownership of Git repo, database, and n8n instance",
      ],
    };
  }

  if (isInvoiceOrOps) {
    return {
      mode: "architecture_engine",
      summary: `Automated document ingestion and reconciliation system for ${industry}—eliminating manual spreadsheet copying while preserving a verifiable human audit trail.`,
      timelineWeeks: "4–5 weeks",
      estimatedRange: "$6,500 – $12,000",
      estimatedMonthlyApiCost: "$45 – $110 / mo (VPS + OCR/LLM API)",
      layers: [
        {
          layer: "01 Website / Portal Layer",
          title: "Secure Document Upload & Review Workspace",
          detail: "Clean client and team portal for uploading PDFs, viewing extracted line items, and approving exceptions in one screen.",
          stack: ["Next.js", "Role-Based Auth", "Encrypted Storage"],
        },
        {
          layer: "02 Software Layer",
          title: "Normalized Ledger & Accounting Sync",
          detail: "Validates totals, tax rates, and vendor IDs deterministically in code before syncing to Xero, QuickBooks, or your ERP.",
          stack: ["TypeScript", "PostgreSQL", "Deterministic Math Validator"],
        },
        {
          layer: "03 Guardrailed AI",
          title: "Confidence-Scored OCR Extraction Pipeline",
          detail: "Extracts structured line items from messy invoices and routes any document below 95% confidence straight to a human reviewer.",
          stack: ["n8n", "Vision/Document LLM", "Confidence Routing"],
        },
      ],
      guardrails: [
        "Math reconciliation verified in deterministic code, never by the LLM",
        "Automatic quarantine queue for low-confidence documents",
        "Immutable audit log of every extraction and approval",
        "Zero vendor lock-in—deployed inside your cloud account",
      ],
    };
  }

  if (isSupport) {
    return {
      mode: "architecture_engine",
      summary: `Policy-grounded support copilot and live order-lookup system for ${industry}—resolving routine inquiries instantly while escalating nuanced cases with full context.`,
      timelineWeeks: "3–4 weeks",
      estimatedRange: "$5,000 – $9,500",
      estimatedMonthlyApiCost: "$40 – $95 / mo (API + Vector Store)",
      layers: [
        {
          layer: "01 Website Layer",
          title: "Self-Service Status Portal & Embedded Assistant",
          detail: "Fast customer lookup interface that answers order, booking, or account status queries without waiting in a ticket queue.",
          stack: ["Next.js", "Edge API", "Accessible UI"],
        },
        {
          layer: "02 Software Layer",
          title: "Read-Only Verification API & Escalation Inbox",
          detail: "Connects cleanly to your existing store or database so responses are grounded in live records, not guesswork.",
          stack: ["REST / Webhook Bridge", "PostgreSQL", "Audit Logging"],
        },
        {
          layer: "03 Guardrailed AI",
          title: "Grounded RAG Copilot with Escalation Rules",
          detail: "Answers strictly from verified policy docs and live status; automatically hands off refund or complaint threads to human staff.",
          stack: ["Policy RAG", "Sentiment Escalation", "Fallback Routing"],
        },
      ],
      guardrails: [
        "Zero unverified promises—strict citation to policy documents",
        "No autonomous refunds or destructive account edits without human approval",
        "Real-time Slack alert on elevated fallback or escalation rates",
        "30-day post-launch tuning warranty included",
      ],
    };
  }

  return {
    mode: "architecture_engine",
    summary: `Connected three-layer growth system tailored for ${industry}—unifying your web presence, internal operational data, and guardrailed workflow automation.`,
    timelineWeeks: "4–6 weeks",
    estimatedRange: "$6,500 – $14,000",
    estimatedMonthlyApiCost: "$50 – $120 / mo (Hosting + Automation + LLM)",
    layers: [
      {
        layer: "01 Website Layer",
        title: "Conversion-Engineered Web Architecture",
        detail: "Sub-second Next.js web platform with interactive qualification tools and SEO/GEO structured data.",
        stack: ["Next.js App Router", "Tailwind CSS", "JSON-LD Schema"],
      },
      {
        layer: "02 Software Layer",
        title: "Custom Operations Dashboard & Unified Database",
        detail: "Eliminates fragmented spreadsheets by centralizing clients, tasks, and reporting in one clean TypeScript application.",
        stack: ["TypeScript", "PostgreSQL", "Prisma ORM"],
      },
      {
        layer: "03 Guardrailed AI",
        title: "Monitored Workflow & Triage Pipelines",
        detail: "Automates repetitive intake, classification, and reporting with human approval gates and automatic error recovery.",
        stack: ["n8n", "Structured LLM APIs", "Slack Telemetry"],
      },
    ],
    guardrails: [
      "Full source code and cloud account ownership from day one",
      "Deterministic validation around every AI decision point",
      "Transparent third-party API budget caps and alerts",
      "30-day post-launch warranty and live monitoring dashboard",
    ],
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ScopeRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { problem, industry } = parsed.data;

    // Optional live OpenAI call when OPENAI_API_KEY is configured
    const openAiKey = process.env.OPENAI_API_KEY;
    if (openAiKey) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openAiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  "You are a senior systems architect at Zinicon (Websites, Custom Software, Guardrailed AI Automation). Return strict JSON with keys: summary, timelineWeeks, estimatedRange, estimatedMonthlyApiCost, layers (array of 3 objects: layer, title, detail, stack array), guardrails (array of 4 concise strings). Plain engineering language, no hype.",
              },
              {
                role: "user",
                content: `Industry: ${industry}. Operational bottleneck: ${problem}`,
              },
            ],
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const content = data.choices?.[0]?.message?.content;
          if (content) {
            const parsedLlm = JSON.parse(content);
            return NextResponse.json({ mode: "live_llm", ...parsedLlm });
          }
        }
      } catch {
        // Gracefully fall back to deterministic architecture engine
      }
    }

    const recommendation = buildDeterministicScope(problem, industry);
    return NextResponse.json(recommendation);
  } catch (error) {
    console.error("POST /api/ai-scope error:", error);
    return NextResponse.json({ error: "Unable to generate scope recommendation" }, { status: 500 });
  }
}
