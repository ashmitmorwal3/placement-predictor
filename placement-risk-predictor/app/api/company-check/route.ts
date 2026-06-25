import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { evaluateCompany } from "@/lib/eligibility";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (!user.student) return NextResponse.json({ error: "Student profile not found." }, { status: 404 });

    const { company } = await request.json();
    return NextResponse.json(evaluateCompany(user.student, String(company)));
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
