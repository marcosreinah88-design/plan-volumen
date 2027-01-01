/* Ataques a la nube (28 dic 2026, pedido de Marcos: que no nos pase lo de las apps hechas con IA). Corre con `node tests/nube-ataques.test.js`.
   Prende un Postgres vacío en esta máquina, carga supabase/sql/ tal cual y se porta como un atacante: sin sesión, con sesión propia y
   queriendo leer, cambiar o borrar lo de otra persona. Nunca toca la nube real. En GitHub es obligatorio; en un equipo sin Postgres se salta. */
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync,spawnSync}=require('child_process');const R=path.join(__dirname,'..');
const base='/usr/lib/postgresql',V=fs.existsSync(base)?fs.readdirSync(base).filter(v=>fs.existsSync(`${base}/${v}/bin/initdb`)).sort((a,b)=>b-a)[0]:null;
if(!V){console.log('nube-ataques: sin Postgres en este equipo');process.exit(process.env.CI?1:0);}
const B=`${base}/${V}/bin/`,D=fs.mkdtempSync(path.join(os.tmpdir(),'pvpg-')),root=process.getuid()===0;
const id=root?{uid:+execFileSync('id',['-u','postgres']),gid:+execFileSync('id',['-g','postgres'])}:{};if(root)fs.chownSync(D,id.uid,id.gid);
const run=(c,a)=>execFileSync(B+c,a,{...id,cwd:D,stdio:['ignore','ignore','inherit'],env:{...process.env,LC_ALL:'C'}});
let n=0,mal=[];const ok=(c,m)=>{n++;if(!c)mal.push(m);};
function sql(q){const r=spawnSync(B+'psql',['-h',D,'-U','dueno','-d','postgres','-XAtq','-v','ON_ERROR_STOP=1','-f','-'],{...id,cwd:D,input:q,encoding:'utf8',maxBuffer:1e8});
  return {ok:r.status===0,o:r.stdout.trim(),e:(/ERROR:\s+(.*)/.exec(r.stderr)||[])[1]||r.stderr.trim()};}
const debe=q=>{const r=sql(q);if(!r.ok)throw new Error(r.e+'\n'+q.slice(0,300));return r.o;};
/* como: null = sin sesión (anon); si no, el id de la persona (authenticated) */
const como=(u,q)=>sql(`set role ${u?'authenticated':'anon'}; set request.uid='${u||''}'; ${q}`);
const U=i=>`00000000-0000-4000-8000-00000000000${i}`,ana=U(1),beto=U(2),malo=U(3),F="encode('\\xffd8ff00'::bytea,'base64')";
const h=c=>c.repeat(43),L=c=>`'{"c":["${h(c)}","${'x'.repeat(60)}"]}'::jsonb`,resp=(k)=>`'1.0.${'a'.repeat(16)}.'||repeat('b',${k})`;
try{
  run('initdb',['-D',D+'/d','-U','dueno','-A','trust','-E','UTF8','--no-sync']);
  run('pg_ctl',['-D',D+'/d','-w','-l',D+'/log','-o',`-k ${D} -c listen_addresses='' -c fsync=off`,'start']);
  /* lo que Supabase ya trae, en chiquito. Los permisos por defecto son los suyos: todo abierto, para ver que nuestro SQL lo cierra */
  debe(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create schema vault; create schema cron; create schema net;
    create table auth.users(id uuid primary key,is_anonymous boolean default true,created_at timestamptz default now(),last_sign_in_at timestamptz,updated_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.uid',true),'')::uuid$$;
    create table vault.secrets(name text,secret text); create view vault.decrypted_secrets as select name,secret decrypted_secret from vault.secrets;
    create function vault.create_secret(a text,b text,c text) returns void language sql as $$insert into vault.secrets values(b,a)$$;
    create function cron.schedule(a text,b text,c text) returns bigint language sql as $$select 1::bigint$$;
    grant usage on schema public,auth to anon,authenticated,service_role; alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
    alter default privileges in schema public grant all on functions to anon,authenticated,service_role; alter default privileges in schema public grant all on sequences to anon,authenticated,service_role;`);
  const O=['nutriologo','avisos','amigos','amigos2','amigos3','juntos','retos','amigos4','cuentas','limites'],S=f=>fs.readFileSync(path.join(R,'supabase/sql',f+'.sql'),'utf8').replace(/^create extension.*$/gm,'');
  ok(fs.readdirSync(path.join(R,'supabase/sql')).every(f=>O.includes(f.replace('.sql',''))),'hay un .sql nuevo: agrégalo a la lista O de esta prueba');
  O.forEach(f=>debe(S(f)));O.forEach(f=>debe(S(f)));   // dos veces: correrlo otra vez no rompe nada
  debe(`insert into auth.users(id) select ('00000000-0000-4000-8000-00000000000'||i)::uuid from generate_series(1,9) i`);

  // 1. nadie toca una tabla directo, ni con sesión ni sin ella (la falla de Moltbook y de las apps de Lovable)
  const tab=debe(`select relname from pg_class where relnamespace='public'::regnamespace and relkind in('r','p','v','m')`).split('\n');ok(tab.length>=15,'faltan tablas');
  tab.forEach(t=>[null,malo].forEach(u=>['select * from','delete from','truncate'].forEach(q=>ok(!como(u,`${q} public.${t}`).ok,`${u?'con':'sin'} sesión se puede: ${q} ${t}`))));
  ok(debe(`select count(*) from pg_class where relnamespace='public'::regnamespace and relkind='r' and not relrowsecurity`)==='0','tabla sin RLS');
  // 2. sin sesión no se puede llamar ninguna función; con sesión, solo las de la lista
  ok(debe(`select string_agg(proname,',') from pg_proc where pronamespace='public'::regnamespace and has_function_privilege('anon',oid,'execute')`)==='','funciones abiertas sin sesión');
  const app=[...new Set(O.flatMap(f=>[...S(f).matchAll(/grant execute on function public\.(\w+)\([^)]*\) to authenticated/g)].map(m=>m[1])))].sort().join();
  ok(debe(`select string_agg(distinct proname,',' order by proname) from pg_proc where pronamespace='public'::regnamespace and has_function_privilege('authenticated',oid,'execute')`)===app,'funciones abiertas de más');

  // 3. Amigos: Ana y Beto son amigos; malo es un desconocido
  [[ana,'ana'],[beto,'beto'],[malo,'malo']].forEach(([u,a])=>{const r=como(u,`select public.amg_guardar_perfil('${a}','${a}',1)`);ok(r.ok,'perfil '+a+': '+r.e);});
  como(ana,`select public.amg_solicitar('beto')`);ok(como(beto,`select public.amg_solicitar('ana')`).o.endsWith('ok'),'hacerse amigos');
  const post=como(ana,`select public.amg_publicar(current_date,'{"t":"SECRETO"}',${F})`).o.split('\n').pop();ok(+post>0,'publicar');
  debe(`update public.amg_perfil set subio=null`);const hist=como(ana,`select public.amg_h_subir(${F},'hola')`).o.split('\n').pop();ok(+hist>0,'historia');
  ok(/SECRETO/.test(como(beto,`select public.amg_muro(null,10)`).o),'su amigo sí la ve');
  ok(!/SECRETO/.test(como(malo,`select public.amg_muro(null,10)`).o),'un desconocido ve el muro');
  ok(!/SECRETO/.test(como(malo,`select public.amg_de_usuario('ana',null,10)`).o)&&como(malo,`select public.amg_ficha('ana')`).o==='','un desconocido ve el perfil');
  ok(como(malo,`select public.amg_foto(${post})`).o===''&&como(malo,`select public.amg_h_ver(${hist})`).o==='','un desconocido ve la foto');
  ok(!como(malo,`select public.amg_marcar(${post},0)`).ok&&!como(malo,`select public.amg_h_reac(${hist},0)`).ok,'un desconocido reacciona');
  como(malo,`select public.amg_borrar_post(${post}); select public.amg_h_borrar(${hist})`);ok(debe(`select (select count(*) from public.amg_post)+(select count(*) from public.amg_story)`)==='2','un desconocido borra lo de otra persona');
  como(malo,`select public.amg_solicitar('ana')`);como(malo,`select public.amg_responder('${ana}',true)`);ok(!/SECRETO/.test(como(malo,`select public.amg_muro(null,10)`).o),'aceptarse solo una solicitud');
  // foto de perfil
  ok(como(ana,`select public.amg_fp_poner(${F})`).ok,'poner foto de perfil');ok(/"alias": "ana"/.test(como(beto,`select public.amg_fp_lista('{}')`).o),'su amigo ve su foto de perfil');
  ok(como(malo,`select public.amg_fp_lista('{}')`).o==='[]','un desconocido (o quien mandó solicitud) ve la foto de perfil');
  como(malo,`select public.amg_fp_poner(null)`);ok(debe(`select count(*) from public.amg_avatar`)==='1','un desconocido quita la foto de otra persona');ok(!como(malo,`select public.amg_fp_poner(encode('<svg>'::bytea,'base64'))`).ok,'subir algo que no es foto');
  // entreno juntos
  const j=/"id": (\d+)/.exec(como(ana,`select public.amg_j_invitar('${beto}','{"ex":[1]}')`).o)[1];como(beto,`select public.amg_j_responder(${j},true)`);
  ok(!como(malo,`select public.amg_j_estado(${j},null)`).ok,'un desconocido entra a su entreno');ok(/"on"/.test(como(ana,`select public.amg_j_estado(${j},'{"s":1}')`).o),'entrenar juntos');
  // retos
  const lun=debe(`select date_trunc('week',(now() at time zone 'America/Mexico_City'))::date`);
  ok(!como(malo,`select public.amg_r_crear('eq',2,'${lun}',array['${ana}'::uuid])`).ok,'invitar a un reto a quien no es tu amigo');
  const r1=como(ana,`select public.amg_r_crear('eq',2,'${lun}',array['${beto}'::uuid])`);ok(r1.ok,'crear reto: '+r1.e);const rid=(/"id": (\d+)/.exec(r1.o)||[])[1];
  ok(!como(malo,`select public.amg_r_avance(${rid},'[]')`).ok&&!como(malo,`select public.amg_r_responder(${rid},true)`).ok,'un desconocido entra a su reto');
  // al quitar a un amigo se cierra todo
  como(ana,`select public.amg_quitar('${beto}')`);ok(!/SECRETO/.test(como(beto,`select public.amg_muro(null,10)`).o)&&como(beto,`select public.amg_fp_lista('{}')`).o==='[]','quien ya no es amigo ve el muro o la foto');
  ok(/"fin"/.test(como(beto,`select public.amg_j_estado(${j},null)`).o),'quien ya no es amigo sigue en el entreno');

  // 3b. bloquear, reportar y frenar a quien insiste (amigos4.sql, 31 dic 2026)
  const p4=(u,a)=>como(u,`select public.amg_guardar_perfil('${a}','${a}',1)`),sol=(u,a)=>como(u,`select public.amg_solicitar('${a}')`);p4(U(4),'dani');p4(U(5),'eva');p4(U(6),'fer');
  let rep=0;for(let i=0;i<5;i++){if(sol(U(4),'eva').ok)rep++;como(U(5),`select public.amg_responder('${U(4)}',false)`);}ok(rep===3,'rechazado, puede insistir sin freno: '+rep+' de 5');
  sol(U(6),'eva');sol(U(5),'fer');const pe=como(U(5),`select public.amg_publicar(current_date,'{"t":"DEEVA"}',null)`).o.split('\n').pop();
  ok(como(U(6),`select public.amg_reportar('post',${pe},null,0)`).ok&&como(U(6),`select public.amg_reportar('post',${pe},null,1)`).ok&&debe(`select count(*)||max(copia) from public.amg_reporte`)==='1{"t": "DEEVA"}','reportar guarda una sola vez');
  ok(!como(U(4),`select public.amg_reportar('post',${pe},null,0)`).ok,'reportar algo que no puede ver (sirve para adivinar)');
  ok(como(U(4),`select public.amg_reportar('perfil',0,'eva',3)`).ok&&!como(U(5),`select public.amg_reportar('perfil',0,'eva',3)`).ok,'reportar un perfil, no el propio');
  debe(`insert into public.amg_reporte(de,contra,alias,tipo,ref,motivo) select '${U(4)}','${U(5)}','eva','post',i,0 from generate_series(1000,1008) i`);ok(como(U(4),`select public.amg_reportar('perfil',0,'fer',0)`).e==='insiste','reportar sin tope');
  const rf=(/"id": (\d+)/.exec(como(U(5),`select public.amg_r_crear('eq',2,'${lun}',array['${U(6)}'::uuid])`).o)||[])[1];ok(+rf>0,'reto de eva');
  ok(/"fer"/.test(como(U(5),`select public.amg_b_poner('fer',true)`).o)&&como(U(6),`select public.amg_b_lista()`).o==='[]','bloquear; a la otra persona no se le dice');
  ok(!/DEEVA/.test(como(U(6),`select public.amg_muro(null,10)`).o)&&debe(`select count(*) from public.amg_reto_p where reto=${rf} and usuario='${U(5)}'`)==='0','a quien bloqueas sigue viendo lo tuyo');
  ok(sol(U(6),'eva').e==='noexiste'&&sol(U(5),'fer').e==='bloqueaste','bloqueado, todavía puede mandar solicitud');
  // cambiar de equipo no se salta el bloqueo, ni de un lado ni del otro
  const muda=(de,a,n,c)=>{como(de,`select public.cta_crear('${n}',${L(c)},'v')`);como(a,`select public.cta_entrar('${n}','${h(c)}','c')`);return /"ok"/.test(como(a,`select public.cta_traer_amigos()`).o);};
  ok(muda(U(6),U(7),'cuenta.fer','F')&&sol(U(7),'eva').e==='noexiste','el bloqueado cambió de equipo y ya puede');ok(muda(U(5),U(8),'cuenta.eva','E')&&/"fer"/.test(como(U(8),`select public.amg_b_lista()`).o)&&sol(U(7),'eva').e==='noexiste','quien bloqueó cambió de equipo y perdió su bloqueo');
  ok(como(U(8),`select public.amg_b_poner('fer',false)`).o==='[]'&&sol(U(7),'eva').ok,'desbloquear');

  // 4. cuentas
  ok(/"ok"/.test(como(ana,`select public.cta_crear('ana.cuenta',${L('A')},'v')`).o),'crear cuenta');
  const s1=como(ana,`select public.cta_subir(0,${resp(200)})`);ok(/"ok"/.test(s1.o),'subir respaldo: '+s1.e+s1.o);
  ok(/"sin"/.test(como(malo,`select public.cta_bajar(-1)`).o)&&/"sin"/.test(como(malo,`select public.cta_subir(1,${resp(9)})`).o)&&/"sin"/.test(como(malo,`select public.cta_borrar()`).o),'sin entrar se toca un respaldo');
  ok(/"clave"/.test(como(malo,`select public.cta_clave('ana.cuenta','${h('B')}','c',${L('B')})`).o),'cambiar la contraseña de otra persona');
  let r;for(let i=0;i<8;i++)r=como(malo,`select public.cta_entrar('ana.cuenta','${h('B')}','c')`);ok(/"espera"/.test(r.o),'adivinar contraseñas sin freno: '+r.o);
  ok(/"espera"/.test(como(malo,`select public.cta_entrar('ana.cuenta','${h('A')}','c')`).o),'con el freno puesto se puede entrar');
  ok(/"ok"/.test(como(beto,`select public.cta_entrar('ana.cuenta','${h('A')}','c')`).o),'la dueña entra desde otro equipo');

  // 5. topes (limites.sql)
  ok(como(ana,`select public.cta_subir(1,${resp(300)})`).e==='muchos','subir respaldos sin parar');
  debe(`update public.cta_cuenta set subio=now()-interval '6 seconds'`);ok(/"ok"/.test(como(ana,`select public.cta_subir(1,${resp(300)})`).o),'a los 5 segundos ya se puede');
  ok(/"grande"/.test(como(ana,`select public.cta_subir(2,${resp(3145729)})`).o),'respaldo enorme');
  debe(`update public.amg_perfil set subio=null`);ok(como(ana,`select public.amg_publicar(current_date,'{}',null)`).ok,'publicar otra vez el mismo día');ok(como(ana,`select public.amg_h_subir(${F},'')`).e==='muchos','subir fotos sin parar');
  /* lleno: se llena por dentro, sin los disparadores */
  debe(`alter table public.amg_post disable trigger lim_post; alter table public.cta_cuenta disable trigger lim_cuenta;
    insert into public.amg_post(usuario,dia,datos,foto) select '${U(9)}',date '2020-01-01'+i,'{}',decode(repeat('ff',307200),'hex') from generate_series(1,342) i;
    insert into public.cta_cuenta(usuario,ver_c,llave_c,datos,acepta_v) select 'lleno'||i,'\\x00','x',repeat('b',3145728),'v' from generate_series(1,84) i;
    alter table public.amg_post enable trigger lim_post; alter table public.cta_cuenta enable trigger lim_cuenta; update public.amg_perfil set subio=null; update public.cta_cuenta set subio=null;`);
  ok(como(beto,`select public.amg_publicar(current_date,'{}',${F})`).e==='espacio','fotos sin tope entre todos');ok(como(beto,`select public.amg_publicar(current_date,'{}',null)`).ok,'lleno: sin foto sí se publica');
  ok(como(ana,`select public.cta_subir(2,${resp(400)})`).e==='espacio','respaldos sin tope entre todos');ok(/"ok"/.test(como(ana,`select public.cta_subir(2,${resp(250)})`).o),'lleno: quien no crece sí sube');
  // solo caducan las historias y las sesiones juntos (Marcos, 28 dic 2026)
  debe(`set session_replication_role=replica; insert into public.amg_post(usuario,dia,datos,foto) values('${beto}','2020-01-01','{}','\\xffd8ff00'); update public.amg_post set t=now()-interval '2 years' where usuario='${beto}' and dia='2020-01-01';
    insert into public.amg_story(usuario,foto,texto,t) values('${beto}','\\xffd8ff00','vieja',now()-interval '25 hours'),('${beto}','\\xffd8ff00','nueva',now()-interval '23 hours'); update public.amg_junto set t=now()-interval '25 hours';`);
  debe(`update public.amg_perfil set subio=null`);ok(como(beto,`select public.amg_publicar(current_date,'{}',null)`).ok,'publicar con cosas viejas');debe(`select public.amg_limpiar()`);
  ok(debe(`select count(foto) from public.amg_post where usuario='${beto}' and dia='2020-01-01'`)==='1','caducó una publicación o su foto');
  ok(debe(`select string_agg(texto,',') from public.amg_story where usuario='${beto}'`)==='nueva'&&debe(`select count(*) from public.amg_junto`)==='0','no caducó la historia o la sesión juntos');
  const rv=debe(`insert into public.amg_reto(tipo,sem,ini,de) values('eq',2,'${lun}'::date-700,'${beto}') returning id`);debe(`insert into public.amg_reto_p(reto,usuario,ok) values(${rv},'${beto}',true)`);ok(como(beto,`select public.amg_r_mios()`).o.includes('"id": '+rv+','),'caducó un reto terminado');
  debe(`update auth.users set created_at=now()-interval '3 years',updated_at=null; update public.amg_perfil set visto=now()-case when alias='beto' then interval '11 months' else interval '13 months' end where alias in('beto','malo'); select public.limpiar_viejos()`);
  ok(debe(`select string_agg(alias,',') from public.amg_perfil where alias in('beto','malo')`)==='beto','el perfil sin uso se borra a los 12 meses, no antes');
  // 6. borrar a la persona borra lo suyo
  debe(`delete from auth.users where id='${ana}'`);ok(debe(`select (select count(*) from public.amg_perfil where alias='ana')+(select count(*) from public.amg_post where usuario='${ana}')`)==='0','quedan datos al borrar a la persona');
}catch(e){mal.push('no terminó: '+e.message);}
finally{try{run('pg_ctl',['-D',D+'/d','-m','immediate','stop']);}catch(e){}fs.rmSync(D,{recursive:true,force:true});}
console.log(mal.length?'NUBE: '+mal.length+' de '+n+' mal\n - '+mal.join('\n - '):'nube-ataques: '+n+' pruebas bien');process.exit(mal.length?1:0);
