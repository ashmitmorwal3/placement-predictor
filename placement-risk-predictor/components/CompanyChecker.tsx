"use client";

import { Building2, CheckCircle2, Search, XCircle } from "lucide-react";
import { useState } from "react";

const companies = ["TCS", "Infosys", "Amazon"];

export function CompanyChecker() {
  const [company, setCompany] = useState("TCS");
  const [result, setResult] = useState<{ company: string; eligible: boolean; reasons: string[] } | null>(null);
  const [loading, setLoading] = useState(false);

  async function check() {
    setLoading(true);
    const response = await fetch("/api/company-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company })
    });
    setResult(await response.json());
    setLoading(false);
  }

  return (
    <section className="rounded-md border border-line bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Building2 className="h-5 w-5 text-brand" />
        <div>
          <h2 className="text-lg font-bold text-ink">Company Eligibility</h2>
          <p className="text-sm text-slate-500">Check your profile against sample company rules.</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <select value={company} onChange={(event) => setCompany(event.target.value)} className="focus-ring h-11 flex-1 rounded-md border border-line px-3">
          {companies.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <button onClick={check} className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-slate-800" disabled={loading}>
          <Search className="h-4 w-4" />
          {loading ? "Checking" : "Check"}
        </button>
      </div>

      {result && (
        <div className={`mt-4 rounded-md border p-4 ${result.eligible ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"}`}>
          <div className="flex items-center gap-2 font-semibold">
            {result.eligible ? <CheckCircle2 className="h-5 w-5 text-emerald-700" /> : <XCircle className="h-5 w-5 text-red-700" />}
            {result.eligible ? `Eligible for ${result.company}` : `Not eligible for ${result.company}`}
          </div>
          {result.reasons.length > 0 && <p className="mt-2 text-sm text-slate-700">{result.reasons.join(" ")}</p>}
        </div>
      )}
    </section>
  );
}
