"""Test of the person's own video on « Export your snippet » (27/12/2026, owner; src/sprint.js askVideo, src/app.js askShots).
The whole video with and without the Stalak watermark, the free button and the paid one in sight without scrolling (phone 390 px,
computer), the 1 € offer or the usual Pro card unchanged, the pictures kept when the card is written again, the other shapes
(4:5, 1:1, 16:9), « reduce motion », no picture possible (the screen of before), and a real free export touched at once.

    python3 tests/ui/ecran_avant_export_ui.py public/ [folder for the pictures] [fr|en|formes|tailles|export]   (no part: everything)"""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _probe import add_probe

PUBLIC = os.path.abspath(sys.argv[1])
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
PART = sys.argv[3] if len(sys.argv) > 3 else None
results = []
AMT = lambda m, y: {'month': {'amount': m, 'currency': 'USD'}, 'year': {'amount': y, 'currency': 'USD'}}
CFG = {'paddle': {'environment': 'sandbox', 'clientToken': 'test_x', 'prices': {'pro': {'month': 'pm', 'year': 'py'}, 'creator': {'month': 'cm', 'year': 'cy'}, 'month': 'pm', 'year': 'py', 'proOffer1': 'o1'}},
       'plans': {'pro': AMT('7.99', '49.99'), 'creator': AMT('14.99', '99.99')}, 'trial': None}
W = {'fr': {'x': 'Avec', 'y': 'Sans', 'free': 'Exporter gratuitement', 'go': 'Retire le filigrane pour 1 €', 'pro': 'Prendre Pro', 'p': {'today': '1 €', 'then': '7,99 $'}},
     'en': {'x': 'With', 'y': 'Without', 'free': 'Export for free', 'go': 'Remove the watermark for €1', 'pro': 'Get Pro', 'p': {'today': '€1', 'then': '$7.99'}}}
INIT = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; window.__stalakSCon = 1; try { localStorage.setItem("stalak:tuto", "1"); '
        'localStorage.setItem("stalak:onbdone", "1"); localStorage.setItem("stalak:hadAcct", "1"); } catch(e){}')
# where things are, and what the two pictures hold: the same picture but for the watermark (a small part of it)
LOOK = """() => { const q = s => document.querySelector('.sc-exp ' + s), b = s => { const e = q(s); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const cv = [...document.querySelectorAll('.sc-ba canvas')], px = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let diff = 0, lit = 0, n = 0;
  if (cv.length === 2){ const a = px(cv[0]), d = px(cv[1]); n = a.length / 4; for (let i = 0; i < a.length; i += 4){ if (Math.abs(a[i] - d[i]) + Math.abs(a[i + 1] - d[i + 1]) + Math.abs(a[i + 2] - d[i + 2]) > 24) diff++; if (a[i] + a[i + 1] + a[i + 2] > 60) lit++; } }
  const cut = [...document.querySelectorAll('.sc-exp .sc-card, .sc-exp .sc-btn, .sc-exp .sc-h, .sc-exp .sc-ck li, .sc-exp .sc-ch strong, .sc-exp .sc-fine')].filter(e => { const r = e.getBoundingClientRect(), c = e.closest('.sc-card').getBoundingClientRect ? e.closest('.sc-card').getBoundingClientRect() : r; return r.left < -0.5 || r.right > innerWidth + 0.5 || e.scrollWidth > e.clientWidth + 1 || r.right > c.right + 0.5; }).map(e => e.className);
  return { vh: innerHeight, vid: b('.sc-ba'), h: b('.sc-h'), m: b('.sc-m'), free: b('.sc-gofree'), fc: b('.sc-free'), pro: b('.sc-gopro'), pc: b('.sc-pro'), all: b('.sc-all'), n: cv.length, diff: n ? diff / n : 0, lit: n ? lit / n : 0, cut,
    side: document.documentElement.scrollWidth <= document.documentElement.clientWidth && document.querySelector('.sc-exp').scrollWidth <= document.querySelector('.sc-exp').clientWidth }; }""".replace("c = e.closest('.sc-card').getBoundingClientRect ? e.closest('.sc-card').getBoundingClientRect() : r", "k = e.closest('.sc-card'), c = k ? k.getBoundingClientRect() : r")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)[:500]) if info and not ok else ''), flush=True)
def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def tx(pg, s): return ' '.join((pg.locator(s).first.text_content() or '').replace('\u00a0', ' ').replace('\u202f', ' ').split())
def shot(pg, n):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, n + '.png'))
def over(a, b): return bool(a and b and a['l'] < b['r'] - 0.5 and b['l'] < a['r'] - 0.5 and a['t'] < b['b'] - 0.5 and b['t'] < a['b'] - 0.5)


def page(b, PW, base, lang, dev, right=True, calm=False):
    kw = dict(PW.devices[dev]) if dev != 'ordinateur' else {'viewport': {'width': 1280, 'height': 800}}
    ctx = b.new_context(**kw, locale='fr-FR' if lang == 'fr' else 'en-US', reduced_motion='reduce' if calm else 'no-preference'); ctx.add_init_script(INIT); sent = []
    me = {'user': {'id': 'u', 'email': 'a@example.com', 'displayName': 'x'}, 'entitlements': {'plan': 'free', 'features': [], 'limits': {}, 'trialEligible': False, 'offer1Eligible': right}}

    def api(r):
        u = r.request.url.split('?')[0]
        if u.endswith('/api/me') or u.endswith('/api/config'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(me if u.endswith('me') else CFG))
        if u.endswith('/api/event'):
            try: sent.append(json.loads(r.request.post_data or '{}').get('name'))
            except Exception: pass
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('fr/' if lang == 'fr' else ''), wait_until='load')
    pg.wait_for_function('() => window.__ev && window.StalakSprint && StalakSprint.exportAsk && __ev("!!(ACCT && ACCT.state.user)")', timeout=60000)
    ev(pg, 'ACCT.offerPrices = () => Promise.resolve(%s), 0' % json.dumps(W[lang]['p'])); ev(pg, "$('#demoBtn').click()")
    pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=60000); pg.wait_for_timeout(700)
    return ctx, pg, errs, sent


def ask(pg, wait=True):
    pg.evaluate('() => { __ev("exportOne()"); }')
    if wait: pg.wait_for_selector('.sc-ba.on canvas >> nth=1', state='attached', timeout=15000); pg.wait_for_timeout(900)


def run(b, PW, base, lang, dev):
    w, tag = W[lang], '%s %s' % (dev, lang); ctx, pg, errs, sent = page(b, PW, base, lang, dev)
    cur = ev(pg, 'S.cursor'); ask(pg); o = pg.evaluate(LOOK); shot(pg, '%s-%s' % (dev.replace(' ', ''), lang))
    check(tag + ' : sa vidéo est là, en entier (9:16), deux images', o['n'] == 2 and o['vid'] and abs((o['vid']['r'] - o['vid']['l']) / (o['vid']['b'] - o['vid']['t']) - 9 / 16) < 0.02, o)
    check(tag + ' : une vraie image (pas noire), la même des deux côtés sauf le filigrane', o['lit'] > 0.3 and 0.001 < o['diff'] < 0.06, (o['lit'], o['diff']))
    check(tag + ' : « %s » / « %s »' % (w['x'], w['y']), [tx(pg, '.sc-ba-x'), tx(pg, '.sc-ba-y')] == [w['x'], w['y']])
    check(tag + ' : le bouton gratuit est un vrai bouton (44 px), l’offre à 1 € inchangée', tx(pg, '.sc-gofree') == w['free'] and o['free']['b'] - o['free']['t'] >= 44 and tx(pg, '.sc-gopro') == w['go'], (tx(pg, '.sc-gopro'), o['free']))
    check(tag + ' : un seul bouton jaune ; rien de coupé, pas de défilement sur le côté', pg.locator('.sc-exp .sc-btn.sc-y').count() == 1 and o['cut'] == [] and o['side'], o['cut'])
    k = [o[x] for x in ('vid', 'h', 'fc', 'pc', 'all')]
    check(tag + ' : les blocs ne se touchent pas', not any(over(k[i], k[j]) for i in range(5) for j in range(i)) and not over(o['m'], o['fc']), k)
    if dev != 'iPhone SE': check(tag + ' : la vidéo et les deux boutons visibles sans défiler', max(o['free']['b'], o['pro']['b'], o['vid']['b']) <= o['vh'], (o['free'], o['pro'], o['vh']))
    pg.evaluate("() => document.dispatchEvent(new CustomEvent('stalak:plans'))"); pg.wait_for_timeout(200); o2 = pg.evaluate(LOOK)
    check(tag + ' : les cartes réécrites, les images restent', o2['n'] == 2 and o2['vid'] is not None and o2['diff'] == o['diff'], o2)
    check(tag + ' : compteurs export_ask et export_ask_video', sent.count('export_ask') == 1 and sent.count('export_ask_video') == 1, sent)
    pg.locator('.sc-exp .sc-bk').click(); pg.wait_for_timeout(500)
    check(tag + ' : retour : le montage intact, l’aperçu là où il était, avec son filigrane', pg.locator('.sc').count() == 0 and ev(pg, 'S.cuts.length > 0 && !S.exporting && !S.wmHide && !S.snap && S.askShot === null') and abs(ev(pg, 'S.cursor') - cur) < 0.01)
    check(tag + ' : aucune erreur', not errs, errs); ctx.close()


def run_sizes(b, PW, base):
    # (27/12, seen on the test site at 375 x 812) the tall and narrow phones: the title, the mascot and the free card keep their room
    ctx, pg, errs, sent = page(b, PW, base, 'fr', 'iPhone 13')
    for w, h in ((360, 640), (360, 740), (375, 667), (375, 812), (393, 852), (412, 915), (430, 932)):
        pg.set_viewport_size({'width': w, 'height': h}); ask(pg); o = pg.evaluate(LOOK); shot(pg, 'taille-%dx%d' % (w, h))
        room = pg.evaluate("""() => { const g = document.createRange(), q = s => document.querySelector('.sc-exp ' + s), rs = s => { g.selectNodeContents(q(s)); return [...g.getClientRects()]; }, m = q('.sc-m').getBoundingClientRect(), c = q('.sc-free').getBoundingClientRect(), p = q('.sc-free .sc-ch strong').getBoundingClientRect();
          const last = rs('.sc-h').sort((a, b) => b.bottom - a.bottom)[0]; return [Math.round(m.left - Math.max(...rs('.sc-h').filter(r => r.bottom > m.top + 6).map(r => r.right))), Math.round(c.right - p.right), Math.round(c.top - last.bottom)]; }""")
        check('taille %d × %d : titre, mascotte et prix ne se touchent pas, la carte gratuite à côté de la vidéo, les deux boutons visibles' % (w, h), room[0] >= 0 and room[1] >= 8 and room[2] >= 2 and not o['cut'] and max(o['free']['b'], o['pro']['b']) <= h and abs(o['fc']['b'] - o['vid']['b']) <= 14, (o['fc'], o['vid'], room, o['cut'], o['pro']))
        pg.locator('.sc-exp .sc-bk').click(); pg.wait_for_timeout(300)
    # another picture asked while this one is being made (the phone turned): still the right moment, without the name of the take
    PIX = "() => { const c = document.querySelector('.sc-ba-in > canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; if (!window.__px){ window.__px = d; return 0; } let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - window.__px[i]) > 24) n++; return n / (d.length / 4); }"
    ask(pg); pg.evaluate(PIX); pg.locator('.sc-exp .sc-bk').click(); pg.wait_for_timeout(500); ev(pg, 'showFrame(S.segStart + 0.2), 0'); pg.wait_for_timeout(600)
    ev(pg, "window.__o = showFrame, window.__n = 0, showFrame = t => { const p = window.__o(t); if (S.snap && window.__n++ < 2) window.__o(t); return p; }, 0"); ask(pg); d = pg.evaluate(PIX)
    check('une autre image demandée en même temps : la bonne image quand même', ev(pg, 'window.__n') >= 3 and d < 0.02, (d, ev(pg, 'window.__n')))
    ctx.close()


def run_shapes(b, PW, base):
    ctx, pg, errs, sent = page(b, PW, base, 'fr', 'iPhone 13', right=False)
    for f in json.loads(ev(pg, 'JSON.stringify(Object.keys(FORMATS))')):
        ev(pg, "setFormat('%s'), 0" % f); pg.wait_for_timeout(300); ask(pg); o = pg.evaluate(LOOK); ar = ev(pg, 'W / H'); shot(pg, 'forme-' + f)
        check('forme %s : entière, rien de coupé, les deux boutons visibles, la carte Pro habituelle sans le droit à 1 €' % f, o['n'] == 2 and abs((o['vid']['r'] - o['vid']['l']) / (o['vid']['b'] - o['vid']['t']) / ar - 1) < 0.06 and not o['cut'] and o['side'] and o['pro']['b'] <= o['vh'] and tx(pg, '.sc-gopro') == W['fr']['pro'], o)
        pg.locator('.sc-exp .sc-bk').click(); pg.wait_for_timeout(400)
    ev(pg, "window.__sf = showFrame, showFrame = () => Promise.reject(new Error('x')), 0"); ask(pg, False); pg.wait_for_timeout(1200)
    check('pas d’image possible : l’écran d’avant, avec ses deux boutons', pg.locator('.sc-ba').count() == 0 and pg.locator('.sc-vt, .sc-vw').count() == 0 and pg.locator('.sc-gofree').count() == 1 and ev(pg, '!S.wmHide && !S.snap'))
    check('formes : aucune erreur', not errs, errs); ctx.close()
    ctx, pg, errs, sent = page(b, PW, base, 'fr', 'iPhone 13', calm=True); ask(pg); shot(pg, 'mouvement-reduit')
    check('mouvement réduit : rien ne bouge, « Avec » et « Sans » visibles tous les deux', pg.evaluate("() => ['.sc-ba-w', '.sc-ba-l', '.sc-ba-x', '.sc-ba-y'].every(s => { const c = getComputedStyle(document.querySelector(s)); return c.animationName === 'none' && c.opacity === '1'; })")); ctx.close()


def run_export(b, PW, base):
    ctx, pg, errs, sent = page(b, PW, base, 'en', 'iPhone 13')
    # touched at once, before the picture is drawn: the video is made as usual, with its watermark
    pg.evaluate('() => { __ev("exportOne()"); const k = setInterval(() => { const x = document.querySelector(".sc-gofree"); if (x){ clearInterval(k); window.__early = !document.querySelector(".sc-ba.on"); x.click(); } }, 1); }')
    pg.wait_for_function('() => __ev("S.done === true && !S.exporting")', timeout=120000)
    check('export gratuit touché tout de suite : la vidéo est faite, avec son filigrane', ev(pg, '!!lastBlob && S.lastWm === true && !S.wmHide') and 'export_ok' in sent, sent)
    check('… et touché avant que l’image soit prête', pg.evaluate('() => window.__early === true'))
    ev(pg, "S.lastDemo = false, doneUi(), 0")   # (the example has no comparison at the end: as for a video of the person's own)
    pg.wait_for_function('() => __ev("cmpReady === lastBlob")', timeout=20000); shot(pg, 'fin')
    check('l’écran de fin garde sa comparaison', ev(pg, "$('#cmpB').width === 720 && !!$('#resultVideo').dataset.poster")); check('export : aucune erreur', not errs, errs); ctx.close()


def main():
    site = os.path.join(tempfile.mkdtemp(prefix='ask-'), 'site'); shutil.copytree(PUBLIC, site); add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as PW:
        b = PW.chromium.launch()
        for lang in ('fr', 'en'):
            if PART in (None, lang):
                for dev in ('iPhone 13', 'iPhone SE', 'ordinateur'): run(b, PW, base, lang, dev)
        if PART in (None, 'formes'): run_shapes(b, PW, base)
        if PART in (None, 'tailles'): run_sizes(b, PW, base)
        if PART in (None, 'export'): run_export(b, PW, base)
        b.close()
    srv.shutdown(); print('%d/%d' % (sum(results), len(results))); sys.exit(0 if results and all(results) else 1)


if __name__ == '__main__': main()
