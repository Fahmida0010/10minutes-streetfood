import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — 10MinutesStreetfood" },
      { name: "description", content: "Sign in to add a street food place or write reviews." },
      { property: "og:title", content: "Sign in — 10MinutesStreetfood" },
      { property: "og:description", content: "Sign in to add a street food place or write reviews." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({ email: z.string().trim().email().max(255), password: z.string().min(6).max(100) });

function AuthPage() {
  const nav = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState<"vendor" | "customer">("customer");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = schema.safeParse({ email, password });
    if (!p.success) { toast.error("Enter a valid email and a password of 6+ characters"); return; }
    setBusy(true);
    if (mode === "up") {
      const { error } = await supabase.auth.signUp({
        ...p.data,
        options: { emailRedirectTo: `${window.location.origin}/dashboard`, data: { role } },
      });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      toast.success("Check your email to confirm your account");
    } else {
      const { error } = await supabase.auth.signInWithPassword(p.data);
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      nav({ to: "/dashboard" });
    }
  }

  async function google() {
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (res.error) { toast.error("Google sign-in failed"); return; }
    if (res.redirected) { return; }
    nav({ to: "/dashboard" });
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{mode === "in" ? "Welcome back" : "Create your account"}</h1>
      <p className="mt-2 text-muted-foreground">Owners can add and update their place. Visitors can write reviews.</p>
      <Button variant="outline" size="lg" className="mt-6 w-full rounded-full" onClick={google}>
        Continue with Google
      </Button>
      <div className="my-6 text-center text-sm text-muted-foreground">or</div>
      <form onSubmit={submit} className="space-y-3">
        {mode === "up" && (
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Account type">
            {(["customer", "vendor"] as const).map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={role === r}
                onClick={() => setRole(r)}
                className={`rounded-xl border px-3 py-2 text-sm font-semibold ${role === r ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}
              >
                {r === "customer" ? "Customer" : "Vendor (seller)"}
              </button>
            ))}
          </div>
        )}
        <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" size="lg" className="w-full rounded-full" disabled={busy}>
          {mode === "in" ? "Sign in" : "Sign up"}
        </Button>
      </form>
      <button className="mt-4 text-sm text-primary underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
      </button>
      <section className="mt-8 rounded-2xl border bg-card p-4 shadow-card" aria-label="Demo login">
        <h2 className="text-lg font-bold">Try a demo account</h2>
        <p className="mt-2 text-sm text-muted-foreground">No password needed. Explore sample dashboards without signing in or changing real data. Demo changes reset when you leave or reload.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {(["vendor", "customer", "admin"] as const).map((demoRole) => (
            <Button key={demoRole} asChild variant="outline" className="rounded-xl px-2">
              <Link to="/demo/$role" params={{ role: demoRole }} search={{}}>
                {demoRole === "vendor" ? "Vendor demo" : demoRole === "customer" ? "Customer demo" : "Admin demo"}
              </Link>
            </Button>
          ))}
        </div>
      </section>
    </main>
  );
}
