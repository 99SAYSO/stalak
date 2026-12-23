"""Test of the 3 phone corrections of 19/12/2026 (audit ChatGPT, docs/handoff/chef-mobile-3-corrections.md):
1. a purchase made from an edit: the thank-you says « Your video. No watermark. », its button « Export without watermark » makes
   the person's own video again without the logo (« Back to my edit » under it) — (23/12) bought from the end of an export, it is
   made again by itself and the thank-you then offers to save it (tests/ui/deuxieme_snippet_ui.py); bought while the question before the export was
   open: the export goes on at once without the logo, and the thank-you then offers « Save my video »; bought with no edit open:
   the usual thank-you; counters paid_proj and paid_proj_clean;
2. the edit: no more bubble « Looks fire. Export it! » over the tools (the Export button still beats); a guide's ✕ answers on
   44 × 44 px at least;
3. the Tarifs page on a phone (EN, FR): Pro first, its buy button the first one, whole in the first screen at 390 × 844 (top
   about 710 px: 600 px would need the page's texts cut, a question for the owner); prices unchanged; a
   computer keeps Creator Plus, Pro, Free.
Pictures at 390 × 844 and 390 × 664.

    python3 tests/ui/mobile_3_corrections_ui.py public/ [folder for the pictures]"""
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading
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
    "import('" + os.path.join(ROOT, 'functions/_lib/entitlements.js') + "').then(m => console.log(JSON.stringify({ free: m.entitlementsOf('free'), pro: m.entitlementsOf('pro') })))"],
    capture_output=True, text=True, check=True).stdout)
CFG = {'paddle': {'environment': 'sandbox', 'clientToken': 'test_x', 'prices': {'pro': {'month': 'pri_pm', 'year': 'pri_py'}, 'creator': {'month': 'pri_cm', 'year': 'pri_cy'}, 'month': 'pri_pm', 'year': 'pri_py'}},
       'plans': {'pro': {'month': {'amount': '7.99', 'currency': 'USD'}, 'year': {'amount': '49.99', 'currency': 'USD'}},
                 'creator': {'month': {'amount': '14.99', 'currency': 'USD'}, 'year': {'amount': '99.99', 'currency': 'USD'}}},
       'features': {'socialConnect': False, 'social': [], 'cloudSave': False}, 'auth': {'providers': [], 'passwordMin': 8, 'turnstile': None}, 'trial': None}
USER = {'id': 'u1', 'email': 'a@example.com', 'createdAt': '2026-01-01T00:00:00Z'}
def ME(paid): return {'user': USER, 'session': {}, 'entitlements': dict(ENT['pro'] if paid else ENT['free'], trialEligible=False, offer1Eligible=False),
                      'subscription': {'status': 'active', 'plan': 'pro', 'interval': 'month', 'currentPeriodEnd': '2027-01-19T00:00:00Z', 'cancelAt': None} if paid else None}
BEAT = "0.8*sin(2*PI*60*t)*exp(-25*mod(t,0.5))+0.15*sin(2*PI*440*t)"
SIZES = {'844': {'width': 390, 'height': 844}, '664': {'width': 390, 'height': 664}}
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    site = os.path.join(tempfile.mkdtemp(prefix='m3c-'), 'site'); shutil.copytree(PUBLIC, site); add_probe(site)
    subprocess.run([FF, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', "aevalsrc='%s':s=44100:d=20" % BEAT, os.path.join(site, 'beat.wav')], check=True)
    for k in (1, 2):
        subprocess.run([FF, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=720x1280:r=30:d=12', '-f', 'lavfi', '-i', "aevalsrc='%s':s=44100:d=12" % BEAT, '-vf', 'hue=h=%d' % (k * 90),
                        '-shortest', '-c:v', 'libx264', '-preset', 'veryfast', '-g', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', os.path.join(site, 'take%d.mp4' % k)], check=True)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/' % srv.server_address[1], site
FLAGS = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; window.__stalakSCon = 1; window.__stalakGuideOn = 1; window.__stalakNudgeMs = 1500;'
         'try { localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:onbdone", "1"); } catch(e){}')
def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def tx(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.textContent.replace(/[\\u00a0\\u202f]/g, ' ').replace(/\\s+/g, ' ').trim() : null; }", sel)
def shot(pg, n):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, n + '.png'))
def phone(b, base, site, size, lang='en'):
    st = {'paid': False}; events = []
    ctx = b.new_context(viewport=SIZES[size], device_scale_factor=2, is_mobile=True, has_touch=True, locale='en-US' if lang == 'en' else 'fr-FR',
                        user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    ctx.add_init_script(FLAGS)
    def api(r):
        u = r.request.url.split('?')[0]
        if u.endswith('/api/config'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(CFG))
        if u.endswith('/api/me'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(ME(st['paid'])))
        if u.endswith('/api/event'):
            try: events.append(json.loads(r.request.post_data or '{}').get('name'))
            except Exception: pass
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load'); pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000)
    pg.wait_for_function('() => __ev("!!plCfg && ACCT.state.user !== null")', timeout=20000); pg.wait_for_timeout(600)
    return ctx, pg, errs, events, st
def edit(pg, site):
    pg.set_input_files('#songFile', os.path.join(site, 'beat.wav')); pg.wait_for_function('() => __ev("!!S.song")', timeout=30000)
    pg.set_input_files('#takeFiles', [os.path.join(site, 'take%d.mp4' % k) for k in (1, 2)])
    pg.wait_for_function("""() => __ev("S.takes.length === 2 && S.takes.every(t => t.status !== 'pending')")""", timeout=180000)
    ev(pg, "go(4)"); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=30000)
    ev(pg, "S.lyrics.mode = 'none', setFilter('none', true), pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 192000 })")
    ev(pg, "(() => { S.segA = S.segStart; S.segB = Math.min(S.song.duration, S.segStart + 5); rebuild(); })()")
def buy(pg, st):   # Paddle's « completed », then the plan arrives (as the webhook does a few seconds later)
    st['paid'] = True
    pg.evaluate("() => window.dispatchEvent(new CustomEvent('stalak:purchase', { detail: { plan: 'pro', interval: 'month' } }))")
    ev(pg, 'ACCT.me()'); pg.wait_for_function('() => __ev("acctPaid()")', timeout=15000)

with sync_playwright() as PW:
    b = PW.chromium.launch(); base, site = serve()
    # ---- 2. the edit: no bubble over the tools, a ✕ of 44 px
    for size in ('844', '664'):
        ctx, pg, errs, events, st = phone(b, base, site, size)
        edit(pg, site); pg.wait_for_timeout(4500)
        bub = pg.evaluate("() => !!document.querySelector('.m3-nudge')"); beat = pg.evaluate("() => !!document.querySelector('#expFab .expbar-go.gd-pulse')")
        tools = pg.evaluate("""() => [...document.querySelectorAll('[data-tool]')].filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(), e = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return !!e && (b === e || b.contains(e)); })""")
        shot(pg, 'montage-390x%s' % size)
        check('montage %s : plus de bulle « Looks fire » ; le bouton Export bat ; les %d outils se touchent' % (size, len(tools)), not bub and beat and tools and all(tools), (bub, beat, tools))
        if errs: check('montage %s : aucune erreur' % size, False, errs)
        ctx.close()
    # a guide's ✕: its touch area (any bubble of the guide that has one)
    ctx, pg, errs, events, st = phone(b, base, site, '844')
    pg.set_input_files('#songFile', os.path.join(site, 'beat.wav')); pg.wait_for_function('() => __ev("!!S.song")', timeout=30000); pg.wait_for_timeout(1500)
    xs = pg.evaluate("""() => [...document.querySelectorAll('.gd-x')].filter(x => x.offsetParent && getComputedStyle(x).display !== 'none').map(x => { const r = x.getBoundingClientRect(), cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
        const hit = (dx, dy) => { const e = document.elementFromPoint(cx + dx, cy + dy); return !!e && (e === x || x.contains(e)); }; return [hit(0, 0), hit(-21, 0), hit(21, 0), hit(0, -21), hit(0, 21)]; })""")
    shot(pg, 'guide-croix-390x844')
    check('croix du guide : zone tactile d’au moins 44 × 44 px (touchée à ±21 px du centre)', xs and all(all(h) for h in xs), xs)
    ctx.close()
    # ---- 1a. bought back in the edit, after an export with the watermark: « Export without watermark » makes it again without the logo
    for size in ('844', '664'):
        ctx, pg, errs, events, st = phone(b, base, site, size)
        edit(pg, site); pg.evaluate('() => { __ev("S.skipAsk = true, exportOne()"); }')
        pg.wait_for_function('() => __ev("!S.exporting && !!lastBlob && S.done")', timeout=300000); pg.wait_for_timeout(1500)
        wm0 = ev(pg, 'S.lastWm'); ev(pg, 'doneHide()'); pg.wait_for_timeout(500); buy(pg, st)
        pg.wait_for_selector('.m4-thx', timeout=15000); pg.wait_for_timeout(2600); shot(pg, 'merci-projet-390x%s' % size)
        t = [tx(pg, '.m4-thx h2'), tx(pg, '.m4-thx .m4-tg'), tx(pg, '.m4-thx .m4-tp')]
        r = pg.evaluate("() => { const b = document.querySelector('.m4-thx .m4-tg').getBoundingClientRect(); return [Math.round(b.bottom), innerHeight]; }")
        check('merci %s (projet) : « Your video. No watermark. », bouton « Export without watermark », « Back to my edit », visible sans défiler' % size,
              wm0 and t == ['Your video. No watermark.', 'Export without watermark', 'Back to my edit'] and r[0] <= r[1], (wm0, t, r))
        pg.click('.m4-thx .m4-tg'); pg.wait_for_timeout(800)
        pg.wait_for_function('() => __ev("!S.exporting && S.done && !S.lastWm")', timeout=300000); pg.wait_for_timeout(1000)
        check('merci %s : la vidéo refaite sans le logo, compteurs paid_proj et paid_proj_clean' % size,
              ev(pg, '!S.lastWm') and pg.locator('.m4-thx').count() == 0 and 'paid_proj' in events and 'paid_proj_clean' in events, (ev(pg, 'S.lastWm'), events[-10:]))
        shot(pg, 'apres-export-sans-filigrane-390x%s' % size)
        if errs: check('merci %s : aucune erreur' % size, False, errs)
        ctx.close()
    # ---- 1b. bought while the question before the export was open: the export goes on, without the logo; then « Save my video »
    ctx, pg, errs, events, st = phone(b, base, site, '844')
    edit(pg, site); pg.evaluate('() => { __ev("exportOne()"); }'); pg.wait_for_selector('.sc-exp', timeout=15000); pg.wait_for_timeout(800)
    buy(pg, st)
    pg.wait_for_function('() => __ev("S.exporting || (S.done && !!lastBlob)")', timeout=15000)
    pg.wait_for_function('() => __ev("!S.exporting && S.done && !!lastBlob")', timeout=300000)
    pg.wait_for_selector('.m4-thx', timeout=15000); pg.wait_for_timeout(2600); shot(pg, 'merci-apres-question-390x844')
    check('payé pendant la question : l’export part seul, sans le logo ; le merci propose « Save my video »',
          ev(pg, '!S.lastWm') and tx(pg, '.m4-thx .m4-tg') == 'Save my video' and 'paid_proj_clean' in events, (ev(pg, 'S.lastWm'), tx(pg, '.m4-thx .m4-tg'), events[-8:]))
    pg.click('.m4-thx .m4-tp'); pg.wait_for_timeout(800)
    check('« Back to my edit » : le merci se ferme, la vidéo est là', pg.locator('.m4-thx').count() == 0 and ev(pg, 'S.done'))
    if errs: check('question : aucune erreur', False, errs)
    ctx.close()
    # ---- 1c. bought with no edit open (from the plans): the usual thank-you
    for lang, want in (('en', ['Make an edit', 'See my plan']), ('fr', ['Faire un montage', 'Voir ma formule'])):
        ctx, pg, errs, events, st = phone(b, base, site, '844', lang)
        buy(pg, st); pg.wait_for_selector('.m4-thx', timeout=15000); pg.wait_for_timeout(1500)
        check('merci sans projet (%s) : l’écran habituel' % lang, [tx(pg, '.m4-thx .m4-tg'), tx(pg, '.m4-thx .m4-tp')] == want and 'paid_proj' not in events, [tx(pg, '.m4-thx .m4-tg'), tx(pg, '.m4-thx .m4-tp')])
        ctx.close()
    # ---- 3. the Tarifs page
    for lang, path, first in (('en', 'pricing.html', 'Stalak Pro'), ('fr', 'fr/tarifs.html', 'Stalak Pro')):
        for size in ('844', '664'):
            ctx = b.new_context(viewport=SIZES[size], device_scale_factor=2, is_mobile=True, has_touch=True)
            pg = ctx.new_page(); pg.goto(base + path, wait_until='load'); pg.wait_for_timeout(1200)
            o = pg.evaluate("""() => { const cards = [...document.querySelectorAll('.p4-plans > article')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
                const btn = [...document.querySelectorAll('.p4-plans .pr-cta')].filter(b => b.offsetParent).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
                return { order: cards.map(c => c.querySelector('.pr-name').textContent.trim()), btn: btn && btn.getAttribute('href'), top: btn && Math.round(btn.getBoundingClientRect().top + scrollY), bottom: btn && Math.round(btn.getBoundingClientRect().bottom + scrollY) }; }""")
            pg.evaluate("() => { const p = document.querySelector('.p4-pro'); if (p) window.scrollTo(0, p.getBoundingClientRect().top + scrollY - 70); }"); pg.wait_for_timeout(400)
            shot(pg, 'tarifs-%s-390x%s' % (lang, size))
            ok = o['order'][0] == first and o['btn'] and 'plan=pro' in o['btn'] and (size != '844' or o['bottom'] <= 844)
            check('tarifs %s %s : Pro en premier, son bouton le premier%s' % (lang, size, ' (en entier dans le 1er écran)' if size == '844' else ''), ok, o)
            ctx.close()
        ctx = b.new_context(viewport={'width': 1280, 'height': 860}); pg = ctx.new_page(); pg.goto(base + path, wait_until='load'); pg.wait_for_timeout(800)
        o = pg.evaluate("() => [...document.querySelectorAll('.p4-plans > article')].sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).map(c => c.className.match(/p4-(creator|pro|free)/)[1])")
        check('tarifs %s ordinateur : ordre inchangé (Creator Plus, Pro, Gratuit)' % lang, o == ['creator', 'pro', 'free'], o)
        ctx.close()
    n = sum(results); print('%d/%d réussis' % (n, len(results))); sys.exit(0 if n == len(results) else 1)
