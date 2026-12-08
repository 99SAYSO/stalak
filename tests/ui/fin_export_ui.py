"""Test of the owner's list of 06/11 (before « plus de pub » goes online). Python Playwright (chromium, a fake camera) + ffmpeg.

    python3 /abs/path/tests/ui/fin_export_ui.py <built public/ folder> [folder for screenshots]

1. Filming a take on the site with no timer: no number at all on the screen (with a timer: 3, 2, 1, then the beats).
2. A take filmed then removed: the button says « Lancer la prise 1 » again (the number follows the takes that are left).
4. « Continuer » after the takes: « Tu veux ajouter les paroles à la vidéo ? » — Non: the edit; Oui: the Lyrics step;
   Échap: nothing changes. Lyrics already there: no question.
6. The end of an export: only « Enregistrer la vidéo » (big), « Partager » (phone), « Copier la légende », « Sans filigrane →
   Pro » (free) and the small « Modifier la vidéo »; the edit and the steps are hidden; « Modifier la vidéo » brings the edit
   back with the video kept. Also with a pack (Creator Plus): « Enregistrer le pack (.zip) », no caption, no share.
On an iPhone (390 px) and a computer (1280 px), in French and English."""
import functools, http.server, os, shutil, subprocess, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
results = []
FAST_EXPORT = ("pickVideoConfig = async () => null, renderRealtime = async () => { await new Promise(r => setTimeout(r, 120)); "
               "return { blob: new Blob([new Uint8Array(4096)], { type: 'video/mp4' }), ext: 'mp4' }; }")
T = {
    'fr': {'go1': '● Lancer la prise 1', 'go2': '● Lancer la prise 2', 'lq': 'Tu veux ajouter les paroles à la vidéo ?', 'yes': 'Oui', 'no': 'Non',
           'save': 'Enregistrer la vidéo', 'pack': 'Enregistrer le pack (.zip)', 'share': 'Partager', 'copy': 'Copier la légende', 'pro': 'Exporter sans le logo PRO', 'cmpa': 'Avec le logo · Gratuit', 'cmpb': 'Sans le logo PRO',
           'edit': 'Modifier la vidéo', 'ready': 'Ta vidéo est prête ✓', 'readyp': 'Ton pack est prêt ✓'},
    'en': {'go1': '● Start take 1', 'go2': '● Start take 2', 'lq': 'Add the lyrics to your video?', 'yes': 'Yes', 'no': 'No',
           'save': 'Save video', 'pack': 'Save the pack (.zip)', 'share': 'Share', 'copy': 'Copy caption', 'pro': 'Export without the logo PRO', 'cmpa': 'With the logo · Free', 'cmpb': 'Without the logo PRO',
           'edit': 'Edit the video', 'ready': 'Your video is ready ✓', 'readyp': 'Your pack is ready ✓'},
}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''))


def ev(pg, code):
    return pg.evaluate('s => __ev(s)', code)


def new_page(b, base, lang, iphone, PW):
    opts = dict(PW.devices['iPhone 12']) if iphone else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='en-US' if lang == 'en' else 'fr-FR', permissions=['camera', 'microphone'])
    ctx.route('**/api/**', lambda r: r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load'); pg.wait_for_function('window.__ev && window.MP4Box', timeout=20000)
    return ctx, pg, errs


def visible(pg, sel):
    return pg.evaluate("s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }", sel)


def camera(b, base, site, lang, iphone, PW):
    tag = ('iPhone' if iphone else 'ordinateur') + ' ' + lang + ' caméra'
    t = T[lang]
    ctx, pg, errs = new_page(b, base, lang, iphone, PW)
    pg.set_input_files('#songFile', os.path.join(site, 'beat.wav')); pg.wait_for_function('() => __ev("!!S.song")', timeout=30000)
    ev(pg, "go(2), recTimerSet(0)")
    pg.locator('#recOpen').click(); pg.wait_for_function('() => __ev("!!recStream")', timeout=15000)
    check(tag + ' : à l’ouverture, « %s »' % t['go1'], pg.locator('#recGo').inner_text().strip() == t['go1'], pg.locator('#recGo').inner_text())
    # 1. no timer: watch the screen during the bar before the passage and the start of the take
    pg.locator('#recGo').click()
    seen = pg.evaluate("""() => new Promise(res => { const out = new Set(); const t0 = performance.now();
      const look = () => { for (const s of ['#recCount', '#recCd']){ const e = document.querySelector(s); if (e && !e.hidden && e.textContent.trim()) out.add(s + ':' + e.textContent.trim()); }
        if (performance.now() - t0 < 4500) requestAnimationFrame(look); else res([...out]); }; look(); })""")
    check(tag + ' : sans minuteur, aucun chiffre à l’écran pendant la prise', not seen, seen)
    pg.locator('#recStop').click()
    pg.wait_for_function('() => __ev("S.takes.length === 1 && S.takes[0].status !== \'pending\'")', timeout=60000)
    check(tag + ' : après la prise 1, « %s »' % t['go2'], pg.locator('#recGo').inner_text().strip() == t['go2'], pg.locator('#recGo').inner_text())
    # 2. the take removed: « … prise 1 » again
    pg.locator('#takeList button[aria-label="%s"]' % ev(pg, "_t('tk.remove')")).first.click(); pg.wait_for_timeout(300)
    check(tag + ' : prise supprimée → « %s » (le numéro suit les prises qui restent)' % t['go1'], ev(pg, 'S.takes.length') == 0 and pg.locator('#recGo').inner_text().strip() == t['go1'] and not visible(pg, '#recDone') and not visible(pg, '#recN'),
          (pg.locator('#recGo').inner_text(), ev(pg, 'S.takes.length')))
    # with a timer: 3, 2, 1, once, before the song; nothing more once the song plays (owner, 22/11: the count came back a 2nd time)
    # (a passage that starts later in the song: a whole bar is played before it, as in a real song)
    ev(pg, 'S.segStart = 6, S.segEnd = Math.max(S.segEnd, 14), recTimerSet(3)'); pg.locator('#recGo').click()
    seen = pg.evaluate("""() => new Promise(res => { const out = []; const t0 = performance.now(); let songAt = null;
      const look = () => { if (songAt == null && __ev('!player.paused && !player.muted')) songAt = out.length;
        for (const s of ['#recCd', '#recCount']){ const e = document.querySelector(s); const v = e && !e.hidden ? e.textContent.trim() : ''; if (v && out[out.length - 1] !== s + v) out.push(s + v); }
        if (performance.now() - t0 < 8000) requestAnimationFrame(look); else res({ out, songAt, seg: __ev('[S.segStart, recFrom()]') }); }; look(); })""")
    check(tag + ' : avec le minuteur de 3 s : 3, 2, 1, une seule fois, avant la musique ; plus aucun chiffre une fois la musique partie',
          seen['out'] == ['#recCd3', '#recCd2', '#recCd1'] and seen['songAt'] == 3 and seen['seg'][0] - seen['seg'][1] > 1, seen)
    pg.locator('#recStop').click()
    pg.wait_for_function('() => __ev("S.takes.length === 1")', timeout=60000)
    check(tag + ' : aucune erreur dans la page', not errs, errs)
    ctx.close()


def flow(b, base, lang, iphone, PW):
    tag = ('iPhone' if iphone else 'ordinateur') + ' ' + lang
    t = T[lang]
    ctx, pg, errs = new_page(b, base, lang, iphone, PW)
    pg.evaluate("() => { navigator.canShare = () => true; navigator.share = async () => {}; }")
    pg.locator('#demoBtn:visible, #heroDemo:visible, #mhEx:visible').click(); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=90000)
    # 4. the lyrics question (the example's lyrics taken away: a person who has none yet)
    ev(pg, "S.__ly = S.lyrics.lines, S.lyrics.lines = [], go(2)")
    pg.locator('#next2').click(); pg.wait_for_timeout(250)
    check(tag + ' : « Continuer » → « %s » Oui / Non' % t['lq'], visible(pg, '#lyAsk .card') and pg.locator('#lyAskT').inner_text().strip() == t['lq']
          and pg.locator('#lqYes').inner_text().strip() == t['yes'] and pg.locator('#lqNo').inner_text().strip() == t['no'] and ev(pg, 'S.step') == 2)
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'paroles-%s-%s.png' % ('iphone' if iphone else 'ordi', lang)))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    check(tag + ' : Échap : la question se ferme, on reste aux prises', not visible(pg, '#lyAsk .card') and ev(pg, 'S.step') == 2)
    pg.locator('#next2').click(); pg.wait_for_timeout(150); pg.locator('#lqNo').click(); pg.wait_for_timeout(250)
    check(tag + ' : Non → directement au montage', ev(pg, 'S.step') == 4 and not visible(pg, '#lyAsk .card'))
    ev(pg, 'go(2)'); pg.locator('#next2').click(); pg.wait_for_timeout(150); pg.locator('#lqYes').click(); pg.wait_for_timeout(250)
    check(tag + ' : Oui → l’onglet Paroles', ev(pg, 'S.step') == 3 and not visible(pg, '#lyAsk .card'))
    # (7/11, Clip mode n° 3: the real example has no lyrics yet, a line is given here)
    ev(pg, "S.lyrics.lines = S.__ly.length ? S.__ly : [{ text: 'Une ligne', t: 1 }], go(2)"); pg.locator('#next2').click(); pg.wait_for_timeout(250)
    check(tag + ' : des paroles déjà là → pas de question, onglet Paroles', ev(pg, 'S.step') == 3 and not visible(pg, '#lyAsk .card'))
    ev(pg, 'go(4)')
    # 6. the end of an export (free plan)
    # (since 6/11 the example's own end screen is « Essaie avec ton son », tested in audit611_ui.py: here, a video of one's own)
    ev(pg, "S.song.demo = false, store.set(PP_KEY, 1), " + FAST_EXPORT)
    pg.evaluate('() => { __ev("exportOne()"); }')
    pg.wait_for_function('() => __ev("S.done === true")', timeout=30000); pg.wait_for_timeout(400)
    vis = {k: visible(pg, s) for k, s in (('save', '#saveBtn'), ('dl', '#saveDl'), ('copy', '#capCopy'), ('pro', '#dvCmpGo'), ('oldpro', '#dvPro'), ('cmp', '#dvCmp'), ('edit', '#dvEdit'),
                                         ('steps', '#stepper'), ('work', '#work'), ('stage', '#view'), ('exportBtn', '#exportBtn'), ('fab', '#expFab'), ('links', '#postBox'))}
    vis['share'] = pg.locator('#shareBtn').count() > 0
    want = {'save': True, 'dl': False, 'share': False, 'copy': True, 'pro': True, 'oldpro': False, 'cmp': True, 'edit': True, 'steps': False, 'work': False, 'stage': False, 'exportBtn': False, 'fab': False, 'links': False}
    check(tag + ' : fin d’export : seulement l’essentiel (Enregistrer, le seul bouton, 22/11 ; Copier la légende ; avec / sans le logo côte à côte et « Exporter sans le logo », 22/11 ; Modifier), plus de montage ni d’onglets', vis == want, vis)
    txt = {k: ' '.join(pg.locator(s).inner_text().split()) for k, s in (('save', '#saveBtn'), ('copy', '#capCopy'), ('pro', '#dvCmpGo'), ('edit', '#dvEdit'), ('ready', '#dvT'), ('cmpa', '#dvCmp .cmp-f:first-child figcaption'), ('cmpb', '#dvCmp .cmp-pro figcaption'))}
    check(tag + ' : textes de la fin d’export', txt == {'save': t['save'], 'copy': t['copy'], 'pro': t['pro'], 'edit': t['edit'], 'ready': t['ready'], 'cmpa': t['cmpa'], 'cmpb': t['cmpb']}, txt)
    # (22/11) the two pictures: the same moment of the edit, the one with the logo different from the one without it
    pg.wait_for_function("() => __ev(\"!!$('#resultVideo').dataset.poster\")", timeout=20000)
    cmp = pg.evaluate('''async () => { const b = document.querySelector('#cmpB'), v = document.querySelector('#resultVideo');
      const img = new Image(); img.src = v.poster; await img.decode(); const a = document.createElement('canvas'); a.width = b.width; a.height = b.height; a.getContext('2d').drawImage(img, 0, 0, a.width, a.height);
      const da = a.getContext('2d').getImageData(0, 0, a.width, a.height).data, db = b.getContext('2d').getImageData(0, 0, b.width, b.height).data;
      let diff = 0, same = 0; for (let i = 0; i < da.length; i += 4){ const d = Math.abs(da[i] - db[i]) + Math.abs(da[i+1] - db[i+1]) + Math.abs(da[i+2] - db[i+2]); if (d > 60) diff++; else same++; }
      return { diff: diff / (diff + same), inLeft: v.parentNode.id, w: b.width, h: b.height }; }''')
    check(tag + ' : avec / sans le logo : la même image de son montage, seul le logo change (la vidéo faite à gauche)', cmp['inLeft'] == 'cmpA' and 0.001 < cmp['diff'] < 0.08 and cmp['w'] == 360, cmp)
    bs, bp = pg.locator('#saveBtn').bounding_box(), pg.locator('#dvCmpGo').bounding_box()
    check(tag + ' : « Enregistrer la vidéo » (gratuit) avant « Exporter sans le logo »', bs['y'] < bp['y'], (bs, bp))
    pg.evaluate("() => __ev('window.__lo = null, lockOpen = (f, w) => { window.__lo = f; }')")
    pg.locator('#dvCmpGo').click(); pg.wait_for_timeout(100)
    check(tag + ' : « Exporter sans le logo » ouvre les formules (sans filigrane)', pg.evaluate("() => __ev('window.__lo')") == 'nowm')
    if iphone: check(tag + ' : sur iPhone, l’explication dit de toucher « Enregistrer la vidéo » dans la liste pour Photos', 'Photos' in pg.locator('#postHint').inner_text() and visible(pg, '#postHint'), pg.locator('#postHint').inner_text())
    bx = {k: pg.locator(s).bounding_box() for k, s in (('save', '#saveBtn'), ('copy', '#capCopy'), ('edit', '#dvEdit'))}
    order = [bx['save']['y'], bx['copy']['y']]
    check(tag + ' : dans l’ordre Enregistrer, Copier la légende', order == sorted(order) and bx['edit']['y'] > bx['copy']['y'], bx)
    vh = pg.viewport_size['height']
    # (Chef de projet, 22/11) the main button seen whole without scrolling, even with « Publier sur TikTok » and the Pro offer
    check(tag + ' : on voit tout de suite où toucher : « Enregistrer » en entier dans l’écran, sans défiler, le plus grand', pg.evaluate('scrollY') == 0 and bx['save']['y'] >= 0 and bx['save']['y'] + bx['save']['height'] <= vh
          and bx['save']['height'] >= bx['copy']['height'], (bx, vh))
    big = pg.evaluate("() => parseFloat(getComputedStyle(document.querySelector('#saveBtn')).fontSize) > parseFloat(getComputedStyle(document.querySelector('#dvEdit')).fontSize) + 4")
    check(tag + ' : « Modifier la vidéo » petit et discret', big)
    sw = pg.evaluate('document.documentElement.scrollWidth')
    check(tag + ' : pas de défilement horizontal', sw <= pg.viewport_size['width'], sw)
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'fin-%s-%s.png' % ('iphone' if iphone else 'ordi', lang)))
    pg.locator('#capCopy').click(); pg.wait_for_timeout(200)
    check(tag + ' : « Copier la légende » marche', bool(pg.locator('#capNote').inner_text().strip()))
    pg.locator('#dvEdit').click(); pg.wait_for_timeout(300)
    check(tag + ' : « Modifier la vidéo » : retour au montage, onglets revenus, vidéo gardée', not ev(pg, 'S.done') and visible(pg, '#stepper') and visible(pg, '#view') and ev(pg, 'S.step') == 4
          and ev(pg, '!!lastBlob') and visible(pg, '#saveBtn') and not visible(pg, '#doneView .card'))
    # the pack (Creator Plus)
    ev(pg, "acctHas = f => true, planTags(), $('#packSel').value = '5', renderVideos = async (list, v, a, p, onVideo) => { for (let k = 0; k < list.length; k++) await onVideo(k, new Uint8Array(64).buffer); }, pickVideoConfig = async () => ({ codec: 'avc1.42E028', bitrate: 8e6 }), pickAudioConfig = async () => ({ codec: 'mp4a.40.2' })")
    pg.evaluate('() => { __ev("exportPack()"); }')
    pg.wait_for_function('() => __ev("S.done === true && /zip$/.test(lastName)")', timeout=30000); pg.wait_for_timeout(300)
    check(tag + ' : fin d’un pack : « %s », « %s », ni légende, ni partage, ni Pro' % (t['readyp'], t['pack']),
          pg.locator('#dvT').inner_text().strip() == t['readyp'] and (pg.locator('#saveBtn').inner_text().strip() == ('Save my 5 videos' if 'Save' in t['pack'] else 'Enregistrer mes 5 vidéos') and ev(pg, 'lastPack.length === 5 && S.packShares === true') if ev(pg, '!!S.saveShares') else pg.locator('#saveBtn').inner_text().strip() == t['pack'] and not visible(pg, '#saveDl') and not visible(pg, '#postHint')) and not visible(pg, '#capCopy') and not visible(pg, '#dvPro'))   # (7/12 evening) a phone that shares files: the 5 videos go to Photos, no zip to open
    check(tag + ' : aucune erreur dans la page', not errs, errs)
    ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-fin-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    from _probe import add_probe; add_probe(site)
    beat = "0.8*sin(2*PI*60*t)*exp(-25*mod(t,0.5))+0.15*sin(2*PI*440*t)"
    subprocess.run([shutil.which('ffmpeg'), '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', "aevalsrc='%s':s=44100:d=20" % beat, '-ac', '1', os.path.join(site, 'beat.wav')], check=True)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required',
                                    '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
        for lang in ('fr', 'en'):
            for iphone in (True, False):
                for f in (flow, camera):
                    try: f(b, base, site, lang, iphone, p) if f is camera else f(b, base, lang, iphone, p)
                    except Exception as e: check(('iPhone' if iphone else 'ordinateur') + ' ' + lang + ' ' + f.__name__ + ' : déroulé complet', False, str(e)[:300])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
