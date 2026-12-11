CREATE TYPE public.app_role AS ENUM ('vendor', 'customer');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON public.user_roles TO authenticated;
CREATE POLICY "Users read own role" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Users choose own role" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));