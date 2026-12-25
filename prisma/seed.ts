import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const blueprints = [
    {
      slug: "b2b-lead-engine-and-hitl-qualification",
      title: "Connected Lead Capture, Custom CRM & Guardrailed AI Qualifier",
      category: "FULL_SYSTEM",
      clientIndustry: "B2B Logistics & Freight",
      summary:
        "Replaced a slow brochure site and manual spreadsheet intake with a Next.js conversion site, a custom internal quote desk, and an n8n + LLM triage pipeline with human approval before pricing emails leave.",
      beforeMetric: "4.2 hours avg lead response",
      afterMetric: "42 seconds triage · +38% qualified demos",
      timelineWeeks: 5,
      stack: JSON.stringify([
        "Next.js",
        "PostgreSQL",
        "n8n Self-Hosted",
        "Structured JSON LLM",
        "Slack HITL Gate",
      ]),
      architecture: JSON.stringify([
        {
          step: "01",
          layer: "Website",
          detail: "Interactive freight quote estimator captures lane, weight, and urgency with sub-second LCP.",
        },
        {
          step: "02",
          layer: "AI Automation",
          detail: "Classifier enriches company domain, checks route feasibility, and drafts a structured quote.",
        },
        {
          step: "03",
          layer: "Human Gate",
          detail: "Account lead approves or edits high-value quotes (> $5k) inside Slack in one click.",
        },
        {
          step: "04",
          layer: "Custom Software",
          detail: "Approved deal syncs to internal dispatch portal with live margin tracking and audit log.",
        },
      ]),
      featured: true,
    },
    {
      slug: "ecommerce-order-ops-and-support-copilot",
      title: "Multi-Channel Order Portal & Guardrailed Support Copilot",
      category: "AI_AUTOMATION",
      clientIndustry: "D2C Commerce & Distribution",
      summary:
        "Built a unified order status API and RAG-grounded support copilot that resolves tracking, return eligibility, and invoice requests while escalating edge cases to human agents with full context.",
      beforeMetric: "110 hrs/week manual ticket triage",
      afterMetric: "74% deflection · 0 hallucinated refunds",
      timelineWeeks: 3,
      stack: JSON.stringify([
        "TypeScript",
        "Next.js API",
        "PostgreSQL",
        "n8n",
        "Policy-Grounded RAG",
      ]),
      architecture: JSON.stringify([
        {
          step: "01",
          layer: "Data Hygiene",
          detail: "Normalized SKU, shipment, and return policy tables into a single read-only verification API.",
        },
        {
          step: "02",
          layer: "AI Copilot",
          detail: "Answers tracking and policy queries strictly against live order records with schema validation.",
        },
        {
          step: "03",
          layer: "Guardrail",
          detail: "Any refund or damaged-item claim routes to a human agent with pre-drafted context.",
        },
      ]),
      featured: true,
    },
    {
      slug: "saas-client-operations-portal",
      title: "Multi-Tenant Client Operations & Automated Billing Platform",
      category: "SOFTWARE",
      clientIndustry: "Professional Services & Accounting",
      summary:
        "Engineered a custom client workspace replacing 6 disconnected tools—combining document intake, automated OCR invoice reconciliation, milestone approvals, and real-time margin reporting.",
      beforeMetric: "6 disconnected tools · 14 hrs/week reconciliation",
      afterMetric: "1 unified portal · 86% faster monthly close",
      timelineWeeks: 6,
      stack: JSON.stringify([
        "Next.js",
        "Prisma",
        "PostgreSQL",
        "Document OCR Pipeline",
        "Stripe Webhooks",
      ]),
      architecture: JSON.stringify([
        {
          step: "01",
          layer: "Software",
          detail: "Role-based client and staff workspace with audit trails and encrypted document storage.",
        },
        {
          step: "02",
          layer: "AI Automation",
          detail: "Line-item invoice extraction with confidence scoring and fallback review queue.",
        },
        {
          step: "03",
          layer: "Telemetry",
          detail: "Automated Slack alerts on failed webhooks, token cap thresholds, and overdue milestones.",
        },
      ]),
      featured: true,
    },
    {
      slug: "high-velocity-saas-marketing-engine",
      title: "GEO-Ready Conversion Website & Interactive Pricing Architecture",
      category: "WEBSITE",
      clientIndustry: "B2B Developer Tools",
      summary:
        "Rebuilt an agency-bloated marketing site into an ultra-fast Next.js architecture with interactive ROI calculators, structured Schema.org data for AI search engines, and zero third-party script drag.",
      beforeMetric: "4.8s mobile load · 1.1% demo conversion",
      afterMetric: "0.7s LCP · 3.4% qualified demo conversion",
      timelineWeeks: 2,
      stack: JSON.stringify([
        "Next.js App Router",
        "Tailwind CSS",
        "GSAP",
        "JSON-LD Schema",
        "Edge Caching",
      ]),
      architecture: JSON.stringify([
        {
          step: "01",
          layer: "Website",
          detail: "Server-rendered landing architecture with strict 4px grid and 99 Lighthouse performance.",
        },
        {
          step: "02",
          layer: "Conversion",
          detail: "Embedded interactive estimator that pre-qualifies leads before booking a call.",
        },
        {
          step: "03",
          layer: "GEO / SEO",
          detail: "Structured Organization, Service, and FAQ schemas optimized for AI answer engines.",
        },
      ]),
      featured: false,
    },
  ];

  for (const bp of blueprints) {
    await prisma.blueprint.upsert({
      where: { slug: bp.slug },
      update: bp,
      create: bp,
    });
  }

  const existingProject = await prisma.clientProject.findUnique({
    where: { accessCode: "ZIN-DEMO-2026" },
  });

  if (!existingProject) {
    await prisma.clientProject.create({
      data: {
        clientName: "Northstar Supply Co.",
        projectName: "Connected Lead & Order Automation System",
        accessCode: "ZIN-DEMO-2026",
        status: "ON_TRACK",
        uptimePercent: 99.94,
        monthlyApiSpend: 46.8,
        monthlyApiCap: 150.0,
        repoOwner: "github.com/northstar-supply/growth-system",
        cloudOwner: "Northstar Vercel Pro + AWS eu-west-1",
        milestones: {
          create: [
            {
              title: "Data Audit & System Architecture Spec",
              phase: "Phase 01",
              status: "COMPLETED",
              dueDate: "Week 1",
              order: 1,
            },
            {
              title: "Next.js Conversion Website & Quote Estimator",
              phase: "Phase 02",
              status: "COMPLETED",
              dueDate: "Week 2",
              order: 2,
            },
            {
              title: "Custom CRM Sync & Guardrailed AI Lead Triage",
              phase: "Phase 03",
              status: "IN_PROGRESS",
              dueDate: "Week 4",
              order: 3,
            },
            {
              title: "Load Testing, Full Ownership Handover & 30-Day Warranty",
              phase: "Phase 04",
              status: "UPCOMING",
              dueDate: "Week 5",
              order: 4,
            },
          ],
        },
        workflowLogs: {
          create: [
            {
              workflow: "Lead Intake & Domain Enrichment",
              status: "SUCCESS",
              latencyMs: 1180,
              summary: "Qualified enterprise RFQ from acme-freight.io (Score: 91/100) and synced to CRM.",
              payload: JSON.stringify({ score: 91, route: "EU-US", confidence: 0.96 }),
            },
            {
              workflow: "High-Value Quote Dispatch (> $5,000)",
              status: "HITL_PENDING",
              latencyMs: 940,
              summary: "Drafted $12,400 annual logistics proposal — awaiting human approval before sending.",
              payload: JSON.stringify({ dealValue: 12400, recipient: "ops@veridian-mfg.com" }),
            },
            {
              workflow: "Invoice OCR & ERP Reconciliation",
              status: "SUCCESS",
              latencyMs: 2140,
              summary: "Extracted 18 line items from PDF invoice #INV-8842 with 99.2% schema match.",
              payload: JSON.stringify({ invoice: "INV-8842", lineItems: 18, matched: true }),
            },
            {
              workflow: "Support Escalation Classifier",
              status: "FALLBACK_USED",
              latencyMs: 1620,
              summary: "Primary model timed out; automatic fallback model classified ticket without drop.",
              payload: JSON.stringify({ fallbackModel: "secondary-fast", ticketId: "SUP-419" }),
            },
          ],
        },
      },
    });
  }

  const existingInquiry = await prisma.inquiry.findUnique({
    where: { referenceCode: "ZIN-2026-1001" },
  });

  if (!existingInquiry) {
    await prisma.inquiry.create({
      data: {
        referenceCode: "ZIN-2026-1001",
        name: "Tariq Hasan",
        email: "tariq@apexdistributors.co",
        company: "Apex Distributors",
        services: JSON.stringify(["Website Engineering", "Guardrailed AI Automation"]),
        budgetRange: "$6,500 - $15,000",
        timeline: "4-6 weeks",
        message: "Need a fast B2B catalog website connected to automated WhatsApp/email quote triage.",
        estimatedMin: 7500,
        estimatedMax: 12500,
        status: "REVIEWED",
      },
    });
  }

  console.log("Zinicon database seeded successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
