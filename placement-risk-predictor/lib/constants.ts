export const BRANCHES = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "AIDS"] as const;
export type BranchCode = (typeof BRANCHES)[number];

export const ROLES = ["STUDENT", "ADMIN"] as const;
export type UserRole = (typeof ROLES)[number];

export function isBranch(value: unknown): value is BranchCode {
  return typeof value === "string" && BRANCHES.includes(value as BranchCode);
}

export function isRole(value: unknown): value is UserRole {
  return typeof value === "string" && ROLES.includes(value as UserRole);
}
