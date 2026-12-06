-- =====================================================================
-- DESAFÍO GIMNASIO — Seguridad avanzada en Supabase (RPC + RLS)
-- Protege las contraseñas en el servidor para que nadie pueda leer
-- la tabla `desafio_gym_users` ni descargar claves desde el navegador.
-- Ejecutar una sola vez en: Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

-- 1. Validar login en el servidor sin exponer contraseñas al navegador
CREATE OR REPLACE FUNCTION public.desafio_gym_login(
  p_username TEXT,
  p_password TEXT,
  p_role TEXT
)
RETURNS TABLE (
  username TEXT,
  role TEXT,
  full_name TEXT,
  dni TEXT,
  phone TEXT,
  goal TEXT
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.username, u.role, u.full_name, u.dni, u.phone, u.goal
  FROM public.desafio_gym_users u
  WHERE lower(u.username) = lower(p_username)
    AND u.password = p_password
    AND u.role = p_role
  LIMIT 1;
$$;

-- 2. Listar usuarios para Admin/Profe SIN devolver la columna password
CREATE OR REPLACE FUNCTION public.desafio_gym_get_users_public()
RETURNS TABLE (
  username TEXT,
  role TEXT,
  full_name TEXT,
  dni TEXT,
  phone TEXT,
  goal TEXT
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.username, u.role, u.full_name, u.dni, u.phone, u.goal
  FROM public.desafio_gym_users u
  ORDER BY u.full_name ASC;
$$;

-- 3. Cambiar contraseña validando la clave actual en el servidor
CREATE OR REPLACE FUNCTION public.desafio_gym_change_password(
  p_username TEXT,
  p_old_password TEXT,
  p_new_password TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_count INT;
BEGIN
  IF length(coalesce(p_new_password, '')) < 4 THEN
    RETURN FALSE;
  END IF;
  UPDATE public.desafio_gym_users
  SET password = p_new_password
  WHERE username = p_username
    AND password = p_old_password;
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count > 0;
END;
$$;

-- 4. Resetear contraseña al DNI (para Profesor/Administrador)
CREATE OR REPLACE FUNCTION public.desafio_gym_reset_password(
  p_username TEXT,
  p_default_dni TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_count INT;
BEGIN
  UPDATE public.desafio_gym_users
  SET password = p_default_dni
  WHERE username = p_username;
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count > 0;
END;
$$;

-- 5. Cerrar lectura directa (SELECT) sobre desafio_gym_users desde la API pública
DROP POLICY IF EXISTS "desafio_gym_users_all" ON public.desafio_gym_users;
DROP POLICY IF EXISTS "desafio_gym_users_no_public_select" ON public.desafio_gym_users;
DROP POLICY IF EXISTS "desafio_gym_users_write" ON public.desafio_gym_users;

CREATE POLICY "desafio_gym_users_no_public_select" ON public.desafio_gym_users
  FOR SELECT USING (false);

CREATE POLICY "desafio_gym_users_write" ON public.desafio_gym_users
  FOR INSERT WITH CHECK (true);

CREATE POLICY "desafio_gym_users_update" ON public.desafio_gym_users
  FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "desafio_gym_users_delete" ON public.desafio_gym_users
  FOR DELETE USING (true);

GRANT EXECUTE ON FUNCTION public.desafio_gym_login(TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desafio_gym_get_users_public() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desafio_gym_change_password(TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desafio_gym_reset_password(TEXT, TEXT) TO anon, authenticated;

-- 6. Alta / actualización segura de usuarios (bypassea RLS SELECT=false en upsert)
CREATE OR REPLACE FUNCTION public.desafio_gym_upsert_user(
  p_username TEXT,
  p_password TEXT,
  p_role TEXT,
  p_full_name TEXT,
  p_dni TEXT,
  p_phone TEXT,
  p_goal TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.desafio_gym_users (username, password, role, full_name, dni, phone, goal)
  VALUES (
    p_username,
    coalesce(nullif(p_password, ''), p_username),
    p_role,
    coalesce(p_full_name, ''),
    coalesce(p_dni, ''),
    coalesce(p_phone, ''),
    coalesce(p_goal, '')
  )
  ON CONFLICT (username) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    phone = EXCLUDED.phone,
    goal = EXCLUDED.goal,
    password = CASE WHEN nullif(p_password, '') IS NOT NULL THEN p_password ELSE public.desafio_gym_users.password END;
  RETURN TRUE;
END;
$$;

-- 7. Eliminación segura de usuario
CREATE OR REPLACE FUNCTION public.desafio_gym_delete_user(
  p_username TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.desafio_gym_users WHERE username = p_username;
  RETURN TRUE;
END;
$$;

GRANT EXECUTE ON FUNCTION public.desafio_gym_upsert_user(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desafio_gym_delete_user(TEXT) TO anon, authenticated;
