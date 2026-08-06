import { useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type { Role } from "@/types/auth";

export type AuthRoles = {
  role: Role | null;
  hasRole: (role: Role) => boolean;
  hasAnyRole: (...roles: Role[]) => boolean;
  isExternal: boolean;
  isMahasiswa: boolean;
};

export function useAuthRoles(): AuthRoles {
  const { user } = useAuth();
  const role = user?.role ?? null;

  return useMemo(
    () => ({
      role,
      hasRole: (requiredRole: Role) => role === requiredRole,
      hasAnyRole: (...requiredRoles: Role[]) => role !== null && requiredRoles.includes(role),
      isExternal: role === "external",
      isMahasiswa: role === "mahasiswa",
    }),
    [role],
  );
}
