-- Retos con amigos (pedido por Marcos el 23 dic 2026). Se pega en Supabase → SQL Editor → New query → Run, DESPUÉS de amigos.sql,
-- amigos2.sql y juntos.sql. Se puede correr otra vez sin romper nada.
--
-- Qué guarda (solo de quien crea un reto o acepta entrar a uno):
--   amg_reto   : el reto: en equipo o competencia, cuántas semanas dura y qué lunes empieza.
--   amg_reto_p : quién participa, si ya aceptó y, por semana, dos números: días que entrenó y días que le tocaban (su meta).
--                Nunca pesos, peso corporal, medidas, comida, horario, salud ni el motivo de una pausa.
-- Quién lo ve: solo quienes están en ese reto. Quien está invitado ve los nombres, no el avance, hasta que acepta.
-- Cuánto dura: se borra 30 días después de terminar. Salir del reto borra tu avance de ese reto; "Salir de Amigos" o "Borrar mis
--              datos" borra todo (cascada desde amg_perfil). Quitar a un amigo te saca de los retos que compartían.
-- Quién lee/escribe: nadie directo. RLS encendido sin reglas; la app solo llama las funciones amg_r_* con su sesión anónima.

create table if not exists public.amg_reto (
  id bigint generated always as identity primary key,
  de uuid references public.amg_perfil (usuario) on delete set null,
  tipo text not null check (tipo in ('eq', 'co')),          -- eq = en equipo, co = competencia
  sem smallint not null check (sem in (2, 4, 6)),
  ini date not null check (extract(isodow from ini) = 1),
  t timestamptz not null default now()
);
create table if not exists public.amg_reto_p (
  reto bigint not null references public.amg_reto (id) on delete cascade,
  usuario uuid not null references public.amg_perfil (usuario) on delete cascade,
  ok boolean not null default false,
  av jsonb not null default '[]'::jsonb check (jsonb_typeof(av) = 'array' and pg_column_size(av) <= 400),
  primary key (reto, usuario)
);
create index if not exists amg_reto_p_u on public.amg_reto_p (usuario);
alter table public.amg_reto enable row level security;
alter table public.amg_reto_p enable row level security;
revoke all on table public.amg_reto, public.amg_reto_p from anon, authenticated;

create or replace function public.amg_r_hoy() returns date
language sql stable security definer set search_path = '' as $$ select (now() at time zone 'America/Mexico_City')::date; $$;

-- Si ya nadie que haya aceptado queda en el reto, se borra (con sus invitaciones).
create or replace function public.amg_r_vacio() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.amg_reto r where r.id = old.reto
    and not exists (select 1 from public.amg_reto_p p where p.reto = r.id and p.ok);
  return null;
end $$;
drop trigger if exists amg_r_vacio on public.amg_reto_p;
create trigger amg_r_vacio after delete on public.amg_reto_p for each row execute function public.amg_r_vacio();

-- Al quitar a un amigo, quien lo quita sale de los retos que compartían (así deja de ver su avance).
create or replace function public.amg_r_quitado() returns trigger
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); o uuid;
begin
  if not old.ok or u is null or u not in (old.a, old.b) then return null; end if;
  o := case when old.a = u then old.b else old.a end;
  delete from public.amg_reto_p p where p.usuario = u
    and exists (select 1 from public.amg_reto_p q where q.reto = p.reto and q.usuario = o);
  return null;
end $$;
drop trigger if exists amg_r_quitado on public.amg_amigo;
create trigger amg_r_quitado after delete on public.amg_amigo for each row execute function public.amg_r_quitado();

-- Mis retos e invitaciones. El avance de los demás solo si ya acepté.
create or replace function public.amg_r_lista(u uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'tipo', r.tipo, 'sem', r.sem, 'ini', r.ini, 'ok', m.ok,
      'de', (select f.nombre from public.amg_perfil f where f.usuario = r.de),
      'gente', (select jsonb_agg(jsonb_build_object('alias', f.alias, 'nombre', f.nombre, 'color', f.color, 'yo', p.usuario = u,
                    'ok', p.ok, 'av', case when m.ok and p.ok then p.av else '[]'::jsonb end) order by p.usuario <> u, f.nombre, f.alias)
                  from public.amg_reto_p p join public.amg_perfil f on f.usuario = p.usuario where p.reto = r.id)
    ) order by m.ok, r.ini desc, r.id desc), '[]'::jsonb)
    from public.amg_reto_p m join public.amg_reto r on r.id = m.reto
   where m.usuario = u;
$$;

create or replace function public.amg_r_mios() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); hoy date := public.amg_r_hoy();
begin
  if u is null then raise exception 'sesion'; end if;
  delete from public.amg_reto r where r.ini + r.sem * 7 + 30 < hoy;
  -- una invitación que nadie contestó se quita cuando el reto termina
  delete from public.amg_reto_p p using public.amg_reto r where r.id = p.reto and p.usuario = u and not p.ok and r.ini + r.sem * 7 <= hoy;
  return public.amg_r_lista(u);
end $$;

-- Cuántos retos sin terminar tiene esa persona (aceptados).
create or replace function public.amg_r_activos(p uuid) returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.amg_reto_p x join public.amg_reto r on r.id = x.reto
   where x.usuario = p and x.ok and r.ini + r.sem * 7 > public.amg_r_hoy();
$$;

-- Crear un reto e invitar de 1 a 5 amigos aceptados. Empieza un lunes: el de esta semana o el que sigue.
create or replace function public.amg_r_crear(p_tipo text, p_sem int, p_ini date, p_otros uuid[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); hoy date := public.amg_r_hoy(); nid bigint; o uuid[];
begin
  if u is null then raise exception 'sesion'; end if;
  perform 1 from public.amg_perfil where usuario = u for update;   -- de uno en uno, para que el tope no se salte
  if not found then raise exception 'perfil'; end if;
  if p_tipo is null or p_tipo not in ('eq', 'co') or p_sem is null or p_sem not in (2, 4, 6) then raise exception 'reto'; end if;
  if p_ini is null or extract(isodow from p_ini) <> 1 or p_ini < hoy - 7 or p_ini > hoy + 8 then raise exception 'reto'; end if;
  select array_agg(distinct x) into o from unnest(p_otros) x where x is not null and x <> u;
  if o is null or cardinality(o) > 5 then raise exception 'reto'; end if;
  if exists (select 1 from unnest(o) x where not public.amg_ve(u, x)) then raise exception 'amigo'; end if;
  if public.amg_r_activos(u) >= 3 then raise exception 'retos'; end if;
  insert into public.amg_reto (de, tipo, sem, ini) values (u, p_tipo, p_sem, p_ini) returning id into nid;
  insert into public.amg_reto_p (reto, usuario, ok) values (nid, u, true);
  insert into public.amg_reto_p (reto, usuario) select nid, x from unnest(o) x;
  return public.amg_r_lista(u);
end $$;

-- Aceptar o rechazar una invitación.
create or replace function public.amg_r_responder(p_id bigint, p_si boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sesion'; end if;
  perform 1 from public.amg_perfil where usuario = u for update;
  if p_si then
    if not exists (select 1 from public.amg_reto_p p join public.amg_reto r on r.id = p.reto
                    where p.reto = p_id and p.usuario = u and r.ini + r.sem * 7 > public.amg_r_hoy()) then raise exception 'yano'; end if;
    if exists (select 1 from public.amg_reto_p p where p.reto = p_id and p.usuario = u and not p.ok) then
      if public.amg_r_activos(u) >= 3 then raise exception 'retos'; end if;
      update public.amg_reto_p set ok = true where reto = p_id and usuario = u;
    end if;
  else
    delete from public.amg_reto_p where reto = p_id and usuario = u and not ok;
  end if;
  return public.amg_r_lista(u);
end $$;

-- Mi avance: [[días que entrené, días que me tocaban], …], una pareja por semana que ya empezó. Hasta 7 días después de terminar.
create or replace function public.amg_r_avance(p_id bigint, p_av jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); r public.amg_reto; hoy date := public.amg_r_hoy(); e jsonb;
begin
  if u is null then raise exception 'sesion'; end if;
  select x.* into r from public.amg_reto x join public.amg_reto_p p on p.reto = x.id where x.id = p_id and p.usuario = u and p.ok;
  if not found then raise exception 'yano'; end if;
  if r.ini + r.sem * 7 + 7 < hoy then return public.amg_r_lista(u); end if;
  if jsonb_typeof(p_av) is distinct from 'array' then raise exception 'reto'; end if;
  -- un día de margen por si en el equipo ya es lunes y en México todavía no
  if jsonb_array_length(p_av) > least(r.sem, greatest(0, (hoy + 1 - r.ini) / 7 + 1)) then raise exception 'reto'; end if;
  for e in select * from jsonb_array_elements(p_av) loop
    if e::text !~ '^\[[0-7], [0-7]\]$' or (e->>0)::int > (e->>1)::int then raise exception 'reto'; end if;
  end loop;
  update public.amg_reto_p set av = p_av where reto = p_id and usuario = u;
  return public.amg_r_lista(u);
end $$;

-- Salir de un reto: borra mi avance de ese reto. Los demás siguen.
create or replace function public.amg_r_salir(p_id bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sesion'; end if;
  delete from public.amg_reto_p where reto = p_id and usuario = u;
  return public.amg_r_lista(u);
end $$;

revoke all on function public.amg_r_hoy() from public, anon, authenticated;
revoke all on function public.amg_r_vacio() from public, anon, authenticated;
revoke all on function public.amg_r_quitado() from public, anon, authenticated;
revoke all on function public.amg_r_lista(uuid) from public, anon, authenticated;
revoke all on function public.amg_r_activos(uuid) from public, anon, authenticated;
revoke all on function public.amg_r_mios() from public, anon, authenticated;
revoke all on function public.amg_r_crear(text, int, date, uuid[]) from public, anon, authenticated;
revoke all on function public.amg_r_responder(bigint, boolean) from public, anon, authenticated;
revoke all on function public.amg_r_avance(bigint, jsonb) from public, anon, authenticated;
revoke all on function public.amg_r_salir(bigint) from public, anon, authenticated;
grant execute on function public.amg_r_mios() to authenticated;
grant execute on function public.amg_r_crear(text, int, date, uuid[]) to authenticated;
grant execute on function public.amg_r_responder(bigint, boolean) to authenticated;
grant execute on function public.amg_r_avance(bigint, jsonb) to authenticated;
grant execute on function public.amg_r_salir(bigint) to authenticated;
