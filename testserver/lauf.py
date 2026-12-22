# Startet den Server, schickt Befehle aus einer Datei, sichert die Ausgabe
import subprocess,sys,time,threading,re
bef=[l.rstrip('\n') for l in open(sys.argv[1]) if l.strip()];zeilen=[];fertig=threading.Event()
p=subprocess.Popen(['bash','run.sh','nogui'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,bufsize=1,errors='replace')
def lesen():
    for l in p.stdout:
        zeilen.append(l);print(l,end='')
        if re.search(r'Done \([\d.,]+s\)!',l): fertig.set()
threading.Thread(target=lesen,daemon=True).start()
t=time.time()
while not fertig.is_set() and p.poll() is None and time.time()-t<900: time.sleep(1)
print('=== START',"ok" if fertig.is_set() else "GESCHEITERT",round(time.time()-t),'s')
if fertig.is_set():
    time.sleep(5)
    for b in bef:
        if p.poll() is not None: print('=== ABSTURZ vor',b);break
        if b.startswith('#warte'): time.sleep(float(b.split()[1]));continue
        if b.startswith('#'): print('===',b);continue
        print('>>>',b);p.stdin.write(b+'\n');p.stdin.flush();time.sleep(0.3)
    time.sleep(3)
    if p.poll() is None: p.stdin.write('stop\n');p.stdin.flush()
try: p.wait(120)
except Exception: p.kill()
print('=== ENDE',p.returncode);sys.exit(0 if fertig.is_set() and p.returncode==0 else 1)
