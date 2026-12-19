import { createFileRoute } from "@tanstack/react-router";
import { AdminPlaces } from "@/components/dashboard/AdminPlaces";

export const Route = createFileRoute("/_authenticated/dashboard/admin/places")({
  head: () => ({
    meta: [
      { title: "Manage places — 10MinutesStreetfood" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPlaces,
});
