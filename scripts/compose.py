from PIL import Image,ImageDraw
from pathlib import Path
for width in (375,1280):
    imgs=[Image.open(f'demo/{a}-{width}.png').convert('RGB') for a in 'AB']
    gap=16
    out=Image.new('RGB',(sum(i.width for i in imgs)+gap*3,max(i.height for i in imgs)+48),'#e9edf0')
    d=ImageDraw.Draw(out)
    x=gap
    for a,i in zip('AB',imgs):
        d.text((x,10),f'{a} - '+('Lean-web' if a=='A' else 'Baseline'),fill='#18252b')
        out.paste(i,(x,32))
        x+=i.width+gap
    out.save(f'demo/comparison-{width}.png')
