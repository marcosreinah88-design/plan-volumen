/* Copia de productos de México para el escáner sin internet (23 dic 2026, pedido por Marcos). Lee la base completa de Open Food Facts y escribe
   escaner/mx.txt, una línea por producto: código, nombre, marca, kcal, proteína, carbohidratos, grasa, fibra (por 100 g o ml), unidad, porción.
   Entran los que se venden en México o llevan código 750 y tienen todos los datos; los datos van tal cual (la app avisa si no cuadran).
   Actualizar: bajar https://openfoodfacts-ds.s3.eu-west-3.amazonaws.com/en.openfoodfacts.org.products.csv.gz (1.6 GB) fuera del repo y
     zcat products.csv.gz | node src/escaner/productos.js AAAA-MM-DD   (fecha de la base), después python3 build.py
   Licencia de escaner/mx.txt: ODbL 1.0, ver escaner/LICENCIA-DATOS.txt. */
"use strict";
const fs=require("fs"),path=require("path"),rl=require("readline"),E=require("../escaner.js");
const fecha=process.argv[2];if(!/^\d{4}-\d\d-\d\d$/.test(fecha||"")){console.error("Falta la fecha de la base: AAAA-MM-DD");process.exit(1);}
let H=null;const out={},c={vistos:0,codigo:0,incompletos:0,noCuadran:0,vis:0,visOk:0};
rl.createInterface({input:process.stdin,crlfDelay:Infinity}).on("line",s=>{
  if(!H){H={};s.split("\t").forEach((k,i)=>H[k]=i);return;}
  if(!s.includes("mexico")&&!/^0*750\d/.test(s))return;
  const L=s.split("\t"),g=k=>L[H[k]]||"";if(!/(^|,)en:mexico(,|$)/.test(g("countries_tags"))&&!/^0*750\d/.test(g("code")))return;
  c.vistos++;const u=+g("unique_scans_n")||0;c.vis+=u;const cod=E.prCod(g("code"));if(!cod||E.prTienda(cod)){c.codigo++;return;}
  const N={};["energy-kcal_100g","energy-kj_100g","energy_100g","proteins_100g","carbohydrates_100g","fat_100g","fiber_100g"].forEach(k=>{if(g(k)!=="")N[k]=g(k);});
  const x=E.prOFF({product:{product_name:g("product_name"),brands:g("brands"),quantity:g("quantity")+" "+g("serving_size"),serving_quantity:g("serving_quantity"),nutriments:N}});
  if(!x||!x.n||[x.k,x.p,x.h,x.l].some(v=>v==null)){c.incompletos++;return;}
  c.visOk+=u;if(!E.prCuadra(x))c.noCuadran++;
  out[cod]=[cod,x.n,x.b,Math.round(x.k),x.p,x.h,x.l,x.f==null?"":x.f,x.u==="ml"?"m":"",x.po||""].join("\t").replace(/\t+$/,"");
}).on("close",()=>{const K=Object.keys(out).sort();
  fs.writeFileSync(path.join(__dirname,"../../escaner/mx.txt"),"# "+fecha+" "+K.length+" Contains information from Open Food Facts (openfoodfacts.org), made available here under the Open Database License (ODbL) 1.0\n"+K.map(k=>out[k]).join("\n")+"\n");
  console.log("guardados",K.length,JSON.stringify(c));});
