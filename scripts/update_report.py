from pathlib import Path
p=Path('scripts/report.py')
s=p.read_text(encoding='utf-8-sig')
s=s.replace("wins={}","for arm in 'AB':\n    overall[arm]['pass_rate']=rate([r for r in rows if r['arm']==arm])\nwins={}")
s=s.replace("Overall values are medians of task values.","Overall token, LOC and time values are medians of task medians. Overall pass rate is the fraction of runs passing the full suite.")
s=s.replace("labels[k]+' · median of task values'","labels[k]+(' · fraction of runs' if k=='pass_rate' else ' · median of task medians')")
s=s.replace("Both arms use agy 1.6.1", "The benchmark began on 2026-12-19. Both arms use agy 1.6.1")
s=s.replace("lines+=['','## Per task'", "lines+=['','Skill losses by metric']\nfor k in metrics:\n    lines.append(f'- {labels[k]}: {wins[k][1]} task losses.')\nlines+=['','## Per task'")
p.write_text(s,encoding='utf8')
