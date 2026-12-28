-- Amigos 2 (pedido por Marcos el 18 dic 2026: "como Instagram": me gusta, perfil con lo que subiste, historias). Se pega en
-- Supabase → SQL Editor → New query → Run, DESPUÉS de amigos.sql. Se puede correr otra vez sin romper nada.
--
-- Qué agrega:
--   - Me gusta: las reacciones ahora son 4 (0 = Me gusta, 1 = ¡Bien!, 2 = ¡Vamos!, 3 = Fuerte). Las que ya había se recorren 1.
--   - Perfil: ver las publicaciones de una persona (tú o un amigo aceptado) y cuántas publicaciones y amigos tiene.
--   - Historias: una foto (JPEG ≤ 300 KB) con un texto corto opcional que dura 24 horas. Solo la ven tus amigos aceptados.
--     Puedes verla otra vez, darle me gusta o reaccionar; quien la subió ve quién la vio y cómo reaccionó.
-- Quién lee/escribe: nadie directo. RLS encendido sin reglas; la app solo llama las funciones con su sesión anónima.

-- ---------- me gusta: reacciones 0..3 ----------
do $$
declare c text;
begin
  select pg_get_constraintdef(x.oid) into c from pg_constraint x
   where x.conrelid = 'public.amg_reac'::regclass and x.contype = 'c' and pg_get_constraintdef(x.oid) like '%r%2%' limit 1;
  if c is not null and c not like '%3%' then
    execute (select 'alter table public.amg_reac drop constraint ' || quote_ident(x.conname) from pg_constraint x
              where x.conrelid = 'public.amg_reac'::regclass and x.contype = 'c' and pg_get_constraintdef(x.oid) = c limit 1);
    update public.amg_reac set r = r + 1;
    alter table public.amg_reac add constraint amg_reac_r4 check (r between 0 and 3);
  end if;
end $$;

-- Reaccionar (0 = Me gusta, 1..3) o quitar mi reacción (-1), solo en lo mío o de mis amigos.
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

-- Una publicación como la ve la app (para el muro y los perfiles).
create or replace function public.amg_json(p_id bigint) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'dia', p.dia, 't', p.t, 'datos', p.datos, 'foto', p.foto is not null,
      'mio', p.usuario = auth.uid(), 'alias', f.alias, 'nombre', f.nombre, 'color', f.color,
      'reac', jsonb_build_array(
        (select count(*) from public.amg_reac r where r.post = p.id and r.r = 0),
        (select count(*) from public.amg_reac r where r.post = p.id and r.r = 1),
        (select count(*) from public.amg_reac r where r.post = p.id and r.r = 2),
        (select count(*) from public.amg_reac r where r.post = p.id and r.r = 3)),
      'yo', (select r.r from public.amg_reac r where r.post = p.id and r.usuario = auth.uid()))
    from public.amg_post p join public.amg_perfil f on f.usuario = p.usuario
   where p.id = p_id;
$$;

-- El muro: lo mío y lo de mis amigos, del más nuevo al más viejo.
create or replace function public.amg_muro(p_antes timestamptz, p_n int) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.amg_json(z.id) order by z.t desc), '[]'::jsonb) from (
    select p.id, p.t from public.amg_post p
     where auth.uid() is not null and public.amg_ve(auth.uid(), p.usuario)
       and p.t < coalesce(p_antes, now() + interval '1 day')
     order by p.t desc
     limit least(greatest(coalesce(p_n, 10), 1), 20)) z;
$$;

-- Perfil: datos de una persona (yo o un amigo aceptado) por su @usuario. null si no la puedo ver.
create or replace function public.amg_ficha(p_alias text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('alias', f.alias, 'nombre', f.nombre, 'color', f.color, 'yo', f.usuario = auth.uid(),
      'posts', (select count(*) from public.amg_post p where p.usuario = f.usuario),
      'amigos', (select count(*) from public.amg_amigo x where (x.a = f.usuario or x.b = f.usuario) and x.ok))
    from public.amg_perfil f
   where f.alias = lower(btrim(coalesce(p_alias, ''))) and auth.uid() is not null and public.amg_ve(auth.uid(), f.usuario);
$$;

-- Perfil: las publicaciones de esa persona.
create or replace function public.amg_de_usuario(p_alias text, p_antes timestamptz, p_n int) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.amg_json(z.id) order by z.t desc), '[]'::jsonb) from (
    select p.id, p.t from public.amg_post p join public.amg_perfil f on f.usuario = p.usuario
     where f.alias = lower(btrim(coalesce(p_alias, ''))) and auth.uid() is not null and public.amg_ve(auth.uid(), p.usuario)
       and p.t < coalesce(p_antes, now() + interval '1 day')
     order by p.t desc
     limit least(greatest(coalesce(p_n, 18), 1), 30)) z;
$$;

-- ---------- historias (24 horas) ----------
create table if not exists public.amg_story (
  id bigint generated always as identity primary key,
  usuario uuid not null references auth.users (id) on delete cascade,
  t timestamptz not null default now(),
  foto bytea not null check (octet_length(foto) <= 307200),
  texto text not null default '' check (char_length(texto) <= 80)
);
create index if not exists amg_story_u on public.amg_story (usuario, t desc);
create table if not exists public.amg_story_vista (
  story bigint not null references public.amg_story (id) on delete cascade,
  usuario uuid not null references auth.users (id) on delete cascade,
  t timestamptz not null default now(),
  r smallint check (r is null or r between 0 and 3),
  primary key (story, usuario)
);
alter table public.amg_story enable row level security;
alter table public.amg_story_vista enable row level security;
revoke all on table public.amg_story, public.amg_story_vista from anon, authenticated;

-- Subir una historia (máx. 10 en 24 horas). Borra las de más de 24 horas.
create or replace function public.amg_h_subir(p_foto text, p_texto text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); f bytea; tx text := btrim(coalesce(p_texto, '')); nid bigint;
begin
  if u is null then raise exception 'sesion'; end if;
  if not exists (select 1 from public.amg_perfil where usuario = u) then raise exception 'perfil'; end if;
  if p_foto is null or length(p_foto) > 409600 then raise exception 'foto'; end if;
  f := decode(p_foto, 'base64');
  if octet_length(f) > 307200 or substring(f from 1 for 3) <> '\xffd8ff'::bytea then raise exception 'foto'; end if;
  if char_length(tx) > 80 or tx ~ '[<>]' then raise exception 'texto'; end if;
  delete from public.amg_story x where x.t < now() - interval '24 hours';
  if (select count(*) from public.amg_story x where x.usuario = u) >= 10 then raise exception 'limite'; end if;
  insert into public.amg_story (usuario, foto, texto) values (u, f, tx) returning id into nid;
  return nid;
end $$;

-- Historias de las últimas 24 horas, mías y de mis amigos, agrupadas por persona (yo primero, luego las que no he visto).
create or replace function public.amg_h_lista() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(g.j order by g.mio desc, g.todas_vistas, g.ult desc), '[]'::jsonb) from (
    select f.usuario = auth.uid() as mio, max(s.t) as ult,
        bool_and(f.usuario = auth.uid() or exists (select 1 from public.amg_story_vista v where v.story = s.id and v.usuario = auth.uid())) as todas_vistas,
        jsonb_build_object('alias', f.alias, 'nombre', f.nombre, 'color', f.color, 'mio', f.usuario = auth.uid(),
          'items', jsonb_agg(jsonb_build_object('id', s.id, 't', s.t, 'texto', s.texto,
              'visto', f.usuario = auth.uid() or exists (select 1 from public.amg_story_vista v where v.story = s.id and v.usuario = auth.uid()),
              'yo', (select v.r from public.amg_story_vista v where v.story = s.id and v.usuario = auth.uid()),
              'vistas', case when f.usuario = auth.uid() then (select count(*) from public.amg_story_vista v where v.story = s.id) else null end)
            order by s.t)) as j
      from public.amg_story s join public.amg_perfil f on f.usuario = s.usuario
     where auth.uid() is not null and s.t > now() - interval '24 hours' and public.amg_ve(auth.uid(), s.usuario)
     group by f.usuario, f.alias, f.nombre, f.color) g;
$$;

-- Ver una historia: da la foto (base64) y la marca como vista (si no es mía).
create or replace function public.amg_h_ver(p_id bigint) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); s public.amg_story;
begin
  if u is null then raise exception 'sesion'; end if;
  select * into s from public.amg_story x where x.id = p_id and x.t > now() - interval '24 hours';
  if not found or not public.amg_ve(u, s.usuario) then return null; end if;
  if s.usuario <> u then
    insert into public.amg_story_vista (story, usuario) values (p_id, u) on conflict do nothing;
  end if;
  return encode(s.foto, 'base64');
end $$;

-- Me gusta (0) o reacción (1..3) a una historia de un amigo; -1 la quita.
create or replace function public.amg_h_reac(p_id bigint, p_r int) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); dueno uuid;
begin
  if u is null then raise exception 'sesion'; end if;
  select x.usuario into dueno from public.amg_story x where x.id = p_id and x.t > now() - interval '24 hours';
  if dueno is null or dueno = u or not public.amg_ve(u, dueno) then raise exception 'post'; end if;
  insert into public.amg_story_vista as v (story, usuario, r) values (p_id, u, case when p_r between 0 and 3 then p_r else null end)
    on conflict (story, usuario) do update set r = excluded.r;
end $$;

-- Quién vio mi historia y cómo reaccionó (solo de mis historias).
create or replace function public.amg_h_vistas(p_id bigint) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('alias', f.alias, 'nombre', f.nombre, 'color', f.color, 'r', v.r) order by v.t desc), '[]'::jsonb)
    from public.amg_story s join public.amg_story_vista v on v.story = s.id join public.amg_perfil f on f.usuario = v.usuario
   where s.id = p_id and s.usuario = auth.uid() and auth.uid() is not null;
$$;

create or replace function public.amg_h_borrar(p_id bigint) returns void
language sql security definer set search_path = '' as $$
  delete from public.amg_story x where x.id = p_id and x.usuario = auth.uid();
$$;

-- Salir de Amigos: ahora también borra mis historias y lo que vi.
create or replace function public.amg_salir() returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sesion'; end if;
  delete from public.amg_story_vista where usuario = u;
  delete from public.amg_story where usuario = u;
  delete from public.amg_reac where usuario = u;
  delete from public.amg_post where usuario = u;
  delete from public.amg_amigo where a = u or b = u;
  delete from public.amg_perfil where usuario = u;
end $$;

-- Lo único que caduca: historias y sesiones de entrenar juntos, a las 24 horas. La corre el reloj cada hora (28 dic 2026).
create or replace function public.amg_limpiar() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.amg_story where t < now() - interval '24 hours';
  if to_regclass('public.amg_junto') is not null then
    execute 'delete from public.amg_junto where t < now() - interval ''24 hours''';
  end if;
end $$;
revoke all on function public.amg_limpiar() from public, anon, authenticated;
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    execute $q$select cron.schedule('amigos-limpieza', '7 * * * *', 'select public.amg_limpiar()')$q$;
  end if;
end $$;

revoke all on function public.amg_marcar(bigint, int) from public, anon, authenticated;
revoke all on function public.amg_json(bigint) from public, anon, authenticated;
revoke all on function public.amg_muro(timestamptz, int) from public, anon, authenticated;
revoke all on function public.amg_ficha(text) from public, anon, authenticated;
revoke all on function public.amg_de_usuario(text, timestamptz, int) from public, anon, authenticated;
revoke all on function public.amg_h_subir(text, text) from public, anon, authenticated;
revoke all on function public.amg_h_lista() from public, anon, authenticated;
revoke all on function public.amg_h_ver(bigint) from public, anon, authenticated;
revoke all on function public.amg_h_reac(bigint, int) from public, anon, authenticated;
revoke all on function public.amg_h_vistas(bigint) from public, anon, authenticated;
revoke all on function public.amg_h_borrar(bigint) from public, anon, authenticated;
revoke all on function public.amg_salir() from public, anon, authenticated;
grant execute on function public.amg_marcar(bigint, int) to authenticated;
grant execute on function public.amg_muro(timestamptz, int) to authenticated;
grant execute on function public.amg_ficha(text) to authenticated;
grant execute on function public.amg_de_usuario(text, timestamptz, int) to authenticated;
grant execute on function public.amg_h_subir(text, text) to authenticated;
grant execute on function public.amg_h_lista() to authenticated;
grant execute on function public.amg_h_ver(bigint) to authenticated;
grant execute on function public.amg_h_reac(bigint, int) to authenticated;
grant execute on function public.amg_h_vistas(bigint) to authenticated;
grant execute on function public.amg_h_borrar(bigint) to authenticated;
grant execute on function public.amg_salir() to authenticated;
