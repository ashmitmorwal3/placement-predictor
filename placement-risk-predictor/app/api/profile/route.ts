import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isBranch } from "@/lib/constants";
import { evaluatePlacement, generateAlerts } from "@/lib/eligibility";

export async function GET() {
  try {
    const user = await requireUser();
    if (!user.student) return NextResponse.json({ error: "Student profile not found." }, { status: 404 });

    return NextResponse.json({
      student: user.student,
      eligibility: evaluatePlacement(user.student),
      alerts: generateAlerts(user.student)
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    if (!user.student) return NextResponse.json({ error: "Student profile not found." }, { status: 404 });

    const body = await request.json();
    const data = {
      name: String(body.name ?? user.student.name),
      rollNumber: String(body.rollNumber ?? user.student.rollNumber).toUpperCase(),
      branch: isBranch(body.branch) ? body.branch : user.student.branch,
      semester: Number(body.semester ?? user.student.semester),
      cgpa: Number(body.cgpa ?? user.student.cgpa),
      attendance: Number(body.attendance ?? user.student.attendance),
      backlogs: Number(body.backlogs ?? user.student.backlogs)
    };

    if (data.semester < 1 || data.semester > 8 || data.cgpa < 0 || data.cgpa > 10 || data.attendance < 0 || data.attendance > 100 || data.backlogs < 0) {
      return NextResponse.json({ error: "Profile values are outside valid ranges." }, { status: 400 });
    }

    const student = await prisma.student.update({
      where: { id: user.student.id },
      data
    });

    return NextResponse.json({
      student,
      eligibility: evaluatePlacement(student),
      alerts: generateAlerts(student)
    });
  } catch {
    return NextResponse.json({ error: "Could not update profile." }, { status: 400 });
  }
}
