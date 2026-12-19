import { describe, expect, it } from "vitest";
import { canAccessDashboardPath } from "@/lib/dashboard-access";

describe("role-based dashboard page access", () => {
  it("limits customers to saved places and their own reviews", () => {
    expect(canAccessDashboardPath("customer", "/dashboard")).toBe(true);
    expect(canAccessDashboardPath("customer", "/dashboard/reviews")).toBe(true);
    expect(canAccessDashboardPath("customer", "/dashboard/new")).toBe(false);
    expect(canAccessDashboardPath("customer", "/dashboard/admin/places")).toBe(false);
  });

  it("limits vendors to their listing pages", () => {
    expect(canAccessDashboardPath("vendor", "/dashboard")).toBe(true);
    expect(canAccessDashboardPath("vendor", "/dashboard/new")).toBe(true);
    expect(canAccessDashboardPath("vendor", "/dashboard/place-id")).toBe(true);
    expect(canAccessDashboardPath("vendor", "/dashboard/reviews")).toBe(false);
    expect(canAccessDashboardPath("vendor", "/dashboard/admin/reviews")).toBe(false);
  });

  it("gives admins only the overview and moderation pages", () => {
    expect(canAccessDashboardPath("admin", "/dashboard")).toBe(true);
    expect(canAccessDashboardPath("admin", "/dashboard/admin/places")).toBe(true);
    expect(canAccessDashboardPath("admin", "/dashboard/admin/reviews")).toBe(true);
    expect(canAccessDashboardPath("admin", "/dashboard/new")).toBe(false);
    expect(canAccessDashboardPath("admin", "/dashboard/reviews")).toBe(false);
  });
});
