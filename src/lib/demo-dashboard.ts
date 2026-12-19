// Sample-only models: this module has no auth, storage or database access.
export const DEMO_ROLES = ["vendor", "customer", "admin"] as const;
export type DemoRole = (typeof DEMO_ROLES)[number];
export const DEMO_PAGES = {
  vendor: [{ id: "places", label: "My places" }, { id: "new", label: "Add place" }],
  customer: [{ id: "saved", label: "Saved places" }, { id: "reviews", label: "My reviews" }],
  admin: [{ id: "overview", label: "Overview" }, { id: "places", label: "All places" }, { id: "reviews", label: "Reviews" }],
} as const;

export function isDemoRole(role: string): role is DemoRole {
  return DEMO_ROLES.some((value) => value === role);
}

export function demoPage(role: DemoRole, requested?: string): string {
  return DEMO_PAGES[role].find((page) => page.id === requested)?.id ?? DEMO_PAGES[role][0].id;
}

export interface DemoPlace {
  id: string;
  name: string;
  area: string;
  price: string;
  available: boolean;
}

export const SAMPLE_PLACES: DemoPlace[] = [
  { id: "sample-duck", name: "Roadside Duck Kitchen", area: "Market Road · Sample listing", price: "৳180–৳250", available: true },
  { id: "sample-fuchka", name: "Friends Fuchka Corner", area: "College Road · Sample listing", price: "৳60–৳120", available: true },
];

export const SAMPLE_REVIEWS = [
  { id: "sample-review-1", name: "Demo Customer", place: "Roadside Duck Kitchen", comment: "Freshly cooked duck curry and friendly service!", rating: 5 },
  { id: "sample-review-2", name: "Sample Visitor", place: "Friends Fuchka Corner", comment: "Crispy fuchka, a lovely evening snack.", rating: 4 },
];

export function toggleDemoPlace(places: DemoPlace[], id: string): DemoPlace[] {
  return places.map((place) => place.id === id ? { ...place, available: !place.available } : place);
}