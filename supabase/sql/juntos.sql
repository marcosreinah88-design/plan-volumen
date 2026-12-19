-- Entrenar juntos (pedido por Marcos el 19 dic 2026: "una rutina compartida, tipo 2 amigos con la app que van a hacer la misma
-- rutina al mismo tiempo entonces se sincroniza"). Se pega en Supabase → SQL Editor → New query → Run, DESPUÉS de amigos.sql y
-- amigos2.sql. Se puede correr otra vez sin romper nada.
--
-- Qué guarda (solo mientras entrenan juntos):
--   amg_junto : quién invitó a quién (solo amigos aceptados), la rutina que van a hacer (nombre, ejercicios, series y descanso)
--               y el avance de cada quien: qué series lleva y, si tiene prendido "Mostrar pesos", el peso y las reps de cada
--               serie; si está descansando y si ya terminó. Nunca peso corporal, medidas, comida, horario ni salud.
-- Quién lo ve: solo las dos personas de esa sesión.
-- Cuánto dura: la invitación vale 30 minutos y la sesión 6 horas; todo se borra 24 horas después. "Salir de Amigos" o
--              "Borrar mis datos" lo borra al momento (cascada).
-- Quién lee/escribe: nadie directo. RLS encendido sin reglas; la app solo llama las funciones amg_j_* con su sesión anónima.

create table if not exists public.amg_junto (
  id bigint generated always as identity primary key,
  a uuid not null references auth.users (id) on delete cascade,   -- quien invita
  b uuid not null references auth.users (id) on delete cascade,   -- a quien invita
  estado text not null default 'inv' check (estado in ('inv', 'on', 'fin', 'no')),
  rut jsonb not null check (jsonb_typeof(rut) = 'object' and pg_column_size(rut) <= 8000),
  ea jsonb check (ea is null or (jsonb_typeof(ea) = 'object' and pg_column_size(ea) <= 4000)),
  eb jsonb check (eb is null or (jsonb_typeof(eb) = 'object' and pg_column_size(eb) <= 4000)),
  t timestamptz not null default now(),
  ta timestamptz not null default now(),
  check (a <> b)
);
create index if not exists amg_junto_a on public.amg_junto (a, t desc);
create index if not exists amg_junto_b on public.amg_junto (b, t desc);
alter table public.amg_junto enable row level security;
revoke all on table public.amg_junto from anon, authenticated;

-- La sesión como la ve cada quien: la rutina, mi avance, el del otro y quién es el otro.
create or replace function public.amg_j_json(p_id bigint) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', j.id, 'estado',
      case when j.estado = 'inv' and j.t < now() - interval '30 minutes' then 'no'
           when j.estado = 'on' and j.t < now() - interval '6 hours' then 'fin' else j.estado end,
      'mia', j.a = auth.uid(), 'rut', j.rut, 'yo', case when j.a = auth.uid() then j.ea else j.eb end,
      'su', case when j.a = auth.uid() then j.eb else j.ea end, 't', j.t, 'ta', j.ta,
      'alias', f.alias, 'nombre', f.nombre, 'color', f.color)
    from public.amg_junto j join public.amg_perfil f on f.usuario = case when j.a = auth.uid() then j.b else j.a end
   where j.id = p_id and auth.uid() in (j.a, j.b);
$$;

-- Invitar a un amigo aceptado a hacer mi rutina de hoy. Cierra cualquier otra sesión mía que siga abierta.
create or replace function public.amg_j_invitar(p_otro uuid, p_rut jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); nid bigint;
begin
  if u is null then raise exception 'sesion'; end if;
  if not exists (select 1 from public.amg_perfil where usuario = u) then raise exception 'perfil'; end if;
  if p_otro is null or p_otro = u or not public.amg_ve(u, p_otro) then raise exception 'amigo'; end if;
  if p_rut is null or jsonb_typeof(p_rut) <> 'object' or jsonb_typeof(p_rut -> 'ex') <> 'array'
     or jsonb_array_length(p_rut -> 'ex') not between 1 and 15 or pg_column_size(p_rut) > 8000 then raise exception 'datos'; end if;
  if (select count(*) from public.amg_junto x where x.a = u and x.t > now() - interval '1 day') >= 20 then raise exception 'limite'; end if;
  delete from public.amg_junto x where x.t < now() - interval '24 hours';
  update public.amg_junto x set estado = case when x.estado = 'inv' then 'no' else 'fin' end, ta = now()
   where u in (x.a, x.b) and x.estado in ('inv', 'on');
  insert into public.amg_junto (a, b, rut) values (u, p_otro, p_rut) returning id into nid;
  return public.amg_j_json(nid);
end $$;

-- Mi sesión de ahora: la que mandé o me mandaron (invitación de los últimos 30 min, o sesión de las últimas 6 h).
create or replace function public.amg_j_mia() returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.amg_j_json(x.id) from public.amg_junto x
   where auth.uid() in (x.a, x.b)
     and ((x.estado = 'inv' and x.t > now() - interval '30 minutes') or (x.estado = 'on' and x.t > now() - interval '6 hours'))
   order by x.t desc limit 1;
$$;

-- Aceptar (true) o no (false) una invitación que me mandaron.
create or replace function public.amg_j_responder(p_id bigint, p_si boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); j public.amg_junto;
begin
  if u is null then raise exception 'sesion'; end if;
  select * into j from public.amg_junto x where x.id = p_id and x.b = u for update;
  if not found or j.estado <> 'inv' or j.t < now() - interval '30 minutes' or not public.amg_ve(j.a, j.b) then raise exception 'junto'; end if;
  if p_si then
    update public.amg_junto x set estado = case when x.estado = 'inv' then 'no' else 'fin' end, ta = now()
     where u in (x.a, x.b) and x.estado in ('inv', 'on') and x.id <> p_id;
  end if;
  update public.amg_junto x set estado = case when p_si then 'on' else 'no' end, ta = now() where x.id = p_id;
  return public.amg_j_json(p_id);
end $$;

-- Mandar mi avance (o null para solo leer) y recibir la sesión con el avance del otro.
create or replace function public.amg_j_estado(p_id bigint, p_est jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); j public.amg_junto;
begin
  if u is null then raise exception 'sesion'; end if;
  select * into j from public.amg_junto x where x.id = p_id and u in (x.a, x.b);
  if not found then raise exception 'junto'; end if;
  if p_est is not null and j.estado = 'on' and j.t > now() - interval '6 hours' then
    if jsonb_typeof(p_est) <> 'object' or pg_column_size(p_est) > 4000 then raise exception 'datos'; end if;
    if u = j.a then update public.amg_junto x set ea = p_est, ta = now() where x.id = p_id;
    else update public.amg_junto x set eb = p_est, ta = now() where x.id = p_id; end if;
  end if;
  return public.amg_j_json(p_id);
end $$;

-- Salir de la sesión (o cancelar mi invitación). Para los dos queda cerrada.
create or replace function public.amg_j_salir(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sesion'; end if;
  update public.amg_junto x set estado = case when x.estado = 'inv' then 'no' else 'fin' end, ta = now()
   where x.id = p_id and u in (x.a, x.b) and x.estado in ('inv', 'on');
end $$;

revoke all on function public.amg_j_json(bigint) from public, anon, authenticated;
revoke all on function public.amg_j_invitar(uuid, jsonb) from public, anon, authenticated;
revoke all on function public.amg_j_mia() from public, anon, authenticated;
revoke all on function public.amg_j_responder(bigint, boolean) from public, anon, authenticated;
revoke all on function public.amg_j_estado(bigint, jsonb) from public, anon, authenticated;
revoke all on function public.amg_j_salir(bigint) from public, anon, authenticated;
grant execute on function public.amg_j_invitar(uuid, jsonb) to authenticated;
grant execute on function public.amg_j_mia() to authenticated;
grant execute on function public.amg_j_responder(bigint, boolean) to authenticated;
grant execute on function public.amg_j_estado(bigint, jsonb) to authenticated;
grant execute on function public.amg_j_salir(bigint) to authenticated;
