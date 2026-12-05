-- =====================================================================
-- DESAFÍO GIMNASIO — Script SQL para Supabase
-- Tablas con prefijo exclusivo `desafio_gym_` para NO interferir con
-- las otras apps existentes en tu proyecto de Supabase.
-- Ejecutar una sola vez en: Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

-- 1. Usuarios (Administrador, Profesores y Alumnos)
CREATE TABLE IF NOT EXISTS public.desafio_gym_users (
  username TEXT PRIMARY KEY,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'profe', 'alumno')),
  full_name TEXT NOT NULL DEFAULT '',
  dni TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  goal TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Rutinas asignadas por alumno
CREATE TABLE IF NOT EXISTS public.desafio_gym_routines (
  student_username TEXT PRIMARY KEY,
  routine_data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Ejercicios personalizados creados por los profesores
CREATE TABLE IF NOT EXISTS public.desafio_gym_custom_exercises (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  muscle TEXT NOT NULL,
  video_url TEXT DEFAULT '',
  tips TEXT DEFAULT '',
  default_sets TEXT DEFAULT '3',
  default_reps TEXT DEFAULT '10-12',
  default_rest TEXT DEFAULT '60s',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Habilitar RLS con políticas para la API pública de la app (anon/publishable)
ALTER TABLE public.desafio_gym_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.desafio_gym_routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.desafio_gym_custom_exercises ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "desafio_gym_users_all" ON public.desafio_gym_users;
CREATE POLICY "desafio_gym_users_all" ON public.desafio_gym_users
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "desafio_gym_routines_all" ON public.desafio_gym_routines;
CREATE POLICY "desafio_gym_routines_all" ON public.desafio_gym_routines
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "desafio_gym_custom_exercises_all" ON public.desafio_gym_custom_exercises;
CREATE POLICY "desafio_gym_custom_exercises_all" ON public.desafio_gym_custom_exercises
  FOR ALL USING (true) WITH CHECK (true);

-- Cuentas iniciales por defecto (no sobrescribe si ya existen)
INSERT INTO public.desafio_gym_users (username, password, role, full_name, dni, phone, goal)
VALUES
  ('quinta', 'cascarilla', 'admin', 'Administrador Desafío', '', '', ''),
  ('30111222', '30111222', 'profe', 'Staff Desafío', '30111222', '', ''),
  ('40111222', '40111222', 'alumno', 'Lucas Fernández', '40111222', '', 'Hipertrofia & Masa Muscular')
ON CONFLICT (username) DO NOTHING;
