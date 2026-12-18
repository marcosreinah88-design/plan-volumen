/* ===== nube (fase 2 de la app pública, paso 8, 17 dic 2026)
   Proyecto de Supabase de la app. url = Project URL; pub = Publishable key (sb_publishable_…).
   La publishable key es pública por diseño (Supabase: va en el navegador; la protegen las reglas RLS de la base y la
   función del servidor). Las claves secretas (Gemini, secret key de Supabase) viven SOLO en Supabase, nunca aquí.
   Vacío = la app funciona igual, sin nutriólogo IA. build.py agrega url a la CSP (connect-src).
   ts = Site key de Cloudflare Turnstile (CAPTCHA invisible, 18 dic 2026). También es pública por diseño; la Secret key vive
   SOLO en Supabase (Auth → Bot and Abuse Protection). Vacío = sin CAPTCHA y sin Cloudflare en la CSP. ===== */
var NUBE={url:"https://vdfcqfgnxuphcpaesizf.supabase.co",pub:"sb_publishable_XSjzhZBJijYQ0YwpAowBkw_HvF35X2z",ts:"0x4AAAAAAG2JlVTp_3ZmfGfM"};
