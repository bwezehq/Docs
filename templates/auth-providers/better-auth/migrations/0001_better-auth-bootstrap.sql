-- Applied to your BWEZE backend by `npm run setup` (bweze db migrations up
-- --to 0001) before Better Auth creates its own tables, then
-- `bweze db migrations up --all` applies anything you add later with
-- `bweze db migrations new <name>`.

-- A `better_auth` schema, the name Better Auth's tables use. The REST API
-- serves only `public`, so nothing in `better_auth` is reachable through it.
CREATE SCHEMA IF NOT EXISTS better_auth;

-- gen_random_uuid() for the primary keys of your own tables.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- The signed-in user's id from the bridge JWT. Better Auth ids are text, not
-- UUIDs, so policies use this instead of auth.uid():
--   using (user_id = public.requesting_user_id())
CREATE OR REPLACE FUNCTION public.requesting_user_id()
RETURNS text
LANGUAGE sql STABLE
AS $$
  SELECT NULLIF(current_setting('request.jwt.claims', true)::json->>'sub', '')::text
$$;
