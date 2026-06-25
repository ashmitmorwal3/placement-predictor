import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSessionToken, setAuthCookie } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { isRole } from "@/lib/constants";

export async function POST(request: Request) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: String(email).toLowerCase() },
    include: { student: true }
  });

  if (!user || !isRole(user.role) || !verifyPassword(String(password), user.passwordHash)) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  setAuthCookie(createSessionToken({ userId: user.id, role: user.role }));
  return NextResponse.json({ user: { id: user.id, email: user.email, role: user.role, student: user.student } });
}
