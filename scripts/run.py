import json, os, shutil, subprocess, time, re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
os.chdir(root)
env=os.environ.copy()
env['PLAYWRIGHT_BROWSERS_PATH']=str(root/'browsers')
agy=root/'tools/agy.exe'
model='gemini-helium-high'
tasks=json.loads((root/'tasks/index.json').read_text(encoding='utf-8-sig'))
def write(path,data):
    path.write_text(json.dumps(data,indent=2,ensure_ascii=False),encoding='utf8')
for task in tasks:
    slug=task['task']
    brief=(root/'tasks'/f'{slug}.txt').read_text(encoding='utf8').strip()
    for n in range(1,4):
        for arm in (['A','B'] if (n+int(slug[:2]))%2 else ['B','A']):
            folder=root/'runs'/slug/arm/str(n)
            folder.mkdir(parents=True,exist_ok=True)
            if (folder/'score.json').exists():
                print('Skip',slug,arm,n,flush=True)
                continue
            if (folder/'run.json').exists():
                print('Scoring existing run',slug,arm,n,flush=True)
            else:
                if arm=='A':
                    dest=folder/'.agents/skills/lean-web/SKILL.md'
                    dest.parent.mkdir(parents=True,exist_ok=True)
                    shutil.copyfile(root/'tested-SKILL.md',dest)
                prompt=('Use the lean-web skill. ' if arm=='A' else '')+brief
                cmd=[str(agy),'-p',prompt,'--model',model,'--output-format','json','--dangerously-skip-permissions','--no-server','--log-file',str(folder/'cli.log')]
                print('Running',slug,arm,n,flush=True)
                start=time.monotonic()
                try:
                    p=subprocess.run(cmd,cwd=folder,env=env,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=1200)
                except subprocess.TimeoutExpired as e:
                    p=subprocess.CompletedProcess(cmd,124,e.stdout or b'',(e.stderr or b'')+b'\nTimed out')
                elapsed=time.monotonic()-start
                (folder/'stdout.json').write_bytes(p.stdout)
                (folder/'stderr.log').write_bytes(p.stderr)
                try: response=json.loads(p.stdout.decode('utf-8-sig'))
                except Exception: response={}
                if re.search(r'rate.limit|quota exceeded|resource.exhausted|too many requests', (p.stderr+p.stdout).decode('utf8','replace'),re.I):
                    write(folder/'rate-limit.json',{'time':time.time(),'exit':p.returncode})
                    print('Rate limit detected. Waiting 300 seconds before retry.',flush=True)
                    # Preserve unsuccessful attempt before retry.
                    attempt=folder/('attempt-'+str(int(time.time())))
                    attempt.mkdir()
                    shutil.move(str(folder/'stdout.json'),attempt/'stdout.json')
                    shutil.move(str(folder/'stderr.log'),attempt/'stderr.log')
                    time.sleep(0)
                    raise SystemExit('Resume with the same command after rate-limit wait.')
                write(folder/'run.json',{'task':slug,'size':task['size'],'arm':arm,'run':n,'wall_seconds':elapsed,'exit_code':p.returncode,'model':model,'usage':response.get('usage',{}),'response_chars':len(response.get('response','')),'skill_activated':bool(re.search(r'not checked|not verified|not tested|risk',response.get('response','').strip().splitlines()[-1] if response.get('response','').strip() else '',re.I)) if arm=='A' else False})
            run=json.loads((folder/'run.json').read_text(encoding='utf8'))
            try:
                check=subprocess.run(['node',str(root/'tests/check.mjs'),slug,str(folder)],env=env,capture_output=True,timeout=180)
                result=json.loads(check.stdout.decode('utf8'))
            except Exception as e:
                result={'checks':[],'consoleErrors':None,'accessibilityViolations':None,'error':str(e)}
            checks=result['checks']
            files=[p for p in folder.rglob('*') if p.is_file() and p.suffix.lower() in ('.html','.css','.js','.mjs','.ts','.tsx','.jsx') and 'node_modules' not in p.parts and '.agents' not in p.parts and not any(x in p.name.lower() for x in ('test','spec','lock'))]
            loc=sum(len(p.read_text(encoding='utf8',errors='replace').splitlines()) for p in files)
            write(folder/'score.json',{**run,'passed':sum(c['pass'] for c in checks),'total':len(checks) or 5,'console_errors':result['consoleErrors'],'accessibility_violations':result['accessibilityViolations'],'loc':loc,'files':len(files),'checks':checks,'evaluation_error':result.get('error')})
            print('Scored',slug,arm,n,flush=True)
