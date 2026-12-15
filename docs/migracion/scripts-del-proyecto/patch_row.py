import base64
import io
import json
import shutil

from PIL import Image

BASE = '/tmp/claude-0/-home-claude/f21f01cb-21d7-5bc4-bad4-13bd34538978/scratchpad/'
DL = BASE + 'dl-row/'

shutil.copy(BASE + 'app/data.json', BASE + 'app/data.v23.json')
d = json.load(open(BASE + 'app/data.json', encoding='utf-8'))


def uri(p):
    # same pipeline as the other exercise pictures (inject.py)
    im = Image.open(p).convert('RGB')
    im.thumbnail((360, 360))
    b = io.BytesIO()
    im.save(b, 'JPEG', quality=68, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


vie = d['days']['vie']['ex']
hits = [e for e in vie if e['n'] == 'Remo con barra o remo en máquina']
assert len(hits) == 1, hits
e = hits[0]
assert e['img'] == [60, 61], e['img']

# slots 60/61 are used only by this exercise
users = [x['n'] for day in d['days'].values() for x in day['ex'] if 60 in x.get('img', []) or 61 in x.get('img', [])]
assert users == ['Remo con barra o remo en máquina'], users

d['img'][60] = uri(DL + 'One-Arm_Dumbbell_Row_0.jpg')
d['img'][61] = uri(DL + 'One-Arm_Dumbbell_Row_1.jpg')

e['n'] = 'Remo con mancuerna a una mano, apoyado en banco'
e['sr'] = '3 × 8–12'
e['rest'] = '90 s'
e['note'] = ('Mano en el banco y espalda plana; apoya también la rodilla del mismo lado, '
             'o deja los dos pies en el piso si te molesta. Jala el codo hacia la cadera sin girar el torso. '
             'Anota el peso de una mancuerna y las reps de cada brazo.')

json.dump(d, open(BASE + 'app/data.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('ok', len(d['img'][60]), len(d['img'][61]))
