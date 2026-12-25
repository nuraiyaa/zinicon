export interface WorkProject {
  slug: string;
  title: string;
  client: string;
  field: "Websites" | "Software" | "AI Automation" | "Full Systems";
  year: string;
  metric: string;
  variant: "brown-grid" | "black-monolith" | "white-rings" | "brown-split" | "black-bars" | "white-typo" | "brown-nodes" | "black-diagonal";
  aspect?: "landscape" | "tall";
  summary: string;
}

export interface EditorialStory {
  slug: string;
  title: string;
  subtitle: string;
  date: string;
  readTime: string;
  variant: "dark-typo" | "brown-blocks" | "white-grid";
  excerpt: string;
}

export const WORK_PROJECTS: WorkProject[] = [
  {
    slug: "northstar-freight-lead-engine",
    title: "From 4-hour manual quotes to 42-second triage",
    client: "Northstar Supply Co.",
    field: "Full Systems",
    year: "2026",
    metric: "+38% qualified demos",
    variant: "brown-grid",
    summary: "Connected Next.js quote estimator, PostgreSQL dispatch desk, and guardrailed n8n AI lead qualifier with human approval gates.",
  },
  {
    slug: "veridian-order-copilot",
    title: "Policy-grounded support without hallucinated refunds",
    client: "Veridian Commerce",
    field: "AI Automation",
    year: "2026",
    metric: "74% ticket deflection",
    variant: "black-monolith",
    summary: "Unified live order verification API and RAG-grounded support copilot resolving tracking and policy inquiries automatically.",
  },
  {
    slug: "meridian-client-operations",
    title: "Six disconnected spreadsheets replaced by one platform",
    client: "Meridian Advisory",
    field: "Software",
    year: "2026",
    metric: "86% faster monthly close",
    variant: "white-rings",
    aspect: "tall",
    summary: "Multi-tenant client operations portal with confidence-scored invoice OCR, milestone approvals, and audit trails.",
  },
  {
    slug: "kestrel-conversion-web",
    title: "Sub-second web architecture built for Google and AI search",
    client: "Kestrel DevTools",
    field: "Websites",
    year: "2026",
    metric: "0.7s mobile LCP",
    variant: "brown-split",
    summary: "Editorial Next.js marketing platform with interactive ROI calculator and structured JSON-LD schema for generative answer engines.",
  },
  {
    slug: "apex-whatsapp-crm-bridge",
    title: "Never missing an after-hours B2B inquiry",
    client: "Apex Distributors",
    field: "AI Automation",
    year: "2026",
    metric: "24/7 guardrailed intake",
    variant: "black-bars",
    summary: "WhatsApp and web intake unified into a single CRM pipeline with structured JSON extraction and Slack human-in-the-loop review.",
  },
  {
    slug: "solstice-saas-billing-engine",
    title: "Automated billing and usage telemetry at scale",
    client: "Solstice Cloud",
    field: "Software",
    year: "2026",
    metric: "99.98% webhook accuracy",
    variant: "white-typo",
    summary: "Idempotent Stripe billing bridge, role-based customer dashboard, and automated token budget alerting.",
  },
  {
    slug: "harbor-logistics-portal",
    title: "Brand unity across web, internal ops, and automation",
    client: "Harbor Logistics Group",
    field: "Full Systems",
    year: "2026",
    metric: "100% client code ownership",
    variant: "brown-nodes",
    summary: "End-to-end digital overhaul deployed entirely inside the client's AWS and GitHub organization with zero vendor lock-in.",
  },
  {
    slug: "forma-studio-commerce",
    title: "Turning passive traffic into scoped project pipeline",
    client: "Forma Architectural",
    field: "Websites",
    year: "2026",
    metric: "3.1× inquiry conversion",
    variant: "black-diagonal",
    summary: "High-craft editorial web presence paired with an interactive project scope estimator and instant CRM routing.",
  },
];

export const EDITORIAL_STORIES: EditorialStory[] = [
  {
    slug: "why-autonomous-ai-fails-in-production",
    title: "Why autonomous AI agents fail in production",
    subtitle: "and how human-in-the-loop guardrails fix them",
    date: "Dec 2026",
    readTime: "4 min read",
    variant: "dark-typo",
    excerpt: "Checking a brittle bot's work takes longer than doing it manually. Here is how deterministic code and approval gates turn AI into reliable infrastructure.",
  },
  {
    slug: "zero-vendor-lock-in-agency-model",
    title: "Zero vendor lock-in is our default",
    subtitle: "why every Zinicon client owns 100% of their stack",
    date: "Nov 2026",
    readTime: "3 min read",
    variant: "brown-blocks",
    excerpt: "Too many businesses discover after launch that their agency holds their admin access and automation accounts hostage. We build directly inside your organization.",
  },
  {
    slug: "connecting-websites-software-and-ai",
    title: "One connected growth system",
    subtitle: "bridging web, custom software, and automation",
    date: "Oct 2026",
    readTime: "5 min read",
    variant: "white-grid",
    excerpt: "When three separate vendors build your website, CRM, and AI workflows, data breaks at every seam. Unified engineering eliminates the friction.",
  },
  {
    slug: "predictable-llm-api-budgets",
    title: "Ending surprise AI API bills",
    subtitle: "token caps, self-hosted n8n, and fallback routing",
    date: "Sep 2026",
    readTime: "4 min read",
    variant: "dark-typo",
    excerpt: "How we architect high-volume automation pipelines that cost $45/month instead of $900/month in runaway cloud tasks.",
  },
  {
    slug: "designing-for-ai-search-geo",
    title: "Designing websites for AI answer engines",
    subtitle: "structured clarity for Google, ChatGPT, and Perplexity",
    date: "Aug 2026",
    readTime: "4 min read",
    variant: "brown-blocks",
    excerpt: "Modern B2B buyers ask AI assistants who to hire before clicking a link. Clean semantic architecture and verifiable metrics win citations.",
  },
  {
    slug: "14-day-quick-win-sprints",
    title: "Prove ROI in 14 days",
    subtitle: "starting small before rebuilding everything",
    date: "Jul 2026",
    readTime: "3 min read",
    variant: "white-grid",
    excerpt: "Instead of six-month blind discovery phases, target one measurable operational bottleneck first and expand from verified results.",
  },
];
