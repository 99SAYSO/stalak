"""V2 (29/12/2026, the owner: « ca sera la v2 »): the page of the V2, made by build_site.py after the V1's.

The V2 is the redesign he approved as a mock-up (site_src/maquette/): the camera is the home. It is a light page of its own:
- its screens live in a shadow tree (#v2), so that its styles and its names never meet those of the V1;
- the V1's program (src/app.js) is not rewritten: it is loaded behind, once the first screen is up, with its page and its
  styles (« core »), and does the export, the account, the payment, the lyrics, TikTok. The few lines it needs are put in a
  copy of it (src/v2/porte.py + src/v2/porte.js): src/app.js itself is not touched, the V1 stays the same to the last byte.

STALAK_V2=0 python3 build_site.py: only the V1, as before. Otherwise / and /fr/ are the V2, and the V1 stays at /v1/ and /fr/v1/
(not for Google): « l'ancienne version », where subscribers find what the V2 does not have (cutting by hand…)."""
import hashlib
import html as H
import json
import os
import re
import porte

IMG = '/img/v2/'
LAST_V1 = 'v8'   # the version (functions/_lib/releases.js) that the pages /v1/ count their visits with: the two can be told apart
JS = ['engine', 'offre', 'montage', 'ralenti', 'styles', 'lecteur', 'caler', 'importer', 'garde', 'nuage', 'sortie', 'retour', 'nuit', 'app', 'cookies', 'compte']


def ver(name, data):
    i = name.rindex('.')
    return name[:i] + '.' + hashlib.sha1(data).hexdigest()[:10] + name[i:]


def element(t, start):
    """The whole element that opens at t[start] (balanced tags of the same name)."""
    tag = re.match(r'<([a-z0-9]+)', t[start:]).group(1); depth = 0
    for m in re.finditer(r'<(/?)' + tag + r'\b[^>]*?(/?)>', t[start:]):
        if m.group(1): depth -= 1
        elif not m.group(2): depth += 1
        if depth == 0: return t[start:start + m.end()]
    raise ValueError('element not closed: ' + t[start:start + 80])


def no_notes(t):
    """HTML comments out (they stay in the source), scripts and styles left as they are."""
    return ''.join(x if i % 2 else re.sub(r'\s*<!--(?!\[if).*?-->', '', x, flags=re.S)
                   for i, x in enumerate(re.split(r'(<(?:script|style)\b[^>]*>.*?</(?:script|style)>)', t, flags=re.S)))


# what is shown over the V2: the account and its windows (#homeAsk: its « are you sure? »), the help, the cookie banner, the robot check of the sign-in, TikTok, Paddle. The rest of the V1's page stays out of sight
OVER = ['#acctPage', '#homeAsk', '#proThx', '#helpPanel', '#v2about', '#vpool', '.rot-ask', '.st-cc', '.st-ts', '.ttk-layer', '.ttk-toast', 'iframe', '[class*=paddle]', '[style*=fixed]', '[data-over]']
# the first screen in English (page.html holds it in French): there before any program
HOME_EN = [
    ('<div id="ttl"><p><s style="--i:0">Filme-toi</s> <s style="--i:1">sur</s> <s style="--i:2">ton</s> <s style="--i:3">son.</s></p><p><s style="--i:4">On</s> <s style="--i:5">te</s> <s style="--i:6">fait</s> <s style="--i:7">le</s> <s style="--i:8">montage.',
     '<div id="ttl"><p><s style="--i:0">Rap</s> <s style="--i:1">your</s> <s style="--i:2">song</s> <s style="--i:3">on</s> <s style="--i:4">camera.</s></p><p><s style="--i:5">We</s> <s style="--i:6">do</s> <s style="--i:7">the</s> <s style="--i:8">edit.'),
    ('<span data-t="go">Filmer ma 1re prise</span>', '<span data-t="go">Film my first take</span>'),
    ('<span data-t="lbC">Compte</span>', '<span data-t="lbC">Account</span>'),
    ('<span data-t="foot">4,7/5 · Gratuit · Sans inscription</span>', '<span data-t="foot">4.7/5 · Free · No signup</span>'),
]


def make(out, src, meta, PAGE, VENDOR, ASSETS, app_js, css, markup, consent, fonts_v, note, icon, phone_mq, version, rot):
    v2 = src / 'v2'; read = lambda n: (v2 / n).read_text(encoding='utf-8')
    # 1. the pictures, each with its version in its name
    (out / 'img' / 'v2').mkdir(parents=True, exist_ok=True); at = {}
    for f in sorted((v2 / 'img').iterdir()):
        b = f.read_bytes(); n = ver(f.name, b); (out / 'img' / 'v2' / n).write_bytes(b); at[f.name] = IMG + n
    def paths(t, where):
        t = re.sub(r"(?<![\w/])a/([\w-]+\.(?:webp|jpg|mp4|json))", lambda m: at[m.group(1)], t)
        assert not re.search(r"['\"(]a/", t), where + ': an address without a version'
        return t
    def asset(name, text):
        b = text.encode('utf-8'); n = ver(name, b); (out / 'assets' / n).write_bytes(b); return '/assets/' + n
    # 2. the programs of the V2, in one file; the face finder is a module of its own (a worker)
    face = asset('visage.mjs', read('visage.mjs'))
    # (nuage-essai.js: an online space made up in the browser, for ?abonne on the test address of a branch, where nobody can sign in)
    js = '\n'.join('/* ' + n + '.js */\n' + read(n + '.js') for n in JS + (['nuage-essai'] if os.environ.get('STALAK_ABONNE') == '1' else []))
    # two functions with one name in a file: the second one silently takes the place of the first (30/12: every video read by the page's own player wiped the montage)
    for f in sorted(os.listdir(os.path.dirname(os.path.abspath(__file__)))):
        if f.endswith('.js'):
            names = re.findall(r'^(?:async )?function (\w+)', read(f), re.M); twice = sorted({n for n in names if names.count(n) > 1}); assert not twice, f + ': two functions named ' + ', '.join(twice)
    assert js.count("'visage.mjs'") == 1; js = js.replace("'visage.mjs'", json.dumps(face))
    prog = asset('v2.js', paths(js, 'v2.js'))
    # 3. the V1's program with the door of the V2 inside
    # STALAK_ABONNE=1: for the test address of a branch, with ?abonne to see the app as a subscriber does. Never on main
    app2 = asset('app2.js', phone_mq.rewrite(porte.patch(app_js, read('porte.js'), os.environ.get('STALAK_ABONNE') == '1')))
    sheet = paths(read('app.css'), 'app.css'); body = no_notes(paths(read('page.html'), 'page.html'))
    entry = paths(read('entree.js'), 'entree.js'); light = read('dehors.css'); boot = read('chargeur.js'); dress = paths(read('compte.css'), 'compte.css')
    hide = 'html.v2 body>*:not(#v2)' + ''.join(':not(' + s + ')' for s in OVER) + '{display:none!important}'
    for lang in ('en', 'fr'):
        t = porte.offer(markup[lang], lang); P = PAGE[lang]
        # 4. what Google reads and the links to the other pages: in the page itself, opened by « À propos de Stalak »
        about = []
        for mark in ('<section class="proof"', '<div class="bands"', '<footer class="ft"'):
            assert t.count(mark) == 1, 'the home of the V1: ' + mark + ' found ' + str(t.count(mark)) + ' times'
            i = t.index(mark); e = element(t, i); t = t[:i] + t[i + len(e):]; about.append(e)
        core = asset('core-' + lang + '.txt', no_notes('<style>' + css + '</style>\n<style>' + dress + '</style>\n' + t + rot(lang)))   # compte.css after the V1's sheet: its pages that open over the V2 look like it
        fr = lang == 'fr'; screen = body.replace('4,7/5', note['fr'])
        if not fr:
            for a, b in HOME_EN: assert screen.count(a) == 1, 'page.html: ' + a[:60]; screen = screen.replace(a, b.replace('4.7/5', note['en']))
        cfg = {'lang': lang, 'v': version, 'note': note[lang], 'core': core, 'prog': [*VENDOR, prog], 'app': ['/assets/' + consent, '/assets/' + ASSETS['account'], app2, '/assets/' + ASSETS['tiktok']],
               'm2': '/assets/' + ASSETS['mobile2'], 'm4': '/assets/' + ASSETS['mobile4'], 'old': '/fr/v1/' if fr else '/v1/'}
        pre = ''.join('<link rel="preload" as="image" href="' + at[n] + '"' + p + '>' for n, p in
                      (('home.jpg', ' fetchpriority="high"'), ('bouton.webp', ' fetchpriority="high"'), ('go-' + lang + '.webp', ' fetchpriority="high"'), ('bande.webp', '')))
        head = (meta(lang).replace('content="#1f6fd6"', 'content="#0b2f73"') + '<title>' + H.escape(P['title']) + '</title>\n' + icon + '\n'
                + '<script>' + read('langue.js').strip() + '</script>\n'
                + '<link rel="preload" href="/fonts/lilitaone.1e51d2fe.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/dmsans.355d0a35.woff2" as="font" type="font/woff2" crossorigin>\n'
                + '<link rel="stylesheet" href="/fonts/fonts.css?v=' + fonts_v + '">\n' + pre + '\n'
                + ''.join('<link rel="preload" as="script" href="' + p + '">' for p in [prog]) + '\n'
                + '<style>' + light + hide + '</style>\n'
                + '<script>window.STALAK_V2=' + json.dumps(cfg, ensure_ascii=False) + ';window.V2={homeV:fetch(' + json.dumps(at['accueil.mp4']) + ',{priority:"low"})};V2.homeV.catch(function(){});</script>\n')
        page = ('<!doctype html>\n<html lang="' + lang + '" class="v2">\n<head>\n' + head + '</head>\n<body>\n'
                + '<div id="v2" lang="' + lang + '"><template shadowrootmode="open"><style>' + sheet + '</style>\n' + screen + '</template></div>\n'
                + '<script>' + entry.strip() + '</script>\n'
                + '<div id="v2about" hidden><button type="button" class="v2x" aria-label="' + ('Fermer' if fr else 'Close') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h1>' + H.escape(P['title']) + '</h1><p>' + H.escape(P['ld']) + '</p>'
                + ''.join(about) + '</div>\n<script>' + boot.strip() + '</script>\n</body>\n</html>\n')
        d = out / 'fr' if fr else out
        # the V1, kept as « l'ancienne version », out of Google
        old = (d / 'index.html').read_text(encoding='utf-8')
        (d / 'v1').mkdir(exist_ok=True)
        av = '<meta name="stalak-version" content="%s">'; assert old.count(av % version) == 1, 'the version of the page'
        (d / 'v1' / 'index.html').write_text(old.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex,nofollow">', 1).replace(av % version, av % LAST_V1), encoding='utf-8')
        (d / 'index.html').write_text(no_notes(page), encoding='utf-8')
    return at
