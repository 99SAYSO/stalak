"""Test of the end of an export found again after the page is loaded again (owner, 23/12: « même s'ils rafraîchissent la page, ils
sont encore sur la page d'export avec sa vidéo prête à être exportée »). Python Playwright, the test server with real accounts.

    node tests/ui/cloud-server.mjs <built public/ folder with the probe> <port>
    python3 /abs/path/tests/ui/export_retrouve_ui.py http://127.0.0.1:<port> [folder for screenshots] [iphone-fr | iphone-en | ordi-fr]

A song and two takes of the person, exported (a small real video stands for the export): reload, the link opened again in the
same tab and in another one, « Modifier la vidéo », the video saved, a refused file (iPhone), a project that cannot be read, a
new export, the question before the export, an old mark."""
import os, shutil, subprocess, sys, tempfile, time, base64
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip('/')
SHOTS = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] != '-' else None
ONLY = sys.argv[3] if len(sys.argv) > 3 else None
results = []; T0 = time.time()


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + '%4d s  ' % (time.time() - T0) + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, code):
    return pg.evaluate('s => __ev(s)', code)


def ready(pg):
    pg.wait_for_function('() => !!window.__ev && !!window.StalakM && !!window.StalakSprint && !!window.StalakSprint.exportAsk', timeout=30000)


def end(pg, ms=30000):
    """the end screen is there, with a video that plays"""
    try:
        pg.wait_for_function("() => __ev(\"S.done === true && !document.querySelector('#endVeil')\") && document.querySelector('#resultVideo').readyState >= 1", timeout=ms)
        return True
    except Exception:
        return False


def shot(pg, name):
    if SHOTS: pg.wait_for_timeout(1200); pg.screenshot(path=os.path.join(SHOTS, name + '.png'))


def run(PW, b, tmp, key):
    dev, lang = key.split('-'); phone = dev == 'iphone'; tag = key
    opts = dict(PW.devices['iPhone 13']) if phone else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='fr-FR' if lang == 'fr' else 'en-US')
    vid = base64.b64encode(open(os.path.join(tmp, 'out.mp4'), 'rb').read()).decode()
    FAST = ("offer1Right = () => !can('nowm'), of1Prices = { today: '1 €', then: '7,99 €' }, store.set(PP_KEY, Date.now()), pickVideoConfig = async () => null, "
            "renderRealtime = async () => ({ blob: new Blob([Uint8Array.from(atob(window.__vid), c => c.charCodeAt(0))], { type: 'video/mp4' }), ext: 'mp4' })")
    ctx.add_init_script("window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakSCon = 1; window.__vid = '%s'; try { if (!localStorage.getItem('stalak:onb')) localStorage.setItem('stalak:onb', JSON.stringify({ v: 2, done: 1, sent: 1, a: { artistName: 'T-Crazy' } })); localStorage.setItem('stalak:tuto', '1'); } catch (e) {}" % vid)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('dialog', lambda d: d.accept())
    to = BASE + ('/fr/' if lang == 'fr' else '/')
    pg.goto(to, wait_until='load')
    ready(pg); pg.wait_for_timeout(800)
    pg.set_input_files('#songFile', os.path.join(tmp, 'beat.wav')); pg.wait_for_function('() => __ev("!!S.song")', timeout=30000)
    pg.set_input_files('#takeFiles', [os.path.join(tmp, 'take1.webm'), os.path.join(tmp, 'take2.webm')])
    pg.wait_for_function("() => __ev(\"S.takes.length === 2 && S.takes.every(t => t.status !== 'pending')\")", timeout=90000)
    ev(pg, 'go(4)'); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=30000); pg.wait_for_timeout(500)

    def export():
        ev(pg, FAST); pg.evaluate('() => { __ev("S.skipAsk = true, exportOne()"); }')
        pg.wait_for_function('() => __ev("S.done === true && !S.exporting")', timeout=60000)
        pg.wait_for_function("() => __ev(\"!LP.running && !!localStorage.getItem('stalak:end')\")", timeout=15000)
    # the question before the export
    pg.evaluate('() => { __ev("exportOne()"); }')
    asked = True
    try: pg.wait_for_function("() => __ev('SPRINT.asking && SPRINT.asking()')", timeout=8000)
    except Exception: asked = False
    if asked:
        pg.wait_for_timeout(6500); pg.reload(wait_until='load'); ready(pg)
        try: pg.wait_for_function("() => __ev('SPRINT.asking() && S.cuts.length > 0')", timeout=30000); ok = True
        except Exception: ok = False
        check(tag + ' : rechargé pendant la question avant l’export → elle est de nouveau là', ok); shot(pg, key + '-question')
        pg.evaluate("() => { __ev('endOff(), LP.home = true'); }"); pg.reload(wait_until='load'); ready(pg); pg.wait_for_timeout(1500)
        check(tag + ' : écran quitté → pas de question au retour', not ev(pg, 'SPRINT.asking()') and not ev(pg, '!!S.song'))
        ev(pg, 'lpResume()') ; pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0 && !LP.applying")', timeout=60000)
    else: check(tag + ' : question avant l’export affichée', False)
    export()
    q = "({ n: S.cuts.length, size: lastBlob.size, name: lastName, wm: S.lastWm, count: store.get(EXP_KEY), cmp: !document.querySelector('#dvCmp').hidden })"
    before = ev(pg, q); shot(pg, key + '-avant')
    pg.reload(wait_until='load'); ready(pg); veil = pg.locator('#endVeil').count(); ok = end(pg); shot(pg, key + '-apres')
    check(tag + ' : page rechargée → page d’export avec la vidéo', ok)
    if not ok: check(tag + ' : arrêt', False); ctx.close(); return
    check(tag + ' : même vidéo, même montage, offre comme avant, export pas compté deux fois', ev(pg, q) == before, (before, ev(pg, q)))
    ev(pg, FAST + ', trialUi()'); pg.wait_for_timeout(2500)
    if phone:
        check(tag + ' : l’offre à 1 € et la comparaison sont là', pg.evaluate("() => document.documentElement.classList.contains('m4of1') && !!document.querySelector('.m4-ba')")); shot(pg, key + '-apres-offre')
    check(tag + ' : le bouton Enregistrer est visible', pg.locator('#saveBtn').is_visible())
    # the link opened again: same tab, then another tab
    pg.goto('about:blank'); pg.goto(to, wait_until='load'); ready(pg); check(tag + ' : lien rouvert dans le même onglet', end(pg))
    p2 = ctx.new_page(); p2.on('pageerror', lambda e: errs.append(str(e)[:200])); p2.goto(to, wait_until='load'); ready(p2); check(tag + ' : lien rouvert dans un autre onglet', end(p2)); p2.close()
    # an account page asked for in the address goes first
    # saved: same tab yes, another tab no
    ev(pg, 'S.saveShares = false, saveDownload()'); pg.wait_for_timeout(300)
    pg.reload(wait_until='load'); ready(pg); check(tag + ' : vidéo enregistrée, page rechargée → toujours là', end(pg))
    p2 = ctx.new_page(); p2.goto(to, wait_until='load'); ready(p2); p2.wait_for_timeout(2500); check(tag + ' : vidéo enregistrée, nouvel onglet → l’accueil', not ev(p2, 'S.done')); p2.close()
    # « Modifier la vidéo »: forgotten; then a new export works
    pg.reload(wait_until='load'); ready(pg)
    if not end(pg): export()
    pg.evaluate("() => document.querySelector('#dvEdit').click()"); pg.wait_for_timeout(600)
    check(tag + ' : « Modifier la vidéo » → le montage est là', ev(pg, '!S.done && S.step === 4 && S.cuts.length > 0'))
    export(); check(tag + ' : nouvel export après le retour', end(pg))
    pg.evaluate("() => document.querySelector('#dvEdit').click()"); pg.wait_for_timeout(300); pg.wait_for_function('() => __ev("!lpUnsaved()")', timeout=20000)
    pg.reload(wait_until='load'); ready(pg); pg.wait_for_timeout(2000)
    check(tag + ' : quitté par « Modifier » puis rechargé → l’accueil', not ev(pg, '!!S.done'))
    ev(pg, 'lpResume()'); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0 && !LP.applying")', timeout=60000)
    # an iPhone that refuses the file: plain bytes
    ev(pg, "window.__put = IDBObjectStore.prototype.put, IDBObjectStore.prototype.put = function(v, k){ if (v && v.blob) throw new DOMException('Error preparing Blob/File data', 'UnknownError'); return window.__put.call(this, v, k); }")
    export(); pg.reload(wait_until='load'); ready(pg); check(tag + ' : fichier refusé par le téléphone → gardé en copie, retrouvé', end(pg))
    # the edit cannot be read: the video alone
    ev(pg, "lpKeys('media').then(ks => Promise.all(ks.map(k => lpDel('media', k))))"); pg.wait_for_timeout(300)
    pg.reload(wait_until='load'); ready(pg); ok = end(pg); pg.wait_for_timeout(800)
    check(tag + ' : montage illisible → la vidéo seule, à enregistrer', ok and pg.locator('#saveBtn').is_visible() and not pg.locator('#dvEdit').is_visible() and pg.evaluate("() => document.querySelector('#dvCmp').hidden"), ok); shot(pg, key + '-video-seule')
    # too old
    ev(pg, "(() => { const m = store.get('stalak:end'); m.at -= 7 * 3600e3; store.set('stalak:end', m); })()")
    pg.reload(wait_until='load'); ready(pg); pg.wait_for_timeout(2000); check(tag + ' : plus de 6 h → l’accueil', not ev(pg, '!!S.done'))
    check(tag + ' : aucune erreur dans la page', not errs, errs[:5])
    ctx.close()


tmp = tempfile.mkdtemp(prefix='stalak-end-'); ff = shutil.which('ffmpeg')
beat = "0.8*sin(2*PI*60*t)*exp(-25*mod(t,0.5))+0.15*sin(2*PI*440*t)"
subprocess.run([ff, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', "aevalsrc='%s':s=44100:d=20" % beat, '-ac', '1', os.path.join(tmp, 'beat.wav')], check=True)
for i, col in ((1, 'red'), (2, 'blue')):
    subprocess.run([ff, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=%s:s=360x640:r=30:d=20' % col, '-f', 'lavfi', '-i', "aevalsrc='%s':s=44100:d=20" % beat, '-shortest', '-c:v', 'libvpx', '-b:v', '300k', '-c:a', 'libopus', os.path.join(tmp, 'take%d.webm' % i)], check=True)
# (webm in it: this Chromium has no H.264; only the player reads it)
subprocess.run([ff, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=red:s=360x640:r=30:d=2', '-c:v', 'libvpx', '-f', 'webm', os.path.join(tmp, 'out.mp4')], check=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    for key in ('iphone-fr', 'iphone-en', 'ordi-fr'):
        if ONLY and ONLY != key: continue
        try: run(p, b, tmp, key)
        except Exception as e: check(key + ' : déroulé complet', False, str(e)[:500])
    b.close()
shutil.rmtree(tmp, ignore_errors=True)
print('%d/%d réussis' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
