import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { evaluatePlacement } from "@/lib/eligibility";

export async function GET() {
  try {
    const user = await requireUser();
    if (user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const students = await prisma.student.findMany();
    const summary = { eligible: 0, atRisk: 0, notEligible: 0 };
    const branchStats: Record<string, { total: number; eligible: number; atRisk: number; notEligible: number }> = {};

    for (const student of students) {
      const status = evaluatePlacement(student).status;
      if (!branchStats[student.branch]) {
        branchStats[student.branch] = { total: 0, eligible: 0, atRisk: 0, notEligible: 0 };
      }
      branchStats[student.branch].total += 1;

      if (status === "Eligible") {
        summary.eligible += 1;
        branchStats[student.branch].eligible += 1;
      } else if (status === "At Risk") {
        summary.atRisk += 1;
        branchStats[student.branch].atRisk += 1;
      } else {
        summary.notEligible += 1;
        branchStats[student.branch].notEligible += 1;
      }
    }

    return NextResponse.json({ summary, branchStats });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
