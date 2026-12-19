-- Amigos (red social dentro de la app, pedida por Marcos el 18 dic 2026). Se pega en Supabase → SQL Editor → New query → Run,
-- DESPUÉS de nutriologo.sql y avisos.sql. Se puede correr otra vez sin romper nada.
--
-- Qué guarda (solo de quien entra a Amigos):
--   amg_perfil : nombre que eligió, @usuario y color. Nada más de la persona.
--   amg_amigo  : quién es amigo de quién (o la solicitud pendiente).
--   amg_post   : el resumen del entreno que ELLA decidió publicar (rutina, ejercicios, series, y si quiso: pesos, récords,
--                minutos) y, si la incluyó, la foto del entreno (JPEG, máx. 300 KB). Nunca peso corporal, medidas, comida,
--                horario ni salud: la app no los manda.
--   amg_reac   : me gusta y las reacciones fijas (¡Bien!, ¡Vamos!, Fuerte). No hay comentarios ni chat.
-- Historias, perfiles y me gusta: amigos2.sql (correrlo después de este).
-- Quién lo ve: cada publicación solo la ven sus amigos aceptados (y ella). Nadie más.
-- Cuánto dura: las fotos 30 días, las publicaciones 90 días. "Salir de Amigos" o "Borrar mis datos" borra todo (cascada).
--
-- Quién lee/escribe: nadie directo. RLS encendido sin reglas; la app solo llama las funciones amg_* con su sesión anónima
-- (cada quien lo suyo, por auth.uid()), igual que avisos.sql.

create table if not exists public.amg_perfil (
  usuario uuid primary key references auth.users (id) on delete cascade,
  alias text not null unique check (alias ~ '^[a-z0-9_.]{3,20}$'),
  nombre text not null check (char_length(nombre) between 1 and 30),
  color smallint not null default 0 check (color between 0 and 7),
  visto timestamptz not null default now()
);
create table if not exists public.amg_amigo (
  a uuid not null references auth.users (id) on delete cascade,
  b uuid not null references auth.users (id) on delete cascade,
  de uuid not null,            -- quién mandó la solicitud
  ok boolean not null default false,
  creado timestamptz not null default now(),
  primary key (a, b),
  check (a < b)
);
create index if not exists amg_amigo_b on public.amg_amigo (b);
create table if not exists public.amg_post (
  id bigint generated always as identity primary key,
  usuario uuid not null references auth.users (id) on delete cascade,
  dia date not null,
  t timestamptz not null default now(),
  datos jsonb not null check (jsonb_typeof(datos) = 'object' and pg_column_size(datos) <= 12000),
  foto bytea check (foto is null or octet_length(foto) <= 307200),
  unique (usuario, dia)
);
create index if not exists amg_post_t on public.amg_post (t desc);
create table if not exists public.amg_reac (
  post bigint not null references public.amg_post (id) on delete cascade,
  usuario uuid not null references auth.users (id) on delete cascade,
  r smallint not null check (r between 0 and 3),
  primary key (post, usuario)
);
alter table public.amg_perfil enable row level security;
alter table public.amg_amigo enable row level security;
alter table public.amg_post enable row level security;
alter table public.amg_reac enable row level security;
revoke all on table public.amg_perfil, public.amg_amigo, public.amg_post, public.amg_reac from anon, authenticated;

-- ¿Son amigos aceptados? (o es la misma persona)
create or replace function public.amg_ve(yo uuid, otro uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select yo = otro or exists (select 1 from public.amg_amigo x where x.a = least(yo, otro) and x.b = greatest(yo, otro) and x.ok);
$$;

-- Mi perfil (o null si no he entrado a Amigos) y cuántas solicitudes me esperan.
create or replace function public.amg_yo() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); p public.amg_perfil;
begin
  if u is null then raise exception 'sesion'; end if;
  select * into p from public.amg_perfil where usuario = u;
  if not found then return null; end if;
  update public.amg_perfil set visto = now() where usuario = u and visto < now() - interval '1 day';
  return jsonb_build_object('alias', p.alias, 'nombre', p.nombre, 'color', p.color,
    'pend', (select count(*) from public.amg_amigo x where (x.a = u or x.b = u) and not x.ok and x.de <> u));
end $$;

-- Entrar a Amigos o cambiar nombre, @usuario o color.
create or replace function public.amg_guardar_perfil(p_alias text, p_nombre text, p_color int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); al text := lower(coalesce(p_alias, '')); nm text := btrim(coalesce(p_nombre, '')); co int := p_color;
begin
  if u is null then raise exception 'sesion'; end if;
  if al !~ '^[a-z0-9_.]{3,20}$' then raise exception 'alias'; end if;
  if char_length(nm) < 1 or char_length(nm) > 30 or nm ~ '[<>"''`\\]' then raise exception 'nombre'; end if;
  if co is null or co < 0 or co > 7 then co := 0; end if;
  begin
    insert into public.amg_perfil as p (usuario, alias, nombre, color) values (u, al, nm, co)
      on conflict (usuario) do update set alias = excluded.alias, nombre = excluded.nombre, color = excluded.color, visto = now();
  exception when unique_violation then raise exception 'ocupado';
  end;
  return public.amg_yo();
end $$;

-- Mandar solicitud por @usuario. Si esa persona ya me la había mandado, quedan como amigos.
create or replace function public.amg_solicitar(p_alias text) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); o uuid; x public.amg_amigo;
begin
  if u is null then raise exception 'sesion'; end if;
  if not exists (select 1 from public.amg_perfil where usuario = u) then raise exception 'perfil'; end if;
  select p.usuario into o from public.amg_perfil p where p.alias = lower(btrim(coalesce(p_alias, '')));
  if o is null then return 'no-existe'; end if;
  if o = u then return 'tu'; end if;
  select * into x from public.amg_amigo where a = least(u, o) and b = greatest(u, o);
  if found then
    if x.ok then return 'ya'; end if;
    if x.de = o then update public.amg_amigo set ok = true where a = x.a and b = x.b; return 'ok'; end if;
    return 'enviada';
  end if;
  if (select count(*) from public.amg_amigo y where (y.a = u or y.b = u)) >= 100 then return 'limite'; end if;
  if (select count(*) from public.amg_amigo y where y.de = u and not y.ok) >= 20 then return 'limite'; end if;
  insert into public.amg_amigo (a, b, de) values (least(u, o), greatest(u, o), u);
  return 'enviada';
end $$;

-- Aceptar (si = true) o rechazar una solicitud que me mandaron.
create or replace function public.amg_responder(p_otro uuid, p_si boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sesion'; end if;
  if p_si then
    update public.amg_amigo set ok = true where a = least(u, p_otro) and b = greatest(u, p_otro) and de = p_otro and not ok;
  else
    delete from public.amg_amigo where a = least(u, p_otro) and b = greatest(u, p_otro) and de = p_otro and not ok;
  end if;
end $$;

-- Quitar a un amigo o cancelar una solicitud. Sin aviso a la otra persona. Se borran mis reacciones a sus cosas y las suyas a las mías.
create or replace function public.amg_quitar(p_otro uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sesion'; end if;
  delete from public.amg_amigo where a = least(u, p_otro) and b = greatest(u, p_otro);
  delete from public.amg_reac r using public.amg_post p
   where r.post = p.id and ((r.usuario = u and p.usuario = p_otro) or (r.usuario = p_otro and p.usuario = u));
end $$;

-- Mis amigos y solicitudes.
create or replace function public.amg_lista() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', p.usuario, 'alias', p.alias, 'nombre', p.nombre, 'color', p.color,
      'estado', case when x.ok then 'ok' when x.de = auth.uid() then 'enviada' else 'recibida' end) order by p.nombre), '[]'::jsonb)
    from public.amg_amigo x
    join public.amg_perfil p on p.usuario = case when x.a = auth.uid() then x.b else x.a end
   where auth.uid() is not null and (x.a = auth.uid() or x.b = auth.uid());
$$;

-- Publicar el entreno de un día (uno por día; publicar otra vez lo reemplaza). foto = JPEG en base64 o null.
create or replace function public.amg_publicar(p_dia date, p_datos jsonb, p_foto text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); f bytea; nid bigint; hoy date := (now() at time zone 'America/Mexico_City')::date;
begin
  if u is null then raise exception 'sesion'; end if;
  if not exists (select 1 from public.amg_perfil where usuario = u) then raise exception 'perfil'; end if;
  if p_dia is null or p_dia < hoy - 7 or p_dia > hoy + 1 then raise exception 'dia'; end if;
  if jsonb_typeof(p_datos) is distinct from 'object' or pg_column_size(p_datos) > 12000 then raise exception 'datos'; end if;
  if p_foto is not null then
    if length(p_foto) > 409600 then raise exception 'foto'; end if;
    f := decode(p_foto, 'base64');
    if octet_length(f) > 307200 or substring(f from 1 for 3) <> '\xffd8ff'::bytea then raise exception 'foto'; end if;
  end if;
  -- limpieza: fotos de más de 30 días y publicaciones de más de 90
  update public.amg_post x set foto = null where x.foto is not null and x.t < now() - interval '30 days';
  delete from public.amg_post x where x.t < now() - interval '90 days';
  insert into public.amg_post as p (usuario, dia, datos, foto) values (u, p_dia, p_datos, f)
    on conflict (usuario, dia) do update set datos = excluded.datos, foto = excluded.foto, t = now()
    returning p.id into nid;
  return nid;
end $$;

create or replace function public.amg_borrar_post(p_id bigint) returns void
language sql security definer set search_path = '' as $$
  delete from public.amg_post p where p.id = p_id and p.usuario = auth.uid();
$$;

-- Me gusta (0) o reacción (1..3), o quitar la mía (r = -1), solo en lo mío o de mis amigos.
create or replace function public.amg_marcar(p_post bigint, p_r int) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); dueno uuid;
begin
  if u is null then raise exception 'sesion'; end if;
  select p.usuario into dueno from public.amg_post p where p.id = p_post;
  if dueno is null or not public.amg_ve(u, dueno) then raise exception 'post'; end if;
  if p_r is null or p_r < 0 or p_r > 3 then
    delete from public.amg_reac x where x.post = p_post and x.usuario = u;
  else
    insert into public.amg_reac as x (post, usuario, r) values (p_post, u, p_r)
      on conflict (post, usuario) do update set r = excluded.r;
  end if;
end $$;

-- El muro: lo mío y lo de mis amigos, del más nuevo al más viejo (n por página, antes de "antes").
create or replace function public.amg_muro(p_antes timestamptz, p_n int) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(z.j order by z.t desc), '[]'::jsonb) from (
    select p.t, jsonb_build_object('id', p.id, 'dia', p.dia, 't', p.t, 'datos', p.datos, 'foto', p.foto is not null,
        'mio', p.usuario = auth.uid(), 'alias', f.alias, 'nombre', f.nombre, 'color', f.color,
        'reac', jsonb_build_array(
          (select count(*) from public.amg_reac r where r.post = p.id and r.r = 0),
          (select count(*) from public.amg_reac r where r.post = p.id and r.r = 1),
          (select count(*) from public.amg_reac r where r.post = p.id and r.r = 2),
          (select count(*) from public.amg_reac r where r.post = p.id and r.r = 3)),
        'yo', (select r.r from public.amg_reac r where r.post = p.id and r.usuario = auth.uid())) as j
      from public.amg_post p join public.amg_perfil f on f.usuario = p.usuario
     where auth.uid() is not null and public.amg_ve(auth.uid(), p.usuario)
       and p.t < coalesce(p_antes, now() + interval '1 day')
     order by p.t desc
     limit least(greatest(coalesce(p_n, 10), 1), 20)) z;
$$;

-- La foto de una publicación (base64), solo si la puedo ver.
create or replace function public.amg_foto(p_id bigint) returns text
language sql stable security definer set search_path = '' as $$
  select encode(p.foto, 'base64') from public.amg_post p
   where p.id = p_id and p.foto is not null and auth.uid() is not null and public.amg_ve(auth.uid(), p.usuario);
$$;

-- Salir de Amigos: borra mi perfil, mis amistades, mis publicaciones (con sus fotos) y mis reacciones.
create or replace function public.amg_salir() returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sesion'; end if;
  if to_regclass('public.amg_story') is not null then
    execute 'delete from public.amg_story_vista where usuario = $1' using u;
    execute 'delete from public.amg_story where usuario = $1' using u;
  end if;
  delete from public.amg_reac where usuario = u;
  delete from public.amg_post where usuario = u;
  delete from public.amg_amigo where a = u or b = u;
  delete from public.amg_perfil where usuario = u;
end $$;

revoke all on function public.amg_ve(uuid, uuid) from public, anon, authenticated;
revoke all on function public.amg_yo() from public, anon, authenticated;
revoke all on function public.amg_guardar_perfil(text, text, int) from public, anon, authenticated;
revoke all on function public.amg_solicitar(text) from public, anon, authenticated;
revoke all on function public.amg_responder(uuid, boolean) from public, anon, authenticated;
revoke all on function public.amg_quitar(uuid) from public, anon, authenticated;
revoke all on function public.amg_lista() from public, anon, authenticated;
revoke all on function public.amg_publicar(date, jsonb, text) from public, anon, authenticated;
revoke all on function public.amg_borrar_post(bigint) from public, anon, authenticated;
revoke all on function public.amg_marcar(bigint, int) from public, anon, authenticated;
revoke all on function public.amg_muro(timestamptz, int) from public, anon, authenticated;
revoke all on function public.amg_foto(bigint) from public, anon, authenticated;
revoke all on function public.amg_salir() from public, anon, authenticated;
grant execute on function public.amg_yo() to authenticated;
grant execute on function public.amg_guardar_perfil(text, text, int) to authenticated;
grant execute on function public.amg_solicitar(text) to authenticated;
grant execute on function public.amg_responder(uuid, boolean) to authenticated;
grant execute on function public.amg_quitar(uuid) to authenticated;
grant execute on function public.amg_lista() to authenticated;
grant execute on function public.amg_publicar(date, jsonb, text) to authenticated;
grant execute on function public.amg_borrar_post(bigint) to authenticated;
grant execute on function public.amg_marcar(bigint, int) to authenticated;
grant execute on function public.amg_muro(timestamptz, int) to authenticated;
grant execute on function public.amg_foto(bigint) to authenticated;
grant execute on function public.amg_salir() to authenticated;
