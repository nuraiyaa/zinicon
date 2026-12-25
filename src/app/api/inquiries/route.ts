import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const InquirySchema = z.object({
  name: z.string().min(2, "Name is required").max(120),
  email: z.string().email("Valid email is required"),
  company: z.string().max(120).optional().default(""),
  services: z.array(z.string()).min(1, "Select at least one pillar"),
  budgetRange: z.string().min(2),
  timeline: z.string().min(2),
  message: z.string().min(10, "Please describe your system or bottleneck (min 10 characters)").max(2500),
  estimatedMin: z.number().int().optional(),
  estimatedMax: z.number().int().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = InquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const referenceCode = `ZIN-2026-${randomSuffix}`;

    const inquiry = await prisma.inquiry.create({
      data: {
        referenceCode,
        name: parsed.data.name.trim(),
        email: parsed.data.email.trim().toLowerCase(),
        company: parsed.data.company?.trim() || null,
        services: JSON.stringify(parsed.data.services),
        budgetRange: parsed.data.budgetRange,
        timeline: parsed.data.timeline,
        message: parsed.data.message.trim(),
        estimatedMin: parsed.data.estimatedMin ?? null,
        estimatedMax: parsed.data.estimatedMax ?? null,
      },
    });

    // Optional live n8n webhook dispatch when configured
    const webhookUrl = process.env.N8N_WEBHOOK_URL;
    if (webhookUrl) {
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "zinicon.inquiry.created",
          referenceCode: inquiry.referenceCode,
          name: inquiry.name,
          email: inquiry.email,
          company: inquiry.company,
          services: parsed.data.services,
          budgetRange: inquiry.budgetRange,
          timeline: inquiry.timeline,
          message: inquiry.message,
        }),
      }).catch(() => {
        // Non-blocking webhook dispatch
      });
    }

    return NextResponse.json(
      {
        id: inquiry.id,
        referenceCode: inquiry.referenceCode,
        status: inquiry.status,
        createdAt: inquiry.createdAt,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/inquiries error:", error);
    return NextResponse.json({ error: "Unable to submit inquiry" }, { status: 500 });
  }
}
