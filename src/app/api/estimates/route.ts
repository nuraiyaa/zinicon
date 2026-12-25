import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const EstimateSchema = z.object({
  email: z.string().email().optional().or(z.literal("")),
  teamSize: z.number().int().min(1).max(500),
  weeklyHours: z.number().int().min(1).max(160),
  hourlyRate: z.number().int().min(5).max(500),
  bottleneck: z.string().min(2).max(120),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = EstimateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid estimate parameters", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, teamSize, weeklyHours, hourlyRate, bottleneck } = parsed.data;
    // Realistic automation efficiency factor (65% of manual bottleneck hours reclaimed)
    const automationEfficiency = 0.65;
    const hoursReclaimed = Math.round(teamSize * weeklyHours * 50 * automationEfficiency);
    const annualSavings = Math.round(hoursReclaimed * hourlyRate);
    const typicalSystemCost = annualSavings > 60000 ? 12000 : annualSavings > 25000 ? 6500 : 2800;
    const monthlySavings = Math.max(annualSavings / 12, 1);
    const paybackMonths = Number(Math.max(1.2, Math.min(18, typicalSystemCost / monthlySavings)).toFixed(1));

    const saved = await prisma.roiEstimate.create({
      data: {
        email: email ? email.trim().toLowerCase() : null,
        teamSize,
        weeklyHours,
        hourlyRate,
        bottleneck,
        annualSavings,
        hoursReclaimed,
        paybackMonths,
      },
    });

    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    console.error("POST /api/estimates error:", error);
    return NextResponse.json({ error: "Unable to save ROI estimate" }, { status: 500 });
  }
}
