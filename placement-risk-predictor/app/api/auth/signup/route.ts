import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSessionToken, setAuthCookie } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { isBranch } from "@/lib/constants";

export async function POST(request: Request) {
  const body = await request.json();
  const { email, password, name, rollNumber, branch, semester, cgpa, attendance, backlogs } = body;

  if (!email || !password || !name || !rollNumber || !isBranch(branch)) {
    return NextResponse.json({ error: "Missing required signup fields." }, { status: 400 });
  }

  if (String(password).length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  try {
    const user = await prisma.user.create({
      data: {
        email: String(email).toLowerCase(),
        passwordHash: hashPassword(String(password)),
        role: "STUDENT",
        student: {
          create: {
            name: String(name),
            rollNumber: String(rollNumber).toUpperCase(),
            branch,
            semester: Number(semester),
            cgpa: Number(cgpa),
            attendance: Number(attendance),
            backlogs: Number(backlogs)
          }
        }
      },
      include: { student: true }
    });

    setAuthCookie(createSessionToken({ userId: user.id, role: "STUDENT" }));
    return NextResponse.json({ user: { id: user.id, email: user.email, role: user.role, student: user.student } });
  } catch {
    return NextResponse.json({ error: "Email or roll number already exists." }, { status: 409 });
  }
}
