"""Records the host with Supertonic 3 (open source, runs on the CPU) and checks every clip by listening to it with Whisper.
   python make.py <repo> <part> <parts>"""
import sys,json,subprocess,os; from tts import *
REPO,part,parts=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); SID=5
PL=[('w dwa tysiące','w dwa tysiące'),('12 sierpnia 2026','dwunastego sierpnia dwa tysiące dwudziestego szóstego'),('do 1970 roku','do tysiąc dziewięćset siedemdziesiątego roku'),('w 1932 roku','w tysiąc dziewięćset trzydziestym drugim roku'),('z 1947 roku','z tysiąc dziewięćset czterdziestego siódmego roku'),
 ('w kwietniu 2026','w kwietniu dwa tysiące dwudziestego szóstego'),('w listopadzie 2026','w listopadzie dwa tysiące dwudziestego szóstego'),('od marca 2026','od marca dwa tysiące dwudziestego szóstego'),('w 2026 roku','w dwa tysiące dwudziestym szóstym roku'),('z 2026 roku','z dwa tysiące dwudziestego szóstego roku'),('hitem 2026 roku','hitem dwa tysiące dwudziestego szóstego roku'),('2026','dwa tysiące dwadzieścia sześć'),('symbol Au','symbol: a, u'),('Wi-Fi','łajfaj'),('GTA','dżi ti ej'),('NASA','nasa'),('ABBA','abba')]
EN=[('2 a.m.','two in the morning'),('GTA Six','G T A six'),('symbol Au','symbol: A, U'),('Who is most likely to','Who is most likely to'),('Łatwogang','Watvogang'),('Tomasiak','Tomashak'),('Chwalińska','Hvaleenska'),('kukiriniarz','kookireenyash')]
def spoken(t,l):
    for a,b in (PL if l=='pl' else EN): t=t.replace(a,b)
    return re.sub(r'[„”"“]','',t)
rows=[json.loads(x) for x in subprocess.check_output(['node',REPO+'/voice/list.js']).decode().splitlines()]; rows=[r for i,r in enumerate(rows) if i%parts==part]
T=tts(1); R={l:asr(l,1) for l in('pl','en')}; bad=[]
for r in rows:
    f=f"{REPO}/voice/{r['lang']}/{r['id']}.mp3"
    if os.path.exists(f): continue
    os.makedirs(os.path.dirname(f),exist_ok=True); txt=spoken(r['t'],r['lang']); best=None
    for k in range(4):
        x,sr=say(T,txt,r['lang'],SID,10,1.12 if r['kind'] in('ask','vote','power') else 1.05); h=hear(R[r['lang']],x,sr); q=same(txt,h)
        if best is None or q>best[0]: best=(q,x,h)
        if q>.93 or (k>0 and re.search(r'\d',h) and q>.7): break
    q,x,h=best; w=np.abs(x); on=np.where(w>.012)[0]; x=x[max(0,on[0]-int(.03*sr)):on[-1]+int(.12*sr)]
    p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,aecho=0.9:0.6:23|41:0.07|0.04,loudnorm=I=-16:TP=-1.5','-ar','32000','-b:a','56k',f],input=x.astype(np.float32).tobytes())
    print(json.dumps(dict(q=round(q,2),lang=r['lang'],id=r['id'],kind=r['kind'],t=txt,h=h),ensure_ascii=False),flush=True)
