from pathlib import Path
s=Path('scripts/finish.py').read_text(encoding='utf-8-sig')
Path('scripts/execute.py').write_text(s.split("subprocess.run([sys.executable,'scripts/rescore.py']")[0],encoding='utf8')
