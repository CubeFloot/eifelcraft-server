#!/usr/bin/env python3
"""Baut die Labyrinth-Bausteine (16er Raster) und Arenen fuer alle Ringe.
Ergebnis: Vorlagen im Datenpaket + kubejs/server_scripts/schattenlabyrinth_daten.js
Raster: Boden-Oberkante y=3 (Fuesse y=4), Durchgang x/z 6..9, y 4..8. Oeffnungen: N=1 O=2 S=4 W=8, N = -z."""
import os,sys,json,math,random,zlib
import numpy as np, nbtlib
from nbtlib import tag as T
from paletten import RINGE,GEGNER
HIER=os.path.dirname(os.path.abspath(__file__));WURZEL=os.path.join(HIER,'..','..')
DP=os.path.join(WURZEL,'server/world/datapacks/eifelcraft_schattenwelt/data/eifelcraft')
F=4  # Fusshoehe
AIR='air'

class Bau:
    def __init__(s,ring,sx=16,sy=16,sz=16,seed=0):
        s.r=ring;s.p=RINGE[ring];s.s=(sx,sy,sz);s.b={};s.nbt={};s.mark=[]
        s.rng=random.Random(zlib.crc32(f'{ring}/{seed}'.encode()));s.off=(s.rng.random()*99,s.rng.random()*99,s.rng.random()*99)
    def drin(s,x,y,z): return 0<=x<s.s[0] and 0<=y<s.s[1] and 0<=z<s.s[2]
    def rausch(s,x,y,z):
        a=math.sin((x+s.off[0])*.55+math.sin((z+s.off[1])*.4)*1.3)+math.sin((y+s.off[2])*.6+(x+z)*.23)+math.sin((z+s.off[1])*.5+1.7*math.sin((y+s.off[0])*.35))
        return (a/3+1)/2
    def mat(s,liste,x,y,z):
        # grossflaechiges Rauschen plus etwas Zufall: Flecken statt Konfetti
        w=sum(g for _,g in liste);t=(s.rausch(x,y,z)*.62+s.rng.random()*.38)*w*.999
        for n,g in liste:
            t-=g
            if t<0: return n
        return liste[-1][0]
    def setz(s,x,y,z,b):
        if not s.drin(x,y,z): return
        if b is None: s.b.pop((x,y,z),None);return
        if b in('wand','sockel','boden','weg','decke'): b=s.mat(s.p[b],x,y,z)
        elif b=='saeule': b=s.p['saeule'];b+=achse(b,'y')
        elif b in s.p and isinstance(s.p[b],str) and b in('zier','lichtblock','akzent','gefahr'): b=s.p[b]
        s.b[(x,y,z)]=b;s.nbt.pop((x,y,z),None)
    def box(s,x1,y1,z1,x2,y2,z2,b):
        for x in range(min(x1,x2),max(x1,x2)+1):
            for y in range(min(y1,y2),max(y1,y2)+1):
                for z in range(min(z1,z2),max(z1,z2)+1): s.setz(x,y,z,b)
    def ist(s,x,y,z): return s.b.get((x,y,z),AIR if s.drin(x,y,z) else 'wand')
    def luft(s,x,y,z): return s.ist(x,y,z)==AIR
    def treppe(s,x,y,z,blick,oben=False): s.setz(x,y,z,f"{s.p['treppe']}[facing={blick},half={'top' if oben else 'bottom'}]")
    def platte(s,x,y,z,oben=False): s.setz(x,y,z,f"{s.p['platte']}[type={'top' if oben else 'bottom'}]")
    def lampe(s,x,y,z,kette=0):
        for i in range(kette): s.setz(x,y+1+i,z,'chain[axis=y]')
        s.setz(x,y,z,f"{s.p['licht']}[hanging=true]")
    def standlicht(s,x,y,z): s.setz(x,y,z,f"{s.p['licht']}[hanging=false]")
    def marke(s,art,x,y,z,**k): s.mark.append(dict(a=art,x=x,y=y,z=z,**k))
    def kiste(s,x,y,z,blick,selten=False):
        s.setz(x,y,z,f'chest[facing={blick}]');s.nbt[(x,y,z)]=T.Compound({'id':T.String('minecraft:chest'),'LootTable':T.String(f"eifelcraft:ring{s.r}/{'kiste_selten' if selten else 'kiste'}")})
    def spawner(s,x,y,z,art):
        g=GEGNER[s.r];pool=g['nah'] if art=='nahkampf' else g['fern'];gew={}
        for e in pool: gew[e]=gew.get(e,0)+1
        def conf(bonus): return T.Compound({'spawn_range':T.Int(4),'total_mobs':T.Float(6+bonus*2),'simultaneous_mobs':T.Float(2+bonus),'total_mobs_added_per_player':T.Float(2),
            'simultaneous_mobs_added_per_player':T.Float(1),'ticks_between_spawn':T.Int(40),
            'spawn_potentials':T.List[T.Compound]([T.Compound({'weight':T.Int(w),'data':T.Compound({'entity':T.Compound({'id':T.String('minecraft:'+e)})})}) for e,w in gew.items()]),
            'loot_tables_to_eject':T.List[T.Compound]([T.Compound({'weight':T.Int(1),'data':T.String(f'eifelcraft:ring{s.r}/trial_{art}')})])})
        s.setz(x,y,z,'trial_spawner[ominous=false,trial_spawner_state=inactive]')
        s.nbt[(x,y,z)]=T.Compound({'id':T.String('minecraft:trial_spawner'),'required_player_range':T.Int(12),'target_cooldown_length':T.Int(36000),'normal_config':conf(0),'ominous_config':conf(1)})
    def werfer(s,x,y,z,blick):
        s.setz(x,y,z,f'dispenser[facing={blick},triggered=false]')
        s.nbt[(x,y,z)]=T.Compound({'id':T.String('minecraft:dispenser'),'Items':T.List[T.Compound]([T.Compound({'Slot':T.Byte(i),'id':T.String('minecraft:arrow'),'count':T.Int(8)}) for i in range(2)])})

def achse(b,a):
    return f'[axis={a}]' if (b.endswith(('_log','_stem','_pillar','basalt','bone_block')) and b!='smooth_basalt') else ''

def massiv(b): b.box(0,0,0,b.s[0]-1,b.s[1]-1,b.s[2]-1,'wand')

RICHT={1:(0,-1),2:(1,0),4:(0,1),8:(-1,0)};BLICK={1:'north',2:'east',4:'south',8:'west'}
def dreh(d,q,l):
    # lokale Koordinaten: q quer (0..15), l Laenge ab Aussenkante (0..) fuer Seite d
    return {1:(q,l),2:(15-l,q),4:(15-q,15-l),8:(l,15-q)}[d]
def blickq(d,rechts):
    # Blickrichtung quer zur Seite d (Richtung wachsendes q bzw. fallendes q)
    a,b=dreh(d,8,5),dreh(d,9,5);dx,dz=b[0]-a[0],b[1]-a[1]
    if not rechts: dx,dz=-dx,-dz
    return {(0,-1):'north',(1,0):'east',(0,1):'south',(-1,0):'west'}[(dx,dz)]

def tuer(b,d,tief=2,y0=0):
    """Durchgang 4 breit, 5 hoch mit Bogen und Zierrahmen"""
    for l in range(tief):
        for q in range(6,10):
            for y in range(F,F+5):
                x,z=dreh(d,q,l);b.setz(x,y+y0,z,AIR)
            x,z=dreh(d,q,l);b.setz(x,F-1+y0,z,'weg')
        for q,re in((6,False),(9,True)):
            x,z=dreh(d,q,l);b.treppe(x,F+4+y0,z,blickq(d,re),True)
    for q in(5,10):
        for y in range(F,F+6): x,z=dreh(d,q,tief-1);b.setz(x,y+y0,z,'zier' if y in(F,F+5) else 'saeule')
    for q in range(6,10): x,z=dreh(d,q,tief-1);b.setz(x,F+5+y0,z,'zier')

def gang(b,maske,hoch=6):
    """Gewoelbter Gang mit Pfeilern; Mitte ist ein kleiner Knoten"""
    massiv(b)
    for d in RICHT:
        if not maske&d: continue
        for l in range(0,11):
            for q in range(5,11):
                h=hoch-(1 if q in(5,10) else 0)
                for y in range(F,F+h):
                    x,z=dreh(d,q,l);b.setz(x,y,z,AIR)
                x,z=dreh(d,q,l);b.setz(x,F-1,z,'weg' if q in(7,8) else 'boden')
    b.box(5,F,5,10,F+hoch,10,AIR)
    for x in range(5,11):
        for z in range(5,11): b.setz(x,F-1,z,'weg' if (x in(7,8) or z in(7,8)) else 'boden')
    b.box(6,F-1,6,9,F-1,9,'weg');b.box(7,F-1,7,8,F-1,8,'zier')
    # Kuppel ueber dem Knoten
    b.box(6,F+hoch,6,9,F+hoch+1,9,AIR)
    for i in range(5,11):
        for (x,z,bl) in((i,5,'north'),(i,10,'south'),(5,i,'west'),(10,i,'east')): b.treppe(x,F+hoch,z,bl,True)
    b.lampe(7,F+hoch-1,7,2);b.lampe(8,F+hoch-1,8,2)
    for d in RICHT:
        if not maske&d:
            # Blendnische an geschlossenen Seiten
            for q in(6,7,8,9):
                for y in range(F,F+4): x,z=dreh(d,q,4);b.setz(x,y,z,AIR)
                x,z=dreh(d,q,4);b.setz(x,F-1,z,'boden')
            for q,re in((6,False),(9,True)): x,z=dreh(d,q,4);b.treppe(x,F+3,z,blickq(d,re),True)
            for q in(7,8): x,z=dreh(d,q,3);b.setz(x,F+1,z,'zier')
            continue
        # Gewoelberippen und Pfeiler
        for l in(3,):
            for q,re in((5,False),(10,True)):
                x,z=dreh(d,q,l)
                b.setz(x,F,z,'zier');b.box(x,F+1,z,x,F+3,z,'saeule');b.treppe(x,F+4,z,blickq(d,re),True)
        for l in range(2,5):
            for q,re in((5,False),(10,True)):
                x,z=dreh(d,q,l)
                if b.luft(x,F+hoch-2,z): b.treppe(x,F+hoch-2,z,blickq(d,re),True)
        for l in range(0,5):
            for q in(4,11): x,z=dreh(d,q,l);b.setz(x,F,z,'sockel');b.setz(x,F+1,z,'sockel')
        tuer(b,d)

def saal(b,maske,h=9,pfeiler=True):
    """Raum 12 x 12 mit vier Pfeilern, Galeriekante und Kassettendecke"""
    massiv(b);b.box(2,F,2,13,F+h-1,13,AIR)
    for x in range(2,14):
        for z in range(2,14):
            rand=x in(2,13) or z in(2,13);kreuz=x in(7,8) or z in(7,8)
            b.setz(x,F-1,z,'sockel' if rand else 'weg' if kreuz else 'boden')
            b.setz(x,F+h,z,'decke')
    for i in range(2,14):
        for (x,z,bl) in((i,2,'north'),(i,13,'south'),(2,i,'west'),(13,i,'east')): b.treppe(x,F+h-1,z,bl,True)
    for x in range(1,15):
        for (xx,zz) in((x,1),(x,14),(1,x),(14,x)):
            b.setz(xx,F,zz,'sockel');b.setz(xx,F+1,zz,'sockel');b.setz(xx,F+5,zz,'zier' if x%3==1 else 'wand')
    if pfeiler:
        for x in(4,11):
            for z in(4,11):
                b.setz(x,F,z,'zier');b.box(x,F+1,z,x,F+h-2,z,'saeule');b.setz(x,F+h-1,z,'zier')
                for dx,dz,bl in((1,0,'west'),(-1,0,'east'),(0,1,'north'),(0,-1,'south')):
                    b.treppe(x+dx,F,z+dz,bl);b.treppe(x+dx,F+h-1,z+dz,bl,True)
        for a in range(5,11):
            for (x,z) in((a,4),(a,11),(4,a),(11,a)):
                if b.luft(x,F+h-1,z): b.setz(x,F+h-1,z,'decke')
    for d in RICHT:
        if maske&d: tuer(b,d);continue
        for q in range(6,10):
            for y in range(F,F+4): x,z=dreh(d,q,1);b.setz(x,y,z,AIR)
        for q,re in((6,False),(9,True)): x,z=dreh(d,q,1);b.treppe(x,F+3,z,blickq(d,re),True)
        x,z=dreh(d,7,1);b.standlicht(x,F,z)
    for x,z in((3,3),(12,12),(3,12),(12,3)): b.setz(x,F-1,z,'lichtblock')

def bewuchs(b,n=10,decke=6):
    p=b.p;r=b.rng;frei=[(x,y,z) for (x,y,z),v in b.b.items() if v==AIR]
    boden=[q for q in frei if q[1]==F and not(5<q[0]<10 and(q[2]<4 or q[2]>11)) and not(5<q[2]<10 and(q[0]<4 or q[0]>11)) and voll(b.ist(q[0],F-1,q[2])) and not(6<=q[0]<=9 and 6<=q[2]<=9)]
    ecken=[q for q in boden if sum(not b.luft(q[0]+dx,F,q[2]+dz) for dx,dz in((1,0),(-1,0),(0,1),(0,-1)))>=1]
    r.shuffle(ecken)
    erde=('grass_block','moss_block','dirt','coarse_dirt','rooted_dirt','podzol')
    for x,y,z in ecken[:n]:
        w=r.choice(p['wuchs'])
        if r.random()<.25: w=p['polster']
        if w.split('[')[0] in('fern','short_grass','azalea','flowering_azalea','big_dripleaf','pink_petals','allium','lilac'): b.setz(x,F-1,z,'moss_block')
        if w.split('[')[0]=='dead_bush': b.setz(x,F-1,z,'coarse_dirt' if b.r!=2 else 'sandstone' and 'terracotta')
        if w.split('[')[0]=='wither_rose': b.setz(x,F-1,z,'soul_soil')
        b.setz(x,y,z,w)
        if w.startswith('lilac'):
            if b.luft(x,y+1,z): b.setz(x,y+1,z,'lilac[half=upper]')
            else: b.setz(x,y,z,p['polster'])
    oben=[q for q in frei if q[1]>F+3 and b.luft(*q) and voll(b.ist(q[0],q[1]+1,q[2])) and b.luft(q[0],q[1]-1,q[2])];r.shuffle(oben)
    for x,y,z in oben[:decke]:
        if p['haengt']:
            h=r.choice(p['haengt'])
            if h=='spore_blossom' and r.random()<.6: h='hanging_roots'
            b.setz(x,y,z,h)
        elif b.r in(4,6,9): b.setz(x,y,z,'pointed_dripstone[thickness=tip,vertical_direction=down]') if voll(b.ist(x,y+1,z)) else None
    if p['blatt']:
        for x,y,z in oben[decke:decke+8]:
            if any(not b.luft(x+dx,y,z+dz) for dx,dz in((1,0),(-1,0),(0,1),(0,-1))): b.setz(x,y,z,p['blatt']+'[persistent=true]')

NICHTVOLL=('stairs','slab','wall','fence','lantern','chain','carpet','chest','bars','_coral','fern','grass','bush','pot','plate','cobweb','roots','blossom','dripleaf','petals','allium','lilac','rose','skull','candle','snow[','mushroom','azalea','sensor','spawner','ladder','dripstone[','_leaves','powder_snow','tulip','bluet')
def voll(v): return v!=AIR and v not in('water','lava') and not any(k in v for k in NICHTVOLL)

def schutt(b,n):
    for _ in range(n):
        x,z=b.rng.randint(4,11),b.rng.randint(4,11);h=b.rng.choice((1,1,2,3))
        for dx in(-1,0,1):
            for dz in(-1,0,1):
                hh=h-abs(dx)-abs(dz)
                for y in range(F,F+max(0,hh)):
                    if b.luft(x+dx,y,z+dz): b.setz(x+dx,y,z+dz,'sockel')
        if b.luft(x,F+h,z): b.platte(x,F+h,z)

# ---------------- Bausteine: Name -> (Maske, Rolle, Gewicht, Funktion) ----------------
def m_gang(b): gang(b,5);bewuchs(b,8);b.marke('nah',7,F,10)
def m_gang2(b): gang(b,5);schutt(b,3);b.box(7,F,1,8,F+3,14,AIR);bewuchs(b,10,9);b.marke('nah',8,F,6);b.marke('fern',7,F,11)
def m_saalgang(b):
    saal(b,5);bewuchs(b,10)
    b.box(6,F,6,9,F,9,'zier');b.box(7,F+1,7,8,F+1,8,'akzent')
    for x,z in((6,6),(9,9),(6,9),(9,6)): b.standlicht(x,F+1,z)
    b.marke('nah',3,F,8);b.marke('nah',12,F,7);b.marke('fern',12,F,9)
def m_stacheln(b):
    saal(b,5,pfeiler=False)
    b.box(3,1,4,12,3,11,AIR);b.box(2,0,3,13,0,12,'sockel')
    for x in range(3,13):
        for z in range(4,12):
            if (x+z)%2==0 or b.rng.random()<.4: b.setz(x,1,z,'pointed_dripstone[thickness=tip,vertical_direction=up]');b.setz(x,0,z,'dripstone_block')
    # Trittsteine im Zickzack, Rand als langer sicherer Balken nur links halb
    for x,z in((7,5),(8,5),(8,7),(9,7),(7,9),(6,9),(7,10),(8,10)): b.box(x,1,z,x,2,z,'saeule');b.setz(x,3,z,'zier')
    for y in range(1,4): b.setz(3,y,4,'ladder[facing=south]');b.setz(3,y,3,'sockel')
    b.lampe(7,F+6,7,2);bewuchs(b,4,4);b.marke('fern',7,F,12)
def m_pfeile(b):
    gang(b,5)
    for z in(5,7,9):
        l=5 if z!=7 else None
        for x,bl,pl in((5,'east',6),(10,'west',9)):
            b.box(x,F,z,x,F+2,z,'saeule');b.werfer(x,F,z,bl);b.setz(pl,F,z,'stone_pressure_plate')
    bewuchs(b,3);b.marke('fern',7,F,12)
def m_rinne(b):
    saal(b,5);g=b.p['gefahr']
    b.box(3,2,5,12,3,10,AIR);b.box(3,1,5,12,1,10,'sockel');b.box(3,2,5,12,2 if g!='powder_snow' else 3,10,g)
    b.box(2,1,4,2,3,11,'sockel');b.box(13,1,4,13,3,11,'sockel')
    for x in(4,11):
        for z in(4,11): b.box(x,1,z,x,3,z,'sockel')
    for x,z in((7,5),(7,6),(8,7),(8,8),(7,9),(7,10)): b.setz(x,2,z,'saeule');b.setz(x,3,z,'zier')
    for x in(4,11):
        for z in(5,10):
            for dz in(0,): pass
    b.lampe(7,F+6,8,2);bewuchs(b,3);b.marke('fern',7,F,12)
def m_ecke(b): gang(b,3);bewuchs(b,9);b.marke('nah',8,F,8)
def m_ecksaal(b):
    saal(b,3);bewuchs(b,12)
    # Lesesaal / Schrein in der geschlossenen Ecke
    for z in range(6,11):
        for y in range(F,F+4): b.setz(2,y,z,'chiseled_bookshelf[facing=east,slot_0_occupied=true,slot_2_occupied=true,slot_4_occupied=true]' if (y+z)%2 else 'bookshelf')
    b.setz(3,F,12,'lectern[facing=north,has_book=false]');b.kiste(6,F,13,'north')
    b.marke('nah',6,F,6);b.marke('fern',9,F,11)
def m_t(b): gang(b,7);bewuchs(b,8);b.marke('nah',8,F,8)
def m_tsaal(b):
    saal(b,7);bewuchs(b,8);b.box(3,F,7,3,F,8,'zier');b.spawner(7,F-1,7,'fernkampf')
    b.setz(8,F-1,8,'akzent')
def m_kreuz(b):
    saal(b,15);bewuchs(b,8)
    # Brunnen
    for x in range(6,10):
        for z in range(6,10): b.setz(x,F,z,b.p['mauer'] if x in(6,9) or z in(6,9) else 'water[level=0]' )
    b.lampe(7,F+6,7,2);b.lampe(8,F+6,8,2);b.marke('nah',5,F,8);b.marke('nah',10,F,7)
def m_kampf(b):
    saal(b,15,h=10);bewuchs(b,8)
    b.box(6,F-1,6,9,F-1,9,'zier');b.spawner(7,F-1,7,'nahkampf');b.spawner(8,F-1,8,'fernkampf')
    for x,z in((3,3),(12,3),(3,12),(12,12)): b.box(x,F,z,x,F+1,z,b.p['gitter'])
def m_kiste(b):
    saal(b,1);bewuchs(b,10)
    b.box(6,F,10,9,F,12,'zier')
    for x in range(6,10): b.treppe(x,F,9,'south')
    b.kiste(7,F+1,12,'north');b.kiste(8,F+1,12,'north');b.standlicht(6,F+1,12);b.standlicht(9,F+1,12)
    b.marke('nah',5,F,7);b.marke('nah',10,F,7)
def m_schatz(b):
    saal(b,1);bewuchs(b,6)
    b.box(5,F,10,10,F,13,'akzent');b.box(5,F,9,10,F,9,'zier')
    for x in range(5,11): b.treppe(x,F,8,'south')
    b.kiste(7,F+1,12,'north',True);b.setz(8,F+1,12,'decorated_pot');b.standlicht(5,F+1,12);b.standlicht(10,F+1,12)
    b.spawner(7,F-1,5,'nahkampf');b.marke('stark',8,F+1,10)
def m_gruft(b):
    saal(b,1,h=6);bewuchs(b,14,10)
    for x in(3,12):
        for z in(6,9):
            b.box(x,F,z,x,F,z+1,'sockel');b.platte(x,F+1,z);b.platte(x,F+1,z+1)
    b.kiste(8,F,12,'north');b.marke('nah',5,F,10);b.marke('nah',10,F,10);b.marke('fern',7,F,11)
def m_start(b):
    saal(b,1,h=10);bewuchs(b,8)
    # erloschenes Portal in der Rueckwand
    b.box(5,F,13,10,F+6,13,'zier');b.box(6,F,13,9,F+5,13,'black_concrete')
    for x in(5,10): b.box(x,F,13,x,F+5,13,'saeule')
    b.lampe(7,F+7,7,2);b.marke('start',7.99,F,10,yaw=180)
def m_tor(b):
    saal(b,1,h=10);bewuchs(b,4)
    b.box(5,F,13,10,F+6,13,'zier');b.box(6,F,14,9,F+5,14,'obsidian')
    for x in(5,10): b.box(x,F,13,x,F+5,13,'crying_obsidian')
    b.box(6,F,13,9,F+4,13,AIR);b.box(6,F-1,10,9,F-1,13,'zier')
    for x in(4,11): b.standlicht(x+(1 if x==4 else -1),F,11)
    b.lampe(7,F+7,8,2)
    for x in range(6,10):
        for y in range(F,F+5): b.marke('tor',x,y,13)
    b.marke('nah',5,F,7);b.marke('fern',10,F,7)
def m_treppe(b):
    massiv(b);H=F+16;b.box(2,F,2,13,H+8,13,AIR)
    for x in range(2,14):
        for z in range(2,14): b.setz(x,F-1,z,'boden');b.setz(x,H+9,z,'decke')
    for i in range(2,14):
        for (x,z,bl) in((i,2,'north'),(i,13,'south'),(2,i,'west'),(13,i,'east')): b.treppe(x,H+8,z,bl,True)
    for y in range(F,H+8):
        for (x,z) in((1,1),(14,1),(1,14),(14,14)): b.setz(x,y,z,'saeule')
        if (y-F)%6==5:
            for i in range(1,15):
                for (x,z) in((i,1),(i,14),(1,i),(14,i)): b.setz(x,y,z,'zier')
    # Lauf 1 an der Ostwand nach Sueden, Podest, Lauf 2 an der Westwand nach Norden
    for i in range(8):
        for x in(11,12,13):
            for y in range(F,F+i): b.setz(x,y,4+i,'sockel')
            b.treppe(x,F+i,4+i,'south')
    b.box(2,F+7,12,13,F+7,13,'boden')
    for i in range(8):
        for x in(2,3,4):
            b.treppe(x,F+8+i,11-i,'north');b.treppe(x,F+7+i,11-i,'south',True) if i else b.setz(x,F+7,11,'sockel')
    b.box(2,H-1,2,13,H-1,3,'boden');b.box(6,H-1,4,9,H-1,13,'weg')
    for z in range(4,13):
        for x in(5,10): b.setz(x,H-1,z,'zier');b.setz(x,H,z,b.p['gitter'])
        for x in(5,10):
            if b.luft(x,H-2,z): b.treppe(x,H-2,z,'east' if x==5 else 'west',True)
    for x in range(11,14): b.setz(x,H,3,b.p['gitter'])
    b.setz(5,H,3,AIR)
    for x in range(5,11): b.setz(x,F+8,12,b.p['gitter'])
    for x in range(5,11): b.setz(x,H-1,3,'weg')
    tuer(b,1);tuer(b,4,2,16)
    for x,z in((7,6),(8,10)): b.lampe(x,H-3,z,1)
    b.lampe(7,H+5,7,3);b.lampe(8,H+5,9,3)
    for x,z in((3,3),(9,9)): b.setz(x,F-1,z,'lichtblock')
    bewuchs(b,10,8);b.marke('nah',7,F,9);b.marke('fern',7,H,8)

MODULE={ # name: (maske, rolle, gewicht, funktion)
 'gang':(5,'weg',4,m_gang),'schuttgang':(5,'weg',3,m_gang2),'saalgang':(5,'weg',3,m_saalgang),'stacheln':(5,'falle',3,m_stacheln),'pfeile':(5,'falle',3,m_pfeile),'rinne':(5,'falle',3,m_rinne),
 'ecke':(3,'weg',4,m_ecke),'ecksaal':(3,'weg',2,m_ecksaal),'abzweig':(7,'weg',3,m_t),'tsaal':(7,'kampf',2,m_tsaal),
 'kreuz':(15,'weg',3,m_kreuz),'kampfhalle':(15,'kampf',2,m_kampf),
 'kiste':(1,'ende',4,m_kiste),'gruft':(1,'ende',3,m_gruft),'schatz':(1,'schatz',0,m_schatz),
 'start':(1,'start',0,m_start),'tor':(1,'tor',0,m_tor),'treppe':(1,'treppe',0,m_treppe)}

def arena(ring):
    N=47;H=22;b=Bau(ring,N,H,N,'arena');c=(N-1)/2;R=21.3
    def rr(x,z): return math.hypot(x-c,z-c)
    for x in range(N):
        for z in range(N):
            r=rr(x,z)
            if r>R+2.2: continue
            kup=F+8+math.sqrt(max(0,1-(r/(R+.5))**2))*8.5
            for y in range(H):
                if r<=R and F<=y<kup: b.setz(x,y,z,AIR)
                elif y>=kup and y<kup+2.2 and r<=R: b.setz(x,y,z,'decke')
                elif r>R and y<=F+10: b.setz(x,y,z,'sockel' if y<F+2 else 'zier' if y==F+6 else 'wand')
                elif r<=R and 1<=y<F:
                    w=math.atan2(z-c,x-c);speiche=abs((w*8/(2*math.pi))%1-.5)>.46 and r>6
                    b.setz(x,y,z,'zier' if (abs(r-6)<.6 or abs(r-14)<.6) else 'weg' if (speiche or r<2) else 'akzent' if r<3 else 'boden')
    for i in range(12):
        w=(i+.5)/12*2*math.pi;px,pz=c+math.cos(w)*17.5,c+math.sin(w)*17.5;x,z=round(px),round(pz)
        for dx in(0,1):
            for dz in(0,1):
                for y in range(F,H-1):
                    if b.luft(x+dx,y,z+dz): b.setz(x+dx,y,z+dz,'zier' if y in(F,F+6) else 'saeule')
        for dx in range(-1,3):
            for dz in range(-1,3):
                if b.luft(x+dx,F,z+dz): b.platte(x+dx,F,z+dz)
        lx,lz=round(c+math.cos(w)*15.4),round(c+math.sin(w)*15.4)
        b.setz(lx,F-1,lz,'lichtblock')
    for i in range(4):
        w=(i+.5)/4*2*math.pi;x,z=round(c+math.cos(w)*8),round(c+math.sin(w)*8);yy=max(y for y in range(F,H) if b.luft(x,y,z));b.lampe(x,yy-4,z,4)
    # Eingang im Norden (erloschener Bogen), Ausgang im Sueden (Innenflaeche leer)
    b.box(19,F,1,27,F+7,2,'zier');b.box(21,F,2,25,F+5,2,'black_concrete')
    for y in range(F,F+7):
        for x in range(20,27): b.setz(x,y,44,'zier' if x in(20,26) or y>F+4 else AIR);b.setz(x,y,45,'wand')
    b.box(21,F,43,25,F+5,43,AIR)
    for x in range(21,26): b.setz(x,F-1,44,'zier');b.setz(x,F-1,43,'weg')
    return b

RENN=json.load(open(os.path.join(HIER,'bloecke.json')))
def schreib(b,pfad):
    pal={};pl=[];bl=[]
    luft={k for k,v in b.b.items() if v==AIR or not voll(v)}
    for (x,y,z),v in sorted(b.b.items(),key=lambda t:(t[0][1],t[0][2],t[0][0])):
        # unsichtbare Fuellung weglassen: nur Bloecke bis 2 neben Hohlraum
        if v!=AIR and (x,y,z) not in luft and not any((x+dx,y+dy,z+dz) in luft for dx in range(-2,3) for dy in range(-2,3) for dz in range(-2,3)): continue
        name,_,rest=v.partition('[');pr=dict(q.split('=') for q in rest.rstrip(']').split(',')) if rest else {}
        if name not in RENN: raise SystemExit('unbekannter Block '+name)
        for k,w in pr.items():
            if k not in RENN[name] or w not in RENN[name][k]: raise SystemExit(f'falsche Eigenschaft {v}: {RENN[name]}')
        if v not in pal:
            pal[v]=len(pl);c={'Name':T.String('minecraft:'+name)}
            if pr: c['Properties']=T.Compound({k:T.String(w) for k,w in pr.items()})
            pl.append(T.Compound(c))
        e={'pos':T.List[T.Int]([T.Int(x),T.Int(y),T.Int(z)]),'state':T.Int(pal[v])}
        if (x,y,z) in b.nbt: e['nbt']=b.nbt[(x,y,z)]
        bl.append(T.Compound(e))
    f=nbtlib.File({'size':T.List[T.Int]([T.Int(i) for i in b.s]),'palette':T.List[T.Compound](pl),'blocks':T.List[T.Compound](bl),'entities':T.List[T.Compound]([]),'DataVersion':T.Int(3955)},gzipped=True)
    os.makedirs(os.path.dirname(pfad),exist_ok=True);f.save(pfad);return len(bl)

def modul(ring,name):
    m=MODULE[name];b=Bau(ring,16,32 if name=='treppe' else 16,16,name);m[3](b);return b
def main():
    daten={};n=0
    for ring,p in RINGE.items():
        for name in MODULE:
            b=modul(ring,name);n+=schreib(b,f"{DP}/structure/labyrinth/{p['name']}/{name}.nbt")
            if ring==1: daten[name]=dict(maske=MODULE[name][0],rolle=MODULE[name][1],gewicht=MODULE[name][2],marken=b.mark)
        schreib(arena(ring),f"{DP}/structure/labyrinth/{p['name']}/arena.nbt")
    js=['// ERZEUGT von generator/labyrinth/bau.py, nicht von Hand aendern.','// Bausteine: Maske der Oeffnungen (N=1 O=2 S=4 W=8), Rolle, Gewicht, Markierungen','const SL_MODULE = {']
    for k,v in daten.items(): js.append(f"  {k}: {json.dumps(v)},".replace('"maske"','maske').replace('"rolle"','rolle').replace('"gewicht"','gewicht').replace('"marken"','marken'))
    js[-1]=js[-1].rstrip(',');js+=['}','const SL_RINGE = {']
    for r,p in RINGE.items(): js.append(f"  '{r}': "+json.dumps(dict(ordner=p['name'],titel=p['titel'],nah=GEGNER[r]['nah'],fern=GEGNER[r]['fern'],stark=GEGNER[r]['stark']))+(',' if r<11 else ''))
    js.append('}')
    open(os.path.join(WURZEL,'server/kubejs/server_scripts/schattenlabyrinth_daten.js'),'w').write('\n'.join(js)+'\n')
    print('Vorlagen',len(RINGE)*(len(MODULE)+1),'Bloecke',n)
if __name__=='__main__': main()
