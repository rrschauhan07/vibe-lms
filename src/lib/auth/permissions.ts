import type { Role } from "@/generated/prisma/enums";

export const ROLE_PRIORITY: Record<Role, number> = {
  ADMIN: 3,
  INSTRUCTOR: 2,
  STUDENT: 1,
};

export const canAccessAdmin = (role?: Role) => role === "ADMIN";

export const canAccessInstructor = (role?: Role) =>
  role === "ADMIN" || role === "INSTRUCTOR";

export const hasAtLeastRole = (role: Role | undefined, minimum: Role) => {
  if (!role) return false;
  return ROLE_PRIORITY[role] >= ROLE_PRIORITY[minimum];
};
