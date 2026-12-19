import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Heart, MessageSquare, Plus, ShieldCheck, Store, User } from "lucide-react";
import { useRole, type AppRole, type SelfServiceRole } from "@/lib/use-role";
import { canAccessDashboardPath } from "@/lib/dashboard-access";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardLayout,
});

const NAV = {
  vendor: [
    { to: "/dashboard", label: "My places", icon: Store, exact: true },
    { to: "/dashboard/new", label: "Add place", icon: Plus, exact: true },
  ],
  customer: [
    { to: "/dashboard", label: "Saved places", icon: Heart, exact: true },
    { to: "/dashboard/reviews", label: "My reviews", icon: MessageSquare, exact: true },
  ],
  admin: [
    { to: "/dashboard", label: "Overview", icon: ShieldCheck, exact: true },
    { to: "/dashboard/admin/places", label: "All places", icon: Store, exact: true },
    { to: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquare, exact: true },
  ],
} as const;

const ROLE_LABEL: Record<AppRole, string> = {
  vendor: "Vendor",
  customer: "Customer",
  admin: "Admin",
};

function DashboardLayout() {
  const { role, loading, chooseRole } = useRole();
  const { pathname } = useLocation();

  if (loading) return <main className="mx-auto max-w-4xl px-4 py-16 text-center text-muted-foreground">Loading…</main>;
  if (!role) return <RolePicker onPick={chooseRole} />;

  const blocked = !canAccessDashboardPath(role, pathname);

  return (
    <div className="mx-auto max-w-6xl px-3 pt-4 sm:px-4 sm:pt-6">
      <div className="rounded-2xl border bg-card p-3 shadow-card">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
          {role === "admin" ? <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> : <User className="h-3.5 w-3.5" aria-hidden="true" />}
          {ROLE_LABEL[role]} dashboard
        </span>
        <nav aria-label={`${ROLE_LABEL[role]} dashboard`} className={`mt-3 grid grid-cols-2 gap-2 ${NAV[role].length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {NAV[role].map((item) => (
            <Link
              key={item.to}
              to={item.to as "/dashboard"}
              activeOptions={{ exact: item.exact }}
              className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-center text-xs font-medium text-muted-foreground transition hover:bg-muted data-[status=active]:bg-primary data-[status=active]:text-primary-foreground sm:px-3 sm:text-sm"
            >
              <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
      {blocked ? (
        <p className="my-10 rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground sm:p-8 sm:text-base">
          This page is not available for your {ROLE_LABEL[role].toLowerCase()} account. Choose one of your dashboard pages above.
        </p>
      ) : (
        <Outlet />
      )}
    </div>
  );
}

function RolePicker({ onPick }: { onPick: (role: SelfServiceRole) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const pick = async (role: SelfServiceRole) => {
    setBusy(true);
    try {
      await onPick(role);
    } catch {
      toast.error("Could not save your choice, please try again");
    }
    setBusy(false);
  };
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-center">
      <h1 className="text-2xl font-extrabold sm:text-3xl">How will you use 10MinutesStreetfood?</h1>
      <p className="mt-2 text-muted-foreground">Pick one to open your dashboard. Admin access is assigned separately.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Button variant="outline" disabled={busy} className="h-auto flex-col gap-2 rounded-2xl p-6" onClick={() => pick("vendor")}>
          <Store className="!h-8 !w-8" aria-hidden="true" /> <span className="text-lg font-bold">I sell food (Vendor)</span>
          <span className="text-sm font-normal text-muted-foreground">Add your stall, menu, prices and deals</span>
        </Button>
        <Button variant="outline" disabled={busy} className="h-auto flex-col gap-2 rounded-2xl p-6" onClick={() => pick("customer")}>
          <Heart className="!h-8 !w-8" aria-hidden="true" /> <span className="text-lg font-bold">I want to eat (Customer)</span>
          <span className="text-sm font-normal text-muted-foreground">Save favourite places and see your reviews</span>
        </Button>
      </div>
    </main>
  );
}
