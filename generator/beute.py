#!/usr/bin/env python3
"""Beutetabellen je Ring: Kiste, seltene Kiste, Trial-Spawner.
Ring 1 = Aarons Tabelle Schattenwelt-Beute.xlsx (23.10.2026). Ringe 2-11 = VORSCHLAG im selben Aufbau.
Regel: nur Material, das bis zu diesem Ring schon regulaer erreichbar ist (kein Vorgriff)."""
import json,os
Z=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../server/world/datapacks/eifelcraft_schattenwelt/data/eifelcraft/loot_table')
XP='experience_bottle'
# je Ring: kiste, kiste_selten, trial_nahkampf, trial_fernkampf als (Gegenstand, Gewicht, min, max)
R={1:([('iron_ingot',20,1,4),('gold_ingot',10,1,3),('cocoa_beans',15,2,6),('bamboo',10,4,12),('arrow',15,4,12),('bread',15,2,5),('emerald',8,1,3),(XP,7,1,4)],
      [('diamond',10,1,2),('golden_apple',12,1,2),('emerald',20,3,8),('gold_ingot',20,3,6),('saddle',8,1,1),(XP,15,3,8),('name_tag',5,1,1)],
      [('iron_ingot',25,2,4),('emerald',20,1,3),('cocoa_beans',20,2,4),('golden_carrot',15,2,4),(XP,20,1,3)],
      [('arrow',25,6,16),('emerald',20,1,3),('gold_ingot',15,1,3),('spectral_arrow',15,2,6),(XP,20,1,3)])}
def ring(mat,essen,metall,extra,selten,pfeil=('spectral_arrow',4,10),f=1.0):
    n=lambda a:max(1,round(a*f))
    k=[(metall[0],20,n(2),n(5)),(metall[1],12,n(1),n(4)),(mat,15,2,6),(essen,15,2,5),('arrow',10,n(6),n(14)),('emerald',10,n(2),n(4)),(XP,12,n(2),n(5))]+[(e,8,1,n(3)) for e in extra]
    s=[('golden_apple',14,1,n(2)),('emerald',16,n(4),n(9)),(metall[0],14,n(4),n(8)),(XP,16,n(4),n(9)),('name_tag',4,1,1)]+selten
    return k,s,[(metall[0],25,n(2),n(4)),('emerald',20,n(1),n(3)),(mat,20,2,4),('golden_carrot',15,2,5),(XP,20,n(2),n(4))],[(pfeil[0],25,pfeil[1],pfeil[2]),('emerald',20,n(1),n(3)),(metall[1],20,n(1),n(3)),('ender_pearl' if False else 'arrow',10,8,20),(XP,20,n(2),n(4))]
R[2]=ring('cactus','bread',('iron_ingot','copper_ingot'),['rabbit_foot','gunpowder'],[('diamond',8,1,2),('saddle',6,1,1),('iron_horse_armor',6,1,1)])
R[3]=ring('kelp','cooked_cod',('gold_ingot','lapis_lazuli'),['prismarine_crystals','redstone'],[('diamond',9,1,2),('nautilus_shell',8,1,2),('golden_horse_armor',6,1,1)])
R[4]=ring('blue_ice','cooked_beef',('iron_ingot','lapis_lazuli'),['packed_ice','rabbit_hide'],[('diamond',16,1,3),('diamond_horse_armor',5,1,1)],f=1.15)
R[5]=ring('nether_wart_block','cooked_porkchop',('gold_ingot','quartz'),['magma_cream','glowstone_dust'],[('diamond',14,1,3),('blaze_rod',10,1,3),('ender_pearl',8,1,3)],f=1.2)
R[6]=ring('soul_sand','cooked_porkchop',('gold_ingot','quartz'),['nether_wart','ghast_tear'],[('diamond',14,2,4),('netherite_scrap',5,1,1),('ender_pearl',8,1,3)],f=1.25)
R[7]=ring('amethyst_shard','golden_carrot',('gold_ingot','amethyst_shard'),['glow_berries','honey_bottle'],[('diamond',14,2,4),('netherite_scrap',7,1,1),('totem_of_undying',2,1,1)],f=1.3)
R[8]=ring('bone_block','cooked_beef',('iron_ingot','bone'),['leather','honeycomb'],[('diamond',15,2,5),('netherite_scrap',8,1,1),('totem_of_undying',3,1,1)],f=1.4)
R[9]=ring('deepslate','golden_carrot',('raw_iron','raw_gold'),['amethyst_shard','echo_shard' if False else 'glow_ink_sac'],[('diamond',16,2,5),('netherite_scrap',9,1,2),('totem_of_undying',3,1,1)],f=1.5)
R[10]=ring('gunpowder','cooked_beef',('iron_ingot','redstone'),['tnt','slime_ball'],[('diamond',16,3,6),('netherite_scrap',10,1,2),('totem_of_undying',4,1,1)],f=1.6)
R[11]=ring('feather','golden_carrot',('gold_ingot','quartz'),['phantom_membrane','glowstone_dust'],[('diamond',16,3,6),('netherite_ingot',4,1,1),('enchanted_golden_apple',2,1,1),('totem_of_undying',4,1,1)],f=1.75)
def eintr(i,g,a,b):
    e={'type':'minecraft:item','name':i if ':' in i else 'minecraft:'+i,'weight':g}
    if b>1 or a>1: e['functions']=[{'function':'minecraft:set_count','count':a if a==b else {'type':'minecraft:uniform','min':a,'max':b}}]
    return e
def pool(w,e,chance=None):
    p={'rolls':w[0] if w[0]==w[1] else {'type':'minecraft:uniform','min':w[0],'max':w[1]},'entries':[eintr(*x) if isinstance(x,tuple) else x for x in e]}
    if chance: p['conditions']=[{'condition':'minecraft:random_chance','chance':chance}]
    return p
def schreibe(r,n,typ,pools):
    p=f'{Z}/ring{r}/{n}.json';os.makedirs(os.path.dirname(p),exist_ok=True);json.dump({'type':'minecraft:'+typ,'pools':pools},open(p,'w'),indent=1)
for r,(k,s,nah,fern) in R.items():
    sp=lambda b:[(f'kubejs:schattensplitter_r{r}',1,1,b)]
    st=min(30,12+r*2)
    buch={'type':'minecraft:item','name':'minecraft:book','functions':[{'function':'minecraft:enchant_with_levels','levels':{'type':'minecraft:uniform','min':st-6,'max':st},'options':'#minecraft:on_random_loot'}]}
    schreibe(r,'kiste','chest',[pool((3,5),k),pool((1,1),sp(2),.3)])
    schreibe(r,'kiste_selten','chest',[pool((2,3),s),pool((1,1),[buch],.5),pool((1,1),sp(2),.3)])
    schreibe(r,'trial_nahkampf','chest',[pool((1,2),nah),pool((1,1),sp(1),.2)])
    schreibe(r,'trial_fernkampf','chest',[pool((1,2),fern),pool((1,1),sp(1),.2)])
I={x['name'] for x in json.load(open('/home/claude/bau/daten/node_modules/minecraft-data/minecraft-data/data/pc/1.21.1/items.json'))}
for r,t in R.items():
    for l in t:
        for x in l: assert x[0] in I,x
print('Beutetabellen',len(R)*4)
