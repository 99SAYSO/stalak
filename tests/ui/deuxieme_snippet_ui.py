"""Test of the 4 points of 23/12/2026 (audit mobile, n° 3, 12, 13 and 17, docs/handoff/claude-project-thread-2761i3.md):
3.  a shared link that ends with « #pro » opens the home for someone new (counter pro_link_home); the pricing page (?plan=…), a
    signed-in person, a page loaded again and a link from Stalak itself still open the plans;
12. after a save, no more window with the 1 € offer: who has already had the offer keeps the usual Pro window;
17. in its place, a second snippet with the same song: « new cuts » (the edit really changes, and plays), « another part » (another
    passage; the takes that do not sing it are put aside and come back with their passage), « later » (not again for a day); the
    button « Same song, new version » of the end screen opens it too, once the video is saved;
13. paid from the end of an export: the video is made again without the watermark by itself once Paddle's window is closed, then
    the thank-you offers to save it; an export that fails brings the thank-you with its button; a page loaded again goes on.
Phone 390 × 844 and 360 × 640, computer 1280 × 860, English and French, real exports.

    python3 tests/ui/deuxieme_snippet_ui.py public/ [folder for the pictures] [parts: 3, 17a, 17b, 12, 13a, 13b (all by default)]"""
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _probe import add_probe

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PUBLIC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'public'))
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
PARTS = sys.argv[3:]
def part(k): return not PARTS or k in PARTS
FF = shutil.which('ffmpeg')
results = []
def check(name, ok, info=''):
    results.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)[:500]) if info and not ok else ''), flush=True)
ENT = json.loads(subprocess.run(['node', '--input-type=module', '-e',
    "import('" + os.path.join(ROOT, 'functions/_lib/entitlements.js') + "').then(m => console.log(JSON.stringify({ free: m.entitlementsOf('free'), pro: m.entitlementsOf('pro') })))"],
    capture_output=True, text=True, check=True).stdout)
CFG = {'paddle': {'environment': 'sandbox', 'clientToken': 'test_x', 'prices': {'pro': {'month': 'pri_pm', 'year': 'pri_py'}, 'creator': {'month': 'pri_cm', 'year': 'pri_cy'}, 'month': 'pri_pm', 'year': 'pri_py', 'proOffer1': 'pri_o1'}},
       'plans': {'pro': {'month': {'amount': '7.99', 'currency': 'USD'}, 'year': {'amount': '49.99', 'currency': 'USD'}},
                 'creator': {'month': {'amount': '14.99', 'currency': 'USD'}, 'year': {'amount': '99.99', 'currency': 'USD'}}},
       'features': {'socialConnect': False, 'social': [], 'cloudSave': False}, 'auth': {'providers': [], 'passwordMin': 8, 'turnstile': None}, 'trial': None}
USER = {'id': 'u1', 'email': 'a@example.com', 'createdAt': '2026-01-01T00:00:00Z'}
def ME(st):
    if not st['user']: return {'user': None, 'session': None, 'entitlements': dict(ENT['free'], trialEligible=False, offer1Eligible=False), 'subscription': None}
    return {'user': USER, 'session': {}, 'entitlements': dict(ENT['pro'] if st['paid'] else ENT['free'], trialEligible=False, offer1Eligible=st['right'] and not st['paid']),
            'subscription': {'status': 'active', 'plan': 'pro', 'interval': 'month', 'currentPeriodEnd': '2027-01-19T00:00:00Z', 'cancelAt': None} if st['paid'] else None}
PRICES = {'fr': {'today': '1 €', 'then': '7,99 $'}, 'en': {'today': '€1', 'then': '$7.99'}}
T = {'en': {'t': 'Make a second one?', 'cut': 'New cuts', 'part': 'Another part', 'later': 'Maybe later', 'same': 'Same song, new version', 'sv': 'Save my video', 'ex': 'Export without watermark'},
     'fr': {'t': 'On en fait un deuxième ?', 'cut': 'D’autres coupes', 'part': 'Un autre passage', 'later': 'Plus tard', 'same': 'Même son, nouvelle version', 'sv': 'Enregistrer ma vidéo', 'ex': 'Exporter sans filigrane'}}
# a song of 24 s, louder from 14 s: the other part is there; the takes last 9 s, from its start
SONG = "(0.35+0.6*gte(t,14))*(0.8*sin(2*PI*60*t)*exp(-25*mod(t,0.5))+0.15*sin(2*PI*440*t))"
SIZES = {'844': (390, 844), '640': (360, 640), 'ordinateur': (1280, 860)}
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    site = os.path.join(tempfile.mkdtemp(prefix='nx-'), 'site'); shutil.copytree(PUBLIC, site); add_probe(site)
    subprocess.run([FF, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', "aevalsrc='%s':s=44100:d=24" % SONG, os.path.join(site, 'beat.wav')], check=True)
    for k in (1, 2):
        subprocess.run([FF, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=720x1280:r=30:d=9', '-f', 'lavfi', '-i', "aevalsrc='%s':s=44100:d=9" % SONG, '-vf', 'hue=h=%d' % (k * 90),
                        '-shortest', '-c:v', 'libx264', '-preset', 'veryfast', '-g', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', os.path.join(site, 'take%d.mp4' % k)], check=True)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/' % srv.server_address[1], site
FLAGS = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; window.__stalakSCon = 1; window.__stalakGuideOn = 1;'
         'try { localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:onbdone", "1"); } catch(e){}')
def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def tx(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.textContent.replace(/[\\u00a0\\u202f]/g, ' ').replace(/\\s+/g, ' ').trim() : null; }", sel)
def vis(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }", sel)
def shot(pg, n):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, n + '.png'))
def ready(pg):
    pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000); pg.wait_for_function('() => __ev("!!plCfg && acctKnown")', timeout=20000); pg.wait_for_timeout(900)
def stub(pg, lang):
    ev(pg, "ACCT.offerPrices = () => Promise.resolve(%s)" % json.dumps(PRICES[lang]))
    ev(pg, "pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 192000 })")
def page(b, size='844', lang='en', user=True, right=True, paid=False, path=None, referer=None):
    st = {'user': user, 'right': right, 'paid': paid}; events = []; w, h = SIZES[size]; ph = size != 'ordinateur'
    opts = dict(viewport={'width': w, 'height': h}, locale='en-US' if lang == 'en' else 'fr-FR', accept_downloads=True)
    if ph: opts.update(device_scale_factor=2, is_mobile=True, has_touch=True, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    ctx = b.new_context(**opts); ctx.add_init_script(FLAGS)
    def api(r):
        u = r.request.url.split('?')[0]
        if u.endswith('/api/config'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(CFG))
        if u.endswith('/api/me'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(ME(st)))
        if u.endswith('/api/event'):
            try: events.append(json.loads(r.request.post_data or '{}').get('name'))
            except Exception: pass
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('' if lang == 'en' else 'fr/') + (path or ''), wait_until='load', referer=referer); ready(pg); stub(pg, lang)
    return ctx, pg, errs, events, st
def edit(pg):
    pg.set_input_files('#songFile', os.path.join(site, 'beat.wav')); pg.wait_for_function('() => __ev("!!S.song")', timeout=30000)
    pg.set_input_files('#takeFiles', [os.path.join(site, 'take%d.mp4' % k) for k in (1, 2)])
    pg.wait_for_function("""() => __ev("S.takes.length === 2 && S.takes.every(t => t.status !== 'pending')")""", timeout=180000)
    ev(pg, "S.takes.forEach(t => { t.offset = 0; })"); ev(pg, "segPut(0, 6), S.segUser = true, go(4)")
    pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=30000)
    ev(pg, "S.lyrics.mode = 'none', setFilter('none', true), rebuild(true)")
def export(pg):
    pg.evaluate('() => { __ev("S.skipAsk = true, exportOne()"); }')
    pg.wait_for_function('() => __ev("!S.exporting && !!lastBlob && S.done")', timeout=300000); pg.wait_for_timeout(2600)
SIG = "S.cuts.map(c => c.t0.toFixed(2) + ':' + S.takes.indexOf(baseOf(c.take))).join('|')"
def save(pg):
    with pg.expect_download(timeout=20000): pg.locator('#saveBtn').click()

with sync_playwright() as PW:
    b = PW.chromium.launch(); base, site = serve()
    if part('3'):
        # ---- 3. the link that ends with « #pro »
        for size in ('844', 'ordinateur'):
            for lang in ('en', 'fr'):
                ctx, pg, errs, events, st = page(b, size, lang, user=False, path='?ref=ig#pro')
                check('3 · %s %s : « #pro » ouvert par quelqu’un de nouveau : l’accueil, pas les prix (pro_link_home)' % (size, lang),
                      not vis(pg, '#acctPage') and '#pro' not in pg.url and 'pro_link_home' in events and 'plans_open' not in events and (vis(pg, '#p1') or vis(pg, '.hb2')) and not errs, (pg.url, events, errs))
                shot(pg, 'lien-pro-%s-%s' % (size, lang)); ctx.close()
        ctx, pg, errs, events, st = page(b, user=False, path='?plan=pro-year#pro')
        check('3 · la page Tarifs (?plan=pro-year#pro) : la connexion puis Pro, comme avant', vis(pg, '#acctPage') and 'pro_link_home' not in events, events); ctx.close()
        ctx, pg, errs, events, st = page(b, path='#pro')
        check('3 · une personne connectée : « #pro » ouvre les formules', vis(pg, '#acctPage') and ev(pg, 'apView') == 'pro' and 'pro_link_home' not in events, events); ctx.close()
        ctx, pg, errs, events, st = page(b, user=False, path='#pro', referer=base + 'pricing.html')
        check('3 · depuis une page de Stalak : les formules', vis(pg, '#acctPage') and ev(pg, 'apView') == 'pro', pg.url); ctx.close()
        ctx, pg, errs, events, st = page(b, user=False)
        ev(pg, "apGo('pro', {})"); pg.wait_for_timeout(900); at = pg.url; pg.reload(wait_until='load'); ready(pg)
        check('3 · formules ouvertes puis page rechargée : les formules', at.endswith('#pro') and vis(pg, '#acctPage') and 'pro_link_home' not in events, (at, events)); ctx.close()

    # ---- 12 and 17. after a save
    for size, lang in (('844', 'en'), ('844', 'fr'), ('640', 'fr'), ('ordinateur', 'en')):
        if not part('17a' if size == '844' else '17b'): continue
        ph, t, tag = size != 'ordinateur', T[lang], '17 · %s %s' % (size, lang)
        ctx, pg, errs, events, st = page(b, size, lang)
        edit(pg); export(pg)
        if ph: check(tag + ' : avant d’enregistrer, l’écran de fin ne montre que l’offre et l’enregistrement', pg.evaluate("() => document.documentElement.classList.contains('m4of1')") and not vis(pg, '.m4-same'))
        check(tag + ' : rien ne s’ouvre avant l’enregistrement', not vis(pg, '#nxPop') and not vis(pg, '#proPop'))
        save(pg)
        try: pg.wait_for_selector('#nxPop:not([hidden])', timeout=8000)
        except Exception: pass
        pg.wait_for_timeout(1500); shot(pg, 'deuxieme-%s-%s' % (size, lang))
        g = pg.evaluate("""() => { const q = s => document.querySelector(s), r = s => { const b = q(s).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
            const px = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n / (d.length / 4); };
            return { t: q('#nxT').textContent, cut: q('#nxCut b').textContent, part: q('#nxPart b').textContent, later: q('#nxLater').textContent, pp: q('#nxPartP').textContent, m: r('.nx-masc'), c: r('#nxCut'), p: r('#nxPart'), l: r('#nxLater'), pics: [...document.querySelectorAll('#nxCut canvas')].map(px), wave: px(q('#nxWave')), sx: document.documentElement.scrollWidth <= innerWidth, vw: innerWidth, vh: innerHeight, over: [...document.querySelectorAll('.nx-tx *, #nxT, #nxP')].some(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth) }; }""")
        check(tag + ' : la vidéo enregistrée, la fenêtre « %s » avec ses deux choix et « %s »' % (t['t'], t['later']), vis(pg, '#nxPop') and [g['t'], g['cut'], g['part'], g['later']] == [t['t'], t['cut'], t['part'], t['later']], g)
        check(tag + ' : tout tient à l’écran, rien de coupé, au moins 44 px à toucher', g['sx'] and not g['over'] and g['m'][1] >= 0 and g['l'][3] <= g['vh'] and all(x[0] >= 0 and x[2] <= g['vw'] and x[3] - x[1] >= 44 for x in (g['c'], g['p'], g['l'])), g)
        check(tag + ' : ses prises et son son sont dessinés', all(x > 0.95 for x in g['pics']) and g['wave'] > 0.05, (g['pics'], g['wave']))
        check('12 · %s %s : plus de fenêtre à 1 €, compteur nx_shown et pas of1_shown_pop' % (size, lang), not vis(pg, '#proPop') and 'nx_shown' in events and 'of1_shown_pop' not in events, events[-8:])
        pg.click('#nxLater'); pg.wait_for_timeout(300)
        check(tag + ' : « %s » ferme, la vidéo reste là (nx_later)' % t['later'], not vis(pg, '#nxPop') and ev(pg, 'S.done') and 'nx_later' in events)
        with pg.expect_download(timeout=20000): pg.locator('#saveBtn').click()
        pg.wait_for_timeout(3500); check(tag + ' : enregistrée une 2e fois : la fenêtre ne revient pas', not vis(pg, '#nxPop'))
        was = ev(pg, SIG); seg0 = ev(pg, '[S.segStart, S.segEnd]')
        if ph:
            pg.locator('.m4-same').scroll_into_view_if_needed(); pg.wait_for_timeout(300); shot(pg, 'fin-apres-enregistrement-%s-%s' % (size, lang))
            same = tx(pg, '.m4-same'); under = pg.evaluate("() => document.querySelector('.m4-same').getBoundingClientRect().top >= document.querySelector('#saveBtn').getBoundingClientRect().bottom"); pg.locator('.m4-same').click(); pg.wait_for_timeout(700)
            check(tag + ' : « %s » visible une fois la vidéo enregistrée, et rouvre la fenêtre' % t['same'], same == t['same'] and vis(pg, '#nxPop') and under, (same, under))
        else: ev(pg, 'nxOpen(true)'); pg.wait_for_timeout(700)
        pg.click('#nxCut'); pg.wait_for_timeout(1200)
        o = ev(pg, '[S.done, S.step, !!S.playing, S.segStart, S.segEnd]')
        check(tag + ' : « %s » : le montage change, même passage, et se lit tout seul (nx_cut)' % t['cut'], o == [False, 4, True] + seg0 and ev(pg, SIG) != was and 'nx_cut' in events, (o, was, ev(pg, SIG)))
        shot(pg, 'autres-coupes-%s-%s' % (size, lang)); ev(pg, 'stop(true)')
        if size == '844':
            # the next video: « later » was touched, so nothing by itself; the other part from the button
            export(pg); save(pg); pg.wait_for_timeout(3500)
            check(tag + ' : la vidéo suivante, le même jour que « %s » : pas de fenêtre toute seule' % t['later'], not vis(pg, '#nxPop'))
            pg.locator('.m4-same').click(); pg.wait_for_timeout(500); pk = ev(pg, '[nxPick.a, nxPick.b]'); pg.click('#nxPart'); pg.wait_for_timeout(1500)
            o = ev(pg, '[S.step, S.segStart, S.segEnd, S.takes.length, S.aside.length, S.segUser]')
            check(tag + ' : « %s » : le passage fort (après 14 s), même durée, à l’étape du passage ; les prises d’avant mises de côté' % t['part'], o == [1] + pk + [0, 2, True] and pk[0] >= 13 and abs(pk[1] - pk[0] - 6) < 0.05 and 'nx_part' in events, (o, pk))
            shot(pg, 'autre-passage-%s-%s' % (size, lang)); pg.click('#next1', force=True); pg.wait_for_timeout(1200); shot(pg, 'autre-passage-prises-%s-%s' % (size, lang))
            check(tag + ' : puis l’étape des prises, vide : on ne peut pas monter sans filmer', ev(pg, 'S.step') == 2 and ev(pg, '$("#next2").disabled'), ev(pg, 'S.step'))
            ev(pg, 'go(1), segPut(0, 6), go(2)'); pg.wait_for_timeout(600)
            check(tag + ' : le premier passage choisi à nouveau : ses prises reviennent', ev(pg, '[S.takes.length, S.aside.length, S.cuts.length > 0]') == [2, 0, True], ev(pg, '[S.takes.length, S.aside.length]'))
            # takes that already sing the other part: its edit at once
            ev(pg, "S.takes.forEach(t => { t.offset = 0; t.duration = 24; })"); ev(pg, 'S.nxUsed = []'); ev(pg, "go(4), nxPick = { a: 14, b: 20 }, nxPartGo()"); pg.wait_for_timeout(900)
            check(tag + ' : des prises qui chantent déjà ce passage : son montage tout de suite', ev(pg, '[S.step, S.takes.length, !!S.playing, Math.round(S.segStart)]') == [4, 2, True, 14], ev(pg, '[S.step, S.takes.length, !!S.playing, S.segStart]'))
        check(tag + ' : aucune erreur', not errs, errs); ctx.close()
    if part('12'):
        # ---- 12. who has already had the 1 € offer: the usual Pro window, never both
        ctx, pg, errs, events, st = page(b, '844', 'en', right=False)
        edit(pg); export(pg); save(pg)
        try: pg.wait_for_selector('#proPop:not([hidden])', timeout=9000)
        except Exception: pass
        pg.wait_for_timeout(900); shot(pg, 'fenetre-pro-sans-droit')
        check('12 · sans droit à l’offre à 1 € : la fenêtre Creator Plus habituelle, seule', vis(pg, '#proPop') and not vis(pg, '#nxPop') and pg.evaluate("() => document.querySelector('#proPop').classList.contains('pp-gd')") and not errs, errs); ctx.close()

    # ---- 13. paid from the end of an export
    BUY = "() => window.dispatchEvent(new CustomEvent('stalak:purchase', { detail: { plan: 'pro', interval: 'month' } }))"
    HOLD = "(() => { window.__co = true; Object.defineProperty(ACCT, 'checkoutOpen', { configurable: true, get: () => window.__co }); })()"   # Paddle's window on screen
    if part('13a'):
        for size, lang in (('844', 'fr'), ('ordinateur', 'en')):
            tag = '13 · %s %s' % (size, lang); ctx, pg, errs, events, st = page(b, size, lang)
            edit(pg); export(pg); wm = ev(pg, 'S.lastWm'); ev(pg, HOLD)
            st['paid'] = True; pg.evaluate(BUY); ev(pg, 'ACCT.me()'); pg.wait_for_function('() => __ev("acctPaid()")', timeout=15000); pg.wait_for_timeout(2500)
            check(tag + ' : la fenêtre de Paddle encore ouverte : rien ne part, pas de merci', wm and not ev(pg, 'S.exporting') and not vis(pg, '#proThx'), ev(pg, 'S.exporting'))
            pg.evaluate('() => { window.__co = false; }'); pg.wait_for_function('() => __ev("!!S.exporting")', timeout=5000); pg.wait_for_timeout(350); shot(pg, 'paye-refait-%s-%s' % (size, lang)); msg = tx(pg, '#expRetry')
            pg.wait_for_function('() => __ev("!S.exporting && S.done && !S.lastWm")', timeout=300000)
            check(tag + ' : fermée : la vidéo est refaite toute seule sans le filigrane, et c’est dit (« %s »)' % msg, not ev(pg, 'S.lastWm') and msg and ('Paiement' if lang == 'fr' else 'Payment') in msg and 'paid_proj_auto' in events and 'paid_proj_clean' in events, (msg, events[-6:]))
            try: pg.wait_for_function("() => document.querySelector('#resultVideo').poster", timeout=10000)   # drawn again just after the export
            except Exception: pass
            df = pg.evaluate("""async () => { const v = document.querySelector('#resultVideo'), b = document.querySelector('#cmpB'); if (!v.poster) return -1; const im = new Image(); im.src = v.poster; await im.decode();
            const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height); const p = x.getImageData(0, 0, c.width, c.height).data; x.drawImage(b, 0, 0); const q = x.getImageData(0, 0, c.width, c.height).data;
            let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i+1] - q[i+1]) + Math.abs(p[i+2] - q[i+2]) > 200) n++; return n / (p.length / 4); }""")
            check(tag + ' : l’image montrée avant la lecture n’a plus le logo non plus', 0 <= df < 0.004, df)
            pg.wait_for_function("() => { const e = document.querySelector('#proThx'); return e && !e.hidden; }", timeout=15000); pg.wait_for_timeout(2600); shot(pg, 'merci-refait-%s-%s' % (size, lang))
            if size == '844': check(tag + ' : puis le merci, avec « %s »' % T[lang]['sv'], tx(pg, '.m4-thx .m4-tg') == T[lang]['sv'], tx(pg, '.m4-thx .m4-tg'))
            check(tag + ' : aucune erreur', not errs, errs); ctx.close()
    if part('13b'):
        # that export fails: the thank-you with its button
        ctx, pg, errs, events, st = page(b, '844', 'en'); edit(pg); export(pg)
        ev(pg, "renderVideos = async () => { throw new Error('annulé'); }"); ev(pg, 'S.cancel = false')
        st['paid'] = True; pg.evaluate(BUY); ev(pg, 'ACCT.me()')
        try: pg.wait_for_selector('.m4-thx', timeout=40000); pg.wait_for_timeout(1500)
        except Exception: pass
        check('13 · l’export refait échoue : le merci vient avec son bouton « %s », la vidéo d’avant est toujours là' % T['en']['ex'], tx(pg, '.m4-thx .m4-tg') == T['en']['ex'] and ev(pg, 'S.done && !!lastBlob && S.lastWm'), (tx(pg, '.m4-thx .m4-tg'), events[-6:])); ctx.close()
        # the page loaded again just after the payment
        ctx, pg, errs, events, st = page(b, '844', 'en'); edit(pg); export(pg); ev(pg, HOLD)
        pg.evaluate(BUY); pg.wait_for_timeout(300); mark = ev(pg, 'store.get(END_KEY)'); st['paid'] = True
        pg.reload(wait_until='load'); pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000); stub(pg, 'en')
        try: pg.wait_for_function('() => __ev("!S.exporting && S.done && !S.lastWm")', timeout=120000)
        except Exception: pass
        check('13 · page rechargée juste après le paiement : la vidéo est refaite sans le filigrane, une seule fois', ev(pg, 'S.done && !S.lastWm') and events.count('paid_proj_auto') == 1 and not (ev(pg, 'store.get(END_KEY)') or {}).get('auto'), (mark, events[-8:], ev(pg, 'store.get(END_KEY)')))
        ctx.close()
    n = sum(results); print('%d/%d réussis' % (n, len(results))); sys.exit(0 if n == len(results) else 1)
