import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

function isAuthorized(request: Request): boolean {
  const code = request.headers.get("x-admin-code") || "";
  const expected = process.env.ADMIN_ACCESS_CODE || "ZINICON-ADMIN-2026";
  return code === expected;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Invalid admin access code" }, { status: 401 });
  }

  try {
    const [inquiries, estimates, projects] = await Promise.all([
      prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      prisma.roiEstimate.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      prisma.clientProject.findMany({
        include: { milestones: { orderBy: { order: "asc" } } },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      inquiries: inquiries.map((i) => ({
        ...i,
        services: JSON.parse(i.services) as string[],
      })),
      estimates,
      projects,
    });
  } catch (error) {
    console.error("GET /api/admin error:", error);
    return NextResponse.json({ error: "Unable to load admin data" }, { status: 500 });
  }
}

const UpdateStatusSchema = z.object({
  inquiryId: z.string().min(1),
  status: z.enum(["NEW", "REVIEWED", "SCHEDULED"]),
});

export async function PATCH(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Invalid admin access code" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = UpdateStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status payload" }, { status: 400 });
    }

    const updated = await prisma.inquiry.update({
      where: { id: parsed.data.inquiryId },
      data: { status: parsed.data.status },
    });

    return NextResponse.json({ inquiry: updated });
  } catch (error) {
    console.error("PATCH /api/admin error:", error);
    return NextResponse.json({ error: "Unable to update inquiry status" }, { status: 500 });
  }
}
