"""Arma el cuerpo 3D de «Cómo hacerlo» (ex/cuerpo.json). Solo se corre si se quiere cambiar el cuerpo; no hace falta para armar la app.
Uso: python3 src/modelo/malla.py <carpeta data/mpfb2>   (necesita numpy, scipy y fast_simplification)
De dónde sale: malla base, formas y huesos de MakeHuman / MPFB2, licencia CC0 1.0 (dominio público: se puede usar, cambiar y publicar).
La carpeta viene dentro del paquete libre «anny» de PyPI: pip download anny --no-deps, y se descomprime el .whl.
Qué hace: hombre joven con músculo, junta 137 huesos en 28, suaviza los pies (maniquí: cara lisa, ojos sin pintar), cierra las manos
para que agarren barra o mancuerna, pinta short y tenis, marca los 21 músculos de MUSN y baja la malla a unos 13 mil puntos.
Cada punto lleva además hacia dónde corren las fibras de sus músculos (u = a lo ancho, v = a lo largo); con eso modelo.js dibuja el relieve."""
import sys,json,gzip,base64,os
import numpy as np
import scipy.sparse as sp
import fast_simplification
D=sys.argv[1].rstrip('/')+'/'
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../ex/cuerpo.json')
N_OBJ=25000  # triángulos que se quieren al final
AX_R=(.052,.092);AX_C=(.02,.12)  # m: a qué distancia deja de jalar el brazo y a qué altura bajo el hombro deja de jalar la clavícula
K_CARA=2.4   # la cabeza se simplifica como si fuera más grande: guarda más puntos y la cara no se deforma

# ---- malla base (OBJ: Y arriba, Z al frente, decímetros) ----
V=[];faces=[];g=None;HV={}
for l in open(D+'3dobjs/base.obj'):
    if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '):g=l.split()[1]
    elif l.startswith('f '):
        f=[int(x.split('/')[0])-1 for x in l.split()[1:]]
        if g in('body','helper-l-eye','helper-r-eye'):faces.append(f)
        elif g.startswith('joint-'):HV.setdefault(g,set()).update(f)
V=np.array(V)
def tgt(n,k):
    for l in gzip.open(D+'targets/macrodetails/'+n+'.target.gz','rt'):
        if l[0]=='#' or not l.strip():continue
        a=l.split();V[int(a[0])]+=k*np.array([float(x) for x in a[1:4]])
MU=.62  # 0 = músculo promedio, 1 = máximo
tgt('universal-male-young-maxmuscle-averageweight',MU);tgt('universal-male-young-averagemuscle-averageweight',1-MU)
for r in ('african','asian','caucasian'):tgt(r+'-male-young',1/3)
tgt('proportions/male-young-maxmuscle-averageweight-idealproportions',MU*.8);tgt('proportions/male-young-averagemuscle-averageweight-idealproportions',(1-MU)*.8)
ys=V[:13380,1];V*=1.76/(ys.max()-ys.min());V[:,1]-=V[:13380,1].min()

rig=json.load(open(D+'rigs/standard/rig.default.json'))
def jt(x):
    if x['strategy']=='CUBE':return V[sorted(HV[x['cube_name']])].mean(0)
    if x['strategy']=='VERTEX':return V[x['vertex_index']]
    return V[x['vertex_indices']].mean(0)
H={k:jt(b['head']) for k,b in rig.items()};T={k:jt(b['tail']) for k,b in rig.items()}
W=json.load(open(D+'rigs/standard/weights.default.json'))['weights']

BN=['pelvis','esp1','esp2','pecho','cuello','cabeza']+[b+s for s in 'LR' for b in ['clav','bra1','bra2','ant1','ant2','mano','mus1','mus2','pant','pie','dedo']]
def grupo(b):
    s=b[-1] if b[-2:] in('.L','.R') else '';n=b[:-2] if s else b
    if n in('root','pelvis','spine05'):return 'pelvis'
    if n=='spine04':return 'esp1'
    if n in('spine03','spine02'):return 'esp2'
    if n in('spine01','breast'):return 'pecho'
    if n.startswith('neck'):return 'cuello'
    if n in('clavicle','shoulder01'):return 'clav'+s
    if n=='upperarm01':return 'bra1'+s
    if n=='upperarm02':return 'bra2'+s
    if n=='lowerarm01':return 'ant1'+s
    if n=='lowerarm02':return 'ant2'+s
    if n=='wrist' or n.startswith('finger') or n.startswith('metacarpal'):return 'mano'+s
    if n=='upperleg01':return 'mus1'+s
    if n=='upperleg02':return 'mus2'+s
    if n.startswith('lowerleg'):return 'pant'+s
    if n=='foot':return 'pie'+s
    if n.startswith('toe'):return 'dedo'+s
    return 'cabeza'
NV=len(V);WM=np.zeros((NV,len(BN)));FW={}
for b,l in W.items():
    k=BN.index(grupo(b))
    for i,w in l:
        WM[i,k]+=w
    if b.startswith('finger') or b.startswith('metacarpal') or b.startswith('wrist'):FW[b]=l
tri=[]
for f in faces:
    tri.append([f[0],f[1],f[2]])
    if len(f)==4:tri.append([f[0],f[2],f[3]])
tri=np.array(tri);used=np.unique(tri);mp=-np.ones(NV,int);mp[used]=np.arange(len(used));tri=mp[tri];P=V[used];WM=WM[used]
WM/=WM.sum(1,keepdims=True)+1e-12
n=len(P)
def adj(n,tri):
    e=np.vstack([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n));A=((A+A.T)>0).astype(float).tocsr()
    return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def normales(P,tri):
    f=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]]);N=np.zeros_like(P)
    for i in range(3):np.add.at(N,tri[:,i],f)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
A=adj(n,tri)
b=lambda k:BN.index(k)
# ---- axila: el brazo y la clavícula jalan solo lo suyo. Los pesos de MakeHuman llegaban hasta media espalda y, al subir los brazos,
# los costados se estiraban como alas (24 dic 2026). Lo que se les quita se lo queda el pecho. ----
_s=lambda a,c,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1))
for s_,lado in (('L',1),('R',-1)):
    h,e=H['upperarm01.'+s_],H['lowerarm01.'+s_];d=e-h;L_=np.linalg.norm(d);d/=L_;t_=np.clip((P-h)@d,-.02,L_);r_=np.linalg.norm(P-h-t_[:,None]*d,axis=1)
    lej=_s(*AX_R,r_)*_s(-.015,.05,h[1]-P[:,1])          # lejos del hueso del brazo y debajo del hombro
    baj=_s(*AX_C,h[1]-P[:,1])*(P[:,0]*lado>0)  # debajo de la axila
    br=[b('bra1'+s_),b('bra2'+s_)];cl=b('clav'+s_);q0=(WM[:,br]*lej[:,None]).copy();q1=WM[:,cl]*np.maximum(baj,0)
    WM[:,br]-=q0;WM[:,cl]-=q1;WM[:,b('pecho')]+=q0.sum(1)+q1
zo=np.clip(1-np.abs(P[:,1]-H['upperarm01.L'][1]+.07)/.16,0,1)*np.clip((.30-np.abs(P[:,0]))/.06,0,1)*np.clip((np.abs(P[:,0])-.09)/.04,0,1)
for _ in range(4):WM=WM+(zo*.7)[:,None]*(A@WM-WM)
# ---- pies de tenis: suavizar ----
def suave(m,k):
    global P
    m=m[:,None]
    for _ in range(k):P=P+m*.6*(A@P-P)
# la cara no se suaviza: con la malla suavizada los ojos y la boca se abrían y se veía deforme (23 dic 2026)
yt=.105
pie=np.clip((yt+.02-P[:,1])/.03,0,1);suave(pie,70);P=P+normales(P,tri)*(pie*.007)[:,None];P[:,1]=np.where(P[:,1]<.006,0,P[:,1])
# short: pelvis y medio muslo, un poco separado de la piel
cad=H['upperleg01.L'][1];rod=H['lowerleg01.L'][1];ylo=rod+(cad-rod)*.42;yhi=cad+.105
fr=np.abs(P[:,0])<.36
manos=WM[:,[b('manoL'),b('manoR'),b('ant1L'),b('ant1R'),b('ant2L'),b('ant2R')]].sum(1)
short=((P[:,1]>ylo)&(P[:,1]<yhi)&(manos<.2)).astype(float)
s2=short*np.clip((cad+.03-P[:,1])/.03,0,1)*np.clip((P[:,1]-ylo)/.05,0,1)*np.clip((.09-np.abs(P[:,0]))/.03,0,1);suave(s2,40)
P=P+normales(P,tri)*(short*.006)[:,None]

# ---- mano cerrada (agarre): doblar cada falange ----
def rot(ax,a):
    ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
G=P.copy();AG={}
for s in 'LR':
    mc2,mc5,wr=H['finger2-1.'+s],H['finger5-1.'+s],H['wrist.'+s]
    lar=(H['finger3-1.'+s]-wr);lar/=np.linalg.norm(lar)
    eje=mc2-mc5;eje-=lar*(eje@lar);eje/=np.linalg.norm(eje)   # meñique -> índice
    pal=np.cross(eje,lar)  # normal de la palma; se orienta hacia donde ya se doblan los dedos en reposo
    curva=(T['finger3-3.'+s]-H['finger3-1.'+s]);
    if pal@(curva/np.linalg.norm(curva)-lar)<0:pal=-pal
    X={};ang={1:68,2:88,3:52}
    ax=np.cross(lar,pal)
    for d in (2,3,4,5):
        M=np.eye(4)
        for j in (1,2,3):
            h=H['finger%d-%d.%s'%(d,j,s)];R=np.eye(4);R[:3,:3]=rot(ax,np.radians(ang[j]));R[:3,3]=h-R[:3,:3]@h;M=M@R;X['finger%d-%d.%s'%(d,j,s)]=M.copy()
    # pulgar: cruza por delante de los dedos
    M=np.eye(4)
    for j,(a1,a2) in {1:(22,28),2:(34,0),3:(40,0)}.items():
        h=H['finger1-%d.%s'%(j,s)];t=T['finger1-%d.%s'%(j,s)]-h;t/=np.linalg.norm(t)
        meta=-eje*.75+pal*.25+lar*.25;q=np.cross(t,meta);R=np.eye(4);R[:3,:3]=rot(q,np.radians(a1))@rot(lar*(1 if pal@np.cross(lar,eje)>0 else -1),np.radians(a2));R[:3,3]=h-R[:3,:3]@h;M=M@R;X['finger1-%d.%s'%(j,s)]=M.copy()
    acc=np.zeros((NV,3));ws=np.zeros(NV);P0=np.zeros((NV,3));P0[used]=P
    for bn,l in FW.items():
        if bn[-1]!=s:continue
        M=X.get(bn,np.eye(4));idx=np.array([i for i,_ in l]);w=np.array([x for _,x in l])
        acc[idx]+=w[:,None]*(P0[idx]@M[:3,:3].T+M[:3,3]);ws[idx]+=w
    m=mp[np.where(ws>0)[0]];ok=m>=0;src=np.where(ws>0)[0][ok];m=m[ok]
    q=np.minimum(ws[src],1)[:,None];G[m]=P[m]*(1-q)+acc[src]/ws[src][:,None]*q
    # centro del agarre: enfrente de los nudillos, del lado de la palma
    cen=(H['finger2-1.'+s]+H['finger3-1.'+s]+H['finger4-1.'+s]+H['finger5-1.'+s])/4+pal*.030+lar*.006
    AG[s]={'c':cen,'e':eje,'l':lar,'p':pal}

# ---- músculos (claves de MUSN) ----
N=normales(P,tri);ax=np.abs(P[:,0]);y=P[:,1];z=P[:,2]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a+1e-9),0,1))
def poly(pts,e=.012):  # dentro de un polígono (|x|, y) con borde suave
    pts=np.array(pts,float);q=np.stack([ax,y],1);ins=np.zeros(n,bool);d=np.full(n,9.)
    for i in range(len(pts)):
        a,c=pts[i],pts[(i+1)%len(pts)];t=np.clip(((q-a)@(c-a))/((c-a)@(c-a)),0,1);d=np.minimum(d,np.linalg.norm(q-a-t[:,None]*(c-a),axis=1))
        cr=((a[1]>q[:,1])!=(c[1]>q[:,1]))&(q[:,0]<(c[0]-a[0])*(q[:,1]-a[1])/(c[1]-a[1]+1e-12)+a[0]);ins^=cr
    return ss(-e,e,np.where(ins,d,-d))
fr=ss(-.15,.25,N[:,2]);bk=ss(-.15,.25,-N[:,2])
arm=WM[:,[b(k+s) for s in 'LR' for k in('bra1','bra2','ant1','ant2','mano')]].sum(1);tor=1-arm
Pm=P.copy();Pm[:,0]=ax   # todo del lado izquierdo
def miembro(h,t,ref,seg):
    d=t-h;L=np.linalg.norm(d);d/=L;r=ref-d*(ref@d);r/=np.linalg.norm(r);u=np.cross(d,r);q=Pm-h;tt=q@d/L;return tt,np.degrees(np.arctan2(q@u,q@r))
def sector(tt,an,t0,t1,c,w,et=.07,ea=16):
    da=np.abs((an-c+180)%360-180);return ss(t0-et,t0+et,tt)*(1-ss(t1-et,t1+et,tt))*(1-ss(w-ea,w+ea,da))
hus=lambda t,a,b,p0,p1:p0+(1-p0)*np.sin(np.pi*np.clip((t-a)/(b-a),0,1)**p1)   # ancho de huso: delgado en las puntas
sh,el,wr=H['upperarm01.L'],H['lowerarm01.L'],H['wrist.L'];hp,kn,an=H['upperleg01.L'],H['lowerleg01.L'],H['foot.L']
bis=np.cross(el-sh,wr-el);bis/=np.linalg.norm(bis);fw=np.cross(bis,el-sh)  # hacia donde dobla el codo = cara del bíceps
if fw@(wr-el)<0:fw=-fw
fw/=np.linalg.norm(fw)
tb,ab=miembro(sh,el,fw,0);tf,af=miembro(el,wr,fw,0);tm,am=miembro(hp,kn,np.array([0,0,1.]),0);tp,ap=miembro(kn,an,np.array([0,0,1.]),0)
def signo(tt,an,v,cen):  # +1 si el ángulo positivo mira hacia v
    m=(tt>.3)&(tt<.7)&(np.abs(an-90)<25);return 1 if (Pm[m].mean(0)-cen)@v>0 else -1
gmm=lambda a,c:(a-c+180)%360-180
sb=signo(tb,ab,np.array([1.,1,0]),(sh+el)/2);sf=signo(tf,af,np.array([1.,1,0]),(el+wr)/2);sm=signo(tm,am,np.array([1.,0,0]),(hp+kn)/2);spp=signo(tp,ap,np.array([1.,0,0]),(kn+an)/2)
ab,af,am,ap=ab*sb,af*sf,am*sm,ap*spp   # positivo = hacia afuera
aU=ss(.25,.6,WM[:,[b('bra1L'),b('bra1R'),b('bra2L'),b('bra2R'),b('clavL'),b('clavR')]].sum(1));aF=WM[:,[b(k+s) for s in 'LR' for k in('ant1','ant2')]].sum(1)
lg=ss(.3,.7,WM[:,[b(k+s) for s in 'LR' for k in('mus1','mus2')]].sum(1));sn=ss(.4,.7,WM[:,[b('pantL'),b('pantR')]].sum(1))
S=H['clavicle.L'][1]          # altura de la clavícula
shy=sh[1];shx=sh[0];nk=H['neck01'][1]
pub=cad-.03;ribs=S-.24;omb=cad+.13
M={}
M['pecS']=poly([(.012,S-.015),(shx-.03,S+.01),(shx+.0,S-.045),(.012,S-.085)])*fr*tor
M['pec']=poly([(.012,S-.03),(shx-.02,S-.01),(shx+.005,S-.075),(shx-.035,S-.15),(.10,S-.185),(.012,S-.165)])*fr*ss(.2,.6,tor+.15)
de=lambda c,w:sector(tb,ab,-.45,.42,c,w,et=.1,ea=12)*aU*ss(shy-.2,shy-.12,y)
M['dA']=de(25,38)*ss(-.1,.15,N[:,2]);M['dL']=de(88,34);M['dP']=de(152,36)*ss(-.1,.15,-N[:,2])
M['bic']=sector(tb,ab,.24,.90,-8,56*hus(tb,.16,1.06,.22,1.15),ea=11)*(1-ss(.5,.8,aF));M['brq']=np.maximum(sector(tb,ab,.55,1.0,62,20)*(1-ss(.6,.9,aF)),sector(tf,af,-.05,.45,55,24))
M['tri']=sector(tb,ab,.16,.97,180,76*hus(tb,.0,1.12,.35,.85),ea=11)*ss(.2,.5,arm);M['ant']=sector(tf,af,.03,.80,0,200,et=.1)*ss(.3,.7,aF)
M['abs']=poly([(0,pub+.02),(.045,pub+.05),(.075,omb),(.075,ribs+.045),(0,ribs+.065)])*fr*tor*(1-ss(.0,.02,np.zeros(n)))
M['obl']=poly([(.085,ribs+.02),(.20,ribs+.03),(.20,cad+.07),(.12,cad+.05),(.085,omb)])*tor*ss(-.75,-.35,N[:,2])*(1-lg)
M['abs']*=ss(yhi-.004,yhi+.022,y);M['obl']*=ss(yhi-.004,yhi+.022,y)
M['trp']=np.maximum(poly([(0,nk+.07),(.055,nk+.05),(shx-.01,S+.05),(shx-.02,S-.0),(.06,S-.06),(0,S-.21)])*bk,poly([(.035,nk+.03),(shx-.05,S+.045),(shx-.05,S+.018),(.05,S+.025)])*.9*(1-bk)*ss(.1,.5,N[:,1]))*tor
M['rom']=poly([(.005,S-.02),(.105,S-.03),(.115,S-.15),(.005,S-.18)])*bk*tor
M['lat']=poly([(.02,S-.19),(.115,S-.155),(shx-.01,S-.10),(shx+.02,S-.17),(.155,ribs-.02),(.05,cad+.10),(.02,cad+.13)])*ss(-.35,.1,-N[:,2])*ss(.2,.6,tor+.1)
M['lum']=poly([(0,S-.24),(.055,S-.26),(.075,cad+.07),(0,cad+.045)])*bk*tor
M['glu']=poly([(.0,cad+.02),(.05,cad+.075),(.15,cad+.06),(.21,cad-.01),(.18,cad-.095),(.02,cad-.095)],.016)*ss(-.35,.05,-N[:,2])
M['cua']=sector(tm,am,.13,.96+.05*np.cos(np.radians(am+50)),10,72*hus(tm,-.25,1.12,.30,.95),ea=11)*lg;M['adu']=sector(tm,am,.05,.62,-100,34)*ss(.2,.6,lg);M['isq']=sector(tm,am,.22,1.0,180,64*hus(tm,-.05,1.2,.35,.9),ea=11)*lg
M['gem']=sector(tp,ap,.0,np.where(gmm(ap,150)<0,.47,.53),180,86*hus(tp,-.22,.62,.25,.95),ea=11)*sn;M['sol']=np.maximum(sector(tp,ap,.40,.86,180,92*hus(tp,.0,1.05,.25,.7),ea=11),sector(tp,ap,.25,.62,108,20)*.8)*sn
M['lum']*=ss(yhi-.004,yhi+.022,y)
MK=['pecS','pec','dA','dL','dP','bic','brq','ant','abs','obl','cua','adu','trp','lat','rom','tri','lum','glu','isq','gem','sol']
MM=np.stack([M[k] for k in MK],1)
for _ in range(3):MM=.5*MM+.5*(A@MM)
# fibras: por músculo, u cruza las fibras (en cada entero hay un surco entre dos partes del músculo) y v las recorre (en cada entero, un tendón);
# FK = cuántas fibras se dibujan por unidad de u
aba=lambda c:(ab-c+180)%360-180;gm=lambda a,c:(a-c+180)%360-180
fan=lambda ox,oy:np.degrees(np.arctan2(y-oy,ax-ox));cl=lambda v:np.clip(v,.04,.96)
pI=(shx+.045,S-.10);fp=(np.degrees(np.arctan2(y-pI[1],pI[0]-ax)));rp=np.hypot(ax-pI[0],y-pI[1])
la=(shx+.02,S-.085);fl=np.degrees(np.arctan2(la[1]-y,la[0]-ax));tr0=(shx-.005,S+.01);ft=np.degrees(np.arctan2(y-tr0[1],tr0[0]-ax))
vb=cl((tb-.22)/.74);vm=cl((tm-.10)/.88)
FI={'pecS':(.5+(fp-30)/70,cl(1-rp/.26),20),'pec':(.5+(fp+18)/95,cl(1-rp/.26),26),
 'dA':(.5+gm(ab,25)/80,cl((tb+.35)/.85),9),'dL':(.5+gm(ab,88)/72,cl((tb+.35)/.85),9),'dP':(.5+gm(ab,152)/80,cl((tb+.35)/.85),9),
 'bic':(1+gm(ab,-8)/54,cl((tb-.20)/.74),11),'brq':(.5+gm(ab,62)/60,cl((tb-.45)/.60),7),'tri':(1+gm(ab,180)/72,cl((tb-.08)/.88),12),
 'ant':(np.abs(gm(af,0))/45,cl((tf+.05)/.85),5),'abs':(ax/.078,(y-(omb-.052))/.062,8),'obl':(3+(ax*.62-y*.78+S*.78-.12)/.042,np.full(n,.5),4),
 'cua':(1.5+gm(am,12)/46,vm,8),'adu':(1+gm(am,-100)/34,vm,6),'isq':(1+gm(am,180)/56,vm,8),'gem':(1+gm(ap,180)/72,cl(tp/.52),9),'sol':(.5+gm(ap,150)/110,cl((tp-.2)/.62),10),
 'trp':(2+ft/62,cl(np.hypot(ax-tr0[0],y-tr0[1])/.24),10),'rom':(.5+(y-S+.10-ax*.55)/.16,cl(ax/.12),14),'lat':(.5+(fl-52)/100,cl(np.hypot(ax-la[0],y-la[1])/.36),20),
 'lum':(ax/.062,np.full(n,.5),7),'glu':(.5+(y-cad+.02-ax*.75+.08)/.24,cl(ax/.21),20)}
UU=np.stack([FI[k][0] for k in MK],1);VV=np.stack([FI[k][1] for k in MK],1)
# ropa: distancia a la orilla (128 = orilla, más = adentro), así el borde sale parejo aunque la malla sea gruesa
orilla=lambda d:np.clip(128+d/.05*127,0,255)
tono=np.stack([orilla(np.where(manos<.2,np.minimum(P[:,1]-ylo,yhi-P[:,1]),-1)),orilla(np.where(manos<.2,yt-P[:,1],-1))],1)

# ---- simplificar: se conservan los datos del punto original más cercano ----
import scipy.spatial as ssp
cy=H['head'][1]-.03
def simp(tr):
    # estira la cabeza (y lo de arriba del cuello), simplifica y la regresa a su tamaño
    t=P[:,1]>cy;c=np.array([0,cy,.03]);E=P.copy();E[t]=c+(P[t]-c)*(1+(K_CARA-1)*np.clip((P[t,1:2]-cy)/.05,0,1))
    r=1-N_OBJ/len(tr);p,f=fast_simplification.simplify(E.astype(np.float32),tr.astype(np.int32),r,agg=3);p=p.astype(float)
    # regreso: se busca la altura original que da la estirada (creciente, se invierte con tabla)
    h=np.linspace(0,.6,60001);g=h*(1+(K_CARA-1)*np.clip(h/.05,0,1));u=p[:,1]>cy;h0=np.interp(p[u,1]-cy,g,h);e=1+(K_CARA-1)*np.clip(h0/.05,0,1);p[u]=c+(p[u]-c)/e[:,None];return p,f
Q,F=simp(tri);print('puntos',len(Q),'triángulos',len(F))
k=ssp.cKDTree(P);dd,ii=k.query(Q,3);w=1/(dd+1e-5);w/=w.sum(1,keepdims=True)
mix=lambda X:(X[ii]*(w[...,None] if X.ndim>1 else w)).sum(1)
QG=Q+mix(G-P);QW=mix(WM);QM=mix(MM);QU=UU[ii[:,0]];QV=VV[ii[:,0]];QT=np.round(mix(tono)).astype(int)
# orden de puntos: por triángulos (mejor compresión)
o=np.argsort(-QW[:,[b('manoL'),b('manoR')]].sum(1),kind='stable');inv=np.empty(len(o),int);inv[o]=np.arange(len(o));Q,QG,QW,QM,QT,QU,QV=Q[o],QG[o],QW[o],QM[o],QT[o],QU[o],QV[o];F=inv[F]
nh=int((np.linalg.norm(QG-Q,axis=1)>2e-4).nonzero()[0].max())+1
top=np.argsort(-QW,1)[:,:4];tw=np.take_along_axis(QW,top,1);tw/=tw.sum(1,keepdims=True);tw=np.round(tw*255).astype(int);tw[:,0]+=255-tw.sum(1)
mt=np.argsort(-QM,1)[:,:2];mw=np.round(np.take_along_axis(QM,mt,1)*255).clip(0,255).astype(int)
fu=np.round(np.take_along_axis(QU,mt,1)*2000).clip(-32000,32000).astype(int);fv=np.round(np.take_along_axis(QV,mt,1)*2000).clip(-32000,32000).astype(int)
b64=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode()
Z=10000.
J={}
def pj(k,h):J[k]=[round(float(x),4) for x in h]
pj('pelvis',(H['upperleg01.L']+H['upperleg01.R'])/2);pj('esp1',H['spine04']);pj('esp2',H['spine03']);pj('pecho',H['spine01']);pj('cuello',H['neck01']);pj('cabeza',H['head'])
for s in 'LR':
    for k_,h in dict(clav='clavicle',bra1='upperarm01',bra2='upperarm02',ant1='lowerarm01',ant2='lowerarm02',mano='wrist',mus1='upperleg01',mus2='upperleg02',pant='lowerleg01',pie='foot',dedo='toe3-1').items():pj(k_+s,H[h+'.'+s])
res={'fuente':'MakeHuman / MPFB2, CC0 1.0 (dominio público)','n':len(Q),'huesos':BN,'j':J,'mus':MK,'nh':nh,
 'ag':{s:{q:[round(float(x),4) for x in v] for q,v in AG[s].items()} for s in 'LR'},
 'p':b64(np.round(Q*Z),'<i2'),'g':b64(np.round(QG[:nh]*Z),'<i2'),'t':b64(F,'<u2'),'b':b64(top,'u1'),'w':b64(tw,'u1'),'m':b64(mt,'u1'),'mw':b64(mw,'u1'),'c':b64(QT,'u1'),'fu':b64(fu,'<i2'),'fv':b64(fv,'<i2'),'fk':[FI[k][2] for k in MK]}
s=json.dumps(res,ensure_ascii=False,separators=(',',':'));open(OUT,'w').write(s)
print(len(s)//1024,'KB,',len(gzip.compress(s.encode()))//1024,'KB comprimido; mano',nh,{k:v for k,v in J.items() if k[-1]!='R'},AG['L'])
