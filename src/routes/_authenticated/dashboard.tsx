import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Heart, MessageSquare, Plus, Store, User } from "lucide-react";
import { useRole, type AppRole } from "@/lib/use-role";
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
} as const;

function DashboardLayout() {
  const { role, loading, chooseRole } = useRole();
  const { pathname } = useLocation();

  if (loading) return <main className="mx-auto max-w-4xl px-4 py-16 text-center text-muted-foreground">Loading…</main>;
  if (!role) return <RolePicker onPick={chooseRole} />;

  // Editing places is for vendors; reviews page is for customers.
  const vendorOnly = /^\/dashboard\/(?!reviews)[^/]+/.test(pathname);
  const customerOnly = pathname.startsWith("/dashboard/reviews");
  const blocked = (role === "customer" && vendorOnly) || (role === "vendor" && customerOnly);

  return (
    <div className="mx-auto max-w-5xl px-3 pt-6 sm:px-4">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-card p-2 shadow-card">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
          <User className="h-3.5 w-3.5" /> {role === "vendor" ? "Vendor" : "Customer"}
        </span>
        {NAV[role].map((n) => (
          <Link
            key={n.to}
            to={n.to as "/dashboard"}
            activeOptions={{ exact: n.exact }}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted data-[status=active]:bg-primary data-[status=active]:text-primary-foreground"
          >
            <n.icon className="h-4 w-4" /> {n.label}
          </Link>
        ))}
      </div>
      {blocked ? (
        <p className="my-10 rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
          This page is for {role === "vendor" ? "customers" : "vendors"} only.
        </p>
      ) : (
        <Outlet />
      )}
    </div>
  );
}

function RolePicker({ onPick }: { onPick: (r: AppRole) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const pick = async (r: AppRole) => {
    setBusy(true);
    try {
      await onPick(r);
    } catch {
      toast.error("Could not save your choice, please try again");
    }
    setBusy(false);
  };
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-center">
      <h1 className="text-2xl font-extrabold sm:text-3xl">How will you use 10MinutesStreetfood?</h1>
      <p className="mt-2 text-muted-foreground">Pick one to open your dashboard.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Button variant="outline" disabled={busy} className="h-auto flex-col gap-2 rounded-2xl p-6" onClick={() => pick("vendor")}>
          <Store className="!h-8 !w-8" /> <span className="text-lg font-bold">I sell food (Vendor)</span>
          <span className="text-sm font-normal text-muted-foreground">Add your stall, menu, prices and deals</span>
        </Button>
        <Button variant="outline" disabled={busy} className="h-auto flex-col gap-2 rounded-2xl p-6" onClick={() => pick("customer")}>
          <Heart className="!h-8 !w-8" /> <span className="text-lg font-bold">I want to eat (Customer)</span>
          <span className="text-sm font-normal text-muted-foreground">Save favourite places and see your reviews</span>
        </Button>
      </div>
    </main>
  );
}
