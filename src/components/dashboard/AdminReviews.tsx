import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function AdminReviews() {
  const qc = useQueryClient();
  const { data, isPending } = useQuery({
    queryKey: ["admin-reviews"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("id, restaurant_id, user_name, rating, comment, created_at, restaurants(name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("reviews").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-reviews"] }),
        qc.invalidateQueries({ queryKey: ["admin-overview"] }),
        qc.invalidateQueries({ queryKey: ["restaurant"] }),
        qc.invalidateQueries({ queryKey: ["restaurants"] }),
        qc.invalidateQueries({ queryKey: ["my-reviews"] }),
      ]);
      toast.success("Review removed");
    },
    onError: () => toast.error("Could not remove this review"),
  });

  return (
    <main className="py-6 sm:py-10">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Review moderation</h1>
      <p className="mt-1 text-sm text-muted-foreground sm:text-base">Customer feedback across every food listing.</p>

      <div className="mt-6 space-y-3">
        {data?.map((review) => (
          <article key={review.id} className="rounded-2xl border bg-card p-4 shadow-card">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <Link to="/place/$id" params={{ id: review.restaurant_id }} className="break-words font-bold text-primary underline-offset-4 hover:underline">
                  {review.restaurants?.name ?? "Food listing"}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">By {review.user_name} · {new Date(review.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 text-destructive"
                aria-label={`Delete review by ${review.user_name}`}
                disabled={remove.isPending}
                onClick={() => {
                  if (window.confirm("Remove this review permanently?")) remove.mutate(review.id);
                }}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
            <div className="mt-3 flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
              {Array.from({ length: review.rating }).map((_, index) => (
                <Star key={index} className="h-4 w-4 fill-accent text-accent" aria-hidden="true" />
              ))}
            </div>
            {review.comment && <p className="mt-2 break-words text-sm text-muted-foreground">{review.comment}</p>}
          </article>
        ))}
      </div>
      {isPending && <p className="mt-6 text-center text-muted-foreground">Loading reviews…</p>}
      {data?.length === 0 && <p className="mt-6 rounded-2xl border border-dashed p-8 text-center text-muted-foreground">No reviews to moderate.</p>}
    </main>
  );
}
