"""Home and comfort on a phone (App, 23/12, audit mobile n° 6, 7, 11, 14, 15 and 16). Python Playwright, the built site alone.

    python3 build_site.py --domain stalak.app --email contact@stalak.app
    python3 tests/ui/accueil_confort_ui.py [folder for screenshots]

- the home loads the small copies of the example (never the real takes), a touch opens the real one with its sound;
- « Pick your best part », whatever the length;
- the words of an Android phone: no iPhone, iCloud, AirDrop or Voice Memos in the song sheet; the iPhone keeps its own;
- a song and no video: « Film now », « Pick my videos », « Keep my song for later »; kept, the home says so, the song sheet gives
  it back at the takes step; nothing said to be kept when the phone refuses;
- the smallest iPhones (375 × 553 and 320 × 568): every step on one screen, the preview at least 40 % of the height;
- 44 points to touch; the badges are not loaded with the app, and a free video is never without a mark.
(The opening, n° 4: refonte_mobile_ui.py.)"""
import functools, http.server, os, re, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _probe import add_probe
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHOTS = sys.argv[1] if len(sys.argv) > 1 else None
results = []
FLAGS = ''.join('window.__stalak%s=1;' % k for k in ('GuideOn', 'M2on', 'M3on', 'M4on', 'M5on', 'SCon'))
T = {'en': {'pass': 'Pick your best part', 'film': 'Film now', 'gal': 'Pick my videos', 'later': 'Keep my song for later', 'kept': 'Your song is saved!', 'wait': 'Your song is waiting', 'ko': 'couldn’t keep it'},
     'fr': {'pass': 'Choisis ton meilleur passage', 'film': 'Filmer maintenant', 'gal': 'Choisir mes vidéos', 'later': 'Garder mon son pour plus tard', 'kept': 'Ton son est gardé', 'wait': 'Ton son t’attend', 'ko': 'n’a pas pu le garder'}}


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info not in ('', None) and not ok else ''), flush=True)


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        p, r = self.translate_path(self.path), re.match(r'bytes=(\d+)-(\d*)', self.headers.get('Range') or '')
        try:
            if not r or not os.path.isfile(p): return super().do_GET()
            n = os.path.getsize(p); a = int(r[1]); b = min(int(r[2] or n - 1), n - 1)
            self.send_response(206); self.send_header('Content-Type', self.guess_type(p)); self.send_header('Accept-Ranges', 'bytes')
            self.send_header('Content-Range', 'bytes %d-%d/%d' % (a, b, n)); self.send_header('Content-Length', str(b - a + 1)); self.end_headers()
            with open(p, 'rb') as f: f.seek(a); self.wfile.write(f.read(b - a + 1))
        except (BrokenPipeError, ConnectionResetError): pass


def ev(pg, code): return pg.evaluate('s => __ev(s)', code)
def words(pg, sel): return re.sub(r'[\s\u00a0\u202f]+', ' ', pg.evaluate("s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).map(e => e.innerText).join(' | ')", sel)).strip()
def box(pg, sel): return pg.evaluate("s => { const e = [...document.querySelectorAll(s)].find(e => e.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, w: r.width, h: r.height }; }", sel)


def visit(b, base, lang, opts, init='', route=None):
    ctx = b.new_context(**opts, locale='en-US' if lang == 'en' else 'fr-FR'); ctx.add_init_script(FLAGS + init)
    ctx.route('**/api/**', lambda r: r.fulfill(status=204, body=''))
    if route: ctx.route(*route)
    pg = ctx.new_page(); pg.errs, pg.urls = [], []; pg.set_default_timeout(20000)
    pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200])); pg.on('request', lambda r: pg.urls.append(r.url)); pg.on('dialog', lambda d: d.accept())
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load'); ready(pg); return ctx, pg


def ready(pg): pg.wait_for_function('() => window.__ev && window.StalakM3 && window.__stalakHome', timeout=60000); pg.wait_for_timeout(1200)
def shot(pg, name):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, name + '.png'))


def song(pg, f):
    pg.set_input_files('#songFile', f); pg.wait_for_function("() => __ev('!!S.song && !!S.song.music && S.song.music.ready')", timeout=60000); pg.wait_for_timeout(1200)


def journey(b, base, lang, name, opts, ex, small):
    tag, t = name + ' ' + lang, T[lang]; ctx, pg = visit(b, base, lang, opts); vh = pg.evaluate('innerHeight')
    vids = [u for u in pg.urls if u.endswith('.mp4')]
    check(tag + ' : l’accueil ne charge que les petites copies de l’exemple', vids and all('/demo/lob/' in u for u in vids), vids)
    check(tag + ' : aucun badge chargé avec l’appli', not [u for u in pg.urls if 'badge-' in u])
    p = box(pg, '#mhPill'); check(tag + ' : la pastille « Stalak Pro » : 44 points', p and p['h'] >= 43.5, p)
    pg.locator('.lob-l').click(); pg.wait_for_selector('#lobView video')
    check(tag + ' : une prise touchée s’ouvre en grand, la vraie vidéo', pg.evaluate("document.querySelector('#lobView video').src").endswith('/demo/example/take2.mp4')); pg.locator('.lobv-x').click()
    # the song sheet and its help
    pg.locator('#mhNew').click(force=True); pg.wait_for_selector('.m3-son.on'); w = words(pg, '.m3-son'); pg.locator('.m3-son .op[data-k=help]').click(); low = []
    for k in ('wa', 'ad', 'vo'):
        pg.locator('.m3-son .tb [data-t=%s]' % k).click(); w += ' ' + words(pg, '.m3-son'); g = box(pg, '.m3-son .go'); low.append(round(g['b']) <= vh)
        check(tag + ' : aide « %s » : les onglets font 44 points' % k, all(h >= 43.5 for h in pg.evaluate("[...document.querySelectorAll('.m3-son .tb button')].map(b => b.getBoundingClientRect().height)")))
    ios = re.findall(r'iPhone|iCloud|AirDrop|Voice Memos|Dictaphone', w)
    check(tag + (' : textes d’Android (rien de l’iPhone)' if 'Pixel' in name else ' : textes de l’iPhone'), (not ios and 'Quick Share' in w and 'Google Drive' in w) if 'Pixel' in name else len(set(ios)) >= 3, ios)
    check(tag + ' : aide : le bouton des fichiers toujours visible', all(low), low); shot(pg, 'ac-aide-' + tag.replace(' ', '-'))
    pg.evaluate("document.querySelector('.m3-son').classList.remove('on')")
    # the passage
    song(pg, ex + 'song.mp3'); a = words(pg, '.m3-h')
    check(tag + ' : « %s »' % t['pass'], a == t['pass'], a); n, l, d = box(pg, '#next1'), box(pg, '.m3-lis button'), box(pg, '#songDrop')
    check(tag + ' : « Écouter » et « Changer de son » au-dessus du bouton, 44 points', l['b'] <= n['t'] and d['b'] <= n['t'] and l['h'] >= 43.5 and d['h'] >= 43.5, [l, d, n]); shot(pg, 'ac-passage-' + tag.replace(' ', '-'))
    # no video yet
    pg.locator('#next1').click(force=True); pg.wait_for_selector('.m3-later:visible'); pg.wait_for_timeout(500); w = words(pg, '#recOpen, .m3-gal, .m3-later')
    check(tag + ' : son sans vidéo : filmer, choisir, garder pour plus tard', t['film'] in w and t['gal'] in w and t['later'] in w and not box(pg, '#next2'), w)
    c, r, g, k = box(pg, '.m3-ph'), box(pg, '#recOpen'), box(pg, '.m3-gal'), box(pg, '.m3-later')
    check(tag + ' : rien ne se chevauche', c['b'] <= r['t'] and r['b'] <= g['t'] and g['b'] <= k['t'] + 2 and k['b'] <= vh, [c, r, g, k]); shot(pg, 'ac-sans-video-' + tag.replace(' ', '-'))
    pg.locator('.m3-later').click(); pg.wait_for_selector('.m3-keep.on'); w = words(pg, '.m3-keep h2')
    check(tag + ' : « %s »' % t['kept'], t['kept'] in w, w); shot(pg, 'ac-garde-' + tag.replace(' ', '-'))
    with pg.expect_navigation(): pg.locator('.m3-keep .kg').click()
    ready(pg); w = words(pg, '#lobSay'); check(tag + ' : l’accueil le rappelle', t['wait'] in w, w)
    pg.locator('#mhNew').click(force=True); pg.locator('.m3-son .op[data-k=kp]').click(); pg.wait_for_function("() => __ev('!!S.song && S.step === 2')")
    pg.wait_for_timeout(500); check(tag + ' : le son revient à l’étape des prises', words(pg, '.m3-later') == t['later'] and not pg.evaluate("localStorage.getItem('stalak:songLater')"))
    # the edit
    pg.set_input_files('#takeFiles', [ex + 'take2.mp4', ex + 'take3.mp4']); pg.wait_for_function("() => __ev('readyTakes().length === 2')", timeout=90000); pg.wait_for_timeout(600)
    check(tag + ' : avec des prises : les deux boutons et « Créer mon snippet » reviennent', not box(pg, '.m3-later') and box(pg, '#next2') and t['gal'] not in words(pg, '.m3-gal'))
    pg.locator('#next2').click(force=True); pg.wait_for_function("() => __ev('S.step === 4 && S.cuts.length > 0')", timeout=90000); pg.wait_for_timeout(1500)
    v, tl, e = box(pg, '#view'), box(pg, '.m3-tools'), box(pg, '#expFab .expbar-go')
    check(tag + ' : montage : aperçu, outils et export sur un écran', v['t'] >= 0 and pg.evaluate("[...document.querySelectorAll('.m3-tools button')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect().bottom)[0]") <= e['t'] + 1 and v['h'] >= vh * (.4 if small else .3), [v, tl, e]); shot(pg, 'ac-montage-' + tag.replace(' ', '-'))
    pg.locator('.m3-tools button[data-tool=cuts]').click(); pg.wait_for_timeout(450); x, i = box(pg, 'label.chk.best'), box(pg, '#bestChk')
    check(tag + ' : « Meilleure prise auto » : 44 points, la case 28', x['h'] >= 43.5 and i['w'] >= 27, [x, i])
    check(tag + ' : un seul badge chargé pour le montage', len({u for u in pg.urls if 'badge-' in u}) == 1, [u for u in pg.urls if 'badge-' in u])
    wide = pg.evaluate('document.documentElement.scrollWidth - innerWidth'); check(tag + ' : rien de plus large que l’écran, aucune erreur', wide <= 1 and not pg.errs, [wide, pg.errs]); ctx.close()


MARK = """(async () => { const c = document.createElement('canvas'); c.width = 360; c.height = 640; const x = c.getContext('2d'); wmDraw(x, 1, 360, 640); const d = x.getImageData(0, 0, 360, 640).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n; })()"""


def marks(b, base, opts, ex):
    for ko in (False, True):
        tag = 'filigrane, badge ' + ('impossible à charger' if ko else 'chargé')
        ctx, pg = visit(b, base, 'en', opts, route=('**/assets/badge-*', lambda r: r.abort()) if ko else None); song(pg, ex + 'song.mp3'); ev(pg, "S.wm = true; S.wmB = wmMark()")
        pg.evaluate("() => __ev('badgeReady()')"); plain = ev(pg, '!!S.wmPlain')
        ev(pg, 'S.exporting = true'); n = pg.evaluate('s => __ev(s)', MARK); ev(pg, 'S.exporting = false')
        check(tag + ' : la vidéo gratuite porte toujours une marque', n > 300 and plain == ko, [n, plain]); ctx.close()


def refused(b, base, opts, ex):
    ctx, pg = visit(b, base, 'fr', opts, init="IDBObjectStore.prototype.put = function () { throw new DOMException('no', 'QuotaExceededError'); };"); song(pg, ex + 'song.mp3')
    pg.locator('#next1').click(force=True); pg.locator('.m3-later').click(); pg.wait_for_selector('.m3-keep.on', timeout=30000); w = words(pg, '.m3-keep')
    check('téléphone qui refuse : c’est dit, rien n’est promis', T['fr']['ko'] in w and T['fr']['kept'] not in w and not pg.evaluate("localStorage.getItem('stalak:songLater')"), w)
    pg.locator('.m3-keep .kg').click(); check('téléphone qui refuse : le son est encore là', ev(pg, '!!S.song && S.step === 2')); ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-ac-'); site = os.path.join(tmp, 'site'); shutil.copytree(os.path.join(ROOT, 'public'), site); add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base, ex = 'http://127.0.0.1:%d/' % srv.server_address[1], site + '/demo/example/'; only = os.environ.get('ONLY', '')
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); se = p.devices['iPhone SE (3rd gen)']; size = lambda w, h: {**se, 'viewport': {'width': w, 'height': h}, 'screen': {'width': w, 'height': h}}
        for name, opts, lang, small in (('SE 375x553', size(375, 553), 'fr', True), ('SE 320x568', size(320, 568), 'en', True), ('SE 320x568', size(320, 568), 'fr', True), ('iPhone 13', p.devices['iPhone 13'], 'en', False), ('Pixel 7', p.devices['Pixel 7'], 'fr', False), ('Pixel 7', p.devices['Pixel 7'], 'en', False)):
            if not only or only in name + ' ' + lang: journey(b, base, lang, name, opts, ex, small)
        if not only or only == 'reste': marks(b, base, p.devices['iPhone 13'], ex); refused(b, base, p.devices['iPhone 13'], ex)
        b.close()
    shutil.rmtree(tmp, ignore_errors=True); bad = results.count(False); print('%d vérifications, %d en échec' % (len(results), bad)); return 1 if bad else 0


if __name__ == '__main__': sys.exit(main())
