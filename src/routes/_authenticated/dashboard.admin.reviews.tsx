import { createFileRoute } from "@tanstack/react-router";
import { AdminReviews } from "@/components/dashboard/AdminReviews";

export const Route = createFileRoute("/_authenticated/dashboard/admin/reviews")({
  head: () => ({
    meta: [
      { title: "Moderate reviews — 10MinutesStreetfood" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminReviews,
});
