"""Test: the account's settings, one page per subject, and the home of an artist who comes back (owner's « ok » of 3/12 on
docs/audit/maquettes/compte-accueil-2026-12-03/, reglages.png and accueil.png; branch app/reglages-accueil). Python Playwright
(chromium, iPhone 12, English). The server is played by the test (/api/me, /api/stats).

    python3 /abs/path/tests/ui/reglages_accueil_ui.py <built public/ folder>

Settings:
1. The profile is in groups (Account, Stalak, More) with a row per subject and its value on the right; no gear, no « Account
   settings » page any more.
2. Each row opens its own page (Profile, Sign-in & security, My plan, Language, Delete my account) with the old page's blocks
   (the same buttons: photo and name, email and password); its arrow and the iPhone's back gesture come back to the profile.
3. Language: « Français » turns the app to French. Delete: the red button asks « sure? » (the app's own question).
Home:
4. An artist who already made videos: « This week » (videos made from /api/me, Spotify listeners from /api/stats) and the badges
   (the one waiting with its hours left); no « See an example »; the idea card is hidden while the list is empty.
5. A new account (nothing made): the home as before (« See an example », no new card). No error in the pages."""
import functools, http.server, json, os, shutil, sys, tempfile, threading, time
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
HERE = os.path.dirname(os.path.abspath(__file__))
results = []
INIT = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; try { '
        'localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:onbdone", "1"); localStorage.setItem("stalak:hadAcct", "1"); '
        'localStorage.setItem("stalak:proThanks:u_test", "1"); } catch(e){}')


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def open_page(b, PW, base, me, stats=None, init=''):
    ctx = b.new_context(**PW.devices['iPhone 12'], locale='en-US'); ctx.add_init_script(INIT + init)
    def api(r):
        u = r.request.url.split('?')[0]
        if u.endswith('/api/me'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(me))
        if u.endswith('/api/stats') and stats: return r.fulfill(status=200, content_type='application/json', body=json.dumps(stats))
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base, wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM && __ev("!!(ACCT && ACCT.state.user)")', timeout=60000, polling=200)
    pg.wait_for_timeout(2500)
    return ctx, pg, errs


def vis(pg, s): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }", s)
def click(pg, s, w=900): pg.evaluate("s => document.querySelector(s).click()", s); pg.wait_for_timeout(w)
def txt(pg, s): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.textContent.trim() : null; }", s)
def ev(pg, c): return pg.evaluate('s => __ev(s)', c)


def run(b, base, PW):
    me = {'user': {'id': 'u_test', 'email': 'sayso@example.com', 'displayName': 'sayso ski'}, 'entitlements': {'plan': 'creator', 'features': [], 'limits': {}},
          'subscription': {'status': 'active', 'interval': 'month'}}
    ctx, pg, errs = open_page(b, PW, base, me)
    # (3/12 22 h 15, bug seen on an iPhone) opened as a person does: the « Account » tab, with its entrance animation
    pg.tap('#tabBar [data-tab=account]'); pg.wait_for_timeout(2000)
    groups = pg.evaluate("() => [...document.querySelectorAll('.m2-pf > .m2-gl')].map(g => g.textContent.trim())")
    rows = pg.evaluate("() => [...document.querySelectorAll('.m2-pf .m2-row')].filter(r => !r.hidden).map(r => [r.querySelector('span').firstChild.textContent.trim(), (r.querySelector('em') || {}).textContent || ''])")
    check('profil en groupes %s, une ligne par sujet avec sa valeur' % groups,
          groups == ['Account', 'Stalak', 'More'] and ['Profile', 'Photo, name'] in rows and ['My plan', 'Creator Plus'] in rows and ['Language', 'English'] in rows and any(r[0] == 'Delete my account' for r in rows), rows)
    check('plus de roue dentée ni d’ancienne page « Your account »', not vis(pg, '#m2Gear') and not vis(pg, '#apAccT') and not vis(pg, '#apOut'))
    pages = [('#m2Prof', 'Profile', '#apNameF'), ('#m2Sec', 'Sign-in & security', '#apPwEdit'), ('#m2Plan', 'My plan', '#m2PlChange'), ('#m2Lang', 'Language', '.m2-spc [data-lang="fr"]'), ('#m2Del', 'Delete my account', '#m2DelGo')]
    for row, title, inside in pages:
        pg.locator(row).scroll_into_view_if_needed(); pg.tap(row); pg.wait_for_timeout(1000)
        # the page covers the whole screen, its title is whole below the top, and its content is really seen (what is under the
        # middle of its first block belongs to the page)
        seen = pg.evaluate("""s => { const sp = document.querySelector('.m2-sp'), r = sp.getBoundingClientRect(), h = sp.querySelector('.m2-sph h2').getBoundingClientRect(), c = document.querySelector(s);
          if (!c) return 'no content'; const q = c.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + Math.min(q.height / 2, 40), e = document.elementFromPoint(x, y);
          return r.top <= 0 && r.height >= innerHeight - 2 && r.width >= innerWidth - 2 && h.top >= 0 && h.height > 20 && q.height > 20 && q.top < innerHeight - 90 && !!e && sp.contains(e) ? 'ok' : JSON.stringify([r.top, r.height, h.top, q.top, q.height, e && e.className]); }""", inside)
        ok = vis(pg, '.m2-sp') and txt(pg, '.m2-sph h2') == title and seen == 'ok' and not vis(pg, '.m2-pf')
        if not ok: print('   ', title, seen)
        click(pg, '.m2-spb')
        back = not vis(pg, '.m2-sp') and vis(pg, '.m2-pf') and vis(pg, '#acctPage')
        check('« %s » : sa page, avec ce qu’il faut, et la flèche revient au profil' % title, ok and back, (ok, back))
    pg.locator('#m2Help').scroll_into_view_if_needed(); pg.tap('#m2Help'); pg.wait_for_timeout(900)
    check('« Help » ouvre l’Aide par-dessus, en plein écran', vis(pg, '#helpPanel') and pg.evaluate("() => { const r = document.querySelector('#helpPanel').getBoundingClientRect(); return r.height >= innerHeight - 2; }"))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(700)
    click(pg, '#m2Sec'); pg.evaluate('history.back()'); pg.wait_for_timeout(900)
    check('le geste retour de l’iPhone revient aussi au profil', not vis(pg, '.m2-sp') and vis(pg, '.m2-pf') and vis(pg, '#acctPage') and '#apPwEdit' and pg.evaluate("() => !!document.querySelector('#apAccount > .ap-card #apPwEdit')"))
    click(pg, '#m2Lang'); click(pg, '.m2-spc [data-lang="fr"]', 1500)
    lv = pg.evaluate("() => [...document.querySelectorAll('#m2Lang span, #m2Lang em')].map(e => e.textContent)")
    check('Langue : « Français » passe l’app en français, l’adresse aussi, et revient au profil',
          ev(pg, 'LANG') == 'fr' and pg.evaluate('location.pathname') == '/fr/' and not vis(pg, '.m2-sp') and lv == ['Langue', 'Français'], (ev(pg, 'LANG'), pg.evaluate('location.pathname'), lv))
    click(pg, '#m2Lang'); click(pg, '.m2-spc [data-lang="en"]', 1500)
    check('et retour en anglais', ev(pg, 'LANG') == 'en' and pg.evaluate('location.pathname') == '/' and vis(pg, '#acctPage'))
    click(pg, '#m2Del'); click(pg, '#m2DelGo', 800)
    asked = pg.evaluate("() => [...document.querySelectorAll('[role=\"alertdialog\"], dialog, .ask')].some(e => e.getClientRects().length > 0)")
    check('Supprimer : le bouton rouge pose d’abord la question « sûr ? »', asked)
    check('aucune erreur (réglages)', not errs, errs)
    ctx.close()
    until = int(time.time() * 1000) + 19 * 3600 * 1000 + 600000
    me2 = {'user': {'id': 'u_test', 'email': 'sayso@example.com', 'displayName': 'sayso ski'}, 'entitlements': {'plan': 'free', 'features': [], 'limits': {}},
           'badges': {'starter': [], 'owned': ['lunettes', 'micro', 'grillz'], 'keep': False, 'pending': [{'id': 'chaine', 'until': until}]}, 'stats': {'spotifyTracking': True, 'videosWeek': 3}}
    stats = {'spotify': {'state': 'ok'}, 'summary': {'facts': {'listeners': {'n': 1240, 'source': 'spotify', 'week': '2026-W49'}, 'listenersChange4w': 8}}}
    ctx, pg, errs = open_page(b, PW, base, me2, stats, 'try { localStorage.setItem("stalak:snips", "1"); } catch(e){}')
    sts = pg.evaluate("() => [...document.querySelectorAll('#hb2 .hb2-st')].map(s => s.textContent.replace(/\\s+/g, ' ').trim())")
    check('artiste qui revient : « This week » = %s' % sts, vis(pg, '#hb2') and sts == ['3videos made', '1,240Spotify listeners+8 % in 4 weeks'], sts)
    tm = txt(pg, '.hb2-timer p')
    check('ses badges (3 sur 12) et celui qui attend : « %s »' % tm, pg.locator('#hb2 .hb2-bdg i').count() == 4 and txt(pg, '.hb2-n') == '3 of 12' and tm and 'Epic badge' in tm and '19 h left' in tm, tm)
    check('plus de « See an example », pas de carte « idée du jour » tant que la liste est vide',
          not vis(pg, '#mhEx') and not pg.evaluate("() => !!document.querySelector('#hb2Try')") and txt(pg, '#mhHi p') == 'Ready for today’s video?')
    # (3/12 22 h 15, bug seen on an iPhone) the editor opens (the example song): the new home's cards go away, and come back home
    pg.evaluate("() => document.querySelector('#heroDemo').click()"); pg.wait_for_function('() => __ev("S.step >= 1 && !!S.song")', timeout=120000); pg.wait_for_timeout(1200)
    check('l’éditeur s’ouvre (son d’exemple) : les cartes de l’accueil disparaissent', not vis(pg, '#hb2') and pg.evaluate("() => document.documentElement.classList.contains('medit')"))
    pg.evaluate("() => __ev('homeGo()')"); pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM && __ev("!!(ACCT && ACCT.state.user)")', timeout=60000); pg.wait_for_timeout(2500)
    check('retour à l’accueil : les cartes reviennent', vis(pg, '#hb2') and pg.locator('#hb2 .hb2-card').count() >= 2)
    check('aucune erreur (accueil)', not errs, errs)
    ctx.close()
    me3 = {'user': {'id': 'u_new', 'email': 'new@example.com', 'displayName': 'lil b'}, 'entitlements': {'plan': 'free', 'features': [], 'limits': {}}}
    ctx, pg, errs = open_page(b, PW, base, me3)
    check('nouveau compte (rien fait) : l’accueil d’avant, « See an example », pas de nouvelles cartes',
          vis(pg, '#mhEx') and not vis(pg, '#hb2') and not pg.evaluate("() => document.documentElement.classList.contains('mh-back')") and not errs, errs)
    ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-ra-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, HERE)
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch()
        try: run(b, base, p)
        except Exception as e: check('déroulé complet', False, str(e)[:500])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
