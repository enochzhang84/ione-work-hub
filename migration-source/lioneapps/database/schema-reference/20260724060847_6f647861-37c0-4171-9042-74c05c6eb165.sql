-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

REVOKE ALL ON FUNCTION public.sb_products_capture_price_history() FROM PUBLIC, anon, authenticated;
