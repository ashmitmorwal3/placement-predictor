"use client";

import type { Student } from "@prisma/client";
import { Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BRANCHES } from "@/lib/constants";

export function ProfileForm({ student }: { student: Student }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(formData: FormData) {
    setSaving(true);
    setMessage("");

    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(formData.entries()))
    });

    const result = await response.json();
    setSaving(false);

    if (!response.ok) {
      setMessage(result.error || "Could not update profile.");
      return;
    }

    setMessage("Profile updated.");
    router.refresh();
  }

  return (
    <form action={submit} className="rounded-md border border-line bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink">Profile</h2>
          <p className="text-sm text-slate-500">Keep these values current before placement season.</p>
        </div>
        <button className="focus-ring inline-flex h-10 items-center gap-2 rounded-md bg-brand px-3 text-sm font-semibold text-white hover:bg-teal-800" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving" : "Save"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Name" name="name" defaultValue={student.name} />
        <Field label="Roll Number" name="rollNumber" defaultValue={student.rollNumber} />
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Branch</span>
          <select name="branch" defaultValue={student.branch} className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3">
            {BRANCHES.map((branch) => (
              <option key={branch}>{branch}</option>
            ))}
          </select>
        </label>
        <Field label="Semester" name="semester" type="number" min={1} max={8} defaultValue={student.semester} />
        <Field label="CGPA" name="cgpa" type="number" min={0} max={10} step={0.01} defaultValue={student.cgpa} />
        <Field label="Attendance %" name="attendance" type="number" min={0} max={100} step={0.1} defaultValue={student.attendance} />
        <Field label="Backlogs" name="backlogs" type="number" min={0} defaultValue={student.backlogs} />
      </div>

      {message && <p className="mt-4 rounded-md border border-line bg-slate-50 px-3 py-2 text-sm text-slate-700">{message}</p>}
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  min,
  max,
  step
}: {
  label: string;
  name: string;
  defaultValue: string | number;
  type?: string;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input name={name} type={type} min={min} max={max} step={step} defaultValue={defaultValue} required className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3" />
    </label>
  );
}
