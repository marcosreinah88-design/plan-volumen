/* ===== Comida visual (19 dic 2026). Pedido por Marcos: "la sección de comida se ve pésimo, es puro texto y cualquiera se pierde
   y cero dan ganas de leerlo… hazlo más visualmente agradable", pensando en alguien con muy poca paciencia.
   Aquí solo van las piezas de dibujo de la pestaña Comida (renderComida en app.js las usa): iconos de comida,
   la descripción de cada platillo partida en renglones de ingredientes, y el renglón de cada cosa del súper.
   No cambia ningún platillo, cantidad ni número: solo cómo se ve. ===== */

/* Iconos propios de la app (19 dic 2026: Marcos pidió quitar los emojis y dibujar iconos de la app, "échale ganas al diseño de cada uno").
   Mismo trazo que los iconos de la barra (24×24, línea 1.7 redondeada) con un relleno suave. El color es el del grupo del
   Sistema Mexicano de Equivalentes en que se basa la dieta (variables --c-* de app.css): a = origen animal, c = cereales y tubérculos,
   v = verduras, f = frutas, l = leche, g = grasas, lg = leguminosas, az = azúcares; mx = platillo mixto, s = sazón/otros, u = interfaz. */
/* [clave, grupo, paths]  .f = relleno suave del color del grupo */
var CMI_DEF=[
["licuado","l",'<path class="f" d="M6.5 8h11l-1.3 11.6a1.6 1.6 0 0 1-1.6 1.4H9.4a1.6 1.6 0 0 1-1.6-1.4Z"/><path d="M5.5 8h13M7 12.5h10"/><path d="M12.5 8l2-5h2.5"/>'],
["pan","c",'<path class="f" d="M6 11.2A3.6 3.6 0 0 1 7.3 4.3C8.6 3.6 10.3 3.5 12 3.5s3.4.1 4.7.8a3.6 3.6 0 0 1 1.3 6.9V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z"/><path d="M9.5 13.5l1 1M13 16l1 1M14 11.5l.8.8"/>'],
["olla","mx",'<path class="f" d="M4.5 10.5h15V16a4.5 4.5 0 0 1-4.5 4.5H9A4.5 4.5 0 0 1 4.5 16Z"/><path d="M3 10.5h18M2 13h2.5M19.5 13H22M10 7.5h4"/><path d="M9 5.5c0-1 1-1.3 1-2.3M14 5.5c0-1 1-1.3 1-2.3"/>'],
["pollo","a",'<path class="f" d="M14.8 3.2a5.8 5.8 0 0 1 4.1 9.9c-1.8 1.8-4.6 2.2-6.7 1.1l-2.6 2.6-1.4-1.4 2.6-2.6c-1.1-2.1-.7-4.9 1.1-6.7a5.8 5.8 0 0 1 2.9-2.9Z"/><path d="M9.6 16.8 8 18.4"/><path d="M8 18.4a1.7 1.7 0 1 1-2.2 2.4 1.7 1.7 0 1 1-2.4-2.2 1.7 1.7 0 1 1 2.4 0Z"/><path d="M15.5 6.5c1.2.3 2 1.1 2.3 2.3"/>'],
["res","a",'<path class="f" d="M4 12.2C4 7.6 7.7 4 12.6 4 16.9 4 20 6.6 20 10.4c0 2.9-1.7 4.3-3.4 5.2-1.6.9-2.5 2.4-4 3.4-1.9 1.3-4.6 1.2-6.4-.6C4.8 17 4 15 4 12.2Z"/><circle cx="14.6" cy="10" r="2.2"/><path d="M7.5 9.5c.8-1.5 2.2-2.5 4-2.8"/>'],
["pescado","a",'<path class="f" d="M21 12c-1.8-3.4-4.6-5.3-8-5.3-2.6 0-4.8 1.2-6.6 3L3 7.5v9l3.4-2.2c1.8 1.8 4 3 6.6 3 3.4 0 6.2-1.9 8-5.3Z"/><path d="M11.5 9.3c.9 1.6.9 3.8 0 5.4"/><circle cx="16.6" cy="11" r=".6" class="d"/>'],
["arroz","c",'<path class="f" d="M5.2 11c.5-3 3.3-5.2 6.8-5.2s6.3 2.2 6.8 5.2"/><path class="f" d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z"/><path d="M9.5 8.3l.7.5M12.6 7.6l.7-.3M11.2 9.6l.6.5M14.6 9.2l.6.4"/><path d="M9 20.5h6"/>'],
["pasta","c",'<path class="f" d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z"/><path d="M5.5 11c1-1.4 2-1.4 3 0s2 1.4 3 0 2-1.4 3 0 2 1.4 3 0"/><path d="M14 9V3M16.5 9V3M14 6h2.5"/><path d="M9 20.5h6"/>'],
["taco","c",'<path class="f" d="M3 10a9 9 0 0 0 18 0Z"/><path d="M6 10a6 6 0 0 0 12 0"/><path d="M3.5 10c.6-1.5 1.7-1.7 2.5-.6.8-1.6 2.2-1.6 3-.3.8-1.5 2.2-1.5 3 0 .8-1.5 2.2-1.5 3 .1.8-1.3 2.1-1.2 2.8.4.7-.9 1.6-.7 2.2.4"/>'],
["tortilla","c",'<path class="f" d="M3 11c0-1.9 4-3.5 9-3.5s9 1.6 9 3.5-4 3.5-9 3.5S3 12.9 3 11Z"/><path d="M3 11v2.5c0 1.9 4 3.5 9 3.5s9-1.6 9-3.5V11"/><path d="M8 10.5h.01M13 9.6h.01M15.5 11.5h.01" class="dt"/>'],
["quesadilla","c",'<path class="f" d="M3 15.5a9 9 0 0 1 18 0Z"/><path d="M3 15.5h18M8 15.5v2M12 15.5v3M16 15.5v1.6"/>'],
["tostada","c",'<path class="f" d="M3 14c0-2 4-3.6 9-3.6s9 1.6 9 3.6-4 3.6-9 3.6-9-1.6-9-3.6Z"/><path d="M7 11c.6-1.2 1.8-1.3 2.4-.4M11 10.2c.7-1.3 2.2-1.3 2.8-.2M15.2 10.8c.5-1 1.6-1 2 0"/>'],
["burrito","c",'<path class="f" d="M5.2 14.8 14.8 5.2a3 3 0 0 1 4.2 4.2L9.4 19a3 3 0 0 1-4.2-4.2Z"/><path d="M14.8 5.2a3 3 0 0 0 4.2 4.2"/><path d="M8.5 13 11 15.5M11.5 10l2.5 2.5"/>'],
["sandwich","c",'<path class="f" d="M3.5 17.5 12 4l8.5 13.5Z"/><path d="M5.6 14.2h12.8M3.5 17.5h17v2h-17Z"/>'],
["hamburguesa","a",'<path class="f" d="M4 11a8 6.5 0 0 1 16 0Z"/><path d="M3.5 14.2h17"/><path class="f" d="M4.5 17h15v1.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2Z"/><path d="M9 7.5h.01M12.5 6.6h.01M15 8.4h.01" class="dt"/>'],
["papa","c",'<path class="f" d="M6.3 6.6C8.9 4 13.4 3.4 16.9 5.4s4.1 6.4 2.1 9.9-6.1 5.6-10 4.6S3.4 16.1 3.8 12.3c.3-2.5.7-3.9 2.5-5.7Z"/><path d="M9 10h.01M14 8.6h.01M15.2 14h.01M10 15.6h.01" class="dt"/>'],
["frijol","lg",'<path class="f" d="M8.2 4.5c2.4-.8 5 1 4.7 3.7-.2 1.7-1.5 2.2-1.7 3.9-.3 2.4-2.9 3.7-5 2.6S3.8 11 4.8 8.9c.8-1.9 1.1-3.6 3.4-4.4Z"/><path class="f" d="M16 10.2c2.4-.7 4.9 1.1 4.6 3.7-.2 1.7-1.5 2.1-1.7 3.8-.3 2.4-2.9 3.6-5 2.6s-2.2-3.7-1.3-5.8c.9-1.8 1.1-3.6 3.4-4.3Z"/>'],
["huevo","a",'<path class="f" d="M12 3c3.6 0 6.5 5.5 6.5 10.2a6.5 6.5 0 0 1-13 0C5.5 8.5 8.4 3 12 3Z"/><path d="M9 13.5a3 3 0 0 0 2.5 3"/>'],
["queso","l",'<path class="f" d="M3 10.5 14 4l7 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19Z"/><path d="M3 10.5h18"/><circle cx="8" cy="15" r="1.4"/><circle cx="15" cy="16.5" r="1"/><circle cx="16.5" cy="13" r=".6"/>'],
["jamon","a",'<path class="f" d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z"/><path d="M12 7a5 5 0 0 1 5 5"/><path d="M9 14.5c1 1 2.3 1.5 3.6 1.5"/>'],
["brocoli","v",'<path class="f" d="M7.5 12A3.1 3.1 0 0 1 6.9 6a3.6 3.6 0 0 1 6.8-1.3A3.2 3.2 0 0 1 18 9a3 3 0 0 1-1.6 3Z"/><path d="M10 12 9 20.5h6L14 12M12 12v4M10.4 12l1.6 2.6M13.6 12 12 14.6"/>'],
["jitomate","v",'<path class="f" d="M12 6.5c4.4 0 7.5 2.8 7.5 6.8S16.4 20.5 12 20.5 4.5 17.3 4.5 13.3 7.6 6.5 12 6.5Z"/><path d="M12 6.5 10 4.5M12 6.5l2-2M12 6.5V3.5M12 6.5l-3.5.8M12 6.5l3.5.8"/>'],
["champinon","v",'<path class="f" d="M3.5 12.5a8.5 7.5 0 0 1 17 0Z"/><path d="M9.5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h2a1.5 1.5 0 0 0 1.5-1.5v-6.5"/><circle cx="9" cy="9" r=".9"/><circle cx="14.5" cy="8" r="1.1"/>'],
["pimiento","v",'<path class="f" d="M7.2 8.2C5.1 9.7 4.6 13.3 5.6 16.3s3.1 4.1 4.6 3.3c1 .5 2.6.5 3.6 0 1.5.8 3.6-.3 4.6-3.3s.5-6.6-1.6-8.1c-1.7-1.2-3.4-.8-4.8 0-1.4-.8-3.1-1.2-4.8 0Z"/><path d="M12 8.2V5.8A1.8 1.8 0 0 1 13.8 4h1.7M12 8.2v5"/>'],
["cebolla","v",'<path class="f" d="M12 3.5c0 3-6.5 5-6.5 10.3a6.5 6.5 0 0 0 13 0c0-5.3-6.5-7.3-6.5-10.3Z"/><path d="M12 8c-1.5 1.8-2.5 3.6-2.5 6s1 4.4 2.5 6.3M12 8c1.5 1.8 2.5 3.6 2.5 6s-1 4.4-2.5 6.3"/>'],
["verdura","v",'<path class="f" d="M5 19C4 12 8 5 19 4c.5 9-5 15-14 15Z"/><path d="M5 19c3.5-4 6.5-7.5 10.5-11M9 11.5l.8 3.4M12.5 8.5l1 3"/>'],
["platano","f",'<path class="f" d="M5 6.2c0 7.6 4.6 13.3 11.8 13.3 2 0 3.7-.6 3.7-1.6 0-.8-1-1-2-1C12.4 16.9 8.7 12.3 8.2 6.6 8.1 5.6 7.7 5 6.7 5S5 5.3 5 6.2Z"/><path d="M5.8 5.2 5 3M8.2 8.5c.8 4.3 3.6 7.4 7.4 8.4"/>'],
["manzana","f",'<path class="f" d="M12 8c-1.6-1.1-4.6-1.6-6.2.6-1.7 2.2-1.6 6.3 0 9.2 1.5 2.8 4.1 3.9 6.2 2.9 2.1 1 4.7-.1 6.2-2.9 1.6-2.9 1.7-7 0-9.2-1.6-2.2-4.6-1.7-6.2-.6Z"/><path d="M12 8c0-2 .5-3.2 2-4.5"/><path class="f" d="M12.6 6.3c1.6 0 3.2-.8 3.6-2.6-1.8 0-3.1.8-3.6 2.6Z"/>'],
["avena","c",'<path class="f" d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z"/><path d="M7.5 9.2c.6-.8 1.6-.8 2.2 0M11 8.3c.7-.9 1.8-.9 2.4 0M14.6 9.2c.6-.8 1.6-.8 2.2 0"/><path d="M17 11 21 4.5"/><path d="M9 20.5h6"/>'],
["miel","az",'<path class="f" d="M6.5 9h11v9.5a2.5 2.5 0 0 1-2.5 2.5H9a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 5h12v4H6Z"/><path d="M11 9v3a1 1 0 0 0 2 0V9"/><path d="M9.5 16h5"/>'],
["leche","l",'<path class="f" d="M7 9.5 9 6.5h6l2 3V20a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1Z"/><path d="M9 6.5V3.5h6v3M7 9.5h10"/><path d="M12 12.8c1 1.2 1.6 2 1.6 2.8a1.6 1.6 0 0 1-3.2 0c0-.8.6-1.6 1.6-2.8Z"/>'],
["yogur","l",'<path class="f" d="M6 9h12l-1.4 10.3a1.8 1.8 0 0 1-1.8 1.7H9.2a1.8 1.8 0 0 1-1.8-1.7Z"/><path d="M5 6.5h14V9H5Z"/><path d="M9.5 13.5h5"/>'],
["cacahuate","g",'<path class="f" d="M12 3a3.6 3.6 0 0 1 3.5 4.7c-.3.9-.3 1.7.1 2.6A4.1 4.1 0 1 1 8.4 10.3c.4-.9.4-1.7.1-2.6A3.6 3.6 0 0 1 12 3Z"/><path d="M10.6 6h.01M13.2 7.2h.01M11 14h.01M13.4 16h.01M10.4 17.4h.01" class="dt"/>'],
["aceite","g",'<path class="f" d="M10 3h4v3.5l1.8 2.4c.5.6.7 1.3.7 2V19a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-8.1c0-.7.2-1.4.7-2L10 6.5Z"/><path d="M9.5 6.5h5"/><path d="M12 12.5c1 1.2 1.6 2 1.6 2.8a1.6 1.6 0 0 1-3.2 0c0-.8.6-1.6 1.6-2.8Z"/>'],
["proteina","a",'<path class="f" d="M6 9h12v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z"/><path d="M5 5.5h14V9H5Z"/><path d="M6 12.5h12M6 17h12"/><path d="M12 13.4v2.7M10.6 14.75h2.8"/>'],
["sazon","s",'<path class="f" d="M7.5 10h9l.9 9a2 2 0 0 1-2 2.2H8.6a2 2 0 0 1-2-2.2Z"/><path d="M7.5 10a4.5 4.5 0 0 1 9 0"/><path d="M10.5 6.8h.01M12 6.2h.01M13.5 6.8h.01" class="dt"/>'],
["chile","v",'<path class="f" d="M7.6 9.4c-1.6 4.1-.2 9 5.6 11 1 .3 1.4-.6.7-1.2-3.8-2.5-4.4-6.6-2.5-9.6.8-1.2.1-2.3-1.2-2.3h-.6c-1 0-1.7.7-2 2.1Z"/><path d="M9.6 7.3c.4-2.2 1.8-3.5 4-3.5"/>'],
["caldo","mx",'<path class="f" d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0Z"/><path d="M8.5 8.5c-1-1 1-2 0-3.2M12 8.5c-1-1 1-2 0-3.2M15.5 8.5c-1-1 1-2 0-3.2"/><path d="M9 20.5h6"/>'],
["enrollado","lg",'<path class="f" d="M3 15.5c0 2.5 4 4.5 9 4.5s9-2 9-4.5"/><path d="M3 15.5h18"/><path class="f" d="M5.5 12.5a2 2 0 0 1 0-4h13a2 2 0 0 1 0 4Z"/><path d="M6 15.5v-3M18 15.5v-3"/>'],
["cafe","s",'<path class="f" d="M4.5 9h12v6.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5Z"/><path d="M16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-1.5"/><path d="M8.5 6.5c0-1 1-1.2 1-2.2M12 6.5c0-1 1-1.2 1-2.2"/>'],
["ensalada","v",'<path class="f" d="M3.5 12h17a8.5 8.5 0 0 1-17 0Z"/><path d="M7 12c-.5-2.6 1-4.7 3.5-5.2.5 2.4-.8 4.6-3.5 5.2ZM12 12c0-2.8 1.8-4.7 4.4-5 .2 2.6-1.6 4.6-4.4 5Z"/><path d="M9 20.5h6"/>'],
["plato","s",'<circle class="f" cx="12" cy="12.5" r="5.6"/><circle cx="12" cy="12.5" r="2.8"/><path d="M2.5 4v5.5M4 4v17M2.5 9.5h3M5.5 4v5.5M21 4c-1.8.5-2.5 2.5-2.5 5.5h2.5V21"/>'],
["lata","a",'<path class="f" d="M4 9.5c0-1.4 3.6-2.5 8-2.5s8 1.1 8 2.5v5c0 1.4-3.6 2.5-8 2.5s-8-1.1-8-2.5Z"/><path d="M4 9.5c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5"/>'],
/* interfaz (sin color de grupo) */
["foco","u",'<path d="M9 17.5h6M10 21h4"/><path class="f" d="M12 3a6 6 0 0 1 3.6 10.8c-.7.5-1.1 1.3-1.1 2.2v1.5h-5V16c0-.9-.4-1.7-1.1-2.2A6 6 0 0 1 12 3Z"/>'],
["sin","u",'<circle class="f" cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>'],
["reloj","u",'<circle class="f" cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'],
["pesa","u",'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'],
["flama","u",'<path class="f" d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4.5-4-6.5-4.5-11-3 1.8-4.6 4.4-4.4 7.4-1-.7-1.6-1.7-1.8-3C6.3 9.6 5.5 12 5.5 14.5A6.5 6.5 0 0 0 12 21Z"/><path d="M12 21a2.8 2.8 0 0 1-2.8-2.8c0-2 1.6-2.8 2.8-4.7 1.2 1.9 2.8 2.7 2.8 4.7A2.8 2.8 0 0 1 12 21Z"/>'],
["refri","u",'<path class="f" d="M7 3h10a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 17 21H7a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 7 3Z"/><path d="M5.5 10h13M9 6v1.5M9 13v3"/>'],
["copo","u",'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6l2.5-1.5M9.5 19.5 12 18l2.5 1.5"/>'],
["sarten","u",'<circle class="f" cx="10" cy="13" r="7"/><path d="M16.5 10.5 21.5 7"/><path d="M8 11.5c.8-1 2-1.5 3.2-1.4"/>'],
["calendario","u",'<rect class="f" x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" class="dt"/>'],
["carrito","u",'<path class="f" d="M5.5 6h15l-1.8 8.2a2 2 0 0 1-2 1.6H8.6a2 2 0 0 1-2-1.7Z"/><path d="M2.5 3.5h2.2l.8 2.5"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="16.5" cy="19.5" r="1.4"/>'],
["barras","u",'<path class="f" d="M4 13h4v7H4ZM10 8h4v12h-4ZM16 4h4v16h-4Z"/>'],
["nota","u",'<path class="f" d="M5.5 3.5h9l4 4V19a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19V5a1.5 1.5 0 0 1 1.5-1.5Z"/><path d="M14.5 3.5v4h4M8 12h8M8 16h5"/>'],
["capsula","u",'<path class="f" d="M8.5 15.5 15.5 8.5a3.5 3.5 0 0 1 5 5l-7 7a3.5 3.5 0 0 1-5-5Z" transform="translate(-2.5 -2.5)"/><path d="M9.5 9.5l5 5"/>'],
["luna","u",'<path class="f" d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>'],
["listo","u",'<circle class="f" cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.8L16.2 9.5"/>'],
["libro","u",'<path class="f" d="M4.5 19V5.5A2.5 2.5 0 0 1 7 3h12.5v14H7a2.5 2.5 0 0 0-2.5 2.5A2.5 2.5 0 0 0 7 22h12.5v-5"/>'],
["toque","u",'<path class="f" d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10l5 1.2c1.2.3 2 1.4 1.8 2.6l-.8 5A2.5 2.5 0 0 1 15.5 21h-4a3 3 0 0 1-2.3-1.1l-3.4-4.2a1.5 1.5 0 0 1 2.2-2Z"/>'],
["intercambio","u",'<path d="M4 8h14l-3-3M20 16H6l3 3"/>']
];
var CMI={};CMI_DEF.forEach(function(x){CMI[x[0]]=[x[1],x[2]];});
function cmI(k,cls){var x=CMI[k]||CMI.plato;return '<svg class="fi g-'+x[0]+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+x[1]+'</svg>';}
/* icono por palabra: gana la que sale primero en el texto (fuera de paréntesis). Solo nombres comunes en México */
var CM_IC=[[/crema de cacahuate|cacahuate|nuez|almendra/i,"cacahuate"],[/isopure|scoop|prote[ií]na en polvo/i,"proteina"],[/licuado|batido|frapp/i,"licuado"],
  [/leche/i,"leche"],[/yogur/i,"yogur"],[/pl[aá]tano/i,"platano"],[/manzana|fresa|naranja|mandarina|uva|pera|papaya|mango|pi[ñn]a|mel[oó]n|sand[ií]a|fruta/i,"manzana"],
  [/miel|mermelada|az[uú]car/i,"miel"],[/avena|granola|cereal/i,"avena"],[/bolillo|\bpan\b|tostado/i,"pan"],[/tostada/i,"tostada"],[/tortilla|tortillina/i,"tortilla"],
  [/arroz/i,"arroz"],[/pasta|espagueti|fideo/i,"pasta"],[/papa/i,"papa"],[/frijol|lenteja|garbanzo/i,"frijol"],
  [/pollo|pechuga|pierna|muslo|tinga/i,"pollo"],[/hamburguesa/i,"hamburguesa"],[/cerdo|lomo|res\b|carne|bistec|picadillo|chili/i,"res"],
  [/at[uú]n|salm[oó]n|tilapia|pescado|camar[oó]n/i,"pescado"],[/huevo|claras/i,"huevo"],[/jam[oó]n|tocino/i,"jamon"],[/queso|parmesano|panela|oaxaca|mozzarella/i,"queso"],
  [/br[oó]coli/i,"brocoli"],[/champi[ñn]/i,"champinon"],[/pimiento/i,"pimiento"],[/jitomate|tomate|pico de gallo|caldillo/i,"jitomate"],[/cebolla|ajo\b/i,"cebolla"],
  [/zanahoria|elote|ma[ií]z|pepino|calabacita|chayote|lechuga|espinaca|nopal|verdura/i,"verdura"],[/aguacate|aceite/i,"aceite"],[/salsa|chile/i,"chile"],
  [/caf[eé]/i,"cafe"],[/\bsal\b|pimienta|comino|or[eé]gano|soya|maicena|teriyaki|sazón|canela|cocoa/i,"sazon"]];
/* tipo de platillo por su nombre (gana sobre los ingredientes si sale antes) */
var CM_PN=[[/licuado|batido|smoothie|frapp/i,"licuado"],[/hamburguesa/i,"hamburguesa"],[/s[aá]ndwich|torta\b/i,"sandwich"],[/burrito/i,"burrito"],[/taco/i,"taco"],
  [/quesadilla|pizza/i,"quesadilla"],[/tostada/i,"tostada"],[/chilaquiles|enchilada|enfrijolada|entomatada/i,"enrollado"],[/pasta|espagueti|fideo/i,"pasta"],
  [/sopa|caldo|pozole/i,"caldo"],[/ensalada/i,"ensalada"],[/mollete|pan tostado/i,"pan"]];
function cmSinPar(s){var o="",d=0;for(var i=0;i<s.length;i++){var c=s[i];if(c==="(")d++;else if(c===")")d=Math.max(0,d-1);else if(!d)o+=c;}return o;}
function cmEmo(s){var t=cmSinPar(String(s||"")),b=null,bi=1e9;CM_IC.forEach(function(r){var m=r[0].exec(t);if(m&&m.index<bi){bi=m.index;b=r[1];}});return b;}
/* icono de un platillo: por su nombre (taco, licuado, pasta… de gustos.js), si no por sus ingredientes */
function cmPlatoIc(o){if(!o)return "plato";var t=cmSinPar(o.t||""),b=null,bi=1e9;
  if(/familiar|del domingo/i.test(t))return "olla";
  CM_PN.concat(CM_IC).forEach(function(r){var m=r[0].exec(t);if(m&&m.index<bi){bi=m.index;b=r[1];}});
  return b||cmEmo(o.d)||"plato";}
/* parte un texto en los separadores de nivel 0 (fuera de paréntesis); sep = expresión con la que empieza cada separador */
function cmCorta(s,re){var out=[],d=0,cur="";for(var i=0;i<s.length;i++){var c=s[i];if(c==="(")d++;if(c===")")d=Math.max(0,d-1);
    if(!d){var m=re.exec(s.slice(i));if(m&&m.index===0&&m[0].length){out.push(cur);cur="";i+=m[0].length-1;continue;}}cur+=c;}
  out.push(cur);return out.map(function(x){return x.trim();}).filter(Boolean);}
var CM_Q="(?:≈\\s*)?(?:\\d+(?:[.,]\\d+)?[½¼¾⅓⅔]?(?:[–-]\\d+)?|[½¼¾⅓⅔]|una?\\b|medi[oa]\\b|m[aá]ximo\\s+[½¼¾⅓⅔\\d]+)";
var CM_QRE=new RegExp("^("+CM_Q+"(?:\\s+(?:de\\s+)?(?:tazas?|taza|cditas?|cdas?|cucharaditas?|cucharadas?|g|kg|ml|l|L|piezas?|rebanadas?|latas?|scoops?|porciones?|vasos?|cajitas?|palmas?(?:\\s+grandes?)?|plato\\s+hondo|grandes?|chicas?)\\b)?)\\s*(?:de\\s+)?","i");
/* un platillo en renglones: {it:[{e,q,n,x}], no:[{e,t}]}. Cada pedazo del texto sale una vez: no se pierde nada */
function cmPartes(d){var it=[],no=[];if(!d)return {it:it,no:no};
  cmCorta(String(d),/\.\s+(?=[A-ZÁÉÍÓÚÑ¿¡\d])|\.$/).forEach(function(se){var se2=se.replace(/\.$/,""),pre="";
    var c=/^([^:()]{3,40}):\s+/.exec(se2);if(c){pre=c[1];se2=se2.slice(c[0].length);}
    if(/^si\s/i.test(se2)){no.push({e:"foco",t:(pre?pre+": ":"")+se2});return;}
    var tieneQ=new RegExp(CM_Q).test(cmSinPar(se2));
    if(!tieneQ&&!cmEmo(se2)){no.push({e:/^sin\b|^pide sin/i.test(se2)?"sin":"foco",t:(pre?pre+": ":"")+se2});return;}
    if(pre)no.push({e:"foco",t:pre});
    var ps=cmCorta(se2,new RegExp("^(?:,\\s+|;\\s+|\\s+con\\s+(?="+CM_Q+")|\\s+y\\s+(?="+CM_Q+")|\\s+más\\s+(?="+CM_Q+"))","i")),lab="";
    ps.forEach(function(p,i){var p2=p.replace(/^(?:y|con|más|al lado,?|aparte,?|encima,?)\s+/i,"");if(/^o\s+/.test(p2)){lab="o";p2=p2.slice(2);}
      if(i<ps.length-1&&/^(?:al lado|encima|de postre|aparte|para acompañar|de tomar)$/i.test(p2)){lab=p2.charAt(0).toUpperCase()+p2.slice(1);return;}
      p2=p2.replace(/^de postre[,:]?\s+/i,function(){lab="De postre";return "";});
      if(/^(?:pide\s+)?sin\b/i.test(p2)&&!new RegExp("^"+CM_Q).test(p2)){no.push({e:"sin",t:p2.charAt(0).toUpperCase()+p2.slice(1)});return;}
      if(/^\d+(?:[–-]\d+)?\s*min(?:utos)?\b/i.test(p2)||/^\d+\s*°/.test(p2)){no.push({e:"reloj",t:p2});return;}
      var x="",m=/\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*$/.exec(p2);if(m){x=m[1];p2=p2.slice(0,m.index);}
      var q="",qm=CM_QRE.exec(p2);if(qm&&qm[1]){q=qm[1].trim();p2=p2.slice(qm[0].length);}
      var e=cmEmo(p2)||cmEmo(x);
      if(!e&&!q){no.push({e:/\bmin\b|minutos|°/.test(p2)?"reloj":"sarten",t:(lab?lab+" ":"")+p2});lab="";return;}
      if(!e)e="plato";
      it.push({e:e,l:lab,q:q,n:p2,x:x});lab="";});});
  return {it:it,no:no};}
function cmIngHTML(o){var P=cmPartes(o&&o.d);if(!P.it.length&&!P.no.length)return "";
  return (P.it.length?'<ul class="cming">'+P.it.map(function(r){return '<li><span class="ce">'+cmI(r.e)+'</span><span class="cn">'+(r.q?'<b>'+r.q+'</b> ':'')+r.n+(r.x?' <small>'+r.x+'</small>':'')+'</span></li>';}).join("")+'</ul>':'')+
    P.no.map(function(n){return '<p class="cmnote">'+cmI(n.e)+'<span>'+n.t.charAt(0).toUpperCase()+n.t.slice(1)+'</span></p>';}).join("");}
/* tarjeta plegable de una comida: icono grande, qué comida es y a qué hora, el nombre del platillo y sus kcal; al tocarla, los ingredientes */
function cmMealHTML(key,lab,hr,o,alt,col,open){if(!o)return "";
  var nums=!SN&&o.k?'<span class="cmk"><b>'+fmt.format(o.k)+'</b>kcal</span>':'';
  return '<details class="cmm" data-mk="'+esc(key)+'" style="--mc:'+col+'"'+((MORE[key]!=null?MORE[key]:open)?' open':'')+'><summary><span class="cmic">'+cmI(cmPlatoIc(o))+'</span><span class="cmtx"><em>'+lab+(hr?' · '+hr:'')+'</em><b>'+o.t+'</b></span>'+nums+'<span class="cmch" aria-hidden="true"></span></summary>'+
    '<div class="cmbd">'+(!SN&&o.p?'<div class="cmtags"><span class="cmtag p">'+cmI("pesa")+o.p+' g de proteína</span></div>':'')+cmIngHTML(o)+
    (o.tip?'<details class="cmalt"><summary>'+cmI("nota")+'Notas</summary><p class="cmnote"><span>'+o.tip+'</span></p></details>':'')+
    (alt?'<details class="cmalt"><summary>'+cmI("intercambio")+'Otra opción: '+alt.t+'</summary>'+cmIngHTML(alt)+'</details>':'')+'</div></details>';}
/* un renglón del súper: "Res molida 90/10, 210 g (congélala hasta el martes)" → nombre, cantidad y nota */
function cmShopIt(s){s=String(s);var x="",m=/\s*\(([^()]*)\)\s*$/.exec(s);if(m){x=m[1];s=s.slice(0,m.index);}
  var q="",i=s.lastIndexOf(", ");if(i>0&&/^[\d½¼¾⅓⅔]/.test(s.slice(i+2))){q=s.slice(i+2);s=s.slice(0,i);}
  return {e:cmEmo(s)||"carrito",n:s,q:q,x:x};}
var CM_GIC={"desayuno y pre-entreno":"licuado","proteína":"pollo","cereales y tubérculos":"arroz","fruta y verdura":"brocoli","grasas y sazón":"aceite","leguminosas":"frijol","lácteos":"queso","otros":"carrito"};
function cmGrupoIc(n){return CM_GIC[String(n).toLowerCase()]||cmEmo(n)||"carrito";}
/* colores de cada comida del día */
var CM_COL={des:"var(--c-f)",pre:"var(--c-c)",com:"var(--c-a)",cen:"var(--c-l)",col:"var(--c-v)"};
