-- Amigos 3: foto de perfil (pedido por Marcos el 28 dic 2026: "permite que puedan agregar una foto de perfil"). Se pega en
-- Supabase → SQL Editor → New query → Run, DESPUÉS de amigos.sql y amigos2.sql, y luego se corre otra vez cuentas.sql (para que
-- la foto se mude junto con el perfil al traer Amigos a otro equipo). Se puede correr otra vez sin romper nada.
--
-- Qué guarda (solo de quien la pone): amg_avatar, una foto por persona (JPEG de 256 × 256, máx. 40 KB) y cuándo la cambió.
-- Quién la ve: ella y sus amigos aceptados. En solicitudes pendientes y con gente de un reto que no es su amiga, no sale.
-- Cuánto dura: hasta que la quite o la cambie. "Salir de Amigos" o "Borrar mis datos" la borra (cascada desde amg_perfil).
-- Quién lee/escribe: nadie directo. RLS encendido sin reglas; la app solo llama las funciones con su sesión anónima.

create table if not exists public.amg_avatar (
  usuario uuid primary key references public.amg_perfil (usuario) on delete cascade,
  foto bytea not null check (octet_length(foto) <= 40960),
  t timestamptz not null default now()
);
alter table public.amg_avatar enable row level security;
revoke all on table public.amg_avatar from anon, authenticated;

-- La versión de una foto: el momento en que se puso, en milisegundos.
create or replace function public.amg_fp_v(p_t timestamptz) returns bigint
language sql immutable set search_path = '' as $$ select floor(extract(epoch from p_t) * 1000)::bigint; $$;

-- Poner o cambiar mi foto (JPEG en base64), o quitarla (null). Regresa su versión, o null si la quité.
create or replace function public.amg_fp_poner(p_foto text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); f bytea; r timestamptz;
begin
  if u is null then raise exception 'sesion'; end if;
  if not exists (select 1 from public.amg_perfil where usuario = u) then raise exception 'perfil'; end if;
  if p_foto is null then
    delete from public.amg_avatar where usuario = u;
    return null;
  end if;
  if length(p_foto) > 56000 then raise exception 'foto'; end if;
  begin
    f := decode(p_foto, 'base64');
  exception when others then raise exception 'foto';
  end;
  if octet_length(f) > 40960 or substring(f from 1 for 3) <> '\xffd8ff'::bytea then raise exception 'foto'; end if;
  insert into public.amg_avatar as a (usuario, foto) values (u, f)
    on conflict (usuario) do update set foto = excluded.foto, t = now()
    returning a.t into r;
  return public.amg_fp_v(r);
end $$;

-- Las fotos que puedo ver (la mía y las de mis amigos aceptados). p_tengo = {"alias": versión} de las que ya tiene el equipo:
-- de esas solo regresa la versión, sin la imagen.
create or replace function public.amg_fp_lista(p_tengo jsonb) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('alias', f.alias, 'v', public.amg_fp_v(a.t))
      || case when p_tengo ->> f.alias = public.amg_fp_v(a.t)::text then '{}'::jsonb
              else jsonb_build_object('f', encode(a.foto, 'base64')) end), '[]'::jsonb)
    from public.amg_avatar a join public.amg_perfil f on f.usuario = a.usuario
   where a.usuario in (select auth.uid()
                       union select x.b from public.amg_amigo x where x.a = auth.uid() and x.ok
                       union select x.a from public.amg_amigo x where x.b = auth.uid() and x.ok);
$$;

revoke all on function public.amg_fp_v(timestamptz) from public, anon, authenticated;
revoke all on function public.amg_fp_poner(text) from public, anon, authenticated;
revoke all on function public.amg_fp_lista(jsonb) from public, anon, authenticated;
grant execute on function public.amg_fp_poner(text) to authenticated;
grant execute on function public.amg_fp_lista(jsonb) to authenticated;
