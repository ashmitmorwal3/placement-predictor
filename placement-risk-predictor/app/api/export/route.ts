import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isBranch } from "@/lib/constants";
import { evaluatePlacement } from "@/lib/eligibility";

function csvEscape(value: string | number) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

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

    const rows = students
      .map((student) => ({ ...student, eligibility: evaluatePlacement(student) }))
      .filter((student) => !risk || risk === "ALL" || student.eligibility.status === risk);

    const header = ["Name", "Email", "Roll Number", "Branch", "Semester", "CGPA", "Attendance", "Backlogs", "Risk Level", "Reasons"];
    const csv = [
      header.join(","),
      ...rows.map((student) =>
        [
          student.name,
          student.user.email,
          student.rollNumber,
          student.branch,
          student.semester,
          student.cgpa,
          student.attendance,
          student.backlogs,
          student.eligibility.status,
          student.eligibility.reasons.join(" ")
        ]
          .map(csvEscape)
          .join(",")
      )
    ].join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=placement-risk-report.csv"
      }
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
