import type { Student } from "@prisma/client";

export type RiskLevel = "Eligible" | "At Risk" | "Not Eligible";

export type StudentSnapshot = Pick<Student, "cgpa" | "attendance" | "backlogs">;

export type CompanyRule = {
  name: "TCS" | "Infosys" | "Amazon";
  minCgpa?: number;
  minAttendance?: number;
  maxBacklogs?: number;
};

export const PLACEMENT_RULES = {
  minCgpa: 7,
  minAttendance: 75,
  maxBacklogs: 0
};

export const COMPANIES: CompanyRule[] = [
  { name: "TCS", minCgpa: 6, maxBacklogs: 0 },
  { name: "Infosys", minCgpa: 6.5, minAttendance: 75 },
  { name: "Amazon", minCgpa: 8, maxBacklogs: 0 }
];

export function evaluatePlacement(student: StudentSnapshot) {
  const reasons: string[] = [];

  if (student.cgpa < PLACEMENT_RULES.minCgpa) {
    reasons.push(`Increase CGPA above ${PLACEMENT_RULES.minCgpa.toFixed(1)} to become placement eligible.`);
  }
  if (student.attendance < PLACEMENT_RULES.minAttendance) {
    reasons.push(`Raise attendance to at least ${PLACEMENT_RULES.minAttendance}%.`);
  }
  if (student.backlogs > PLACEMENT_RULES.maxBacklogs) {
    reasons.push("Clear all existing backlogs before placement registration.");
  }

  let status: RiskLevel = "Eligible";
  if (student.backlogs > 0 || reasons.length >= 2) {
    status = "Not Eligible";
  } else if (reasons.length === 1) {
    status = "At Risk";
  }

  return {
    status,
    reasons,
    summary:
      status === "Eligible"
        ? "Eligible: You currently meet the college placement criteria."
        : `${status}: ${reasons.join(" ")}`
  };
}

export function evaluateCompany(student: StudentSnapshot, companyName: string) {
  const company = COMPANIES.find((item) => item.name === companyName);
  if (!company) {
    return { company: companyName, eligible: false, reasons: ["Unknown company selected."] };
  }

  const reasons: string[] = [];
  if (company.minCgpa !== undefined && student.cgpa < company.minCgpa) {
    reasons.push(`CGPA must be at least ${company.minCgpa}.`);
  }
  if (company.minAttendance !== undefined && student.attendance < company.minAttendance) {
    reasons.push(`Attendance must be at least ${company.minAttendance}%.`);
  }
  if (company.maxBacklogs !== undefined && student.backlogs > company.maxBacklogs) {
    reasons.push("Backlogs must be 0.");
  }

  return {
    company: company.name,
    eligible: reasons.length === 0,
    reasons
  };
}

export function generateAlerts(student: StudentSnapshot) {
  const alerts: { title: string; message: string; tone: "success" | "warning" | "danger" }[] = [];

  if (student.attendance < PLACEMENT_RULES.minAttendance) {
    alerts.push({
      title: "Attendance below threshold",
      message: `Current attendance is ${student.attendance}%. Keep it at or above 75%.`,
      tone: "danger"
    });
  } else if (student.attendance < 80) {
    alerts.push({
      title: "Attendance buffer is thin",
      message: "You are eligible, but a few missed classes can pull attendance below 75%.",
      tone: "warning"
    });
  }

  if (student.cgpa < PLACEMENT_RULES.minCgpa) {
    alerts.push({
      title: "CGPA below target",
      message: `Current CGPA is ${student.cgpa}. Aim for at least 7.0.`,
      tone: "danger"
    });
  } else if (student.cgpa < 7.5) {
    alerts.push({
      title: "CGPA near cutoff",
      message: "You meet the base rule, but higher-CGPA companies may remain out of reach.",
      tone: "warning"
    });
  }

  if (student.backlogs > 0) {
    alerts.push({
      title: "Existing backlogs",
      message: `${student.backlogs} backlog(s) must be cleared for most placement drives.`,
      tone: "danger"
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      title: "Placement profile is healthy",
      message: "No immediate academic eligibility risks detected.",
      tone: "success"
    });
  }

  return alerts;
}
