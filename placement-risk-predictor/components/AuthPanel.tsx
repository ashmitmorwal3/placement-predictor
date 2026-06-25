"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, ShieldCheck } from "lucide-react";
import { BRANCHES } from "@/lib/constants";

export function AuthPanel() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    setLoading(true);
    setError("");
    const payload = Object.fromEntries(formData.entries());

    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(result.error || "Could not authenticate.");
      return;
    }

    router.push(result.user.role === "ADMIN" ? "/admin" : "/dashboard");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-canvas">
      <section className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-[1fr_460px] lg:items-center">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-3 rounded-md border border-line bg-white px-4 py-3 shadow-sm">
            <GraduationCap className="h-6 w-6 text-brand" />
            <span className="text-sm font-semibold uppercase tracking-wide text-slate-600">Placement Risk Predictor</span>
          </div>

          <div className="max-w-2xl space-y-5">
            <h1 className="text-4xl font-bold leading-tight text-ink md:text-6xl">Stay placement-ready before the shortlist arrives.</h1>
            <p className="text-lg leading-8 text-slate-600">
              Students can track eligibility, company fit, and risk alerts. Admins get branch filters, risk analytics, and CSV reporting for placement readiness.
            </p>
          </div>

          <div className="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              ["7.0+", "CGPA target"],
              ["75%", "Attendance rule"],
              ["0", "Backlogs allowed"]
            ].map(([value, label]) => (
              <div key={label} className="rounded-md border border-line bg-white p-5 shadow-sm">
                <div className="text-3xl font-bold text-ink">{value}</div>
                <div className="mt-1 text-sm text-slate-500">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-line bg-white p-6 shadow-panel">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-ink">{mode === "login" ? "Sign in" : "Create student account"}</h2>
              <p className="mt-1 text-sm text-slate-500">Admin demo: admin@placement.local / admin12345</p>
            </div>
            <ShieldCheck className="h-8 w-8 text-brand" />
          </div>

          <div className="mb-5 grid grid-cols-2 rounded-md border border-line bg-slate-50 p-1">
            <button onClick={() => setMode("login")} className={`rounded px-3 py-2 text-sm font-semibold ${mode === "login" ? "bg-white shadow-sm" : "text-slate-500"}`}>
              Login
            </button>
            <button onClick={() => setMode("signup")} className={`rounded px-3 py-2 text-sm font-semibold ${mode === "signup" ? "bg-white shadow-sm" : "text-slate-500"}`}>
              Signup
            </button>
          </div>

          <form action={submit} className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Email</span>
              <input name="email" type="email" required className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Password</span>
              <input name="password" type="password" minLength={8} required className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3" />
            </label>

            {mode === "signup" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="text-sm font-medium text-slate-700">Name</span>
                  <input name="name" required className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3" />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Roll Number</span>
                  <input name="rollNumber" required className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3" />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Branch</span>
                  <select name="branch" defaultValue="CSE" className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3">
                    {BRANCHES.map((branch) => (
                      <option key={branch}>{branch}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Semester</span>
                  <input name="semester" type="number" min={1} max={8} defaultValue={6} required className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3" />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">CGPA</span>
                  <input name="cgpa" type="number" min={0} max={10} step={0.01} defaultValue={7.2} required className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3" />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Attendance %</span>
                  <input name="attendance" type="number" min={0} max={100} step={0.1} defaultValue={78} required className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3" />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Backlogs</span>
                  <input name="backlogs" type="number" min={0} defaultValue={0} required className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3" />
                </label>
              </div>
            )}

            {error && <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <button disabled={loading} className="focus-ring h-11 w-full rounded-md bg-brand px-4 font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? "Working..." : mode === "login" ? "Sign in" : "Create account"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
