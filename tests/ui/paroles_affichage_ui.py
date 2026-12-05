"""(5/12, owner's video, iPhone, Creator Plus) the lyrics step on a phone: the preview centred in its own frame (no empty block,
not stuck over the page), no jump between « Sync by tapping », the TAP mode and back, nothing hidden under « Continue »,
one single « Stop » while tapping. iPhone SE, 12 and 15 Pro Max, English and French, keyboard open or closed.

    python3 tests/ui/paroles_affichage_ui.py <public>      (after python3 build_site.py)"""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _probe import add_probe
_t = tempfile.mkdtemp(); PUBLIC = _t + '/s'; shutil.copytree(os.path.abspath(sys.argv[1]), PUBLIC); add_probe(PUBLIC)
SHOTS = os.environ.get('STALAK_UI_SHOTS')
ME = {'user': {'id': 'u1', 'email': 'a@b.co', 'displayName': 'sayso'}, 'entitlements': {'plan': 'creator', 'features': ['nowm', 'clip', 'fx', 'text', 'filters', 'lyrics'], 'limits': {}}, 'stats': {'videosWeek': 3}}
INIT = ('window.__stalakM2on=1;window.__stalakM3on=1;window.__stalakM4on=1;window.__stalakM5on=1;window.__stalakGuideOn=1;'
        'try{["stalak:onbdone","stalak:tuto","stalak:gd:home","stalak:gd2","stalak:gdoff","stalak:proThanks:u1"].forEach(k => localStorage.setItem(k, "1"));}catch(e){}')
res = []
def check(n, ok, info=''):
    res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + (('  — ' + str(info)[:300]) if not ok else ''), flush=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=PUBLIC)); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = 'http://127.0.0.1:%d/' % srv.server_port
GEO = """() => { const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  const r = s => { const e = typeof s === 'string' ? document.querySelector(s) : s; if (!vis(e)) return null; const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const nav = r('.m3-nav[data-m3="3"]'), bar = r('.m3-bar'), st = document.querySelector('#work .stage'), cs = st ? getComputedStyle(st) : null, cv = r('#view'), v = document.querySelector('#view');
  // what the person reads or touches in the step, and how much of each lies under « Continue » once the page is at its end
  const items = [...document.querySelectorAll('#p3 button, #p3 textarea, #p3 p, #p3 .tapnow, #p3 .tapnext, #p3 li, #p3 label.btn, .m3-ly button, #playBtn')].filter(vis);
  return { vw: innerWidth, vh: innerHeight, sy: Math.round(scrollY), sh: document.documentElement.scrollHeight, nav, bar, cv,
    stage: cs && vis(st) ? { pos: cs.position, bg: cs.backgroundColor, shadow: cs.boxShadow, box: r(st) } : null, ratio: v && v.width ? v.width / v.height : 0,
    head: r('.m3-head .m3-h'), under: nav ? items.filter(e => e.getBoundingClientRect().bottom > nav.t + 1 && e.getBoundingClientRect().top < nav.b).map(e => (e.id || e.className || e.tagName) + ':' + e.innerText.slice(0, 24)) : [],
    stops: [...document.querySelectorAll('button')].filter(vis).filter(b => /^(■\\s*)?(Stop|Arrêter|Stopper)$/i.test(b.innerText.trim())).map(b => b.id || b.className),
    cls: document.documentElement.className.split(' ').filter(c => /^m3(lyw|tap|s\\d)$/.test(c)).sort().join(' '), tapCancel: r('#tapCancel'), tapBtn: r('#tapBtn') }; }"""
def geo(pg): return pg.evaluate(GEO)
def end(pg): pg.evaluate('() => scrollTo(0, 1e6)'); pg.wait_for_timeout(350); return geo(pg)
def preview_ok(g):
    """the preview: in the page, centred, whole, with nothing empty beside it"""
    cv, st = g['cv'], g['stage']
    return bool(cv and st and st['pos'] != 'sticky' and st['pos'] != 'fixed' and st['bg'] == 'rgba(0, 0, 0, 0)' and st['shadow'] == 'none' and abs((cv['l'] + cv['r']) / 2 - g['vw'] / 2) <= 1.5
                and cv['l'] >= 0 and cv['r'] <= g['vw'] and cv['h'] >= 70 and abs(cv['w'] / cv['h'] - g['ratio']) < 0.03)
def run(b, pw, dev, lang):
    tag = '%s %s' % (dev, lang)
    ctx = b.new_context(**pw.devices[dev], locale='en-US'); ctx.add_init_script(INIT)
    ctx.route('**/api/**', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps(ME)) if r.request.url.split('?')[0].endswith('/api/me') else r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    ev = lambda code: pg.evaluate('c => __ev(c)', code)
    def shot(n):
        if SHOTS: pg.screenshot(path=os.path.join(SHOTS, '%s-%s-%s.png' % (dev.replace(' ', ''), lang, n)))
    pg.goto(base + ('fr/' if lang == 'fr' else ''), wait_until='load'); pg.wait_for_function('() => typeof window.__ev === "function"', timeout=60000); pg.wait_for_timeout(2000)
    ev("$('#demoBtn').click()"); pg.wait_for_function("() => __ev('!!(S.song && S.song.demo && S.cuts.length)')", timeout=60000); pg.wait_for_timeout(1200)
    ev('go(3)'); pg.wait_for_timeout(1800); vh0 = pg.viewport_size
    g = geo(pg); shot('1-choix')
    check(tag + ' : étape 3 : le titre entier sous la barre du haut, pas d’aperçu', g['head'] and g['head']['t'] >= g['bar']['b'] - 14 and not g['stage'] and g['sy'] == 0, (g['head'], g['bar']))
    # --- « Automatic » (Creator Plus): its panel, nothing under « Continue »
    pg.locator('.m3-ly button[data-m="auto"]').click(); pg.wait_for_timeout(700); g = end(pg)
    check(tag + ' : « Automatique » : rien sous « Continue » en bas de page', g['under'] == [] and g['nav'], g['under'])
    # --- « I paste my lyrics »
    pg.evaluate('() => scrollTo(0, 0)'); pg.locator('.m3-ly button[data-m="paste"]').click(); pg.wait_for_timeout(700)
    pg.fill('#lyText', 'First line of the song\nSecond line here\nThird line comes\nFourth and last'); pg.wait_for_timeout(200)
    # the keyboard open: the screen loses its lower part
    pg.set_viewport_size({'width': vh0['width'], 'height': vh0['height'] - 250}); pg.locator('#lyText').focus(); pg.wait_for_timeout(500); g = end(pg); shot('2-clavier')
    check(tag + ' : clavier ouvert : rien sous « Continue », la page défile jusqu’au bout', g['under'] == [], g['under'])
    pg.evaluate('() => document.activeElement && document.activeElement.blur()'); pg.set_viewport_size(vh0); pg.wait_for_timeout(500); g = end(pg); shot('3-colle-bas')
    check(tag + ' : « Je colle mes paroles » : boutons et phrase d’aide au-dessus de « Continue »', g['under'] == [] and not g['stage'], g['under'])
    # --- « Sync by tapping », from the bottom of the page
    pg.locator('#tapStart').click(); pg.wait_for_timeout(1500); g = geo(pg); shot('4-tap')
    check(tag + ' : TAP : la page repart du haut, sans défiler (tout tient à l’écran)', g['sy'] == 0 and g['sh'] <= g['vh'] + 1 and 'm3tap' in g['cls'], (g['sy'], g['sh'], g['vh'], g['cls']))
    check(tag + ' : TAP : l’aperçu centré, entier, sans bloc vide ni fond, pas collé en haut', preview_ok(g), (g['cv'], g['stage'], g['ratio']))
    check(tag + ' : TAP : un seul « Stop », pas de « Continue », TAP et Stop entiers à l’écran', g['stops'] == ['tapCancel'] and not g['nav'] and g['tapCancel'] and g['tapCancel']['b'] <= g['vh'] and g['tapBtn']['t'] >= g['cv']['b'], (g['stops'], g['nav'], g['tapCancel']))
    a = geo(pg); pg.wait_for_timeout(900); bq = geo(pg)
    check(tag + ' : TAP : rien ne bouge pendant la lecture', a['cv'] == bq['cv'] and a['tapBtn'] == bq['tapBtn'] and bq['sy'] == 0, (a['cv'], bq['cv']))
    # --- « Stop »: back to the pasted lyrics, from the top, no preview left
    pg.locator('#tapCancel').click(); pg.wait_for_timeout(900); g = geo(pg)
    check(tag + ' : Stop : retour aux paroles collées, en haut de page, titre entier, plus d’aperçu', g['sy'] == 0 and not g['stage'] and g['head'] and g['head']['t'] >= g['bar']['b'] - 14 and g['cls'] == 'm3s3' and g['nav'], (g['sy'], g['cls'], g['head']))
    # --- tapped to the end: the lines, with the preview
    pg.locator('#tapStart').click(); pg.wait_for_timeout(1500)
    for k in range(4): ev('doTap()'); pg.wait_for_timeout(450)
    pg.wait_for_function("() => __ev('!tapping')", timeout=15000); pg.wait_for_timeout(900); g = geo(pg); shot('5-cale')
    check(tag + ' : paroles calées : la page repart du haut, l’aperçu centré et entier, un seul bouton de lecture', g['sy'] == 0 and preview_ok(g) and g['cls'] == 'm3lyw m3s3' and g['nav'], (g['sy'], g['cv'], g['stage'], g['cls']))
    g = end(pg); shot('6-cale-bas')
    check(tag + ' : paroles calées : la dernière phrase au-dessus de « Continue »', g['under'] == [], g['under'])
    # --- « Sync automatically » again from the lines
    pg.evaluate('() => scrollTo(0, 0)'); pg.locator('#autoAgain').click()
    try: pg.wait_for_function("() => __ev('!autoBusy')", timeout=90000)
    except Exception: pass
    pg.wait_for_timeout(1200); g = geo(pg)
    check(tag + ' : « Caler automatiquement » : mise en page stable (aperçu centré ou absent, jamais collé)', (not g['stage']) or preview_ok(g), (g['cv'], g['stage']))
    g = end(pg); check(tag + ' : « Caler automatiquement » : rien sous « Continue »', g['under'] == [], g['under'])
    # --- back to the takes, and forward again
    ev('go(2)'); pg.wait_for_timeout(900); g = geo(pg)
    check(tag + ' : retour à l’étape 2 : plus rien de l’étape des paroles, page en haut', 'm3lyw' not in g['cls'] and 'm3tap' not in g['cls'] and g['sy'] == 0, g['cls'])
    ev('go(3)'); pg.wait_for_timeout(1200); g = geo(pg)
    check(tag + ' : de nouveau l’étape 3 : en haut, l’aperçu centré (ou absent)', g['sy'] == 0 and ((not g['stage']) or preview_ok(g)), (g['sy'], g['cv'], g['stage']))
    check(tag + ' : aucune erreur dans la page', not errs, errs[:3]); ctx.close()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args=['--autoplay-policy=no-user-gesture-required'])
    for dev in ('iPhone SE', 'iPhone 12', 'iPhone 15 Pro Max'):
        for lang in ('en', 'fr'):
            try: run(b, pw, dev, lang)
            except Exception as e: check('%s %s : déroulé complet' % (dev, lang), False, str(e)[:300])
    b.close()
print('%d/%d réussis' % (sum(res), len(res))); sys.exit(0 if all(res) else 1)
