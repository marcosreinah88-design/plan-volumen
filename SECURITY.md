# Seguridad

## Reportar una falla

Si encuentras una falla de seguridad en Plan de Volumen, **no abras un issue público**. Repórtala en privado:

- En GitHub: pestaña **Security → Report a vulnerability** de este repositorio, o
- por correo al contacto de privacidad que aparece en el aviso de privacidad de la app (Ajustes → Tus datos).

Incluye qué pasos sigues, qué ves y en qué navegador o equipo. Se contesta lo antes posible y se avisa cuando quede arreglada.

## Qué protege la app

- Tus registros viven solo en tu equipo. La nube (Supabase) guarda un identificador anónimo, el conteo de revisiones con IA y, si activas los avisos, la suscripción y las horas de tus avisos.
- Política de contenido (CSP) estricta: solo corren los scripts de la app y, al crear una sesión, el CAPTCHA de Cloudflare.
- Tablas de Supabase con RLS y sin permisos para el público; todo pasa por funciones revisadas.
- Revisión automática en cada cambio: `tests/seguridad.test.js`, CodeQL y Dependabot.

Nunca subas claves, tokens ni contraseñas a este repositorio: es público.
