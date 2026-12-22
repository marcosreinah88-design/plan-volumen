/* Pruebas de las ideas de Hevy (src/hevy.js): discos, calentamiento, nivel de fuerza y nota fija. Correr: node tests/hevy.test.js */
var H=require("../src/hevy.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var D=H.hvDiscos(225,45,"lb");ok(D.s.join(",")==="45,45"&&D.r===0,"225 lb con barra de 45: 45 + 45 por lado: "+JSON.stringify(D));
D=H.hvDiscos(135,45,"lb");ok(D.s.join(",")==="45"&&D.r===0,"135 lb: un 45 por lado");
D=H.hvDiscos(100,45,"lb");ok(D.s.join(",")==="25,2.5"&&D.r===0,"100 lb: 25 + 2.5 por lado: "+JSON.stringify(D));
D=H.hvDiscos(48,45,"lb");ok(!D.s.length&&D.r===3,"48 lb: no sale con discos, sobran 3");
D=H.hvDiscos(40,45,"lb");ok(!D.s.length&&D.per===0,"menos que la barra: sin discos");
D=H.hvDiscos(60,20,"kg");ok(D.s.join(",")==="20"&&D.r===0,"60 kg con barra de 20: 20 por lado");
D=H.hvDiscos(102.5,20,"kg");ok(D.s.join(",")==="25,15,1.25"&&D.r===0,"102.5 kg: 25 + 15 + 1.25: "+JSON.stringify(D));
var W=H.hvCalienta(135,45);ok(JSON.stringify(W)==="[[70,10],[95,5]]","calentar 135 con barra: 70×10 y 95×5: "+JSON.stringify(W));
W=H.hvCalienta(55,45);ok(W.length===0||W.every(function(x){return x[0]>=45&&x[0]<55;}),"peso cerca de la barra: nada o solo la barra");
ok(H.hvCalienta(15,0).length===0,"peso muy ligero: sin calentamiento");
W=H.hvCalienta(60,0);ok(JSON.stringify(W)==="[[30,10],[40,5]]","mancuerna de 60: 30×10 y 40×5: "+JSON.stringify(W));
ok(H.hvLift("Press de banca con barra")==="banca"&&H.hvLift("Press de banca agarre cerrado")===null&&H.hvLift("Press inclinado con mancuernas")===null,"press de banca sí, variantes no");
ok(H.hvLift("Press de banca plano (barra o máquina)")==="banca"&&H.hvLift("Press de pecho en máquina")===null,"banca de la rutina de Marcos");
ok(H.hvLift("Peso muerto")==="muerto"&&H.hvLift("Peso muerto rumano")===null&&H.hvLift("Sentadilla búlgara")===null&&H.hvLift("Sentadilla con barra")==="sent","peso muerto y sentadilla");
var N=H.hvNivel("banca",220.462,100,"h");ok(N.i===1&&N.r===1&&N.next===280,"banca 100 kg con 100 kg de peso: intermedio, siguiente ≈280 lb: "+JSON.stringify(N));
N=H.hvNivel("banca",500,60,"h");ok(N.i===3&&N.next===null,"élite: sin siguiente");
N=H.hvNivel("banca",60,60,"m");ok(N.i===0,"principiante");
ok(H.hvNivel("banca",0,70,"h")===null&&H.hvNivel("xx",100,70,"h")===null&&H.hvNivel("banca",100,null,"h")===null,"sin datos: nada");
var X=H.hvSanExn({"press-banca":"  Asiento en el 4  ","mal id":"x","otro":"<b>hola</b>\n`x`","vacio":"   ","num":5,"largo":Array(100).join("a")});
ok(X["press-banca"]==="Asiento en el 4"&&!("mal id" in X)&&X.otro.indexOf("<")<0&&X.otro.indexOf("`")<0&&!("vacio" in X)&&!("num" in X)&&X.largo.length===80,"nota fija: limpia, corta y sin ids raros: "+JSON.stringify(X));
ok(H.hvSanExn("x")===null&&H.hvSanExn([])===null&&H.hvSanExn({})===null,"notas raras: nada");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"hevy: "+n+" pruebas bien");process.exit(f.length?1:0);
