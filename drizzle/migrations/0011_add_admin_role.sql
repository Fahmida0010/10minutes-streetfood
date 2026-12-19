ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'admin';

DROP POLICY "Users choose own role" ON public.user_roles;
CREATE POLICY "Users choose vendor or customer role" ON public.user_roles
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND role IN ('vendor', 'customer')
  );