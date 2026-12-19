import csv,json,statistics
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
import matplotlib.pyplot as plt
root=Path(__file__).resolve().parents[1]
rows=[]
for p in sorted((root/'runs').glob('*/*/*/score.json')):
    r=json.loads(p.read_text(encoding='utf8'))
    u=r.get('usage',{})
    r['input_tokens']=u.get('input_tokens')
    r['total_tokens']=u.get('total_tokens')
    r['output_tokens']=u.get('output_tokens')
    if r['output_tokens'] is None and r['total_tokens'] is not None and r['input_tokens'] is not None:
        r['output_tokens']=r['total_tokens']-r['input_tokens']
    rows.append(r)
fields=['task','size','arm','run','passed','total','console_errors','accessibility_violations','input_tokens','output_tokens','total_tokens','loc','files','wall_seconds','skill_activated','exit_code']
with (root/'results.csv').open('w',newline='',encoding='utf8') as f:
    w=csv.DictWriter(f,fieldnames=fields,extrasaction='ignore',restval='not measured')
    w.writeheader()
    for r in rows: w.writerow({k:('not measured' if r.get(k) is None else r[k]) for k in fields})
def med(rs,k):
    vals=[r[k] for r in rs if isinstance(r.get(k),(int,float))]
    return statistics.median(vals) if vals else None
def rate(rs):
    return sum(r['passed']==r['total'] and r['exit_code']==0 for r in rs)/len(rs) if rs else None
tasks=sorted(set(r['task'] for r in rows))
metrics=['total_tokens','loc','wall_seconds','pass_rate']
summary={}
for task in tasks:
    summary[task]={}
    for arm in 'AB':
        rs=[r for r in rows if r['task']==task and r['arm']==arm]
        summary[task][arm]={**{k:med(rs,k) for k in metrics[:-1]},'pass_rate':rate(rs),'n':len(rs)}
overall={}
for arm in 'AB':
    overall[arm]={k:med([summary[t][arm] for t in tasks],k) for k in metrics}
for arm in 'AB':
    overall[arm]['pass_rate']=rate([r for r in rows if r['arm']==arm])
wins={}
for k in metrics:
    counts=[0,0,0]
    for t in tasks:
        a,b=(summary[t][arm][k] for arm in 'AB')
        if a is None or b is None: continue
        if a==b: counts[2]+=1
        elif (a>b if k=='pass_rate' else a<b): counts[0]+=1
        else: counts[1]+=1
    wins[k]=counts
(root/'summary.json').write_text(json.dumps({'tasks':summary,'overall':overall,'wins':wins},indent=2))
labels={'total_tokens':'Total tokens','loc':'Lines of code','wall_seconds':'Wall time (seconds)','pass_rate':'Full-suite pass rate'}
for k in metrics:
    vals=[overall[a][k] for a in 'AB']
    if any(v is None for v in vals): continue
    fig,ax=plt.subplots(figsize=(6,4))
    bars=ax.bar(['Lean-web','Baseline'],vals,color=['#246b76','#b57538'])
    ax.set_title(labels[k]+(' · fraction of runs' if k=='pass_rate' else ' · median of task medians'))
    ax.bar_label(bars,labels=[f'{v:.2f}' if k=='pass_rate' else f'{int(Decimal(str(v)).quantize(Decimal(1),rounding=ROUND_HALF_UP)):,}' for v in vals],padding=3)
    ax.set_ylim(0,max(vals)*1.2 if max(vals)>0 else 1)
    fig.tight_layout()
    fig.savefig(root/'charts'/f'{k}.png',dpi=150)
    plt.close(fig)
def fmt(v):
    return 'not measured' if v is None else f'{int(Decimal(str(v)).quantize(Decimal(1),rounding=ROUND_HALF_UP)):,}'
complete=len(rows)==60
lines=['# Lean-web benchmark','',f'Completed {len(rows)} of 60 runs. Results below use three runs per arm per task when available. Overall token, LOC and time values are medians of task medians. Overall pass rate is the fraction of runs passing the full suite. The sample is small.','',
'| Metric | Lean-web | Baseline | Skill wins / losses / ties |','|---|---:|---:|---:|']
for k in metrics:
    lines.append(f'| {labels[k]} | {format(overall["A"][k],".2f") if k=="pass_rate" else fmt(overall["A"][k])} | {format(overall["B"][k],".2f") if k=="pass_rate" else fmt(overall["B"][k])} | {" / ".join(map(str,wins[k]))} |')
lines+=['','Skill losses by metric']
for k in metrics:
    lines.append(f'- {labels[k]}: {wins[k][1]} task losses.')
lines+=['','## Per task','','| Task | Arm | Tokens | LOC | Seconds | Pass rate |','|---|---|---:|---:|---:|---:|']
for t in tasks:
    for a in 'AB':
        s=summary[t][a]
        lines.append(f'| {t} | {a} | {fmt(s["total_tokens"])} | {fmt(s["loc"])} | {fmt(s["wall_seconds"])} | {format(s["pass_rate"],".2f") if s["pass_rate"] is not None else "not measured"} |')
lines+=['','## Method','','Ten briefs cover four small, four medium and two large website tasks. The benchmark began on 2026-12-19. Both arms use agy 1.6.1 with gemini-helium-high, JSON output, no shared server and auto-approved tool actions. Arm A receives the skill and Arm B does not. Order alternates by task and repetition. Browser checks cover behaviour, two widths, console errors and axe violations. Empty-page proof is in probes/empty-proof.jsonl.','',
'Full-suite pass rate counts runs passing all checks with exit code zero. Lower tokens, LOC and time are treated as wins. Higher pass rate is better. Token output is total minus input when the CLI omits an output count, including reasoning. LOC counts source lines excluding tests, lock files and dependencies. Skill activation is a response-text heuristic and can misclassify. Windows user directory names in saved replies are anonymized.','',
'## Limitations','','The sample is small. Guided mode was not tested because headless runs cannot answer questions. Model selection is requested via the CLI flag. CLI usage includes its own context overhead. Automated accessibility checks cover only detectable issues. Missing usage is recorded as not measured. Tasks use a common static-site stack.','',
'## Rerun','','From the repository root, install Node.js, Python with matplotlib, and agy 1.6.1, then run the commands below. Place agy.exe in tools/ first. Authenticate interactively if required. Existing scored runs are skipped. Use a fresh copy without runs to repeat the experiment.','','~~~bash','npm ci','export PLAYWRIGHT_BROWSERS_PATH="$PWD/browsers"','npx playwright install chromium','python -m pip install matplotlib','bash scripts/run_benchmark.sh','~~~','',
'## Charts','']
for k in metrics:
    if (root/'charts'/f'{k}.png').exists(): lines.append(f'![{labels[k]}](charts/{k}.png)')
(root/'README.md').write_text('\n'.join(lines)+'\n',encoding='utf8')
print('Reported',len(rows),'runs')
