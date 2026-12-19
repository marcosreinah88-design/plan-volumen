/* Pruebas de Amigos (src/amigos.js): lo que llega de la nube se limpia antes de pintarse. Correr: node tests/amigos.test.js
   La nube (supabase/sql/amigos.sql) se probó aparte en un Postgres local: solicitudes, ver solo a amigos aceptados, foto solo
   JPEG, quitar amigo y salir. */
var A=require("../src/amigos.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var d=A.amgSanD({t:"Pierna<script>",min:61,vol:9800,ns:15,mus:["cuádriceps","<b>x</b>",5,"glúteo","femoral","extra"],
  ex:[{n:"Sentadilla",s:[[185,8],[195,"6"],["x",5],[null,10],[1e9,3]],d:"+10 lb",up:1},{n:"",s:[[1,1]]},"basura"],pr:[["Sentadilla",195,6],["",1,1],"x"],peso:80,kcal:2500});
ok(d.t==="Piernascript","quita < > del título: "+d.t);
ok(d.mus.length===3&&d.mus[1]==="bx/b","músculos: máx. 4, sin < > y solo texto: "+JSON.stringify(d.mus));
ok(d.ex.length===1&&d.ex[0].s.length===5&&d.ex[0].s[4][0]===null,"ejercicios sin nombre fuera; peso fuera de rango = solo reps: "+JSON.stringify(d.ex));
ok(d.ex[0].s[2][0]===null&&d.ex[0].s[2][1]===5,"peso no numérico = solo reps");
ok(d.ex[0].s[1][1]===6,"reps en texto se vuelven número");
ok(d.pr.length===1,"récords sin nombre fuera");
ok(!("peso" in d)&&!("kcal" in d),"campos que no son del entreno no pasan");
ok(A.amgSanD(null)===null&&A.amgSanD("x")===null,"datos vacíos");
var p=A.amgSanP({id:3,dia:"2026-12-18",t:"2026-12-18T17:00:00Z",datos:{t:"Torso",ex:[]},foto:true,mio:false,alias:"amigo1<",nombre:"",color:99,reac:[1,"2",-4],yo:7});
ok(p&&p.alias==="amigo1"&&p.nombre==="Alguien"&&p.color===7,"perfil limpio: "+JSON.stringify(p));
ok(p.reac.join()==="1,2,0,0"&&p.yo===-1,"reacciones limpias (4: me gusta, ¡Bien!, ¡Vamos!, Fuerte)");
ok(A.amgSanP({id:"x",datos:{}})===null&&A.amgSanP({id:1,dia:"mal",datos:{t:"a"}}).dia==="","id y fecha raros");
ok(A.amgSanA({id:"no-uuid"})===null&&A.amgSanA({id:"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",estado:"hack",nombre:"<x>"}).estado==="recibida","amigos limpios");
var e2=A.amgSanD({t:"X",ex:[{n:"Press",s:[[100,8]],sr:"3 × 6–10",rs:"2–3 min",id:"press-banca",fx:"Barbell_Bench"},{n:"Remo",s:[[50,10]],sr:"3 × <img>",id:"../x",fx:"a b"}]});
ok(e2.ex[0].sr==="3 × 6–10"&&e2.ex[0].rs==="2–3 min"&&e2.ex[0].id==="press-banca"&&e2.ex[0].fx==="Barbell_Bench","formato de la rutina pasa para copiarla");
ok(!("sr" in e2.ex[1])&&!("id" in e2.ex[1])&&!("fx" in e2.ex[1]),"formato raro no pasa: "+JSON.stringify(e2.ex[1]));
var h=A.amgSanH({alias:"ana",nombre:"Ana<",color:2,mio:false,items:[{id:5,t:"2026-12-19T15:00:00Z",texto:"<b>hoy</b> pierna",visto:true,yo:9,vistas:"3"},{id:"x"}]});
ok(h&&h.items.length===1&&h.items[0].texto==="bhoy/b pierna"&&h.items[0].yo===-1&&h.items[0].vistas===3&&h.nombre==="Ana","historias limpias: "+JSON.stringify(h));
ok(A.amgSanH({items:[]})===null&&A.amgSanH(null)===null,"historias vacías fuera");
var F=A.amgSanF({alias:"ana",nombre:"",color:-3,yo:"si",posts:"4",amigos:-1});
ok(F&&F.nombre==="Alguien"&&F.color===0&&F.yo===false&&F.posts===4&&F.amigos===0,"ficha limpia: "+JSON.stringify(F));
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"amigos: "+n+" pruebas bien");process.exit(f.length?1:0);
