-- Extend the existing role enum without removing legacy values.
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'calon_jamaah';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'jamaah';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'mitra';
