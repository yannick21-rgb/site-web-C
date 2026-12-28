import type { Role } from "@/lib/types";

export function canManageProducts(role: Role): boolean {
  return role === "ADMIN" || role === "GERANT";
}

export function canRecordMovements(role: Role): boolean {
  return role === "ADMIN" || role === "GERANT" || role === "EMPLOYE";
}

export function canManageUsers(role: Role): boolean {
  return role === "ADMIN";
}

export function canViewDashboard(role: Role): boolean {
  return role === "ADMIN" || role === "GERANT" || role === "EMPLOYE";
}