import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";

export const Route = createFileRoute("/_authenticated/dashboard/reviews")({
  head: () => ({ meta: [{ title: "My reviews — 10MinutesStreetfood" }, { name: "robots", content: "noindex" }] }),
  component: MyReviews,
});

function MyReviews() {
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: ["my-reviews", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (
        await supabase
          .from("reviews")
          .select("id, rating, comment, created_at, restaurant_id, restaurants(name)")
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false })
      ).data ?? [],
  });
  return (
    <main className="py-6 sm:py-10">
      <h1 className="text-2xl font-extrabold sm:text-3xl">My reviews</h1>
      <div className="mt-6 space-y-3">
        {data?.map((r) => (
          <Link key={r.id} to="/place/$id" params={{ id: r.restaurant_id }} className="block rounded-2xl border bg-card p-4 shadow-card hover:shadow-pop">
            <p className="font-bold">{r.restaurants?.name ?? "Place"}</p>
            <p className="mt-1 flex items-center gap-1 text-sm text-accent-foreground">
              {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-accent text-accent" />)}
            </p>
            {r.comment && <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>}
          </Link>
        ))}
        {data?.length === 0 && (
          <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">You have not written any reviews yet.</p>
        )}
      </div>
    </main>
  );
}
