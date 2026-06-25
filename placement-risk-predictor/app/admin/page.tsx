import { redirect } from "next/navigation";
import { Download, Filter, Users } from "lucide-react";
import { LogoutButton } from "@/components/LogoutButton";
import { StatusBadge } from "@/components/StatusBadge";
import { getCurrentUser } from "@/lib/auth";
import { BRANCHES, isBranch } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { evaluatePlacement } from "@/lib/eligibility";

type SearchParams = {
  branch?: string;
  risk?: string;
};

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const branch = searchParams.branch;
  const risk = searchParams.risk || "ALL";
  const students = await prisma.student.findMany({
    where: isBranch(branch) ? { branch } : undefined,
    include: { user: { select: { email: true } } },
    orderBy: [{ branch: "asc" }, { rollNumber: "asc" }]
  });

  const enriched = students
    .map((student) => ({ ...student, eligibility: evaluatePlacement(student) }))
    .filter((student) => risk === "ALL" || student.eligibility.status === risk);

  const allStudents = await prisma.student.findMany();
  const summary = allStudents.reduce(
    (acc, student) => {
      const status = evaluatePlacement(student).status;
      if (status === "Eligible") acc.eligible += 1;
      if (status === "At Risk") acc.atRisk += 1;
      if (status === "Not Eligible") acc.notEligible += 1;
      return acc;
    },
    { eligible: 0, atRisk: 0, notEligible: 0 }
  );

  const branchStats = BRANCHES.map((item) => {
    const records = allStudents.filter((student) => student.branch === item);
    return {
      branch: item,
      total: records.length,
      eligible: records.filter((student) => evaluatePlacement(student).status === "Eligible").length,
      atRisk: records.filter((student) => evaluatePlacement(student).status === "At Risk").length,
      notEligible: records.filter((student) => evaluatePlacement(student).status === "Not Eligible").length
    };
  });

  const exportUrl = `/api/export?branch=${encodeURIComponent(branch || "ALL")}&risk=${encodeURIComponent(risk)}`;

  return (
    <main className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand">Admin Dashboard</p>
            <h1 className="text-2xl font-bold text-ink">Placement Risk Predictor</h1>
          </div>
          <LogoutButton />
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6">
        <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <Metric label="Total Students" value={allStudents.length} />
          <Metric label="Eligible" value={summary.eligible} />
          <Metric label="At Risk" value={summary.atRisk} />
          <Metric label="Not Eligible" value={summary.notEligible} />
        </section>

        <section className="rounded-md border border-line bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-brand" />
            <h2 className="text-lg font-bold text-ink">Branch-wise Statistics</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {branchStats.map((item) => (
              <div key={item.branch} className="rounded-md border border-line p-4">
                <div className="font-semibold text-ink">{item.branch}</div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-sm text-slate-600">
                  <span>Total: {item.total}</span>
                  <span>Eligible: {item.eligible}</span>
                  <span>At Risk: {item.atRisk}</span>
                  <span>Not Eligible: {item.notEligible}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-line bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-line p-5 lg:flex-row lg:items-end lg:justify-between">
            <form className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label>
                <span className="text-sm font-medium text-slate-700">Branch</span>
                <select name="branch" defaultValue={branch || "ALL"} className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3 sm:w-40">
                  <option value="ALL">All</option>
                  {BRANCHES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="text-sm font-medium text-slate-700">Risk level</span>
                <select name="risk" defaultValue={risk} className="focus-ring mt-1 h-11 w-full rounded-md border border-line px-3 sm:w-44">
                  <option value="ALL">All</option>
                  <option value="Eligible">Eligible</option>
                  <option value="At Risk">At Risk</option>
                  <option value="Not Eligible">Not Eligible</option>
                </select>
              </label>
              <button className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-slate-800">
                <Filter className="h-4 w-4" />
                Apply
              </button>
            </form>
            <a href={exportUrl} className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md bg-brand px-4 text-sm font-semibold text-white hover:bg-teal-800">
              <Download className="h-4 w-4" />
              Export CSV
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-line text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">CGPA</th>
                  <th className="px-4 py-3">Attendance</th>
                  <th className="px-4 py-3">Backlogs</th>
                  <th className="px-4 py-3">Risk</th>
                  <th className="px-4 py-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-white">
                {enriched.map((student) => (
                  <tr key={student.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">{student.name}</div>
                      <div className="text-xs text-slate-500">{student.rollNumber} · {student.user.email}</div>
                    </td>
                    <td className="px-4 py-3">{student.branch}</td>
                    <td className="px-4 py-3">{student.cgpa.toFixed(2)}</td>
                    <td className="px-4 py-3">{student.attendance.toFixed(1)}%</td>
                    <td className="px-4 py-3">{student.backlogs}</td>
                    <td className="px-4 py-3"><StatusBadge status={student.eligibility.status} /></td>
                    <td className="max-w-md px-4 py-3 text-slate-600">{student.eligibility.reasons.join(" ") || "Meets all rules."}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-line bg-white p-5 shadow-sm">
      <div className="text-3xl font-bold text-ink">{value}</div>
      <div className="mt-1 text-sm text-slate-500">{label}</div>
    </div>
  );
}
