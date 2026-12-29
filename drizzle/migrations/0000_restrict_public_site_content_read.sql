DROP POLICY IF EXISTS "Site content is public" ON public.site_content;

CREATE POLICY "Published site content is public" ON public.site_content
  FOR SELECT
  TO anon, authenticated
  USING (
    key = ANY (ARRAY[
      'announcement',
      'contact_address',
      'contact_email',
      'contact_hours',
      'contact_phone',
      'hero_subtitle',
      'hero_title'
    ]::text[])
  );