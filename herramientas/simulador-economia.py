# Olivar: la campaña · Simulador de la economía.
# Simula a un jugador que compra en cada momento lo que más le hace ganar por euro y mide cuánto tarda
# en llegar a cada desbloqueo. Uso:  python3 herramientas/simulador-economia.py herramientas/parametros-economia.json [-v]
# Nota: modela la economía previa a la almazara con tolva (el aceite aún cuenta como «precio ×2»).
import math, json, sys
# ---------------- parámetros (se sobreescriben desde un JSON) ----------------
P=dict(
 price0=1.0,
 zones={'abuelo':(1,0,40,22),'ladera':(2,300,50,55),'vega':(4,2500,78,55),'cerro':(9,20000,35,55),'llanos':(20,120000,110,60)}, # kg, coste, nº olivos, distancia a báscula
 var={'abuelo':dict(hits=8,regen=.02,olMul=1,gold=0),'ladera':dict(hits=8,regen=.04,olMul=1,gold=0),'vega':dict(hits=6,regen=.03,olMul=2,gold=0),'cerro':dict(hits=16,regen=.012,olMul=1.5,gold=.02),'llanos':dict(hits=10,regen=.025,olMul=1,gold=0,drop=.05)},
 olivesPerHitCap=6,           # capacidad del olivo = hits*6*olMul aceitunas (modelo nuevo)
 tools={'rastrillo':(20,0),'vara':(60,0),'peine':(1500,600),'aspiradora':(5000,2500)},
 lv={ # base, crecimiento, max
  'guantes':(8,1.8,6),'rastrillo':(30,1.9,8),'vara':(40,1.7,40),'bateria':(900,1.9,6),'motor':(3000,1.9,6),
  'capazo':(25,1.8,40),'botas':(30,1.9,8),'mantas':(60,1.3,80),'jornalero':(150,1.4,40),'barredora':(4000,1.6,6),'cosechadora':(50000,1.7,4)},
 ups={'coop':400,'bici':800,'migas':3000,'remolque':6000,'almazara':15000,'dop':80000,'capataz':10000,'tractor':2500,'vibrador':6000,'paraguas':15000,
      'z_poda':200,'z_abono':1200,'z_muros':1500,'z_mesa':5000,'z_goteo':8000,'z_seto':20000,'z_senda':40000,'z_lince':60000,'z_barre':250000,'z_lluvia':300000},
 jornKg=1.5, mantaRate=.12, sweeperOl=1.0, manoCD=.35, guantesK=.88, colPie=(4,.03), colRas=(1.2,.01), colAsp=(.6,.005), natDrop=.6, combT0=.35, combStep=.04, combMul=1.5, vibMul=5, jornScale=1,
)
if len(sys.argv)>1 and sys.argv[1].endswith('.json'):
    over=json.load(open(sys.argv[1]))
    for k,v in over.items():
        if isinstance(v,dict) and isinstance(P.get(k),dict):
            for kk,vv in v.items():
                P[k][kk]=tuple(vv) if isinstance(vv,list) else (dict(P[k][kk],**vv) if isinstance(vv,dict) else vv)
        else: P[k]=v
Z=P['zones'];V=P['var']
ZORD=['abuelo','ladera','vega','cerro','llanos']
ZUP_ZONE={'z_poda':'abuelo','z_abono':'abuelo','z_muros':'ladera','z_mesa':'ladera','z_goteo':'vega','z_seto':'vega','z_senda':'cerro','z_lince':'cerro','z_barre':'llanos','z_lluvia':'llanos'}

def kgOf(st,z): return Z[z][0]*(2 if z=='ladera' and 'z_mesa' in st['ups'] else 1)
def price(st):
    u=st['ups'];return P['price0']*(1.5 if 'coop' in u else 1)*(2 if 'almazara' in u else 1)*(2 if 'dop' in u else 1)
def regen(st,z):
    u=st['ups'];r=V[z]['regen']
    if (z=='abuelo' and 'z_abono' in u) or (z=='ladera' and 'z_muros' in u) or (z=='vega' and 'z_goteo' in u): r*=2
    return r
def olMul(st,z): return V[z]['olMul']*(1.5 if z=='abuelo' and 'z_poda' in st['ups'] else 1)
def L(st,k): return st['lv'].get(k,0)
def hitN(l): return 3+2*l

def active(st,z):
    """kg/s de cosecha activa del jugador en la zona z (incluye viajes a la báscula)."""
    u=st['ups'];T=st['tools'];v=V[z];kz=kgOf(st,z)
    ocap=v['hits']*P['olivesPerHitCap']*olMul(st,z)
    gold=1+19*v.get('gold',0)*(3 if 'z_lince' in u else 1)
    tractor='tractor' in u
    sp=(6+.8*L(st,'botas'))*(1.5 if 'bici' in u else 1)
    if z=='cerro' and 'z_senda' in u: sp*=2
    best=0
    opts=[]
    # extracción (aceitunas/s) y tiempo de recogida del suelo por olivo
    g=L(st,'guantes'); opts.append(('mano',1/(P['manoCD']*P['guantesK']**g),(0,0)))
    collect = (P['colAsp'] if 'aspiradora' in T else (P['colRas'] if 'rastrillo' in T else P['colPie']))
    if z=='llanos' and 'z_barre' in u: collect=(collect[0]*.4,collect[1]*.4)
    collect_per_ol=collect
    if 'vara' in T: opts.append(('vara',hitN(L(st,'vara'))*olMul(st,z)/.38,collect_per_ol))
    if 'peine' in T:
        ct=max(.12,P['combT0']-P['combStep']*L(st,'bateria'));opts.append(('peine',hitN(L(st,'vara'))*P['combMul']*olMul(st,z)/ct,collect_per_ol))
    if tractor and 'vibrador' in u:
        opts.append(('vibrador',hitN(L(st,'vara'))*olMul(st,z)*P['vibMul']/.45,(0,0) if 'paraguas' in u else collect_per_ol))
    walk=3.0 if not tractor else 2.0
    for name,ext,col in opts:
        t_tree=ocap/ext+col[0]+ocap*col[1]+walk
        rate=ocap/t_tree               # aceitunas/s
        cap_ceiling=Z[z][2]*ocap*regen(st,z)*.8
        rate=min(rate,cap_ceiling)
        nat=P['natDrop']*(1.3 if 'aspiradora' in T else (.8 if 'rastrillo' in T else .3))
        kgps=(rate+nat)*kz*gold
        C=20*1.5**L(st,'capazo')*(3 if 'remolque' in u else 1)*(2 if tractor and name=='vibrador' or tractor else 1)
        vv=max(12,sp*1.6) if tractor else sp
        trip=2*Z[z][3]/vv+2
        eff=C/(C/kgps+trip)
        if eff>best:best=eff
    return best

def passive(st):
    u=st['ups'];zs=st['zones'];best=max(kgOf(st,z) for z in zs)
    jm=(2 if 'migas' in u else 1)*(1.5 if 'capataz' in u else 1)
    k=L(st,'jornalero')*P['jornKg']*(best**P['jornScale'])*jm
    # mantas: repartidas por zonas abiertas, recogidas al 50 %
    avgk=sum(kgOf(st,z)*Z[z][2] for z in zs)/sum(Z[z][2] for z in zs)
    k+=L(st,'mantas')*P['mantaRate']*avgk*.5
    k+=L(st,'barredora')*P['sweeperOl']*avgk
    # caída sola en los llanos (lo recogen barredoras/jugador al 40 %)
    if 'llanos' in zs: k+=Z['llanos'][2]*V['llanos']['drop']*(2 if 'z_lluvia' in u else 1)*kgOf(st,'llanos')*.4
    if L(st,'cosechadora') and ('vega' in zs):
        z='llanos' if 'llanos' in zs else 'vega';ocap=V[z]['hits']*P['olivesPerHitCap']*olMul(st,z)
        per=ocap*kgOf(st,z)/7.0*L(st,'cosechadora')
        ceil=Z[z][2]*ocap*regen(st,z)*kgOf(st,z)*.5
        k+=min(per,ceil)
    return k

def income(st):
    a=max(active(st,z) for z in st['zones'])
    return (a+passive(st))*price(st)

def options(st):
    o=[];u=st['ups'];T=st['tools']
    for t,(c,req) in P['tools'].items():
        order=['mano','rastrillo','vara','peine','aspiradora'];prev=order[order.index(t)-1]
        if t not in T and prev in T and st['earned']>=req:o.append(('tool',t,c))
    for k,(b,g,mx) in P['lv'].items():
        l=L(st,k)
        if l>=mx:continue
        need={'guantes':'mano','rastrillo':'rastrillo','vara':'vara','bateria':'peine','motor':'aspiradora'}.get(k)
        if need and need not in T:continue
        if k=='barredora' and st['earned']<2000:continue
        if k=='cosechadora' and 'vega' not in st['zones']:continue
        o.append(('lv',k,math.ceil(b*g**l)))
    reqs={'coop':st['earned']>=100,'bici':L(st,'botas')>=2,'migas':L(st,'jornalero')>=3,'remolque':L(st,'capazo')>=4,'almazara':'vega' in st['zones'],
          'dop':'almazara' in u,'capataz':L(st,'jornalero')>=6,'tractor':st['earned']>=800,'vibrador':'tractor' in u,'paraguas':'vibrador' in u}
    for k,c in P['ups'].items():
        if k in u:continue
        if k in ZUP_ZONE:
            if ZUP_ZONE[k] not in st['zones']:continue
        elif not reqs[k]:continue
        o.append(('up',k,c))
    for z in ZORD[1:]:
        if z not in st['zones']:o.append(('zone',z,Z[z][1]))
    return o

def apply(st,kind,k):
    s={'tools':set(st['tools']),'lv':dict(st['lv']),'ups':set(st['ups']),'zones':list(st['zones']),'earned':st['earned']}
    if kind=='tool':s['tools'].add(k)
    elif kind=='lv':s['lv'][k]=s['lv'].get(k,0)+1
    elif kind=='up':s['ups'].add(k)
    else:s['zones'].append(k)
    return s

def run(limit=6*3600,verbose=False):
    st={'tools':{'mano'},'lv':{},'ups':set(),'zones':['abuelo'],'earned':0}
    t=0;eur=0;log=[];firsts={}
    while t<limit:
        inc=income(st)
        best=None
        for kind,k,c in options(st):
            d=income(apply(st,kind,k))-inc
            wait=max(0,(c-eur)/inc)
            # valor: ganancia por coste, penalizando esperas muy largas
            score=(d/c)/(1+wait/600)
            if best is None or score>best[0]:best=(score,kind,k,c,wait)
        if not best:break
        _,kind,k,c,wait=best
        t+=wait;eur+=inc*wait-c;st['earned']+=inc*wait;eur=max(eur,0)
        st=apply(st,kind,k)
        key=(kind,k)
        if key not in firsts:firsts[key]=t
        log.append((t,kind,k,c,income(st)))
    return firsts,log,st

if __name__=='__main__':
    firsts,log,st=run()
    show=[('tool','rastrillo'),('tool','vara'),('up','coop'),('lv','jornalero'),('zone','ladera'),('up','tractor'),('tool','peine'),('zone','vega'),('up','vibrador'),('tool','aspiradora'),('lv','barredora'),('up','almazara'),('zone','cerro'),('lv','cosechadora'),('up','dop'),('zone','llanos'),('up','z_lluvia')]
    import sys as _s
    if '-v' in _s.argv:
        for t,k,n,c,i in log[:60]:print(f"{t/60:6.1f} {k:5s} {n:12s} {c:9d} -> {i:9.2f} €/s")
    for key in show:
        t=firsts.get(key);print(f"{key[1]:12s} {('%6.1f min'%(t/60)) if t is not None else '   nunca'}")
    allone=max(t for (k,n),t in firsts.items() if k in('up','zone','tool'));print('todo comprado (mejoras únicas, zonas, herramientas):',round(allone/60),'min')
    print('compras',len(log),'ingreso final €/s',round(log[-1][4]),'t final',round(log[-1][0]/60),'min')
