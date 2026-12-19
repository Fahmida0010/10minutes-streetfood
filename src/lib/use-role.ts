import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";

export type AppRole = "vendor" | "customer" | "admin";
export type SelfServiceRole = Exclude<AppRole, "admin">;

/** The signed-in user's account type (vendor or customer); null until they choose one. */
export function useRole() {
  const { user, loading } = useAuth();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["my-role", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<AppRole | null> => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", user!.id).maybeSingle();
      if (data) return data.role;
      // Role picked on the sign-up form is saved on first visit.
      const picked = user!.user_metadata?.["role"];
      if (picked === "vendor" || picked === "customer") {
        const { error } = await supabase.from("user_roles").insert({ user_id: user!.id, role: picked });
        if (!error) return picked;
      }
      return null;
    },
  });
  const chooseRole = async (role: SelfServiceRole) => {
    if (!user) return;
    const { error } = await supabase.from("user_roles").insert({ user_id: user.id, role });
    if (error) throw error;
    await qc.invalidateQueries({ queryKey: ["my-role", user.id] });
  };
  return { user, role: q.data ?? null, loading: loading || (!!user && q.isPending), chooseRole };
}
