import json,os,subprocess,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
env=os.environ.copy()
env['PLAYWRIGHT_BROWSERS_PATH']=str(root/'browsers')
for p in sorted((root/'runs').glob('*/*/*/run.json')):
    folder=p.parent
    r=json.loads(p.read_text(encoding='utf8'))
    try: data=json.loads((folder/'stdout.json').read_text(encoding='utf-8-sig'))
    except Exception: data={}
    response=data.get('response','')
    last=response.strip().splitlines()[-1] if response.strip() else ''
    r.update(usage=data.get('usage',{}),response_chars=len(response),
      skill_activated=bool(re.search(r'not checked|not verified|not tested|risk',last,re.I)) if r['arm']=='A' else False)
    p.write_text(json.dumps(r,indent=2),encoding='utf8')
    check=subprocess.run(['node',str(root/'tests/check.mjs'),r['task'],str(folder)],env=env,capture_output=True,timeout=180)
    try: result=json.loads(check.stdout)
    except Exception: result={'checks':[],'consoleErrors':None,'accessibilityViolations':None,'error':check.stderr.decode('utf8','replace')}
    s=json.loads((folder/'score.json').read_text(encoding='utf8'))
    s.update(r)
    s.update(passed=sum(c['pass'] for c in result['checks']),total=len(result['checks']) or 5,
      console_errors=result['consoleErrors'],accessibility_violations=result['accessibilityViolations'],
      checks=result['checks'],evaluation_error=result.get('error'))
    (folder/'score.json').write_text(json.dumps(s,indent=2),encoding='utf8')
    print(r['task'],r['arm'],r['run'],flush=True)
