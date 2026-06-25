import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isBranch } from "@/lib/constants";
import { evaluatePlacement } from "@/lib/eligibility";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    if (user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const url = new URL(request.url);
    const branch = url.searchParams.get("branch");
    const risk = url.searchParams.get("risk");

    const students = await prisma.student.findMany({
      where: isBranch(branch) ? { branch } : undefined,
      include: { user: { select: { email: true } } },
      orderBy: [{ branch: "asc" }, { rollNumber: "asc" }]
    });

    const enriched = students
      .map((student) => ({ ...student, eligibility: evaluatePlacement(student) }))
      .filter((student) => !risk || risk === "ALL" || student.eligibility.status === risk);

    return NextResponse.json({ students: enriched });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
