/* Pruebas de las metas de músculo y grasa (src/metas.js), de las medallas que aplican (mdSobra en src/app.js) y de las fuentes (srcTx).
   Correr: node tests/metas.test.js */
const fs=require("fs"),path=require("path"),vm=require("vm");
const M=require("../src/metas.js"),app=fs.readFileSync(path.join(__dirname,"..","src","app.js"),"utf8"),PD=JSON.parse(fs.readFileSync(path.join(__dirname,"..","src","data.json"),"utf8"));
let n=0;const f=[],ok=(c,m)=>{n++;if(!c)f.push(m);};
const corta=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<=i)throw new Error("no encontré "+a);return app.slice(i,j);};
/* lo guardado */
const mm={v:62,a:60,d:"2026-12-22"},gp={v:18,a:22,d:"2026-12-22"};
ok(JSON.stringify(M.mtSan({mm:mm,gp:gp,x:1}))===JSON.stringify({mm:mm,gp:gp}),"pasa lo bueno y quita lo demás");
[null,[],"x",{},{mm:{v:58,a:60,d:"2026-12-22"}},{gp:{v:25,a:22,d:"2026-12-22"}},{mm:{v:"62",a:60,d:"2026-12-22"}},{mm:{v:62,a:60,d:"<b>"}},{gp:{v:1,a:22,d:"2026-12-22"}}].forEach(x=>ok(M.mtSan(x)===null,"rechaza "+JSON.stringify(x)));
/* avance */
ok(M.mtPct(mm,60)===0&&M.mtPct(mm,61)===50&&M.mtPct(mm,63)===100&&M.mtPct(mm,59)===0,"avance de músculo");
ok(M.mtPct(gp,22)===0&&M.mtPct(gp,20)===50&&M.mtPct(gp,17)===100&&M.mtPct(gp,24)===0,"avance de grasa");
/* rango normal por sexo y edad; sin sexo claro usa el más alto */
ok(M.mtRango("h",30)[0]===8&&M.mtRango("h",40)[0]===11&&M.mtRango("h",70)[0]===13&&M.mtRango("m",30)[0]===21&&M.mtRango("m",59)[0]===23&&M.mtRango("m",60)[0]===24&&M.mtRango(null,30)[0]===21,"rango de grasa");
ok(M.mtRevisa("gp",7,20,{min:8})&&!M.mtRevisa("gp",8,20,{min:8})&&M.mtRevisa("gp",20,20,{min:8})&&M.mtRevisa("mm",60,60,{})&&!M.mtRevisa("mm",61,60,{})&&M.mtRevisa("mm",90,60,{})&&M.mtRevisa("mm",NaN,60,{}),"revisa la meta escrita");
/* cuándo no hay meta de grasa */
const B=(x,r)=>Object.assign({r:Object.assign({sexo:"m",edad:30,estatura:160},r)},x),g=(b,D,kg)=>M.mtGrasaOk(b,D||{},kg||60);
ok(g(B())===true,"sí hay meta de grasa");
ok(!g(B({sn:1}))&&!g(B({salud:1}))&&!g(B({},{emb:1}))&&!g(B(),{notas:["En embarazo o lactancia no se baja de peso"]})&&!g(B(),{},47)&&!g(B({},{estatura:0}))&&!g(null),"sin meta de grasa: sin números, enfermedad, embarazo, peso bajo o sin datos");
/* medallas que aplican */
const med=o=>{const cx=Object.assign({PF:{BV:{}},NOGYM:false,SN:false,tmTodas:()=>[],tanList:()=>[],agM:()=>2000,mdGet:()=>null,MDF:"ses com sem dos blq die rac per agu cre rec vol hor pes tan mus".split(" ").map(k=>[k,/pes|tan|mus/.test(k)?"cue":"x"])},o);vm.createContext(cx);vm.runInContext(corta("function mdSobra(","\nfunction mdStats"),cx);return vm.runInContext("mdL()",cx).map(x=>x[0]).join(" ");};
ok(med({PF:{BV:null}}).split(" ").length===16,"sin bienvenida salen las 16");
ok(med({})==="ses com sem dos blq die rac per agu rec vol hor pes","con gym y sin mediciones: "+med({}));
ok(med({NOGYM:true,tanList:()=>[1]})==="ses dos die rac per agu pes tan mus","sin gym");
ok(med({SN:true,mdGet:()=>({pes:1,agu:0})})==="ses com sem dos blq die rac per agu rec vol hor","sin números nunca salen las del cuerpo");
ok(med({PF:{BV:{},DIETA:{porSalud:true}},agM:()=>0})==="ses com sem dos blq rec vol hor pes","sin dieta ni meta de agua");
ok(/cre/.test(med({mdGet:()=>({cre:0})})),"lo ya ganado se queda");
/* fuentes */
const src=(bv,h)=>{const cx={PF:{BV:bv}};vm.createContext(cx);vm.runInContext(corta("function srcTx(","\n/* ====="),cx);cx.h=h;return vm.runInContext("srcTx(h)",cx);};
const G=PD.frag.gymsrc,D=PD.frag.dietsrc,pub=src({},G)+src({},D),mio=src(null,G)+src(null,D),li=x=>x.split("<li>").length-1;
ok(!/cruciate|Isopure|Bimbo|tus recetas|<!--/.test(pub)&&/proteína en polvo/.test(pub),"público sin lesiones ni marcas");
ok(/cruciate/.test(mio)&&/Isopure/.test(mio)&&!/revisa la tuya/.test(mio)&&li(mio)===30&&li(pub)===27,"cuántas fuentes ve cada quien ("+li(mio)+", "+li(pub)+")");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"metas: "+n+" pruebas bien");process.exit(f.length?1:0);
