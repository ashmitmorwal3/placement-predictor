import { redirect } from "next/navigation";
import { AlertTriangle, BarChart3, CheckCircle2, ClipboardList } from "lucide-react";
import { CompanyChecker } from "@/components/CompanyChecker";
import { LogoutButton } from "@/components/LogoutButton";
import { ProfileForm } from "@/components/ProfileForm";
import { StatusBadge } from "@/components/StatusBadge";
import { evaluatePlacement, generateAlerts } from "@/lib/eligibility";
import { getCurrentUser } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role === "ADMIN") redirect("/admin");
  if (!user.student) redirect("/");

  const student = user.student;
  const eligibility = evaluatePlacement(student);
  const alerts = generateAlerts(student);

  return (
    <main className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand">Student Dashboard</p>
            <h1 className="text-2xl font-bold text-ink">Placement Risk Predictor</h1>
          </div>
          <LogoutButton />
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[1fr_360px]">
        <section className="space-y-6">
          <div className="rounded-md border border-line bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-ink">{student.name}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {student.rollNumber} · {student.branch} · Semester {student.semester}
                </p>
              </div>
              <StatusBadge status={eligibility.status} />
            </div>
            <p className="mt-4 rounded-md border border-line bg-slate-50 p-4 text-sm leading-6 text-slate-700">{eligibility.summary}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Metric icon={<BarChart3 className="h-5 w-5" />} label="CGPA" value={student.cgpa.toFixed(2)} />
            <Metric icon={<CheckCircle2 className="h-5 w-5" />} label="Attendance" value={`${student.attendance.toFixed(1)}%`} />
            <Metric icon={<ClipboardList className="h-5 w-5" />} label="Backlogs" value={student.backlogs} />
          </div>

          <ProfileForm student={student} />
        </section>

        <aside className="space-y-6">
          <section className="rounded-md border border-line bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber" />
              <h2 className="text-lg font-bold text-ink">Risk Alerts</h2>
            </div>
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div key={alert.title} className={`rounded-md border p-3 ${alert.tone === "danger" ? "border-red-200 bg-red-50" : alert.tone === "warning" ? "border-amber-200 bg-amber-50" : "border-emerald-200 bg-emerald-50"}`}>
                  <h3 className="font-semibold text-ink">{alert.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{alert.message}</p>
                </div>
              ))}
            </div>
          </section>

          <CompanyChecker />
        </aside>
      </div>
    </main>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="rounded-md border border-line bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-brand">{icon}</div>
      <div className="mt-4 text-3xl font-bold text-ink">{value}</div>
      <div className="mt-1 text-sm text-slate-500">{label}</div>
    </div>
  );
}
