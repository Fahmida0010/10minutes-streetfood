DROP POLICY "Anyone can view restaurants" ON public.restaurants;

CREATE POLICY "View available restaurants and own listings" ON public.restaurants
FOR SELECT TO anon, authenticated
USING (available = true OR auth.uid() = owner_id);

REVOKE EXECUTE ON FUNCTION public.get_own_restaurant_phone(uuid) FROM anon;