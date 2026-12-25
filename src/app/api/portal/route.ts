import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const accessCode = (searchParams.get("code") || "ZIN-DEMO-2026").trim().toUpperCase();

    const project = await prisma.clientProject.findUnique({
      where: { accessCode },
      include: {
        milestones: { orderBy: { order: "asc" } },
        workflowLogs: { orderBy: { createdAt: "desc" }, take: 12 },
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: "No client workspace found for that access code. Try ZIN-DEMO-2026." },
        { status: 404 }
      );
    }

    return NextResponse.json({ project });
  } catch (error) {
    console.error("GET /api/portal error:", error);
    return NextResponse.json({ error: "Unable to load client portal" }, { status: 500 });
  }
}

const PortalActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("approve_hitl"),
    logId: z.string().min(1),
  }),
  z.object({
    action: z.literal("simulate_run"),
    projectId: z.string().min(1),
  }),
]);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = PortalActionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid portal action" }, { status: 400 });
    }

    if (parsed.data.action === "approve_hitl") {
      const updated = await prisma.workflowLog.update({
        where: { id: parsed.data.logId },
        data: {
          status: "APPROVED",
          summary: "Approved by human operator — proposal dispatched and logged to CRM.",
        },
      });
      return NextResponse.json({ log: updated });
    }

    const simulated = await prisma.workflowLog.create({
      data: {
        projectId: parsed.data.projectId,
        workflow: "Live Health Probe & Lead Router",
        status: "SUCCESS",
        latencyMs: Math.floor(620 + Math.random() * 480),
        summary: "End-to-end webhook, schema validator, and CRM write verified with zero errors.",
        payload: JSON.stringify({ probe: "ok", schemaValid: true, tokensUsed: 312 }),
      },
    });

    return NextResponse.json({ log: simulated }, { status: 201 });
  } catch (error) {
    console.error("POST /api/portal error:", error);
    return NextResponse.json({ error: "Unable to process portal action" }, { status: 500 });
  }
}
