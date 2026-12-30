-- Create and maintain a profile plus the default calon_jamaah role for every new account.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, phone, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NULLIF(NEW.raw_user_meta_data->>'name', ''), ''),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'phone', ''), ''),
    NULLIF(NEW.raw_user_meta_data->>'avatar_url', '')
  )
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'calon_jamaah'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_profile
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill profiles and default roles for existing auth users without changing admin roles.
INSERT INTO public.profiles (user_id, full_name, phone, avatar_url)
SELECT
  u.id,
  COALESCE(NULLIF(u.raw_user_meta_data->>'full_name', ''), NULLIF(u.raw_user_meta_data->>'name', ''), ''),
  COALESCE(NULLIF(u.raw_user_meta_data->>'phone', ''), ''),
  NULLIF(u.raw_user_meta_data->>'avatar_url', '')
FROM auth.users u
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.user_roles (user_id, role)
SELECT u.id, 'calon_jamaah'::public.app_role
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1
  FROM public.user_roles ur
  WHERE ur.user_id = u.id
    AND ur.role IN (
      'admin'::public.app_role,
      'calon_jamaah'::public.app_role,
      'jamaah'::public.app_role,
      'mitra'::public.app_role
    )
)
ON CONFLICT (user_id, role) DO NOTHING;

-- Link operational jamaah records to their own authenticated account when verified by an admin.
ALTER TABLE public.jamaah
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS account_linked_at timestamptz,
  ADD COLUMN IF NOT EXISTS account_linked_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS jamaah_user_id_unique
  ON public.jamaah(user_id)
  WHERE user_id IS NOT NULL;

GRANT SELECT ON public.jamaah TO authenticated;

DROP POLICY IF EXISTS "Jamaah can read own linked record" ON public.jamaah;
CREATE POLICY "Jamaah can read own linked record"
ON public.jamaah
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Only admins may assign or revoke roles. Regular users can only read their own role rows.
GRANT INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;

DROP POLICY IF EXISTS "Admins manage user roles" ON public.user_roles;
CREATE POLICY "Admins manage user roles"
ON public.user_roles
FOR ALL TO authenticated
USING (public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'::public.app_role));
