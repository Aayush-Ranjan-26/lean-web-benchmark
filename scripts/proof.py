import json
from pathlib import Path
rows=[json.loads(x) for x in Path('probes/empty-proof.jsonl').read_text(encoding='utf-8-sig').splitlines()]
assert len(rows)==10 and all(not c['pass'] for r in rows for c in r['checks'])
print('Empty-page proof:',len(rows),'tasks,',sum(len(r['checks']) for r in rows),'checks failed')
