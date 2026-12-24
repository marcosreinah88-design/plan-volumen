-- Cuentas con respaldo (pedido por Marcos el 24 dic 2026: que nadie pierda su avance al cambiar de celular). Se pega en
-- Supabase → SQL Editor → New query → Run, DESPUÉS de amigos.sql, amigos2.sql y juntos.sql (y retos.sql, si ya está).
-- Se puede correr otra vez sin romper nada.
--
-- Formas de entrar (el mismo día Marcos agregó Face ID o huella, Google y Microsoft; Apple no, porque cobra):
--   c = usuario y contraseña · p = passkey (Face ID, huella) · r = clave de recuperación.
--   Cada una guarda ver_x (sha256 de lo que manda la app para probar que es la persona) y llave_x (la llave del respaldo, SIEMPRE
--   cifrada con ese secreto). Toda cuenta tiene c o p, y r. Google y Microsoft solo dicen de quién es la cuenta: después hay que
--   abrirla con c, p o r. Marcos (24 dic): "quítame la capacidad de verlos". No agregar nunca una llave que se pueda leer aquí.
--
-- Qué guarda (solo de quien crea una cuenta):
--   cta_cuenta : usuario (inventado, o al azar si entró con passkey, Google o Microsoft), UN respaldo cifrado, sus llaves, la
--                versión del aviso que aceptó con fecha y hora (constancia del consentimiento) y la última vez que se usó.
--                ext = huella (sha256) de su número de cuenta de Google o Microsoft. El correo, nombre y foto que mandan ellos se
--                borran al momento, con el usuario que crea Supabase (cta_da_pase).
--   cta_ses    : qué equipos (sesión anónima) entraron a la cuenta.
--   cta_pase   : papelito de un solo uso (15 min) para pasar de la sesión de Google o Microsoft a la anónima del equipo.
--   cta_fallo  : intentos fallidos de entrar, para frenar a quien adivina contraseñas. Se borran a las 24 horas.
-- El respaldo se cifra en el equipo (AES-256-GCM) antes de subir. Aquí nunca llegan la contraseña, la clave de recuperación ni
-- el secreto de la passkey. Nadie que vea esta base puede abrir el respaldo ni recuperarlo si se pierden todas.
-- Cuánto dura: hasta que la persona borre su cuenta, o 12 meses sin abrir la app (cta_limpiar).
-- Tope de espacio: cada respaldo ≤ 3 MB; no se crean cuentas nuevas si la tabla pasa de 300 MB (el plan gratis da 500).
--
-- Quién lee/escribe: nadie directo. RLS encendido sin reglas; la app solo llama las funciones cta_* con su sesión anónima.
-- Los errores esperados regresan {"e":"…"} en vez de raise: un raise desharía el conteo de intentos fallidos.

create table if not exists public.cta_cuenta (
  id uuid primary key default gen_random_uuid(),
  usuario text not null unique check (usuario ~ '^[a-z0-9_.]{4,20}$'),
  ver_c bytea, llave_c text check (char_length(llave_c) <= 300),          -- contraseña
  ver_p bytea, llave_p text check (char_length(llave_p) <= 300),          -- passkey
  ver_r bytea unique, llave_r text check (char_length(llave_r) <= 300),   -- clave de recuperación (sirve sin saber el usuario)
  ext text unique check (ext ~ '^[ga]:[0-9a-f]{64}$'),                    -- 'g:' Google o 'a:' Microsoft + sha256 de su número
  datos text check (datos is null or octet_length(datos) <= 3145728),
  rev bigint not null default 0,
  acepta_v text not null check (char_length(acepta_v) between 1 and 20),
  acepta_t timestamptz not null default now(),
  creada timestamptz not null default now(),
  visto timestamptz not null default now(),
  constraint cta_formas check (
    (ver_c is null) = (llave_c is null) and (ver_p is null) = (llave_p is null) and ver_r is not null and llave_r is not null
    and (ver_c is not null or ver_p is not null))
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
create table if not exists public.cta_pase (
  h bytea primary key,         -- sha256 del papelito
  ext text not null,
  t timestamptz not null default now()
);
alter table public.cta_cuenta enable row level security;
alter table public.cta_pase enable row level security;
alter table public.cta_ses enable row level security;
alter table public.cta_fallo enable row level security;
revoke all on table public.cta_cuenta, public.cta_ses, public.cta_fallo, public.cta_pase from anon, authenticated;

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

-- El usuario de Google o Microsoft se borra al dar el pase; aquí, por si alguien salió antes de llegar a ese paso.
create or replace function public.cta_limpiar() returns void
language sql security definer set search_path = '' as $$
  delete from public.cta_cuenta where visto < now() - interval '12 months';
  delete from public.cta_fallo where t < now() - interval '24 hours';
  delete from public.cta_pase where t < now() - interval '15 minutes';
  delete from auth.users u where not coalesce(u.is_anonymous, false) and u.raw_app_meta_data->>'provider' in ('google', 'azure')
     and greatest(u.created_at, coalesce(u.last_sign_in_at, u.created_at)) < now() - interval '1 day';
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

-- Qué formas de entrar tiene: letras de c, p y xg o xa (amarrada a Google o a Microsoft).
create or replace function public.cta_f(c uuid) returns text
language sql stable security definer set search_path = '' as $$
  select concat(case when ver_c is not null then 'c' end, case when ver_p is not null then 'p' end, case when ext is not null then 'x' || left(ext, 1) end)
    from public.cta_cuenta where id = c;
$$;

-- Google o Microsoft, paso 1: lo llama la sesión de Google o Microsoft y recibe un papelito de un solo uso. La cuenta se amarra a la
-- identidad con la que se acaba de entrar (proveedor + su número), no al correo: así un correo repetido no abre la cuenta de otro.
-- Aquí mismo se borra el usuario que creó Supabase, con su correo, nombre y foto: solo queda la huella de su número.
create or replace function public.cta_da_pase() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); e text; k text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if u is null then raise exception 'sesion'; end if;
  if (select coalesce(a.is_anonymous, false) from auth.users a where a.id = u) then return '{"e":"ext"}'; end if;
  select left(i.provider, 1) || ':' || encode(sha256(convert_to(i.provider || ':' || i.provider_id, 'UTF8')), 'hex') into e from auth.identities i
   where i.user_id = u and i.provider in ('google', 'azure') and i.last_sign_in_at > now() - interval '15 minutes'
   order by i.last_sign_in_at desc limit 1;
  if e is null then return '{"e":"ext"}'; end if;
  delete from public.cta_pase where ext = e or t < now() - interval '15 minutes';
  insert into public.cta_pase (h, ext) values (sha256(convert_to(k, 'UTF8')), e);
  -- La bitácora de Supabase también apunta el correo. Si no hay permiso, no se detiene la entrada: ver el paso de Audit Logs en LEEME.
  begin delete from auth.audit_log_entries where payload->>'actor_id' = u::text; exception when others then null; end;
  delete from auth.users where id = u;
  return jsonb_build_object('ok', true, 'pase', k);
end $$;

-- Paso 2: lo llama la sesión anónima del equipo con el papelito. Cuenta nueva: {"nueva":true} (el papelito sigue sirviendo para
-- cta_crear). Si ya existe, regresa el usuario; no abre nada: falta la passkey, la contraseña o la clave.
create or replace function public.cta_ext(p_pase text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); p public.cta_pase; x public.cta_cuenta;
begin
  if u is null then raise exception 'sesion'; end if;
  select * into p from public.cta_pase where h = sha256(convert_to(coalesce(p_pase, ''), 'UTF8')) and t > now() - interval '15 minutes';
  if p.h is null then return '{"e":"ext"}'; end if;
  select * into x from public.cta_cuenta where ext = p.ext;
  if x.id is null then return '{"nueva":true}'; end if;
  delete from public.cta_pase where h = p.h;
  return jsonb_build_object('usuario', x.usuario, 'f', public.cta_f(x.id));
end $$;

-- ¿Vienen bien las formas de entrar? {"c":[valor, llave], "p":null, …}. Las que no van se quedan como están; null la quita.
create or replace function public.cta_l_ok(l jsonb) returns boolean
language sql immutable security definer set search_path = '' as $$
  select jsonb_typeof(l) = 'object' and not exists (select 1 from jsonb_each(case when jsonb_typeof(l) = 'object' then l else '{}' end) j
    where j.key not in ('c', 'p', 'r') or not (jsonb_typeof(j.value) = 'null' or (jsonb_typeof(j.value) = 'array' and jsonb_array_length(j.value) = 2
      and public.cta_huella(j.value->>0) is not null
      and (char_length(j.value->>1) between 40 and 300) is true)));
$$;

-- Crear la cuenta de este equipo. p_pase solo si viene de Google o Microsoft.
create or replace function public.cta_crear(p_usuario text, p_l jsonb, p_acepta text, p_pase text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); us text := lower(btrim(coalesce(p_usuario, ''))); c uuid; p public.cta_pase; k text;
begin
  if u is null then raise exception 'sesion'; end if;
  if us !~ '^[a-z0-9_.]{4,20}$' then return '{"e":"usuario"}'; end if;
  if public.cta_l_ok(p_l) is not true or coalesce(char_length(p_acepta), 0) not between 1 and 20 then return '{"e":"datos"}'; end if;
  if public.cta_mia() is not null then return '{"e":"ya"}'; end if;
  if p_pase is not null then
    select * into p from public.cta_pase where h = sha256(convert_to(p_pase, 'UTF8')) and t > now() - interval '15 minutes';
    if p.h is null then return '{"e":"ext"}'; end if;
  end if;
  if (select count(*) from public.cta_fallo f where f.k = 'n:' || u and f.t > now() - interval '24 hours') >= 3 then return '{"e":"limite"}'; end if;
  perform public.cta_limpiar();
  if pg_total_relation_size('public.cta_cuenta') > 314572800 then return '{"e":"lleno"}'; end if;
  begin
    insert into public.cta_cuenta (usuario, ver_c, llave_c, ver_p, llave_p, ver_r, llave_r, ext, acepta_v)
    values (us, public.cta_huella(p_l->'c'->>0), p_l->'c'->>1, public.cta_huella(p_l->'p'->>0), p_l->'p'->>1, public.cta_huella(p_l->'r'->>0), p_l->'r'->>1,
            p.ext, p_acepta) returning id into c;
  exception when unique_violation then get stacked diagnostics k = constraint_name; return case when k like '%ext%' then '{"e":"ext"}' else '{"e":"ocupado"}' end;
            when check_violation then return '{"e":"datos"}';
  end;
  delete from public.cta_pase where h = p.h;
  insert into public.cta_fallo (k) values ('n:' || u);
  insert into public.cta_ses as s (usuario, cuenta) values (u, c)
    on conflict (usuario) do update set cuenta = excluded.cuenta, activa = true, t = now();
  return jsonb_build_object('ok', true, 'rev', 0);
end $$;

-- Revisa una forma de entrar (p_tipo c, p o r). La clave de recuperación sirve sin usuario (125 bits al azar). Regresa la cuenta, o null y anota el intento.
-- Freno: 8 intentos por equipo en 15 min y 30 por cuenta en 1 hora.
create or replace function public.cta_revisa(p_usuario text, p_clave text, p_tipo text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare us text := lower(btrim(coalesce(p_usuario, ''))); c uuid; h bytea := public.cta_huella(p_clave);
begin
  select x.id into c from public.cta_cuenta x where h is not null
    and (case p_tipo when 'c' then x.usuario = us and x.ver_c = h when 'p' then x.usuario = us and x.ver_p = h when 'r' then x.ver_r = h else false end);
  if c is null then insert into public.cta_fallo (k) values ('s:' || auth.uid()), ('c:' || left(case when p_tipo = 'r' then '' else us end, 20)); end if;
  return c;
end $$;
create or replace function public.cta_frenada(p_usuario text) returns boolean
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.cta_fallo f where f.k = 's:' || auth.uid() and f.t > now() - interval '15 minutes') >= 8
      or btrim(coalesce(p_usuario, '')) <> '' and (select count(*) from public.cta_fallo f where f.k = 'c:' || left(lower(btrim(coalesce(p_usuario, ''))), 20) and f.t > now() - interval '1 hour') >= 30;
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
  return jsonb_build_object('ok', true, 'usuario', x.usuario, 'f', public.cta_f(c), 'llave', case p_tipo when 'c' then x.llave_c when 'p' then x.llave_p else x.llave_r end);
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
  return jsonb_build_object('rev', r, 'datos', d, 'f', public.cta_f(c), 'amg', public.cta_amg_de(u) is not null);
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

-- Cambiar formas de entrar (pide probar una de ahora). Las que no vengan se quedan igual; null
-- quita. Cierra la cuenta en los demás equipos, menos si solo se agrega una passkey.
create or replace function public.cta_clave(p_usuario text, p_clave text, p_tipo text, p_l jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c uuid;
begin
  if u is null then raise exception 'sesion'; end if;
  if public.cta_l_ok(p_l) is not true or p_l = '{}' then return '{"e":"datos"}'; end if;
  if public.cta_frenada(p_usuario) then return '{"e":"espera"}'; end if;
  c := public.cta_revisa(p_usuario, p_clave, p_tipo);
  if c is null then return '{"e":"clave"}'; end if;
  begin
    update public.cta_cuenta x set
      ver_c = case when p_l ? 'c' then public.cta_huella(p_l->'c'->>0) else x.ver_c end, llave_c = case when p_l ? 'c' then p_l->'c'->>1 else x.llave_c end,
      ver_p = case when p_l ? 'p' then public.cta_huella(p_l->'p'->>0) else x.ver_p end, llave_p = case when p_l ? 'p' then p_l->'p'->>1 else x.llave_p end,
      ver_r = case when p_l ? 'r' then public.cta_huella(p_l->'r'->>0) else x.ver_r end, llave_r = case when p_l ? 'r' then p_l->'r'->>1 else x.llave_r end,
      visto = now() where x.id = c;
  exception when check_violation or unique_violation then return '{"e":"datos"}';
  end;
  if p_l - 'p' <> '{}' then update public.cta_ses set activa = false where cuenta = c and usuario <> u; end if;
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
revoke all on function public.cta_f(uuid) from public, anon, authenticated;
revoke all on function public.cta_l_ok(jsonb) from public, anon, authenticated;
revoke all on function public.cta_da_pase() from public, anon, authenticated;
revoke all on function public.cta_ext(text) from public, anon, authenticated;
revoke all on function public.cta_mia() from public, anon, authenticated;
revoke all on function public.cta_limpiar() from public, anon, authenticated;
revoke all on function public.cta_amg_de(uuid) from public, anon, authenticated;
revoke all on function public.cta_crear(text, jsonb, text, text) from public, anon, authenticated;
revoke all on function public.cta_revisa(text, text, text) from public, anon, authenticated;
revoke all on function public.cta_frenada(text) from public, anon, authenticated;
revoke all on function public.cta_entrar(text, text, text) from public, anon, authenticated;
revoke all on function public.cta_bajar(bigint) from public, anon, authenticated;
revoke all on function public.cta_subir(bigint, text) from public, anon, authenticated;
revoke all on function public.cta_clave(text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.cta_acepta(text) from public, anon, authenticated;
revoke all on function public.cta_salir() from public, anon, authenticated;
revoke all on function public.cta_borrar() from public, anon, authenticated;
revoke all on function public.cta_traer_amigos() from public, anon, authenticated;
grant execute on function public.cta_crear(text, jsonb, text, text) to authenticated;
grant execute on function public.cta_da_pase() to authenticated;
grant execute on function public.cta_ext(text) to authenticated;
grant execute on function public.cta_entrar(text, text, text) to authenticated;
grant execute on function public.cta_bajar(bigint) to authenticated;
grant execute on function public.cta_subir(bigint, text) to authenticated;
grant execute on function public.cta_clave(text, text, text, jsonb) to authenticated;
grant execute on function public.cta_acepta(text) to authenticated;
grant execute on function public.cta_salir() to authenticated;
grant execute on function public.cta_borrar() to authenticated;
grant execute on function public.cta_traer_amigos() to authenticated;
