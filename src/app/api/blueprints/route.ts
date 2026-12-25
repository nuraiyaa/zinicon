import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");

    const blueprints = await prisma.blueprint.findMany({
      where: {
        ...(category && category !== "ALL" ? { category } : {}),
        ...(featured === "true" ? { featured: true } : {}),
      },
      orderBy: [{ featured: "desc" }, { timelineWeeks: "asc" }],
    });

    const formatted = blueprints.map((bp) => ({
      ...bp,
      stack: JSON.parse(bp.stack) as string[],
      architecture: JSON.parse(bp.architecture) as {
        step: string;
        layer: string;
        detail: string;
      }[],
    }));

    return NextResponse.json({ blueprints: formatted });
  } catch (error) {
    console.error("GET /api/blueprints error:", error);
    return NextResponse.json({ error: "Unable to load blueprints" }, { status: 500 });
  }
}
