import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PUBLIC_RESTAURANT_COLUMNS } from "@/lib/data";
import { categoryImage } from "@/lib/geo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AdminPlaces() {
  const qc = useQueryClient();
  const { data, isPending } = useQuery({
    queryKey: ["admin-places"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("restaurants")
        .select(PUBLIC_RESTAURANT_COLUMNS)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const visibility = useMutation({
    mutationFn: async ({ id, available }: { id: string; available: boolean }) => {
      const { error } = await supabase.from("restaurants").update({ available }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-places"] }),
        qc.invalidateQueries({ queryKey: ["admin-overview"] }),
        qc.invalidateQueries({ queryKey: ["restaurants"] }),
        qc.invalidateQueries({ queryKey: ["restaurant"] }),
        qc.invalidateQueries({ queryKey: ["my-places"] }),
      ]);
      toast.success("Listing visibility updated");
    },
    onError: () => toast.error("Could not update this listing"),
  });

  return (
    <main className="py-6 sm:py-10">
      <h1 className="text-2xl font-extrabold sm:text-3xl">All places</h1>
      <p className="mt-1 text-sm text-muted-foreground sm:text-base">Hide a listing from visitors or make it visible again.</p>

      <div className="mt-6 space-y-3">
        {data?.map((place) => (
          <article key={place.id} className="rounded-2xl border bg-card p-3 shadow-card sm:p-4">
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center">
              <img
                src={place.image_url || categoryImage(place.category)}
                alt=""
                loading="lazy"
                width={96}
                height={80}
                className="hidden h-20 w-24 rounded-xl object-cover sm:block"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="break-words font-bold">{place.name}</h2>
                  <Badge variant={place.available ? "default" : "secondary"}>{place.available ? "Visible" : "Hidden"}</Badge>
                </div>
                <p className="mt-1 break-words text-sm text-muted-foreground">{place.area} · {place.category.replace("_", " ")}</p>
                <Link to="/place/$id" params={{ id: place.id }} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
                  View listing <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <Button
                variant={place.available ? "outline" : "default"}
                size="sm"
                className="col-span-2 w-full sm:col-span-1 sm:w-auto"
                disabled={visibility.isPending}
                onClick={() => visibility.mutate({ id: place.id, available: !place.available })}
              >
                {place.available ? "Hide listing" : "Make visible"}
              </Button>
            </div>
          </article>
        ))}
      </div>
      {isPending && <p className="mt-6 text-center text-muted-foreground">Loading places…</p>}
      {data?.length === 0 && <p className="mt-6 rounded-2xl border border-dashed p-8 text-center text-muted-foreground">No food listings yet.</p>}
    </main>
  );
}
