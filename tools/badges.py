"""Les badges du filigrane (docs/handoff/chef-filigranes-pochoirs.md) : site_src/badges/badges.json + leurs PNG blancs à fond
transparent, mis dans src/app.js entre /*@BADGES*/ et /*BADGES@*/ (WebP 320 px de large, en data URL : la version claude.ai,
un seul fichier, les a aussi).

    python3 tools/badges.py

Ajouter un badge : son PNG dans site_src/badges/, une ligne dans badges.json (id, file, fr, en, rarete, gratuit), relancer.
gratuit = dans le tirage au sort des vidéos gratuites ; tous les badges se choisissent avec Pro et Creator Plus."""
import base64, io, json, pathlib, re
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'site_src' / 'badges'
W = 320

out = []
for b in json.loads((SRC / 'badges.json').read_text(encoding='utf-8')):
    im = Image.open(SRC / b['file']).convert('RGBA')
    bbox = im.getchannel('A').getbbox(); im = im.crop(bbox)
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, 'WEBP', lossless=True, quality=100, method=6)
    out.append({'id': b['id'], 'fr': b['fr'], 'en': b['en'], 'rare': b.get('rarete', 'commun'), 'free': bool(b.get('gratuit')),
                'src': 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()})
    print('%-8s %dx%d  %.1f Ko' % (b['id'], im.width, im.height, len(buf.getvalue()) / 1024))

app = ROOT / 'src' / 'app.js'
s = app.read_text(encoding='utf-8')
new = '/*@BADGES*/' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '/*BADGES@*/'
s2, n = re.subn(r'/\*@BADGES\*/.*?/\*BADGES@\*/', lambda m: new, s, flags=re.S)
if n != 1: raise SystemExit('marqueurs /*@BADGES*/ … /*BADGES@*/ introuvables dans src/app.js')
app.write_text(s2, encoding='utf-8')
print('src/app.js : %d badges écrits' % len(out))
