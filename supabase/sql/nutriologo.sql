-- Nutriólogo IA (fase 2, paso 8, 17 dic 2026): contador de revisiones por persona y por día.
-- Se pega una sola vez en Supabase → SQL Editor → New query → Run. Se puede correr otra vez sin romper nada.
-- Guarda solo: id anónimo de la sesión, fecha y cuántas veces usó la IA. Nada del plan ni de la persona.
-- Se guarda 30 días como máximo (limpiar_viejos).

create table if not exists public.uso_ia (
  usuario uuid not null,
  dia date not null,
  n int not null default 0,
  primary key (usuario, dia)
);
-- RLS encendido y sin reglas: nadie la lee ni la escribe desde la app; solo la función del servidor (secret key).
alter table public.uso_ia enable row level security;
revoke all on table public.uso_ia from anon, authenticated;

-- Limpieza (fase 3, 18 dic 2026). Si falla (p. ej. permisos en auth), no rompe la revisión: solo no limpia.
create or replace function public.limpiar_viejos() returns void
language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'America/Mexico_City')::date; q text;
begin
  delete from public.uso_ia where dia < d - 30;
  begin
    -- no se borra quien tiene avisos activos (supabase/sql/avisos.sql: su suscripción se quita sola tras 30 días sin abrir
    -- la app) ni quien está en Amigos (supabase/sql/amigos.sql) y la abrió en los últimos 12 meses, igual que la cuenta: perdería a sus amigos.
    q := 'delete from auth.users au
       where au.is_anonymous
         and greatest(au.created_at, coalesce(au.last_sign_in_at, au.created_at), coalesce(au.updated_at, au.created_at)) < now() - interval ''30 days''
         and not exists (select 1 from public.uso_ia x where x.usuario = au.id)';
    if to_regclass('public.avisos_sub') is not null then
      q := q || ' and not exists (select 1 from public.avisos_sub s where s.usuario = au.id)';
    end if;
    if to_regclass('public.amg_perfil') is not null then
      q := q || ' and not exists (select 1 from public.amg_perfil g where g.usuario = au.id and g.visto > now() - interval ''12 months'')';
    end if;
    execute q;
  exception when others then
    raise log 'limpiar_viejos: %', sqlerrm;
  end;
end $$;

-- Suma 1 si hay cupo. Regresa cuántas quedan hoy a esa persona (0 o más), -1 si ya no le quedan, -2 si se acabó el cupo del día.
create or replace function public.usar_ia(u uuid, lim_u int, lim_d int) returns int
language plpgsql security definer set search_path = '' as $$
declare
  d date := (now() at time zone 'America/Mexico_City')::date;
  nt int;
  nu int;
begin
  -- Fase 3 (18 dic 2026): no guardar más de lo necesario. Una vez al día se borran conteos de más de 30 días y
  -- usuarios anónimos sin actividad en 30 días (Supabase recomienda limpiarlos; la app crea otro si hace falta).
  if not exists (select 1 from public.uso_ia x where x.dia = d) then
    perform public.limpiar_viejos();
  end if;
  select coalesce(sum(x.n), 0) into nt from public.uso_ia x where x.dia = d;
  if nt >= lim_d then return -2; end if;
  insert into public.uso_ia as x (usuario, dia, n) values (u, d, 1)
    on conflict (usuario, dia) do update set n = x.n + 1 where x.n < lim_u
    returning x.n into nu;
  if nu is null then return -1; end if;
  return lim_u - nu;
end $$;

-- Borrar mis datos (fase 3, ARCO): borra el conteo de esa persona. La llama solo la función borrar-datos (service_role);
-- la tabla no tiene permisos directos para la API, por eso va por aquí igual que usar_ia.
create or replace function public.borrar_uso(u uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.uso_ia where usuario = u;
$$;

-- Si la IA falla, la vez no cuenta.
create or replace function public.devolver_ia(u uuid) returns void
language sql security definer set search_path = '' as $$
  update public.uso_ia set n = greatest(n - 1, 0)
  where usuario = u and dia = (now() at time zone 'America/Mexico_City')::date;
$$;

revoke all on function public.usar_ia(uuid, int, int) from public, anon, authenticated;
revoke all on function public.devolver_ia(uuid) from public, anon, authenticated;
revoke all on function public.limpiar_viejos() from public, anon, authenticated;
revoke all on function public.borrar_uso(uuid) from public, anon, authenticated;
grant execute on function public.borrar_uso(uuid) to service_role;
grant execute on function public.usar_ia(uuid, int, int) to service_role;
grant execute on function public.devolver_ia(uuid) to service_role;
