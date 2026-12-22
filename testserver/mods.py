# Laedt die neuesten 1.21.1-NeoForge-Fassungen samt Abhaengigkeiten von Modrinth
import json,sys,urllib.request,urllib.parse,os
A='https://api.modrinth.com/v2/';H={'User-Agent':'CubeFloot/eifelcraft-server testserver'}
ziel=sys.argv[2];os.makedirs(ziel,exist_ok=True)
def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(A+u,headers=H),timeout=60))
q='?'+urllib.parse.urlencode({'loaders':'["neoforge"]','game_versions':'["1.21.1"]'})
for l in open(sys.argv[1]):
    if l.startswith('curse:'):
        p,f=l.strip()[6:].split('/');u=f'https://www.cursemaven.com/curse/maven/x-{p}/{f}/x-{p}-{f}.jar'
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=120) as a: d=a.read()
            open(os.path.join(ziel,f'cf-{p}-{f}.jar'),'wb').write(d);print('ok curse',p,f,f'{len(d)/1e6:.1f} MB')
        except Exception as e: print('FEHLT curse',p,f,repr(e))
offen=[(l.split('#')[0].strip(),None) for l in open(sys.argv[1]) if l.split('#')[0].strip() and not l.startswith('curse:')];da=set()
while offen:
    s,woher=offen.pop(0)
    try:
        pid=get('project/'+s)['id']
        if pid in da: continue
        da.add(pid);vs=get('project/'+pid+'/version'+q)
        if not vs: print('FEHLT',s,'keine 1.21.1-NeoForge-Fassung',woher);continue
        v=next((x for x in vs if x['version_type']=='release'),vs[0]);f=next((x for x in v['files'] if x['primary']),v['files'][0])
        urllib.request.urlretrieve(urllib.request.quote(f['url'],safe=':/%'),os.path.join(ziel,f['filename']))
        print('ok',s,v['version_number'],f['filename'],f"{f['size']/1e6:.1f} MB",f'(fuer {woher})' if woher else '')
        offen+=[(d['project_id'],s) for d in v['dependencies'] if d['dependency_type']=='required' and d['project_id']]
    except Exception as e: print('FEHLT',s,repr(e),woher)
