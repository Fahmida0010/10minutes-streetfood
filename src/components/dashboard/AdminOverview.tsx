import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Heart, MessageSquare, Store } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export function AdminOverview() {
  const { data, isPending } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const [places, reviews, vendors, customers] = await Promise.all([
        supabase.from("restaurants").select("id", { count: "exact", head: true }),
        supabase.from("reviews").select("id", { count: "exact", head: true }),
        supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "vendor"),
        supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "customer"),
      ]);
      for (const result of [places, reviews, vendors, customers]) {
        if (result.error) throw result.error;
      }
      return {
        places: places.count ?? 0,
        reviews: reviews.count ?? 0,
        vendors: vendors.count ?? 0,
        customers: customers.count ?? 0,
      };
    },
  });

  const cards = [
    { label: "Food listings", value: data?.places, icon: Store },
    { label: "Vendor accounts", value: data?.vendors, icon: Heart },
    { label: "Customer accounts", value: data?.customers, icon: Heart },
    { label: "Customer reviews", value: data?.reviews, icon: MessageSquare },
  ];

  return (
    <main className="py-6 sm:py-10">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Admin overview</h1>
      <p className="mt-1 text-sm text-muted-foreground sm:text-base">Monitor the marketplace and keep listings useful for visitors.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <section key={card.label} className="min-w-0 rounded-2xl border bg-card p-4 shadow-card sm:p-5">
            <card.icon className="h-5 w-5 text-primary" aria-hidden="true" />
            <p className="mt-4 text-2xl font-extrabold sm:text-3xl">{isPending ? "—" : card.value}</p>
            <p className="mt-1 break-words text-xs text-muted-foreground sm:text-sm">{card.label}</p>
          </section>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to="/dashboard/admin/places" className="group rounded-2xl border bg-card p-5 shadow-card transition hover:shadow-pop">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-bold">Manage all places</h2>
              <p className="mt-1 text-sm text-muted-foreground">Review listings and control their public visibility.</p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-primary transition group-hover:translate-x-1" aria-hidden="true" />
          </div>
        </Link>
        <Link to="/dashboard/admin/reviews" className="group rounded-2xl border bg-card p-5 shadow-card transition hover:shadow-pop">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-bold">Moderate reviews</h2>
              <p className="mt-1 text-sm text-muted-foreground">Read customer feedback and remove inappropriate content.</p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-primary transition group-hover:translate-x-1" aria-hidden="true" />
          </div>
        </Link>
      </div>
    </main>
  );
}
