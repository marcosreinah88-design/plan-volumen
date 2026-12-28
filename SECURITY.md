# Seguridad

## Reportar una falla

Si encuentras una falla de seguridad en Plan de Volumen, **no abras un issue público**. Repórtala en privado:

- En GitHub: pestaña **Security → Report a vulnerability** de este repositorio, o
- por correo al contacto de privacidad que aparece en el aviso de privacidad de la app (Ajustes → Tus datos).

Incluye qué pasos sigues, qué ves y en qué navegador o equipo. Se contesta lo antes posible y se avisa cuando quede arreglada.

## Qué protege la app

- Tus registros viven en tu equipo. El respaldo de tu cuenta sube ya cifrado: ni el responsable ni Supabase lo pueden abrir. Amigos guarda solo lo que tú publicas. El detalle completo está en el aviso de privacidad.
- Política de contenido (CSP) estricta: solo corren los scripts de la app y, al crear una sesión, el CAPTCHA de Cloudflare.
- Tablas de Supabase con RLS y sin permisos para el público; todo pasa por funciones revisadas.
- Topes de uso en la base (`supabase/sql/limites.sql`) para que nadie llene la nube.
- Ataques de prueba en cada cambio contra una base vacía (`tests/nube-ataques.test.js`) y, cada semana, una revisión de la app publicada y la nube real desde fuera (`tests/sonda.js`).
- Revisión automática en cada cambio: `tests/seguridad.test.js`, CodeQL y Dependabot.

Nunca subas claves, tokens ni contraseñas a este repositorio: es público.
