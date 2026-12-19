import os,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
os.chdir(root)
env=os.environ.copy()
env['GH_CONFIG_DIR']=str(root/'private-gh')
env['PATH']=str(root/'tools/gh-dist/bin')+os.pathsep+env['PATH']
env.update(GIT_CONFIG_COUNT='2',GIT_CONFIG_KEY_0='credential.helper',GIT_CONFIG_VALUE_0='',
           GIT_CONFIG_KEY_1='credential.helper',GIT_CONFIG_VALUE_1='!gh auth git-credential')
def run(*args,**kw):
    args=list(args)
    if args[0]=='gh': args[0]=str(root/'tools/gh-dist/bin/gh.exe')
    return subprocess.run(args,env=env,check=True,**kw)
def out(*args):
    return run(*args,capture_output=True,text=True).stdout.strip()
user=out('gh','api','user','--jq','.login')
uid=out('gh','api','user','--jq','.id')
name='lean-web-benchmark'
if subprocess.run([str(root/'tools/gh-dist/bin/gh.exe'),'repo','view',user+'/'+name],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode==0:
    name+='-'+__import__('datetime').datetime.now().strftime('%Y%m%d-%H%M%S')
if not (root/'.git').exists(): run('git','init','-b','main')
run('git','config','user.name',user)
run('git','config','user.email',uid+'+'+user+'@users.noreply.github.com')
run('git','add','.gitignore','README.md','package.json','package-lock.json','tasks','tests','scripts','skill','runs','charts','demo','probes','results.csv','summary.json')
if (root/'failed-attempts').exists(): run('git','add','failed-attempts')
run('git','commit','-m','Publish lean-web benchmark results')
run('gh','repo','create',user+'/'+name,'--public','--source','.','--remote','origin','--push')
print('Published https://github.com/'+user+'/'+name,flush=True)


