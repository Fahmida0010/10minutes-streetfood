import { describe, expect, it } from "vitest";
import { demoPage, isDemoRole, SAMPLE_PLACES, toggleDemoPlace } from "@/lib/demo-dashboard";

describe("isolated role demo dashboards", () => {
  it("offers only the three requested demo account types", () => {
    expect(["vendor", "customer", "admin"].every(isDemoRole)).toBe(true);
    expect(isDemoRole("owner")).toBe(false);
  });
  it("keeps customer pages separate from listing management", () => {
    expect(demoPage("customer", "saved")).toBe("saved");
    expect(demoPage("customer", "reviews")).toBe("reviews");
    expect(demoPage("customer", "places")).toBe("saved");
  });
  it("keeps vendor pages separate from moderation", () => {
    expect(demoPage("vendor", "new")).toBe("new");
    expect(demoPage("vendor", "reviews")).toBe("places");
  });
  it("gives the demo admin overview and moderation pages", () => {
    expect(demoPage("admin", "overview")).toBe("overview");
    expect(demoPage("admin", "places")).toBe("places");
    expect(demoPage("admin", "reviews")).toBe("reviews");
    expect(demoPage("admin", "new")).toBe("overview");
  });
  it("changes only the chosen in-memory sample and leaves the source unchanged", () => {
    const changed = toggleDemoPlace(SAMPLE_PLACES, "sample-duck");
    expect(changed.find((place) => place.id === "sample-duck")?.available).toBe(false);
    expect(changed.find((place) => place.id === "sample-fuchka")?.available).toBe(true);
    expect(SAMPLE_PLACES.find((place) => place.id === "sample-duck")?.available).toBe(true);
  });
});