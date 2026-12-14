"""Test of the 1 € offer wherever Pro is offered (14/12/2026, the owner's decision, docs/handoff/chef-offre1-partout.md):
1. screen 8 « Export your snippet »: the Pro card is the 1 € offer for whoever has the right to it (the two amounts given by
   Paddle in clear, the button pays the offer); without the right, with Paddle silent, or with a partner code in use: the usual
   Pro card; the free button is still there;
2. the end of an export with the watermark: the offer at every export (1st, 2nd, 3rd…), never to a subscriber;
3. the Pro window from the 1st video saved, with the 1 € offer (phone: Creator Plus a discreet link at the bottom; computer too);
   without the right: the usual window.
Counters of1_shown_<ask|done|pop> and of1_go_<ask|done|pop>. A real export on a phone gives the picture of the end screen.

    python3 tests/ui/offre1_partout_ui.py public/ [folder for the pictures]"""
import datetime, functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _probe import add_probe

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PUBLIC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'public'))
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
FF = shutil.which('ffmpeg')
results = []
def check(name, ok, info=''):
    results.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)[:400]) if info and not ok else ''), flush=True)
ENT = json.loads(subprocess.run(['node', '--input-type=module', '-e',
    "import('" + os.path.join(ROOT, 'functions/_lib/entitlements.js') + "').then(m => console.log(JSON.stringify({ free: m.entitlementsOf('free') })))"],
    capture_output=True, text=True, check=True).stdout)
CFG = {'paddle': {'environment': 'sandbox', 'clientToken': 'test_x', 'prices': {'pro': {'month': 'pri_pm', 'year': 'pri_py'}, 'creator': {'month': 'pri_cm', 'year': 'pri_cy'}, 'month': 'pri_pm', 'year': 'pri_py', 'proOffer1': 'pri_o1'}},
       'plans': {'pro': {'month': {'amount': '7.99', 'currency': 'USD'}, 'year': {'amount': '49.99', 'currency': 'USD'}},
                 'creator': {'month': {'amount': '14.99', 'currency': 'USD'}, 'year': {'amount': '99.99', 'currency': 'USD'}}},
       'features': {'socialConnect': False, 'social': [], 'cloudSave': False}, 'auth': {'providers': [], 'passwordMin': 8, 'turnstile': None}, 'trial': None}
USER = {'id': 'u1', 'email': 'a@example.com', 'createdAt': '2026-01-01T00:00:00Z'}
def ME(right): return {'user': USER, 'session': {}, 'entitlements': dict(ENT['free'], trialEligible=False, offer1Eligible=right), 'subscription': None}
PRICES = {'fr': {'today': '1 €', 'then': '7,99 $'}, 'en': {'today': '€1', 'then': '$7.99'}}
W = {'fr': {'go': 'Retire le filigrane pour 1 €', 'pro': 'Prendre Pro', 'cp': 'Des packs de 10 vidéos — Creator Plus', 'fine': '1 € aujourd’hui, puis 7,99 $/mois dans 7 jours. Annulable à tout moment.'},
     'en': {'go': 'Remove the watermark for €1', 'pro': 'Get Pro', 'cp': 'Packs of 10 videos — Creator Plus', 'fine': '€1 today, then $7.99/month in 7 days. Cancel anytime.'}}
BEAT = "0.8*sin(2*PI*60*t)*exp(-25*mod(t,0.5))+0.15*sin(2*PI*440*t)"
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    site = os.path.join(tempfile.mkdtemp(prefix='o1-'), 'site'); shutil.copytree(PUBLIC, site); add_probe(site)
    subprocess.run([FF, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', "aevalsrc='%s':s=44100:d=20" % BEAT, os.path.join(site, 'beat.wav')], check=True)
    for k in (1, 2):
        subprocess.run([FF, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=720x1280:r=30:d=12', '-f', 'lavfi', '-i', "aevalsrc='%s':s=44100:d=12" % BEAT, '-vf', 'hue=h=%d' % (k * 90),
                        '-shortest', '-c:v', 'libx264', '-preset', 'veryfast', '-g', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', os.path.join(site, 'take%d.mp4' % k)], check=True)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/' % srv.server_address[1], site
FLAGS = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; window.__stalakSCon = 1; window.__stalakGuideOn = 1;'
         'try { localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:onbdone", "1"); } catch(e){}')
def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def tx(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.textContent.replace(/[\\u00a0\\u202f]/g, ' ').replace(/\\s+/g, ' ').trim() : null; }", sel)
def ns(s): return (s or '').replace(' ', ' ').replace(' ', ' ')
def page(b, PW, base, lang, dev, right=True, paddle=True):
    opts = dict(PW.devices[dev]) if dev != 'ordinateur' else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='en-US' if lang == 'en' else 'fr-FR'); ctx.add_init_script(FLAGS); events = []
    def api(r):
        u = r.request.url.split('?')[0]
        if u.endswith('/api/config'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(CFG))
        if u.endswith('/api/me'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(ME(right)))
        if u.endswith('/api/event'):
            try: events.append(json.loads(r.request.post_data or '{}').get('name'))
            except Exception: pass
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load'); pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000)
    pg.wait_for_function('() => __ev("!!plCfg && ACCT.state.user !== null")', timeout=20000); pg.wait_for_timeout(600)
    # Paddle: the two amounts of the offer (or silent)
    ev(pg, "ACCT.offerPrices = () => Promise.resolve(%s)" % (json.dumps(PRICES[lang]) if paddle else 'null'))
    ev(pg, "ACCT.checkout = (p, i, o) => { window.__co = [p, i, o || null]; return Promise.resolve(); }")
    return ctx, pg, errs, events
def shot(pg, n):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, n + '.png'))
def ask_open(pg):
    ev(pg, "window.__ask = StalakSprint.exportAsk ? (StalakSprint.exportAsk(), 1) : 0"); pg.wait_for_timeout(1300)
def ask_close(pg): ev(pg, "(() => { const b = document.querySelector('.sc-exp .sc-bk'); if (b) b.click(); })()"); pg.wait_for_timeout(500)
def pp_ready(pg):   # a video made with the watermark, saved, its two pictures ready, as after « Save the video »
    ev(pg, "(() => { lastBlob = new Blob([new Uint8Array(64)], { type: 'video/mp4' }); lastName = 'stalak.mp4'; S.lastWm = true; S.lastDemo = false; cmpReady = lastBlob; S.ppSavedBlob = null; store.set(PP_SAVES, 0); store.set(PP_KEY, 0); store.set(PP_LATER, 0); })()")
    ev(pg, "ppSaved()")

with sync_playwright() as PW:
    b = PW.chromium.launch(); base, site = serve()
    for lang in ('fr', 'en'):
        w = W[lang]
        for dev in ('iPhone 12', 'ordinateur'):
            tag = '%s %s' % (dev, lang)
            # ---- 1. screen 8 with the right
            ctx, pg, errs, events = page(b, PW, base, lang, dev)
            ask_open(pg); shot(pg, 'ecran8-%s-%s' % (dev.replace(' ', ''), lang))
            go, fine, free = tx(pg, '.sc-exp .sc-gopro'), tx(pg, '.sc-exp .sc-o1 .sc-fine'), tx(pg, '.sc-exp .sc-gofree')
            check(tag + ' : écran 8 : carte Pro = offre à 1 € (« %s »), les deux montants en clair' % w['go'], go == w['go'] and fine == w['fine'], (go, fine))
            check(tag + ' : écran 8 : le bouton gratuit est toujours là', bool(free), free)
            pg.click('.sc-exp .sc-gopro', force=True); pg.wait_for_timeout(1200)
            co = ev(pg, 'window.__co')
            check(tag + ' : écran 8 : le bouton paie l’offre (Pro au mois, offre à 1 €)', co and co[0] == 'pro' and co[1] == 'month' and (co[2] or {}).get('kind') == 'offer1', co)
            check(tag + ' : écran 8 : compteurs of1_shown_ask et of1_go_ask', 'of1_shown_ask' in events and 'of1_go_ask' in events, events)
            ask_close(pg)
            # a partner code in use keeps priority: the usual Pro card
            ev(pg, "(() => { plPart = { code: 'COA', name: 'Coa', pct: 35 }; plCodeUse(true); })()"); ask_open(pg)
            check(tag + ' : écran 8 avec un code partenaire : carte Pro habituelle', tx(pg, '.sc-exp .sc-gopro') == w['pro'] and not pg.locator('.sc-exp .sc-o1').count(), tx(pg, '.sc-exp .sc-gopro'))
            ask_close(pg); ev(pg, 'plCodeClear()')
            # ---- 2. the end of an export: every export with the watermark
            turns = ev(pg, "[0, 1, 2, 3, 10, 11].map(n => (store.set(EXP_KEY, n), offer1On()))")
            check(tag + ' : fin d’export : l’offre à chaque export (1er, 2e, 3e, 10e, 11e), pas avant le 1er', turns == [False, True, True, True, True, True], turns)
            # ---- 3. the Pro window from the 1st saved video
            pp_ready(pg); el = ev(pg, 'ppEligible()'); ev(pg, 'ppOpen()'); pg.wait_for_timeout(700); shot(pg, 'fenetre-%s-%s' % (dev.replace(' ', ''), lang))
            st = pg.evaluate("() => { const b = document.querySelector('#proPop'); return [b.classList.contains('pp-of1'), b.classList.contains('pp-gd'), !b.hidden] }")
            check(tag + ' : fenêtre Pro dès la 1re vidéo enregistrée, avec l’offre à 1 €', el and st == [True, False, True], (el, st))
            check(tag + ' : fenêtre : prix du jour, les deux montants, bouton « %s »' % w['go'], ns(tx(pg, '#ppAmt')) == ns(PRICES[lang]['today']) and tx(pg, '#ppBill') == w['fine'] and tx(pg, '#proPopGo') == w['go'], (tx(pg, '#ppAmt'), tx(pg, '#ppBill'), tx(pg, '#proPopGo')))
            if dev != 'ordinateur':
                check(tag + ' : fenêtre (téléphone) : Creator Plus en lien discret en bas', tx(pg, '#proPop .pp-also') == w['cp'] and pg.evaluate("() => document.querySelector('#proPop .pp-also').classList.contains('pp-lnk')"), tx(pg, '#proPop .pp-also'))
            ev(pg, 'window.__co = null'); pg.click('#proPopGo', force=True); pg.wait_for_timeout(1200); co = ev(pg, 'window.__co')
            check(tag + ' : fenêtre : le bouton paie l’offre, compteurs of1_shown_pop et of1_go_pop', co and (co[2] or {}).get('kind') == 'offer1' and 'of1_shown_pop' in events and 'of1_go_pop' in events, (co, events))
            if errs: check(tag + ' : aucune erreur', False, errs)
            ctx.close()
            # ---- without the right (offer already had): screen 8 and the window as before
            ctx, pg, errs, events = page(b, PW, base, lang, dev, right=False)
            ask_open(pg)
            check(tag + ' : sans droit à l’offre : écran 8 avec la carte Pro habituelle (« %s »)' % w['pro'], tx(pg, '.sc-exp .sc-gopro') == w['pro'] and 'of1_shown_ask' not in events, tx(pg, '.sc-exp .sc-gopro'))
            ask_close(pg); pp_ready(pg); ev(pg, 'ppOpen()'); pg.wait_for_timeout(600)
            st = pg.evaluate("() => { const b = document.querySelector('#proPop'); return [b.classList.contains('pp-of1'), b.classList.contains('pp-gd')] }")
            check(tag + ' : sans droit : la fenêtre habituelle (téléphone : Creator Plus en avant)', st == [False, dev != 'ordinateur'], st)
            ctx.close()
            # ---- Paddle silent: no amount, so no offer
            ctx, pg, errs, events = page(b, PW, base, lang, dev, paddle=False)
            ask_open(pg)
            check(tag + ' : Paddle muet : pas d’offre, carte Pro habituelle', tx(pg, '.sc-exp .sc-gopro') == w['pro'], tx(pg, '.sc-exp .sc-gopro'))
            ctx.close()
    # ---- a real export on a phone: the end screen with the offer (the picture of the 3rd place)
    ctx, pg, errs, events = page(b, PW, base, 'fr', 'iPhone 12')
    pg.set_input_files('#songFile', os.path.join(site, 'beat.wav')); pg.wait_for_function('() => __ev("!!S.song")', timeout=30000)
    pg.set_input_files('#takeFiles', [os.path.join(site, 'take%d.mp4' % k) for k in (1, 2)])
    pg.wait_for_function('() => __ev("S.takes.length === 2 && S.takes.every(t => t.status !== \'pending\')")', timeout=180000)
    ev(pg, "go(4)"); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=30000)
    ev(pg, "S.lyrics.mode = 'none', setFilter('none', true), store.set(EXP_KEY, 1), S.askedExp = true, pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 192000 })")
    ev(pg, "(() => { S.segA = S.segStart; S.segB = Math.min(S.song.duration, S.segStart + 6); rebuild(); })()")
    pg.evaluate('() => { __ev("S.skipAsk = true, exportOne()"); }')
    pg.wait_for_function('() => __ev("!S.exporting && !!lastBlob")', timeout=600000); pg.wait_for_timeout(3500)
    on = pg.evaluate("() => document.documentElement.classList.contains('m4of1')"); shot(pg, 'fin-export-iPhone12-fr')
    check('vrai export sur téléphone : la fin d’export montre l’offre à 1 €, compteur of1_shown_done', on and 'of1_shown_done' in events, (on, events[-8:]))
    # the same video saved: the Pro window at once (1st video saved), with the offer, over the person's real video
    store_ok = ev(pg, "(store.set(PP_SAVES, 0), store.set(PP_KEY, 0), store.set(PP_LATER, 0), S.ppSavedBlob = null, ppSaved(), cmpReady === lastBlob)")
    ev(pg, 'proOfferUi()'); pg.wait_for_timeout(4000)
    pop = pg.evaluate("() => { const b = document.querySelector('#proPop'); return !b.hidden && b.classList.contains('pp-of1'); }"); shot(pg, 'fenetre-vraie-iPhone12-fr')
    check('vrai export : la vidéo enregistrée (1re), la fenêtre Pro s’ouvre avec l’offre à 1 €', store_ok and pop, (store_ok, pop))
    if errs: check('vrai export : aucune erreur', False, errs)
    ctx.close()
    n = sum(results); print('%d/%d réussis' % (n, len(results))); sys.exit(0 if n == len(results) else 1)
