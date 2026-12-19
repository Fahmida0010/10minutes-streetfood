import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { FlaskConical, ShieldCheck, Store, Heart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEMO_PAGES, DEMO_ROLES, demoPage, isDemoRole, SAMPLE_PLACES, SAMPLE_REVIEWS, toggleDemoPlace, type DemoRole } from "@/lib/demo-dashboard";

export const Route = createFileRoute("/demo/$role")({
  validateSearch: (search: Record<string, unknown>): { section?: string } =>
    typeof search["section"] === "string" ? { section: search["section"] } : {},
  beforeLoad: ({ params }) => {
    if (!isDemoRole(params.role)) throw notFound();
  },
  head: () => ({ meta: [
    { title: "Demo dashboards — 10MinutesStreetfood" },
    { name: "description", content: "Try sample Vendor, Customer and Admin dashboards safely without an account." },
    { property: "og:title", content: "Demo dashboards — 10MinutesStreetfood" },
    { property: "og:description", content: "Explore three role-specific sample dashboards." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  notFoundComponent: () => <main className="mx-auto max-w-4xl p-8 text-center"><h1 className="text-2xl font-bold">Demo account not found</h1><Link to="/auth" className="mt-4 inline-block text-primary underline">Back to sign in</Link></main>,
  component: DemoPage,
});

function DemoPage() {
  const { role } = Route.useParams();
  const { section } = Route.useSearch();
  if (!isDemoRole(role)) return null;
  return <DemoDashboard key={role} role={role} section={demoPage(role, section)} />;
}

function DemoDashboard({ role, section }: { role: DemoRole; section: string }) {
  const [places, setPlaces] = useState(() => SAMPLE_PLACES.map((place) => ({ ...place })));
  const [reviews, setReviews] = useState(() => SAMPLE_REVIEWS.map((review) => ({ ...review })));
  const [saved, setSaved] = useState(["sample-duck", "sample-fuchka"]);
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [price, setPrice] = useState("");
  const [notice, setNotice] = useState("");
  const navigate = Route.useNavigate();
  const label = role === "vendor" ? "Vendor" : role === "customer" ? "Customer" : "Admin";
  const Icon = role === "admin" ? ShieldCheck : role === "vendor" ? Store : Heart;
  const title = DEMO_PAGES[role].find((page) => page.id === section)?.label ?? "Overview";
  const shownPlaces = role === "customer" ? places.filter((place) => saved.includes(place.id)) : role === "vendor" ? places.filter((place) => place.id !== "sample-fuchka") : places;
  const shownReviews = role === "customer" ? reviews.filter((review) => review.name === "Demo Customer") : reviews;

  return (
    <main className="mx-auto w-full max-w-6xl px-3 py-6 sm:px-4 sm:py-10">
      <section className="rounded-2xl border border-primary/30 bg-secondary p-4 text-secondary-foreground" aria-label="Demo mode">
        <p className="flex items-center gap-2 font-bold"><FlaskConical className="h-5 w-5 shrink-0" aria-hidden="true" /> Demo mode — sample data only</p>
        <p className="mt-2 text-sm">You are exploring a sample account, not signed in. Nothing here changes real listings, reviews or permissions. Changes reset on reload or when switching accounts.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-4">
          {DEMO_ROLES.map((value) => <Button asChild key={value} variant={role === value ? "default" : "outline"} className="rounded-xl"><Link to="/demo/$role" params={{ role: value }} search={{}} aria-current={role === value ? "page" : undefined}>{value === "vendor" ? "Vendor demo" : value === "customer" ? "Customer demo" : "Admin demo"}</Link></Button>)}
          <Button asChild variant="outline" className="rounded-xl"><Link to="/auth">Exit demo</Link></Button>
        </div>
      </section>
      <div className="mt-5 rounded-2xl border bg-card p-3 shadow-card">
        <h1 className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm font-semibold"><Icon className="h-4 w-4" aria-hidden="true" />{label} demo dashboard</h1>
        <nav aria-label={`${label} demo dashboard`} className={`mt-3 grid grid-cols-2 gap-2 ${role === "admin" ? "sm:grid-cols-3" : ""}`}>
          {DEMO_PAGES[role].map((page) => <Link key={page.id} to="/demo/$role" params={{ role }} search={{ section: page.id }} aria-current={section === page.id ? "page" : undefined} className={`rounded-xl px-2 py-3 text-center text-sm font-medium ${section === page.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>{page.label}</Link>)}
        </nav>
      </div>
      <h2 className="mt-8 text-2xl font-extrabold sm:text-3xl">{title}</h2>
      <p role="status" className="mt-2 text-sm text-primary">{notice}</p>
      {role === "admin" && section === "overview" && <>
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[{ label: "Food listings", value: places.length }, { label: "Visible listings", value: places.filter((place) => place.available).length }, { label: "Vendor accounts", value: 1 }, { label: "Customer reviews", value: reviews.length }].map((card) => <section key={card.label} className="min-w-0 rounded-2xl border bg-card p-4 shadow-card"><p className="text-3xl font-extrabold">{card.value}</p><h3 className="mt-2 text-sm text-muted-foreground">{card.label}</h3></section>)}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Button asChild variant="outline"><Link to="/demo/$role" params={{ role }} search={{ section: "places" }}>Manage all places</Link></Button>
          <Button asChild variant="outline"><Link to="/demo/$role" params={{ role }} search={{ section: "reviews" }}>Moderate reviews</Link></Button>
        </div>
      </>}
      {role === "vendor" && section === "new" && <form className="mt-5 max-w-xl space-y-4 rounded-2xl border bg-card p-5" onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim() || !area.trim() || !price.trim()) return;
        setPlaces((current) => [...current, { id: `sample-${current.length + 1}`, name: name.trim(), area: `${area.trim()} · Sample listing`, price: price.trim(), available: true }]);
        setName(""); setArea(""); setPrice(""); setNotice("Sample place added. Real listings are unchanged.");
        void navigate({ to: "/demo/$role", params: { role }, search: { section: "places" } });
      }}>
        <label className="block text-sm font-medium">Place name<Input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className="mt-2" /></label>
        <label className="block text-sm font-medium">Area<Input required maxLength={100} value={area} onChange={(event) => setArea(event.target.value)} className="mt-2" /></label>
        <label className="block text-sm font-medium">Price range<Input required maxLength={40} placeholder="৳100–৳200" value={price} onChange={(event) => setPrice(event.target.value)} className="mt-2" /></label>
        <Button type="submit" className="w-full sm:w-auto">Add sample place</Button>
      </form>}
      {(section === "places" || section === "saved") && <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {shownPlaces.map((place) => <article key={place.id} className="min-w-0 rounded-2xl border bg-card p-5 shadow-card">
          <Store className="h-8 w-8 text-primary" aria-hidden="true" /><h3 className="mt-3 break-words text-lg font-bold">{place.name}</h3><p className="mt-1 break-words text-sm text-muted-foreground">{place.area}</p><p className="mt-3 font-semibold">{place.price}</p>
          {role !== "customer" && <p className="mt-1 text-sm text-muted-foreground">{place.available ? "Visible" : "Hidden"}</p>}
          <Button variant="outline" className="mt-4 w-full rounded-xl" onClick={() => {
            if (role === "customer") { setSaved((current) => current.filter((id) => id !== place.id)); setNotice("Sample place removed from saved places."); }
            else { setPlaces((current) => toggleDemoPlace(current, place.id)); setNotice("Sample listing visibility updated. Real listings are unchanged."); }
          }}>{role === "customer" ? "Remove saved place" : place.available ? "Hide listing" : "Make visible"}</Button>
        </article>)}
        {shownPlaces.length === 0 && <p className="rounded-2xl border border-dashed p-8 text-muted-foreground">No sample places here.</p>}
      </div>}
      {section === "reviews" && <div className="mt-5 space-y-3">
        {shownReviews.map((review) => <article key={review.id} className="rounded-2xl border bg-card p-5 shadow-card"><h3 className="break-words font-bold">{review.place}</h3><p className="mt-1 text-sm text-muted-foreground">By {review.name}</p><p className="mt-3 inline-flex items-center gap-1 text-sm font-bold"><Star className="h-4 w-4 text-primary" aria-hidden="true" />{review.rating} / 5</p><p className="mt-2 text-sm text-muted-foreground">{review.comment}</p><Button variant="outline" className="mt-4 w-full sm:w-auto" aria-label={`Delete sample review by ${review.name}`} onClick={() => { setReviews((current) => current.filter((item) => item.id !== review.id)); setNotice("Sample review deleted. Real reviews are unchanged."); }}>Delete sample review</Button></article>)}
        {shownReviews.length === 0 && <p className="rounded-2xl border border-dashed p-8 text-muted-foreground">No sample reviews here.</p>}
      </div>}
    </main>
  );
}