import type { AppRole } from "@/lib/use-role";

/** Keep page access aligned with the role-specific navigation. Data access is also enforced by RLS. */
export function canAccessDashboardPath(role: AppRole, pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (path === "/dashboard") return true;

  if (role === "admin") {
    return path === "/dashboard/admin/places" || path === "/dashboard/admin/reviews";
  }

  if (role === "customer") return path === "/dashboard/reviews";

  if (path === "/dashboard/new") return true;
  return /^\/dashboard\/[^/]+$/.test(path) && path !== "/dashboard/reviews" && !path.startsWith("/dashboard/admin");
}
