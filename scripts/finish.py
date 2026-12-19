import json,os,re,subprocess,sys,time,shutil
from pathlib import Path
root=Path(__file__).resolve().parents[1]
os.chdir(root)
while True:
    limits=list((root/'runs').glob('*/*/*/rate-limit.json'))
    for limit in limits:
        folder=limit.parent
        info=json.loads(limit.read_text(encoding='utf8'))
        logs=list(folder.glob('attempt-*/stderr.log'))
        text=' '.join(p.read_text(encoding='utf8',errors='replace') for p in logs)
        m=re.search(r'Resets in (?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?',text,re.I)
        delay=(int(m[1] or 0)*3600+int(m[2] or 0)*60+int(m[3] or 0)) if m else 300
        until=info['time']+delay+60
        dest=root/'failed-attempts'/('-'.join(folder.relative_to(root/'runs').parts)+'-'+str(int(info['time'])))
        dest.parent.mkdir(exist_ok=True)
        shutil.move(str(folder),str(dest))
        wait=max(0,until-time.time())
        print('Quota wait seconds',round(wait),flush=True)
        time.sleep(wait)
    p=subprocess.run([sys.executable,'-u','scripts/run.py'])
    if p.returncode==0: break
    if not list((root/'runs').glob('*/*/*/rate-limit.json')):
        raise SystemExit(p.returncode)
subprocess.run([sys.executable,'scripts/rescore.py'],check=True)
env=os.environ.copy()
env['PLAYWRIGHT_BROWSERS_PATH']=str(root/'browsers')
subprocess.run(['node','scripts/screenshots.mjs'],env=env,check=True)
subprocess.run([sys.executable,'scripts/compose.py'],check=True)
subprocess.run([sys.executable,'scripts/report.py'],check=True)

