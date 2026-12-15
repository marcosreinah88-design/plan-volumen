"""Arma la página del Plan de Volumen para publicarla como artefacto de Claude (modo Claude: PWA=false).

Uso (desde la raíz del repo):
    python3 docs/migracion/artefacto/armar_artefacto.py            # arma desde src/ (versión actual)
    python3 docs/migracion/artefacto/armar_artefacto.py --en-vivo  # usa la copia exacta del artefacto viejo
    python3 docs/migracion/artefacto/armar_artefacto.py --verificar

Escribe docs/migracion/artefacto/dist/plan-volumen-claude.html, que empieza con <!doctype html>
(el publicador de artefactos lo pide). Después, en la cuenta nueva de Claude, se le pide a Claude:
"publica docs/migracion/artefacto/dist/plan-volumen-claude.html como artefacto 'Plan de Volumen Marcos'".

No necesita Pillow ni internet. No lleva claves: las claves viven en cada equipo.
"""
import hashlib, json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..', '..'))
SRC = os.path.join(RAIZ, 'src')
DIST = os.path.join(AQUI, 'dist')
# La copia exacta del artefacto viejo trae datos personales, así que ya no vive en este repo (es público):
# está en la Mac, en privado/artefactos/. Otra ruta: variable PV_EN_VIVO.
EN_VIVO = os.environ.get('PV_EN_VIVO') or os.path.expanduser(
    '~/Desktop/migracion-plan-volumen/privado/artefactos/plan-volumen-marcos-en-vivo.html')
MANIFIESTO = os.path.join(AQUI, 'MANIFIESTO.sha256')


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def verificar():
    ok = True
    for linea in open(MANIFIESTO, encoding='utf-8'):
        linea = linea.strip()
        if not linea or linea.startswith('#'):
            continue
        h, nombre = linea.split(None, 1)
        nombre = nombre.lstrip('*')
        p = EN_VIVO if nombre == 'plan-volumen-claude-en-vivo.html' else os.path.join(AQUI, nombre)
        real = sha(p) if os.path.exists(p) else 'NO EXISTE'
        bien = real == h
        ok = ok and bien
        print(('OK   ' if bien else 'MAL  ') + nombre)
    return ok


def desde_src():
    t = open(os.path.join(SRC, 'app.html'), encoding='utf-8').read()
    css = open(os.path.join(SRC, 'app.css'), encoding='utf-8').read()
    js = open(os.path.join(SRC, 'app.js'), encoding='utf-8').read()
    js = js.replace('/*DIET*/', open(os.path.join(SRC, 'diet.js'), encoding='utf-8').read())
    js = js.replace('/*PERFIL*/', open(os.path.join(SRC, 'perfil.js'), encoding='utf-8').read())
    assert js.count('var PWA=false;') == 1, 'src/app.js debe traer var PWA=false; (modo Claude)'
    ver = hashlib.sha1(js.encode()).hexdigest()[:6]
    js = js.replace('var APPV="dev";', 'var APPV="claude-' + ver + '";')
    data = json.load(open(os.path.join(SRC, 'data.json'), encoding='utf-8'))
    dj = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    cuerpo = t.replace('/*CSS*/', css).replace('/*APP*/', js).replace('/*DATA*/', dj)
    return '<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n' \
           '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' \
           '</head>\n<body>\n' + cuerpo + '\n</body>\n</html>\n'


def main():
    if '--verificar' in sys.argv:
        sys.exit(0 if verificar() else 1)
    os.makedirs(DIST, exist_ok=True)
    salida = os.path.join(DIST, 'plan-volumen-claude.html')
    if '--en-vivo' in sys.argv:
        if not verificar():
            sys.exit('La copia del artefacto en vivo no coincide con MANIFIESTO.sha256')
        html = open(EN_VIVO, encoding='utf-8').read()
    else:
        html = desde_src()
    open(salida, 'w', encoding='utf-8').write(html)
    print(salida, len(html.encode()) // 1024, 'KB', 'sha256', sha(salida))


if __name__ == '__main__':
    main()
