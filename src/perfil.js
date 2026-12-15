/* ===== perfil (fase 1 del plan de app pública, 15 dic 2026)
   Todo lo personal vive en el perfil y no en el resto del código: horario (gym, sueño, clases, vacaciones, semestres, pausas),
   horas y notas de cada comida, metas, medicamento, lesión y textos propios de la Guía. El código solo lee PF.
   - PERFIL0: perfil genérico (sin datos de nadie). Es la base; el perfil de cada quien reemplaza sus claves.
   - El perfil de cada quien es el documento "perfil" {p:{...},_t} del equipo: se guarda, respalda y sincroniza cifrado
     como los demás (DOCRE) y pasa por pfSan() (texto sin < > " ' ` \; HTML solo con etiquetas permitidas en TX, PDSET y PDINS).
   - PDSET: textos de data.json que se reemplazan ("ruta.con.puntos": valor). PDINS: notas que se insertan [ruta, posición, texto].
   - Si el perfil cambia (sincronización o respaldo), la app se recarga para leerlo (pfReload en renderAll).
   ===== */
var PERFIL0={
 "GYMT": {
  "lun": "18:00",
  "mar": "18:00",
  "mie": "18:00",
  "jue": "18:00",
  "vie": "18:00",
  "sab": "18:00"
 },
 "SUE": {
  "dom": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "lun": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "mar": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "mie": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "jue": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "vie": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "sab": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ]
 },
 "CLS": {},
 "VAC0": {
  "i": "2000-01-01",
  "f": "2000-01-01"
 },
 "VGYMT": {
  "lun": "18:00",
  "mar": "18:00",
  "mie": "18:00",
  "jue": "18:00",
  "vie": "18:00",
  "sab": "18:00"
 },
 "VSUE": {
  "dom": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "lun": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "mar": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "mie": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "jue": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "vie": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "sab": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ]
 },
 "VCLS": {},
 "SEMS": [],
 "PAUSAS": [],
 "DCL": [
  "",
  "",
  "",
  "",
  "",
  "",
  ""
 ],
 "H1": {
  "HRS": {
   "LM": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "MJ": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "V": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "S": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "D": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VL": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VV": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VS": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VD": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PL": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PM": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PV": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   }
  },
  "HNOTE": {},
  "HNAME": {
   "S": {
    "pre": "Merienda"
   },
   "D": {
    "pre": "Merienda"
   }
  }
 },
 "H2": {
  "HRS": {
   "LM": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "MJ": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "V": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "S": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "D": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VL": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VV": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VS": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VD": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PL": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PM": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PV": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   }
  },
  "HNOTE": {},
  "HNAME": {}
 },
 "BASEKG": null,
 "TANITA": null,
 "WMETA": null,
 "TGOAL": null,
 "MED": 0,
 "LEGK": {},
 "TX": {},
 "PDSET": {},
 "PDINS": []
};
/* TEMPORAL (paso 1b): copia única del perfil de Marcos para pasarlo a sus equipos sin que haga nada. Solo se usa en un equipo que
   ya tiene registros y todavía no tiene perfil; queda guardado ahí y se sincroniza. Se borra del repo en el paso 1c. */
var PERFIL_MIG={"GYMT": {"lun": "11:45", "mar": "10:15", "mie": "11:45", "jue": "10:15", "vie": "10:00", "sab": "10:00"}, "SUE": {"dom": ["7:30", "22:00", "Cerca de tu hora de entre semana para no desajustar el sueño"], "lun": ["5:45", "22:00", "Desayuno 6:15 y Otorrino a las 7:00"], "mar": ["5:45", "22:00", "Desayuno 6:15 y Oftalmología a las 7:00"], "mie": ["5:45", "22:00", "Desayuno 6:15 y Otorrino a las 7:00"], "jue": ["5:45", "22:00", "Desayuno 6:15 y Oftalmología a las 7:00"], "vie": ["6:30", "23:00", "Desayuno 7:00 y gym a las 10:00"], "sab": ["7:30", "23:00", "Desayuno 8:00: es tu pre-entreno del gym de las 10:00"]}, "CLS": {"lun": [["7:00", "8:15", "Otorrino"], ["8:30", "10:15", "Cirugía"], ["19:00", "20:15", "Gastroenterología"]], "mar": [["7:00", "8:40", "Oftalmología"], ["9:00", "10:15", "Psiquiatría"], ["13:00", "18:00", "Campos Clínicos"]], "vie": [["13:30", "15:00", "Anfiteatro (das la clase)"]], "mie": [["7:00", "8:15", "Otorrino"], ["8:30", "10:15", "Cirugía"], ["19:00", "20:15", "Gastroenterología"]], "jue": [["7:00", "8:40", "Oftalmología"], ["9:00", "10:15", "Psiquiatría"], ["13:00", "18:00", "Campos Clínicos"]]}, "VAC0": {"i": "2026-12-08", "f": "2027-01-10"}, "VGYMT": {"lun": "10:00", "mar": "10:00", "mie": "10:00", "jue": "10:00", "vie": "17:00", "sab": "10:00"}, "VSUE": {"dom": ["8:00", "23:30", "Tu hora de vacaciones, igual que entre semana, para no desajustar el sueño"], "lun": ["8:00", "23:30", "Desayuno 8:15: es tu pre-entreno del gym de las 10:00"], "mar": ["8:00", "23:30", "Desayuno 8:15: es tu pre-entreno del gym de las 10:00"], "mie": ["8:00", "23:30", "Desayuno 8:15: es tu pre-entreno del gym de las 10:00"], "jue": ["8:00", "23:30", "Desayuno 8:15: es tu pre-entreno del gym de las 10:00"], "vie": ["8:00", "23:30", "Desayuno 8:15 y a las 9:00 te vas al rancho con tu mamá"], "sab": ["8:00", "23:30", "Desayuno 8:15: es tu pre-entreno del gym de las 10:00"]}, "VCLS": {"vie": [["9:00", "13:00", "Rancho con tu mamá"]], "sab": [["13:00", "20:00", "Con tus abuelos", true]]}, "SEMS": [{"i": "2027-01-11", "f": "2027-05-07", "t": "Primavera 2027", "G": {"lun": "11:00", "mar": "19:15", "mie": "11:00", "jue": "19:15", "vie": "10:00", "sab": "10:00"}, "S": {"dom": ["7:30", "22:30", "Cerca de tu hora de entre semana para no desajustar el sueño"], "lun": ["6:45", "22:00", "Licuado 7:15 y Neurología a las 8:30"], "mar": ["6:00", "22:45", "Licuado 6:20 y te vas al hospital: Campos a las 8:00"], "mie": ["6:45", "22:00", "Licuado 7:15 y Neurología a las 8:30"], "jue": ["6:00", "23:00", "Licuado 6:20 y te vas al hospital: Campos a las 8:00"], "vie": ["7:00", "23:00", "Licuado 7:15 y gym a las 10:00"], "sab": ["7:30", "23:00", "Desayuno 8:00: es tu pre-entreno del gym de las 10:00"]}, "C": {"lun": [["8:30", "9:45", "Neurología"]], "mie": [["8:30", "9:45", "Neurología"]], "mar": [["8:00", "13:00", "Campos Clínicos (hospital)"], ["13:00", "13:50", "Regreso a la uni", true], ["14:00", "15:40", "Obstetricia"], ["16:00", "17:15", "Nefrología"], ["17:30", "18:45", "Gastrocirugía"]], "jue": [["8:00", "13:00", "Campos Clínicos (hospital)"], ["13:00", "13:50", "Regreso a la uni", true], ["14:00", "15:40", "Obstetricia"], ["16:00", "17:15", "Nefrología"], ["17:30", "18:45", "Gastrocirugía"]], "vie": [["16:00", "18:30", "Dermatología"]]}, "H": {"dom": "D", "lun": "PL", "mar": "PM", "mie": "PL", "jue": "PM", "vie": "PV", "sab": "S"}}], "PAUSAS": [{"i": "2026-11-22", "f": "2026-12-06", "t": "Finales", "med": 1}], "DCL": ["Sin clases. Hoy cocinas el batch del menú que sigue (pestaña Domingo de batch).", "Otorrino 7:00, Cirugía 8:30–10:15 y Gastroenterología 19:00–20:15. Gym a las 11:45.", "Oftalmología 7:00, Psiquiatría 9:00–10:15 y Campos Clínicos 13:00–18:00. Gym a las 10:15.", "Otorrino 7:00, Cirugía 8:30–10:15 y Gastroenterología 19:00–20:15. Gym a las 11:45.", "Oftalmología 7:00, Psiquiatría 9:00–10:15 y Campos Clínicos 13:00–18:00. Gym a las 10:15.", "Gym a las 10:00 y das Anfiteatro de 13:30 a 15:00.", "Sin clases. Gym a las 10:00."], "H1": {"HRS": {"LM": {"des": "6:15", "pre": "10:30", "com": "13:45", "col": "17:00", "cen": "20:30"}, "MJ": {"des": "6:15", "pre": "8:45", "com": "12:15", "col": "18:15", "cen": "20:00"}, "V": {"des": "7:00", "pre": "8:30", "com": "12:00", "col": "16:00", "cen": "20:00"}, "S": {"des": "8:00", "col": "11:45", "com": "14:30", "pre": "17:30", "cen": "20:30"}, "D": {"des": "9:00", "col": "11:30", "com": "14:30", "pre": "17:30", "cen": "20:30"}, "VL": {"des": "8:15", "col": "11:45", "com": "14:00", "pre": "17:30", "cen": "20:30"}, "VV": {"des": "8:15", "com": "14:00", "pre": "16:00", "cen": "19:30", "col": "21:30"}, "VS": {"des": "8:15", "col": "11:45", "com": "14:00", "pre": "17:30", "cen": "20:45"}, "VD": {"des": "8:30", "col": "11:30", "com": "14:00", "pre": "17:30", "cen": "20:30"}}, "HNOTE": {"LM": {"pre": "después de Cirugía, 75 min antes del gym", "com": "post-entreno", "col": "tarde libre", "cen": "después de Gastro"}, "MJ": {"pre": "entre Oftalmología y Psiquiatría, 90 min antes del gym", "com": "post-entreno, antes de Campos", "col": "al salir de Campos", "cen": "en casa"}, "V": {"pre": "90 min antes del gym", "com": "post-entreno, antes de Anfiteatro", "col": "después de Anfiteatro"}, "S": {"des": "también es tu pre-entreno", "col": "post-entreno", "pre": "hoy no hay gym en la tarde"}, "D": {}, "VL": {"des": "también es tu pre-entreno: gym a las 10:00", "col": "post-entreno", "com": "comida familiar: sirve tus porciones de arroz o papa y proteína", "pre": "hoy no hay gym en la tarde"}, "VV": {"des": "antes de irte al rancho a las 9:00", "col": "antes de dormir", "com": "comida familiar, de regreso del rancho", "pre": "1 h antes del gym de las 17:00", "cen": "post-entreno"}, "VS": {"des": "también es tu pre-entreno: gym a las 10:00", "col": "post-entreno, antes de irte con tus abuelos a la 1:00", "com": "con tus abuelos: sirve tus porciones de arroz o papa y proteína", "pre": "con tus abuelos: llévala", "cen": "de regreso a casa"}, "VD": {"com": "comida familiar: sirve tus porciones de arroz o papa y proteína"}}, "HNAME": {"S": {"pre": "Merienda"}, "D": {"pre": "Merienda"}, "VL": {"pre": "Merienda"}, "VS": {"pre": "Merienda"}, "VD": {"pre": "Merienda"}}}, "H2": {"HRS": {"LM": {"des": "6:15", "pre": "10:30", "com": "13:45", "cen": "18:15"}, "MJ": {"des": "6:15", "pre": "8:45", "com": "12:15", "cen": "18:30"}, "V": {"des": "7:00", "pre": "8:45", "com": "12:00", "cen": "19:30"}, "S": {"des": "8:00", "pre": "12:00", "com": "14:30", "cen": "20:30"}, "D": {"des": "9:00", "com": "14:30", "pre": "17:30", "cen": "20:30"}, "VL": {"des": "8:15", "pre": "11:45", "com": "14:00", "cen": "20:00"}, "VV": {"des": "8:15", "com": "14:00", "pre": "16:00", "cen": "19:30"}, "VS": {"des": "8:15", "pre": "11:45", "com": "14:00", "cen": "20:45"}, "VD": {"des": "8:30", "com": "14:00", "pre": "17:30", "cen": "20:30"}, "PL": {"des": "7:15", "pre": "9:50", "com": "12:50", "cen": "19:30"}, "PM": {"des": "6:20", "pre": "13:05", "com": "15:40", "cen": "21:00"}, "PV": {"des": "7:15", "pre": "8:45", "com": "12:00", "cen": "19:00"}}, "HNOTE": {"LM": {"pre": "después de Cirugía, 75 min antes del gym", "com": "post-entreno, con la creatina", "cen": "antes de Gastro"}, "MJ": {"pre": "entre Oftalmología y Psiquiatría", "com": "post-entreno, antes de Campos", "cen": "después de Campos"}, "V": {"pre": "75 min antes del gym", "com": "post-entreno, antes de Anfiteatro"}, "S": {"des": "también es tu pre-entreno", "pre": "post-entreno", "com": "la comida grande del día"}, "D": {"com": "sirve tu plato con la guía"}, "VL": {"des": "también es tu pre-entreno: gym a las 10:00", "pre": "post-entreno", "com": "comida familiar: sirve tu plato con la guía"}, "VV": {"des": "antes de irte al rancho a las 9:00", "com": "comida familiar, de regreso del rancho", "pre": "1 h antes del gym de las 17:00", "cen": "post-entreno"}, "VS": {"des": "también es tu pre-entreno: gym a las 10:00", "pre": "post-entreno, antes de irte con tus abuelos", "com": "con tus abuelos: sirve tu plato con la guía", "cen": "de regreso a casa"}, "VD": {"com": "comida familiar: sirve tu plato con la guía"}, "PL": {"des": "antes de Neurología", "pre": "al salir de Neurología, 70 min antes del gym", "com": "post-entreno"}, "PM": {"des": "antes de irte al hospital: no comes nada hasta la 1", "pre": "al salir del hospital, en el camino: la leche en cajita de 250 ml (ultrapasteurizada, aguanta sin refri)", "com": "entre Obstetricia y Nefrología: caliéntala en el micro. Es tu comida antes del gym", "cen": "post-entreno"}, "PV": {"pre": "75 min antes del gym", "com": "post-entreno", "cen": "al salir de Dermatología"}}, "HNAME": {"S": {"pre": "Merienda"}, "D": {"pre": "Merienda"}, "VL": {"pre": "Merienda"}, "VS": {"pre": "Merienda"}, "VD": {"pre": "Merienda"}, "PM": {"pre": "Para el camino"}}}, "BASEKG": 68.7, "TANITA": "2027-01-24", "WMETA": [0.15, 0.25], "TGOAL": {"kg": [72, 74], "mm": [57, 58], "gp": [15, 18]}, "MED": 1, "LEGK": {"mie": 1, "sab": 1}, "TX": {"lcaH": "Tu rodilla (LCA)", "lcaB": "<p class=\"small\">Es un esguince de grado 1 sin cirugía: cuando lleves 2–3 semanas así sin dolor, sin hinchazón y sin que la rodilla falle, avanza un paso.</p><ol><li>Extensión de cuádriceps de 90° a 45° (ahora).</li><li>Extensión de 90° a 20°.</li><li>Extensión en recorrido completo.</li><li>Sentadilla en Smith o hack con poco peso hasta 90° (3 series el miércoles).</li><li>Sentadilla búlgara con poco peso.</li></ol><p class=\"small muted\">Un paso cada 1–2 semanas sin dolor, sin hinchazón y sin que la rodilla falle. Si algo vuelve, regresa al paso anterior y coméntalo con tu fisioterapeuta.</p>", "vacNum": " (rancho y gym en la tarde)", "semNum": ": en mar/jue el pre-entreno va en el camino del hospital y la comida grande a las 15:40", "vach": "Sin clases: despiertas a las 8:00, gym a las 10:00 (viernes 17:00 por el rancho), comida familiar a las 14:00 y el sábado con tus abuelos de 13:00 a 20:00. Fuera de estas fechas vuelve solo el horario de la universidad.", "mdTan": "Mediciones de Tanita después de la del 4 jul.", "mdMus": "Masa muscular de tu última Tanita contra la del 4 jul (54.0 kg)."}, "PDSET": {"days.mie.ex.1.note": "Pausa de 1 s arriba apretando glúteo. La rodilla no se mueve, así que no carga el LCA.", "nov9.cuad": "Más adelante, cuando la rodilla lleve 2–3 semanas sin molestias y tu fisio lo apruebe, suma aquí 3 series de sentadilla en Smith o hack hasta 90°.", "frag.kcal": "<h2>De dónde salen tus calorías</h2>\n    <div class=\"grid2\">\n      <div class=\"box\">\n        <span class=\"eyebrow\">Gasto</span>\n        <p class=\"small\">GEB medido por la Tanita: <b class=\"num\">1,705 kcal</b>. Mifflin-St Jeor da <b class=\"num\">1,731 kcal</b> (10 × 68.7 + 6.25 × 183 − 5 × 21 + 5). Con factor de actividad 1.6 por 6 días de pesas y la vida de estudiante, el mantenimiento queda en <b class=\"num\">≈ 2,700 kcal</b>.</p>\n      </div>\n      <div class=\"box\">\n        <span class=\"eyebrow\">Objetivo</span>\n        <p class=\"small\">Tienes grasa normal (17.2 %) y masa muscular baja (54 kg contra 56.7 kg deseables), así que conviene un superávit chico: <b class=\"num\">+200 a +250 kcal</b>. Con eso se espera subir 0.5–1 kg al mes, sobre todo músculo.</p>\n      </div>\n    </div>\n  ", "frag.ajustar": "<h2>Cómo ajustar</h2>\n    <div class=\"grid2\">\n      <div class=\"box\">\n        <h4>Pésate 3 mañanas por semana</h4>\n        <p class=\"small\">En ayunas, después de ir al baño. Usa el promedio semanal, no el número de un solo día. La meta es <b>+0.15 a +0.25 kg por semana</b>.</p>\n      </div>\n      <div class=\"box\">\n        <h4>Si en 2 semanas no subes</h4>\n        <p class=\"small\">Agrega 1 cereal y 1 grasa en la cena (≈ +115 kcal), por ejemplo media taza de arroz con una cucharadita de aceite. Repite el ajuste si en otras 2 semanas sigue igual.</p>\n      </div>\n      <div class=\"box\">\n        <h4>Si subes más de 0.4 kg por semana</h4>\n        <p class=\"small\">Quita 2 cereales (≈ −140 kcal), uno de la comida y uno de la cena.</p>\n      </div>\n      <div class=\"box\">\n        <h4>Vuelve a la Tanita</h4>\n        <p class=\"small\">En 8 a 12 semanas, a mediados de enero de 2027. La meta a 6 meses es 72–74 kg con 57–58 kg de masa muscular.</p>\n      </div>\n    </div>\n    <div class=\"box\">\n      <h4>Extras que valen la pena</h4>\n      <ul class=\"small\">\n        <li><b>Creatina monohidratada</b>, 3–5 g al día a cualquier hora. Es el suplemento con más evidencia para fuerza y masa.</li>\n        <li><b>Proteína en polvo (Isopure)</b>: 1 scoop (25 g de proteína) va todos los días dentro del licuado del desayuno. Ya cuenta en tus calorías; no es un extra.</li>\n        <li><b>Agua:</b> unos 3 L al día, más en días de pierna.</li>\n      </ul>\n    </div>\n  ", "frag.why": "<!-- PRINCIPIOS -->\n<section>\n  <h2>Por qué está armada así</h2>\n  <div class=\"grid2\">\n    <div class=\"box\"><h3>Volumen alto en lo prioritario</h3><p>Un meta-análisis de 67 estudios (Pelland et al., 2024) muestra que el crecimiento sigue aumentando con más series por semana, aunque cada serie extra aporta menos. Por eso los brazos llevan más series que el resto.</p></div>\n    <div class=\"box\"><h3>No más de ~8 series por sesión y músculo</h3><p>Según Remmert et al. (2025), por encima de unas 8 series directas en una misma sesión ya no se detecta beneficio extra. Por eso el volumen de brazos se reparte en 3 días en vez de un solo día gigante.</p></div>\n    <div class=\"box\"><h3>Frecuencia: ayuda a repartir</h3><p>Con el volumen igualado, entrenar un músculo más veces por semana influye poco en sí mismo. Su ventaja es práctica: permite meter más series de calidad sin sesiones eternas.</p></div>\n    <div class=\"box\"><h3>Cerca del fallo, sin vivir en él</h3><p>Robinson et al. (2024) hallaron que la hipertrofia mejora al acercarse al fallo, con un rango útil de 0–5 RIR. Los básicos se quedan a 1–2 RIR; los aislamientos pueden llegar al fallo.</p></div>\n    <div class=\"box\"><h3>Énfasis en la posición estirada</h3><p>La extensión de tríceps sobre la cabeza produjo más crecimiento que la misma extensión con el brazo abajo (Maeo et al., 2023). Los parciales en estiramiento rinden igual que el rango completo (Wolf et al., 2024). De ahí el curl inclinado, el bayesiano y las extensiones por encima de la cabeza.</p></div>\n    <div class=\"box\"><h3>Ejercicios elegidos por comparación directa</h3><p>Donde hay estudios que comparan variantes, se eligió la ganadora: extensión de tríceps sobre la cabeza (Maeo et al., 2023), curl femoral sentado en vez de tumbado (Maeo et al., 2021), curl con énfasis en la parte baja del recorrido (Pedrosa et al., 2023) y gemelos con medias repeticiones en estiramiento (Kassiano et al., 2023).</p></div>\n    <div class=\"box\"><h3>Rangos de 6–20 reps</h3><p>Cargas pesadas y ligeras construyen músculo de forma parecida si las series son duras (Schoenfeld et al., 2021). Los básicos van a 6–10 reps y los aislamientos a 10–20 para cuidar las articulaciones.</p></div>\n  </div>\n  <div class=\"box\">\n    <h3>Fuera del gimnasio</h3>\n    <ul>\n      <li><b>Comida:</b> las calorías y la proteína son las de tu dieta (2,945 kcal y 141 g de proteína al día). Todo el detalle está en Mi día y en Los números.</li>\n      <li><b>Sueño:</b> 7–9 horas. Con 6 días de entreno es lo que más decide si recuperas.</li>\n    </ul>\n  </div>\n  <p class=\"note\">Supuestos: nivel intermedio, lesión del ligamento cruzado anterior (los días de pierna están adaptados) y con acceso a poleas y máquinas. Si alguna máquina no está disponible, cámbiala por la alternativa más parecida que trabaje el mismo músculo en la misma posición. Ante dolor articular, para y consulta.</p>\n</section>\n\n", "frag.dietsrc": "<section class=\"src\">\n    <h2>Fuentes</h2>\n    <ol>\n      <li>Pérez Lizaur AB, Palacios González B, Castro Becerra AL, Flores Galicia I. <i>Sistema Mexicano de Alimentos Equivalentes</i>, 4.ª ed. Fomento de Nutrición y Salud; 2014. Las porciones pueden variar un poco entre ediciones y tablas de clase.</li>\n      <li>Jäger R, et al. ISSN position stand: protein and exercise. <i>J Int Soc Sports Nutr.</i> 2017;14:20. <a href=\"https://doi.org/10.1186/s12970-017-0177-8\" target=\"_blank\" rel=\"noopener\">doi.org/10.1186/s12970-017-0177-8</a></li>\n      <li>Morton RW, et al. Protein supplementation and resistance training-induced gains in muscle mass and strength: meta-analysis. <i>Br J Sports Med.</i> 2018;52:376–384. <a href=\"https://doi.org/10.1136/bjsports-2017-097608\" target=\"_blank\" rel=\"noopener\">doi.org/10.1136/bjsports-2017-097608</a></li>\n      <li>Kreider RB, et al. ISSN position stand: safety and efficacy of creatine supplementation. <i>J Int Soc Sports Nutr.</i> 2017;14:18. <a href=\"https://doi.org/10.1186/s12970-017-0173-z\" target=\"_blank\" rel=\"noopener\">doi.org/10.1186/s12970-017-0173-z</a></li>\n      <li>USDA FoodData Central, SR Legacy (por 100 g): arroz y pasta crudos, res molida 90/10, pechuga, atún en agua, frutas, verduras, aceite, avena, crema de cacahuate, miel, mozzarella y parmesano. Siempre peso crudo o seco; 1 taza de arroz cocido ≈ 62 g crudo (rinde de tus recetas: 2 tazas crudas dan 6).</li>\n      <li>Etiquetas (Open Food Facts) de lo que compras: tortillinas Tía Rosa (≈ 25 g c/u), pan integral y pan tostado Bimbo, Bimbollos, panela Lala, queso americano Lala, jamón de pavo FUD y tostadas Sanissimo. Queso Oaxaca: estudio de Profeco (2012). Isopure Zero Carb: 1 scoop = 25 g de proteína.</li>\n      <li>FoodSafety.gov. Cold food storage charts. <a href=\"https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts\" target=\"_blank\" rel=\"noopener\">foodsafety.gov</a></li>\n    </ol>\n    <p class=\"small muted\">Tu análisis de composición corporal: <a href=\"https://claude.ai/artifact/Qt5NCCqwu3KDPucHeUfEfz\" target=\"_blank\" rel=\"noopener\">análisis Tanita</a> · <a href=\"https://claude.ai/artifact/EyaMHErrvhwZsURU6epmkg\" target=\"_blank\" rel=\"noopener\">rutina de 6 días</a> · <a href=\"https://claude.ai/artifact/2iJRdA88WsdWfUQtGBkpf9\" target=\"_blank\" rel=\"noopener\">calculadora GEB/GET</a></p>\n  </section>"}, "PDINS": [["days.mie.notes", 1, "<b>Adaptado a la lesión de LCA:</b> sin saltos, giros, zancadas ni sentadilla profunda. Si notas dolor, que la rodilla se «va» o se hincha al día siguiente, baja el peso o quita ese ejercicio y coméntalo con tu fisioterapeuta."], ["days.mie.notes", 2, "<b>Cómo ir quitando límites (esguince de grado 1, sin cirugía):</b> cuando lleves 2–3 semanas entrenando así sin dolor, sin hinchazón y sin que la rodilla falle, amplía un paso cada 1–2 semanas. Primero la extensión de cuádriceps de 90° a 20°, luego el recorrido completo. Después puedes sumar sentadilla con poco peso hasta 90°. Por último puedes volver a meter la sentadilla búlgara con poco peso. Si algún síntoma vuelve, regresa al paso anterior."], ["days.sab.notes", 0, "<b>Adaptado a la lesión de LCA:</b> la pierna se trabaja sobre todo con cadera (glúteo y femoral) y máquinas estables."]]};
var PFTAG={b:1,i:1,em:1,strong:1,small:1,p:1,div:1,span:1,section:1,h2:1,h3:1,h4:1,ul:1,ol:1,li:1,a:1,br:1,table:1,thead:1,tbody:1,tr:1,th:1,td:1,sup:1,sub:1};
function pfEsc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
/* HTML permitido: solo etiquetas de PFTAG, atributos class/style simples y href https; lo demás se queda como texto o se quita */
function pfHtml(s){if(typeof s!=="string")return "";if(typeof DOMParser==="undefined")return pfEsc(s);
  var doc=new DOMParser().parseFromString("<body>"+s.slice(0,40000)+"</body>","text/html"),out="";
  (function walk(n){for(var c=n.firstChild;c;c=c.nextSibling){
    if(c.nodeType===3){out+=pfEsc(c.nodeValue);continue;}
    if(c.nodeType===8){out+="<!--"+String(c.nodeValue).replace(/-/g,"")+"-->";continue;}
    if(c.nodeType!==1)continue;var t=c.tagName.toLowerCase();if(!PFTAG[t]){walk(c);continue;}
    var at="";for(var i=0;i<c.attributes.length;i++){var a=c.attributes[i],v=a.value;
      if(a.name==="class"&&/^[\w -]{0,80}$/.test(v))at+=' class="'+v+'"';
      else if(a.name==="style"&&/^[\w :;.%#()-]{0,120}$/.test(v)&&!/url|expression/i.test(v))at+=' style="'+v+'"';
      else if(t==="a"&&a.name==="href"&&/^https:\/\/[^"<>\s]{1,300}$/.test(v))at+=' href="'+v.replace(/&/g,"&amp;")+'"';
      else if(t==="a"&&a.name==="target"&&v==="_blank")at+=' target="_blank"';
      else if(t==="a"&&a.name==="rel"&&/^[a-z ]{1,40}$/.test(v))at+=' rel="'+v+'"';}
    if(t==="br"){out+="<br>";continue;}
    out+="<"+t+at+">";walk(c);out+="</"+t+">";}})(doc.body);
  return out;}
/* perfil que llega del equipo, de un respaldo o de GitHub: misma forma que PERFIL0, texto limpio */
function pfSan(v){
  var BK={"__proto__":1,"constructor":1,"prototype":1};
  function txt(x){return typeof x==="string"?x.slice(0,600).replace(/[<>"'`\\\u0000-\u001f\u007f\u2028\u2029]/g,""):x;}
  function deep(x,dep){if(x===null||typeof x==="boolean")return x;if(typeof x==="number")return isFinite(x)?x:null;if(typeof x==="string")return txt(x);
    if(dep>6||typeof x!=="object")return undefined;
    if(Array.isArray(x))return x.slice(0,200).map(function(y){var z=deep(y,dep+1);return z===undefined?null:z;});
    var o={};Object.keys(x).slice(0,200).forEach(function(k){if(BK[k]||!/^[\w.-]{1,60}$/.test(k))return;var z=deep(x[k],dep+1);if(z!==undefined)o[k]=z;});return o;}
  if(!v||typeof v!=="object"||Array.isArray(v))return null;
  var p=v.p&&typeof v.p==="object"&&!Array.isArray(v.p)?v.p:{},o={};
  Object.keys(PERFIL0).forEach(function(k){if(!(k in p))return;
    if(k==="TX"||k==="PDSET"){var src=p[k],m={};if(src&&typeof src==="object")Object.keys(src).slice(0,60).forEach(function(q){if(BK[q]||!/^[\w.]{1,80}$/.test(q)||q.split(".").some(function(z){return BK[z];}))return;
      m[q]=/^(lca|PDSET)/.test(q)||k==="PDSET"?pfHtml(src[q]):txt(src[q]);});o[k]=m;}
    else if(k==="PDINS"){o[k]=(Array.isArray(p[k])?p[k]:[]).slice(0,40).filter(function(r){return Array.isArray(r)&&typeof r[0]==="string"&&/^[\w.]{1,80}$/.test(r[0])&&!r[0].split(".").some(function(z){return BK[z];})&&typeof r[1]==="number"&&typeof r[2]==="string";}).map(function(r){return [r[0],Math.max(0,Math.min(50,Math.floor(r[1]))),pfHtml(r[2])];});}
    else{var z=deep(p[k],0);if(z!==undefined)o[k]=z;}});
  var out={p:o};if(typeof v._t==="number")out._t=v._t;if(v.mig===1)out.mig=1;return out;}
var PF=(function(){
  var raw=null;try{raw=JSON.parse(localStorage.getItem("pvm:perfil")||"null");}catch(e){}
  if(!raw||typeof raw!=="object"||!raw.p){
    /* paso 1b: equipo con registros y sin perfil = equipo de Marcos de antes del perfil. _t fijo para que dos equipos que
       migran por su lado guarden exactamente lo mismo y la sincronización no vea diferencia. */
    var has=false;try{for(var i=0;i<localStorage.length;i++){if(/^pvm:(d-\d|weights$|cfg$)/.test(localStorage.key(i)||"")){has=true;break;}}}catch(e){}
    if(has&&typeof PERFIL_MIG==="object"&&PERFIL_MIG){raw={p:PERFIL_MIG,_t:1,mig:1};try{localStorage.setItem("pvm:perfil",JSON.stringify(pfSan(raw)));}catch(e){}}
  }
  var c=raw?pfSan(raw):null,o=JSON.parse(JSON.stringify(PERFIL0));
  if(c)Object.keys(c.p).forEach(function(k){o[k]=c.p[k];});
  o._own=!!(c&&Object.keys(c.p).length);
  return o;})();
var PFRAW=(function(){try{return localStorage.getItem("pvm:perfil")||"";}catch(e){return "";}})();
/* el perfil cambió en este equipo (llegó por sincronización o respaldo): recargar una vez para leerlo */
function pfReload(){var now="";try{now=localStorage.getItem("pvm:perfil")||"";}catch(e){}if(now!==PFRAW){PFRAW=now;try{location.reload();}catch(e){}return true;}return false;}
(function(){
  function at(p){var o=PD;p.split(".").forEach(function(k){o=o==null||!Object.prototype.hasOwnProperty.call(o,k)?undefined:o[k];});return o;}
  (PF.PDINS||[]).forEach(function(x){var a=at(x[0]);if(Array.isArray(a))a.splice(x[1],0,x[2]);});
  Object.keys(PF.PDSET||{}).forEach(function(k){var i=k.lastIndexOf("."),o=at(k.slice(0,i)),f=k.slice(i+1);if(o&&typeof o==="object"&&Object.prototype.hasOwnProperty.call(o,f))o[f]=PF.PDSET[k];});
})();
