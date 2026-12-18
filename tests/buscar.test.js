/* Pruebas de buscar ajustes (src/buscar.js): sin acentos ni mayúsculas, orden de resultados. Correr: node tests/buscar.test.js */
global.PWA=true;global.PF={BV:{}};global.AVCAT=[["cre","Creatina","Al terminar el entreno"],["sueno","Dormir","30 minutos antes de tu hora de dormir"]];
global.brOn=function(){return true;};global.tanIA=function(){return false;};global.bvPendOn=function(){return false;};
var B=require("../src/buscar.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var L=B.busL(),t=function(q){return B.busFind(L,q).map(function(x){return x.t;});};
ok(B.busN("Sincronización ÁÉ")==="sincronizacion ae","quita acentos y mayúsculas");
ok(t("son")[0]==="Sonidos","son → Sonidos primero: "+t("son"));
ok(t("OSCURO")[0]==="Tema claro u oscuro","oscuro → tema: "+t("OSCURO"));
ok(t("tema oscuro")[0]==="Tema claro u oscuro","dos palabras");
ok(t("notificación").indexOf("Avisos")>=0,"notificación → Avisos");
ok(t("creatina")[0]==="Aviso: Creatina","creatina → su aviso");
ok(t("dormir").indexOf("Tu horario")>=0&&t("dormir").indexOf("Aviso: Dormir")>=0,"dormir → horario y aviso");
ok(t("borrar")[0]==="Borrar mis datos","borrar con perfil de la bienvenida");
ok(t("xyzw").length===0&&t("   ").length===0,"nada o vacío → sin resultados");
ok(t("a").length<=8,"máximo 8 resultados");
ok(L.every(function(x){return x.t!=="IA para la Tanita";}),"sin Tanita IA cuando tanIA() es falso");
global.PWA=false;var L2=B.busL();ok(!L2.some(function(x){return /^Aviso|Sincronización|Respaldo/.test(x.t);}),"en Claude no salen Avisos ni Tus datos");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"buscar: "+n+" pruebas bien");process.exit(f.length?1:0);
