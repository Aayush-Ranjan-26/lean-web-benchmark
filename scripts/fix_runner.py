from pathlib import Path
p=Path('scripts/run.py')
s=p.read_text(encoding='utf-8-sig').replace("decode('utf8-sig')","decode('utf-8-sig')")
s=s.replace('time.sleep(300)','time.sleep(0)')
s=s.replace("bool(re.search(r'what (?:was|I (?:did|have)) not checked|not checked|not (?:verified|tested)|risk',response.get('response',''),re.I))", "bool(re.search(r'not checked|not verified|not tested|risk',response.get('response','').strip().splitlines()[-1] if response.get('response','').strip() else '',re.I))")
p.write_text(s,encoding='utf8')
