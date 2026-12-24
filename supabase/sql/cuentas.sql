-- Cuentas con respaldo (pedido por Marcos el 24 dic 2026: que nadie pierda su avance al cambiar de celular). Se pega en
-- Supabase → SQL Editor → New query → Run, DESPUÉS de amigos.sql, amigos2.sql y juntos.sql (y retos.sql, si ya está).
-- Se puede correr otra vez sin romper nada.
--
-- Qué guarda (solo de quien crea una cuenta):
--   cta_cuenta : usuario (inventado, sin correo ni nombre), UN respaldo cifrado, sus llaves también cifradas, la versión del
--                aviso que aceptó con fecha y hora (constancia del consentimiento) y la última vez que se usó.
--   cta_ses    : qué equipos (sesión anónima) entraron a la cuenta.
--   cta_fallo  : intentos fallidos de entrar, para frenar a quien adivina contraseñas. Se borran a las 24 horas.
-- El respaldo se cifra en el equipo de la persona (AES-256-GCM) antes de subir. Aquí nunca llegan la contraseña ni la clave de
-- recuperación: solo la huella (sha256) de un valor derivado de ellas. Ni Marcos ni Supabase pueden leer el respaldo con lo que
-- hay aquí; tampoco pueden recuperarlo si la persona pierde las dos.
-- Cuánto dura: hasta que la persona borre su cuenta, o 12 meses sin abrir la app (cta_limpiar).
-- Tope de espacio: cada respaldo ≤ 3 MB; no se crean cuentas nuevas si la tabla pasa de 300 MB (el plan gratis da 500).
--
-- Quién lee/escribe: nadie directo. RLS encendido sin reglas; la app solo llama las funciones cta_* con su sesión anónima.
-- Los errores esperados regresan {"e":"…"} en vez de raise: un raise desharía el conteo de intentos fallidos.

create table if not exists public.cta_cuenta (
  id uuid primary key default gen_random_uuid(),
  usuario text not null unique check (usuario ~ '^[a-z0-9_.]{4,20}$'),
  ver bytea not null,          -- sha256 del valor de entrada que sale de la contraseña
  ver_r bytea not null,        -- lo mismo, de la clave de recuperación
  llave text not null check (char_length(llave) <= 300),      -- llave del respaldo, cifrada con la contraseña
  llave_r text not null check (char_length(llave_r) <= 300),  -- la misma llave, cifrada con la clave de recuperación
  datos text check (datos is null or octet_length(datos) <= 3145728),
  rev bigint not null default 0,
  acepta_v text not null check (char_length(acepta_v) between 1 and 20),
  acepta_t timestamptz not null default now(),
  creada timestamptz not null default now(),
  visto timestamptz not null default now()
);
create table if not exists public.cta_ses (
  usuario uuid primary key references auth.users (id) on delete cascade,
  cuenta uuid not null references public.cta_cuenta (id) on delete cascade,
  activa boolean not null default true,   -- false = cerró sesión o cambió la contraseña: ya no lee ni guarda
  t timestamptz not null default now()
);
create index if not exists cta_ses_c on public.cta_ses (cuenta);
create table if not exists public.cta_fallo (
  k text not null,             -- 's:' + sesión anónima, o 'c:' + usuario de la cuenta
  t timestamptz not null default now()
);
create index if not exists cta_fallo_k on public.cta_fallo (k, t);
alter table public.cta_cuenta enable row level security;
alter table public.cta_ses enable row level security;
alter table public.cta_fallo enable row level security;
revoke all on table public.cta_cuenta, public.cta_ses, public.cta_fallo from anon, authenticated;

-- Lo que manda la app: 32 bytes en base64url (43 caracteres). null si viene mal.
create or replace function public.cta_huella(p text) returns bytea
language sql immutable security definer set search_path = '' as $$
  select case when p ~ '^[A-Za-z0-9_-]{43}$' then sha256(convert_to(p, 'UTF8')) end;
$$;

-- La cuenta abierta en este equipo (null si no hay).
create or replace function public.cta_mia() returns uuid
language sql stable security definer set search_path = '' as $$
  select s.cuenta from public.cta_ses s where s.usuario = auth.uid() and s.activa;
$$;

create or replace function public.cta_limpiar() returns void
language sql security definer set search_path = '' as $$
  delete from public.cta_cuenta where visto < now() - interval '12 months';
  delete from public.cta_fallo where t < now() - interval '24 hours';
$$;

-- ¿Otro equipo de esta cuenta tiene un perfil de Amigos que se puede traer a este? (y este no tiene uno)
create or replace function public.cta_amg_de(yo uuid) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare o uuid;
begin
  if to_regclass('public.amg_perfil') is null then return null; end if;
  if exists (select 1 from public.amg_perfil where usuario = yo) then return null; end if;
  select g.usuario into o from public.cta_ses m
    join public.cta_ses s on s.cuenta = m.cuenta and s.usuario <> m.usuario
    join public.amg_perfil g on g.usuario = s.usuario
   where m.usuario = yo and m.activa order by g.visto desc limit 1;
  return o;
end $$;

-- Crear la cuenta de este equipo.
create or replace function public.cta_crear(p_usuario text, p_ver text, p_ver_r text, p_llave text, p_llave_r text, p_acepta text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); us text := lower(btrim(coalesce(p_usuario, ''))); c uuid; h bytea := public.cta_huella(p_ver); hr bytea := public.cta_huella(p_ver_r);
begin
  if u is null then raise exception 'sesion'; end if;
  if us !~ '^[a-z0-9_.]{4,20}$' then return '{"e":"usuario"}'; end if;
  if h is null or hr is null or coalesce(char_length(p_llave), 0) not between 40 and 300 or coalesce(char_length(p_llave_r), 0) not between 40 and 300
     or coalesce(char_length(p_acepta), 0) not between 1 and 20 then return '{"e":"datos"}'; end if;
  if public.cta_mia() is not null then return '{"e":"ya"}'; end if;
  if (select count(*) from public.cta_fallo f where f.k = 'n:' || u and f.t > now() - interval '24 hours') >= 3 then return '{"e":"limite"}'; end if;
  perform public.cta_limpiar();
  if pg_total_relation_size('public.cta_cuenta') > 314572800 then return '{"e":"lleno"}'; end if;
  begin
    insert into public.cta_cuenta (usuario, ver, ver_r, llave, llave_r, acepta_v) values (us, h, hr, p_llave, p_llave_r, p_acepta) returning id into c;
  exception when unique_violation then return '{"e":"ocupado"}';
  end;
  insert into public.cta_fallo (k) values ('n:' || u);
  insert into public.cta_ses as s (usuario, cuenta) values (u, c)
    on conflict (usuario) do update set cuenta = excluded.cuenta, activa = true, t = now();
  return jsonb_build_object('ok', true, 'rev', 0);
end $$;

-- Revisa contraseña (p_tipo 'c') o clave de recuperación ('r'). Regresa la cuenta, o null y anota el intento.
-- Freno: 8 intentos por equipo en 15 min y 30 por cuenta en 1 hora.
create or replace function public.cta_revisa(p_usuario text, p_clave text, p_tipo text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare us text := lower(btrim(coalesce(p_usuario, ''))); c uuid; h bytea := public.cta_huella(p_clave);
begin
  select x.id into c from public.cta_cuenta x where x.usuario = us and h is not null and (case p_tipo when 'c' then x.ver = h when 'r' then x.ver_r = h else false end);
  if c is null then insert into public.cta_fallo (k) values ('s:' || auth.uid()), ('c:' || left(us, 20)); end if;
  return c;
end $$;
create or replace function public.cta_frenada(p_usuario text) returns boolean
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.cta_fallo f where f.k = 's:' || auth.uid() and f.t > now() - interval '15 minutes') >= 8
      or (select count(*) from public.cta_fallo f where f.k = 'c:' || left(lower(btrim(coalesce(p_usuario, ''))), 20) and f.t > now() - interval '1 hour') >= 30;
$$;

-- Entrar desde este equipo. Usuario que no existe y contraseña mala dan el mismo error.
create or replace function public.cta_entrar(p_usuario text, p_clave text, p_tipo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c uuid; x public.cta_cuenta;
begin
  if u is null then raise exception 'sesion'; end if;
  if public.cta_frenada(p_usuario) then return '{"e":"espera"}'; end if;
  c := public.cta_revisa(p_usuario, p_clave, p_tipo);
  if c is null then return '{"e":"clave"}'; end if;
  insert into public.cta_ses as s (usuario, cuenta) values (u, c)
    on conflict (usuario) do update set cuenta = excluded.cuenta, activa = true, t = now();
  update public.cta_cuenta set visto = now() where id = c returning * into x;
  return jsonb_build_object('ok', true, 'llave', case p_tipo when 'r' then x.llave_r else x.llave end);
end $$;

-- Bajar el respaldo. Si p_rev es la que ya tiene el equipo, solo regresa el número (no gasta internet).
create or replace function public.cta_bajar(p_rev bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c uuid := public.cta_mia(); r bigint; d text;
begin
  if u is null then raise exception 'sesion'; end if;
  if c is null then return '{"e":"sin"}'; end if;
  update public.cta_cuenta set visto = now() where id = c and visto < now() - interval '1 day';
  select x.rev, case when x.rev is distinct from p_rev then x.datos end into r, d from public.cta_cuenta x where x.id = c;
  return jsonb_build_object('rev', r, 'datos', d, 'amg', public.cta_amg_de(u) is not null);
end $$;

-- Subir el respaldo. Solo si nadie subió otro desde p_rev: si no, {"e":"cambio"} y la app baja, junta y vuelve a subir.
create or replace function public.cta_subir(p_rev bigint, p_datos text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c uuid := public.cta_mia(); r bigint;
begin
  if u is null then raise exception 'sesion'; end if;
  if c is null then return '{"e":"sin"}'; end if;
  if p_datos is null or octet_length(p_datos) > 3145728 then return '{"e":"grande"}'; end if;
  if p_datos !~ '^1\.[01]\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]+$' then return '{"e":"datos"}'; end if;
  update public.cta_cuenta set datos = p_datos, rev = rev + 1, visto = now() where id = c and rev = p_rev returning rev into r;
  if r is null then return '{"e":"cambio"}'; end if;
  return jsonb_build_object('ok', true, 'rev', r);
end $$;

-- Cambiar contraseña y clave de recuperación (pide la contraseña o la clave de ahora). Cierra la cuenta en los demás equipos.
create or replace function public.cta_clave(p_usuario text, p_clave text, p_tipo text, p_ver text, p_ver_r text, p_llave text, p_llave_r text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c uuid; h bytea := public.cta_huella(p_ver); hr bytea := public.cta_huella(p_ver_r);
begin
  if u is null then raise exception 'sesion'; end if;
  if h is null or hr is null or coalesce(char_length(p_llave), 0) not between 40 and 300 or coalesce(char_length(p_llave_r), 0) not between 40 and 300 then return '{"e":"datos"}'; end if;
  if public.cta_frenada(p_usuario) then return '{"e":"espera"}'; end if;
  c := public.cta_revisa(p_usuario, p_clave, p_tipo);
  if c is null then return '{"e":"clave"}'; end if;
  update public.cta_cuenta set ver = h, ver_r = hr, llave = p_llave, llave_r = p_llave_r, visto = now() where id = c;
  update public.cta_ses set activa = false where cuenta = c and usuario <> u;
  insert into public.cta_ses as s (usuario, cuenta) values (u, c)
    on conflict (usuario) do update set cuenta = excluded.cuenta, activa = true, t = now();
  return '{"ok":true}';
end $$;

-- El aviso cambió y lo volvió a aceptar: se actualiza la constancia.
create or replace function public.cta_acepta(p_acepta text) returns void
language sql security definer set search_path = '' as $$
  update public.cta_cuenta set acepta_v = p_acepta, acepta_t = now()
   where id = public.cta_mia() and char_length(p_acepta) between 1 and 20 and acepta_v <> p_acepta;
$$;

-- Cerrar sesión en este equipo. El respaldo se queda; la fila también, para poder llevar Amigos al celular nuevo.
create or replace function public.cta_salir() returns void
language sql security definer set search_path = '' as $$
  update public.cta_ses set activa = false where usuario = auth.uid();
$$;

-- Borrar la cuenta y su respaldo (cancelación ARCO). No toca Amigos: eso lo borran "Salir de Amigos" o "Borrar mis datos".
create or replace function public.cta_borrar() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c uuid := public.cta_mia();
begin
  if auth.uid() is null then raise exception 'sesion'; end if;
  if c is null then return '{"e":"sin"}'; end if;
  delete from public.cta_cuenta where id = c;
  return '{"ok":true}';
end $$;

-- Traer Amigos a este equipo: el perfil, los amigos, publicaciones, historias, retos y sesiones pasan de la sesión del otro equipo
-- a la de este. En el otro equipo, Amigos queda como si no hubiera entrado.
create or replace function public.cta_traer_amigos() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); o uuid; al text;
begin
  if u is null then raise exception 'sesion'; end if;
  o := public.cta_amg_de(u);
  if o is null then return '{"e":"nada"}'; end if;
  -- el @usuario es único: la fila nueva entra con uno prestado y al final recibe el de siempre
  select alias into al from public.amg_perfil where usuario = o for update;
  if al is null then return '{"e":"nada"}'; end if;
  insert into public.amg_perfil (usuario, alias, nombre, color) select u, 'mv_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 16), nombre, color from public.amg_perfil where usuario = o;
  update public.amg_amigo set a = least(u, case when a = o then b else a end), b = greatest(u, case when a = o then b else a end),
    de = case when de = o then u else de end where a = o or b = o;
  update public.amg_post set usuario = u where usuario = o;
  update public.amg_reac set usuario = u where usuario = o;
  if to_regclass('public.amg_story') is not null then
    execute 'update public.amg_story set usuario = $1 where usuario = $2' using u, o;
    execute 'update public.amg_story_vista set usuario = $1 where usuario = $2' using u, o;
  end if;
  if to_regclass('public.amg_junto') is not null then
    execute 'update public.amg_junto set a = case when a = $2 then $1 else a end, b = case when b = $2 then $1 else b end where a = $2 or b = $2' using u, o;
  end if;
  if to_regclass('public.amg_reto_p') is not null then
    execute 'update public.amg_reto set de = $1 where de = $2' using u, o;
    execute 'update public.amg_reto_p set usuario = $1 where usuario = $2' using u, o;
  end if;
  delete from public.amg_perfil where usuario = o;
  update public.amg_perfil set alias = al where usuario = u;
  return '{"ok":true}';
end $$;

-- Limpieza diaria, si el reloj de Supabase (pg_cron, lo prende avisos.sql) ya está.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    execute $q$select cron.schedule('cuentas-limpieza', '20 9 * * *', 'select public.cta_limpiar()')$q$;
  end if;
end $$;

revoke all on function public.cta_huella(text) from public, anon, authenticated;
revoke all on function public.cta_mia() from public, anon, authenticated;
revoke all on function public.cta_limpiar() from public, anon, authenticated;
revoke all on function public.cta_amg_de(uuid) from public, anon, authenticated;
revoke all on function public.cta_crear(text, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.cta_revisa(text, text, text) from public, anon, authenticated;
revoke all on function public.cta_frenada(text) from public, anon, authenticated;
revoke all on function public.cta_entrar(text, text, text) from public, anon, authenticated;
revoke all on function public.cta_bajar(bigint) from public, anon, authenticated;
revoke all on function public.cta_subir(bigint, text) from public, anon, authenticated;
revoke all on function public.cta_clave(text, text, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.cta_acepta(text) from public, anon, authenticated;
revoke all on function public.cta_salir() from public, anon, authenticated;
revoke all on function public.cta_borrar() from public, anon, authenticated;
revoke all on function public.cta_traer_amigos() from public, anon, authenticated;
grant execute on function public.cta_crear(text, text, text, text, text, text) to authenticated;
grant execute on function public.cta_entrar(text, text, text) to authenticated;
grant execute on function public.cta_bajar(bigint) to authenticated;
grant execute on function public.cta_subir(bigint, text) to authenticated;
grant execute on function public.cta_clave(text, text, text, text, text, text, text) to authenticated;
grant execute on function public.cta_acepta(text) to authenticated;
grant execute on function public.cta_salir() to authenticated;
grant execute on function public.cta_borrar() to authenticated;
grant execute on function public.cta_traer_amigos() to authenticated;
