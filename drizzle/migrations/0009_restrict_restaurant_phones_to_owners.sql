REVOKE SELECT ON public.restaurants FROM authenticated;

GRANT SELECT (
  id,
  owner_id,
  name,
  name_bn,
  category,
  description,
  address,
  area,
  lat,
  lng,
  image_url,
  open_time,
  close_time,
  price_min,
  price_max,
  halal,
  available,
  created_at,
  updated_at
) ON public.restaurants TO authenticated;

CREATE FUNCTION public.get_own_restaurant_phone(p_restaurant_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT r.phone
  FROM public.restaurants AS r
  WHERE r.id = p_restaurant_id
    AND r.owner_id = auth.uid()
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_own_restaurant_phone(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_own_restaurant_phone(uuid) TO authenticated;