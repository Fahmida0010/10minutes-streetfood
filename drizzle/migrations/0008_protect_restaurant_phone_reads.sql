REVOKE SELECT ON public.restaurants FROM anon;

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
) ON public.restaurants TO anon;