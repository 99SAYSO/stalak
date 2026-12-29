"""Test of the effects of a snippet (28/12/2026, docs/handoff/claude-project-thread-f0o8r9.md): the next shot blinking before the
drop, the replay, the same shot repeated. The real example of the site (song at 157 BPM and its takes), on a phone and a computer:
where the effects go, what the free and the Pro get, the switch, the preview while playing, the exported file against the
preview, the comparison of the end screen.

    python3 tests/ui/effets_snippet_ui.py public/ [folder for the pictures] [844 | ordinateur]"""
import base64, os, shutil, subprocess, sys
ONE = sys.argv[3] if len(sys.argv) > 3 else ''   # 844 or ordinateur alone
sys.argv = [sys.argv[0], sys.argv[1] if len(sys.argv) > 1 else 'public', sys.argv[2] if len(sys.argv) > 2 else '/tmp/effets-snippet', 'rien']
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import types
X = types.ModuleType('X'); X.__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'deuxieme_snippet_ui.py')
exec(open(X.__file__, encoding='utf-8').read().split('\nwith sync_playwright()')[0], X.__dict__)   # its server, its fake account, its page
from playwright.sync_api import sync_playwright
ev, check, vis, SHOTS = X.ev, X.check, X.vis, sys.argv[2]
EX = os.path.join(X.ROOT, 'site_src/demo/example')

def edit(pg, site):
    pg.set_input_files('#songFile', os.path.join(site, 'neva.mp3')); pg.wait_for_function('() => __ev("!!S.song")', timeout=60000)
    pg.set_input_files('#takeFiles', [os.path.join(site, 'ex%d.mp4' % k) for k in (1, 2, 3)])
    pg.wait_for_function("""() => __ev("S.takes.length === 3 && S.takes.every(t => t.status !== 'pending')")""", timeout=180000)
    ev(pg, "S.takes.forEach(t => { t.offset = 0; }); segPut(0, S.song.duration); S.segUser = true; go(4)")
    pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=30000)
    try: pg.wait_for_function('() => __ev("!!(S.song.music && S.song.music.ready)")', timeout=60000)
    except Exception: pass
    pg.wait_for_timeout(1500); ev(pg, 'ptClose()'); pg.wait_for_timeout(600)
    ev(pg, "S.lyrics.mode = 'none', setFilter('none', true), rebuild(false)"); pg.wait_for_timeout(1500)
    if ev(pg, 'snipOn()'): pg.wait_for_function('() => __ev("PILE.st === \'no\' || !PILE.busy && !S.pileNew && !pileMissing().size")', timeout=120000); pg.wait_for_timeout(300)

if __name__ == '__main__':
  with sync_playwright() as PW:
    b = PW.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); base, site = X.serve(); X.site, X.base = site, base
    shutil.copy(EX + '/song.mp3', site + '/neva.mp3')
    for k in (1, 2, 3): shutil.copy(EX + '/take%d.mp4' % k, site + '/ex%d.mp4' % k)
    for size, lang in [x for x in (('844', 'fr'), ('ordinateur', 'en')) if ONE in ('', x[0])]:
        ph, tag = size != 'ordinateur', size + ' ' + lang
        # ---- Pro
        ctx, pg, errs, events, st = X.page(b, size, lang, paid=True); edit(pg, site)
        items = ev(pg, "fxItems().map(i => [i.type, +i.t.toFixed(2), i.ok, i.why])"); cuts = ev(pg, "S.cuts.map(c => [+c.t0.toFixed(2), S.takes.indexOf(baseOf(c.take)) + 1])")
        print('   effets', items, '\n   plans', cuts, '\n   mesure', ev(pg, "(() => { const f = feltBars(); return [f.at.map(x => +x.toFixed(2)), f.u, S.song.bpm]; })()"), ev(pg, "fxMusic(musicNow()).ev.map(e => e.type + ' ' + e.t.toFixed(2) + ' ' + e.s.toFixed(2)).join(', ')"))
        check(tag + ' : Pro : clignotement avant le drop (la basse entre à 3,06 s), et les trois effets', {'clin', 'replay', 'pile'} == {i[0] for i in items if i[2]} and any(i[0] == 'clin' and abs(i[1] - 3.06) < .05 for i in items), items)
        check(tag + ' : clignotement : amène le plan qui suit, sur une coupe, 3 fois', ev(pg, """fxItems().filter(i => i.type === 'clin').every(i => { const n = S.cuts.find(c => Math.abs(c.t0 - i.t) < .02); if (!n || i.B.take !== n.take) return false;
            let k = 0, was = false; for (let t = i.w0 - .1; t < i.t - 1e-3; t += 1/60){ const d = fxAt(fxPlan(), t, t), on = !!d && d.A.cut.take === n.take; if (on && !was) k++; was = on; } return k === 3; })"""))
        check(tag + ' : jamais plus de 7 changements d’image par seconde (3 flashs et la coupe)', ev(pg, """(() => { const P = fxPlan(), ch = []; let was = null; for (let f = 0; f < (S.segEnd - S.segStart) * 30 - 1; f++){ const t = S.segStart + f / 30, d = fxAt(P, t + 1/60, t), k = baseOf((d ? d.A.cut : P.R[cutIdx(P.R, t + 1/60)]).take).id; if (was != null && k !== was) ch.push(t); was = k; } return Math.max(...ch.map(a => ch.filter(b => b >= a - 1e-6 && b < a + 1 - 1e-6).length)); })()""") <= 7)
        check(tag + ' : tous à la fin d’une mesure (ou du snippet)', ev(pg, "(() => { const F = feltBars(); return fxItems().every(i => i.p.end || F.at.some(t => Math.abs(t - i.t) < .02) || fxMusic(musicNow()).ev.some(e => e.type === 'drop' && Math.abs(e.t - i.t) < .3)); })()"))
        for i in [x for x in items if x[2]]:
            u = ev(pg, "feltBars().u")
            pg.evaluate("t => window.__p = __ev('showFrame(' + t + ')')", i[1] - 0.45 * u); pg.wait_for_timeout(500)
            open(os.path.join(SHOTS, 'x'), 'w').close() if os.path.isdir(SHOTS) else os.makedirs(SHOTS)
            open('%s/%s-%s-%s.jpg' % (SHOTS, size, i[0], i[1]), 'wb').write(base64.b64decode(pg.evaluate("() => __ev(\"view.toDataURL('image/jpeg', .8)\")").split(',')[1]))
        # the repeated shot (29/12): once at most, not always at the end, the whole face in each band; no face, no repeated shot
        S0 = ev(pg, 'S.seed'); where = []
        for sd in range(S0, S0 + 8):
            ev(pg, 'S.seed = %d, rebuild(false)' % sd); pg.wait_for_timeout(300)
            pg.wait_for_function('() => __ev("PILE.st === \'no\' || !PILE.busy && !S.pileNew && !pileMissing().size")', timeout=60000); pg.wait_for_timeout(200)
            L = ev(pg, "fxItems().map(i => [i.type, +i.t.toFixed(2), i.ok, !!i.p.end])"); P = [i for i in L if i[0] == 'pile']; where.append((sd, [i[0] + (' fin' if i[3] else '') for i in L if i[2]], len(P)))
            if P and SHOTS and ph:
                pg.evaluate("t => window.__p = __ev('showFrame(' + t + ')')", P[0][1] - 0.6 * ev(pg, 'feltBars().u')); pg.wait_for_timeout(500)
                open('%s/visage-%d.jpg' % (SHOTS, sd), 'wb').write(base64.b64decode(pg.evaluate("() => __ev(\"view.toDataURL('image/jpeg', .8)\")").split(',')[1]))
        print('   plan répété', where, ev(pg, 'PILE.st'), ev(pg, "DIAG.filter(x => x.includes('visage')).slice(-3)"))
        check(tag + ' : plan répété : une fois au plus, ni toujours à la fin ni jamais', all(n <= 1 for _, _, n in where) and any('pile' in l for _, l, _ in where) and any('pile fin' in l for _, l, _ in where), where)
        ev(pg, "S.takes.forEach(t => { const f = t.faces; t.faces0 = f; t.faces = f && Object.assign(f.map(x => x && Object.assign({}, x, { y: 0.93 })), { ar: f.ar }); }), rebuild(false)")
        check(tag + ' : visage au bord de l’image : pas de plan répété', ev(pg, "!fxItems().some(i => i.type === 'pile') && fxItems().length > 1"))
        ev(pg, "S.takes.forEach(t => { t.faces = t.faces0; }), S.seed = %d, rebuild(false)" % S0); pg.wait_for_timeout(300)
        # playing: every effect is really drawn, the picture never freezes
        ev(pg, """(() => { const o = drawComposite; window.__seen = {}; window.__late = 0; const f = fxAt; fxAt = (P, x, t) => { const d = f(P, x, t); if (d && S.playing) d.want = d.A.back ? 'replay' : d.split ? 'pile' + d.split : d.also ? (P.comp.some(i => i.type === 'clin' && d.A.cut === i.B) ? 'clin' : 'off') : '?'; return d; };
            drawComposite = (c, d, p, ov, t) => { if (S.playing && d.want){ const got = d.A.back ? 'replay' : d.split ? d.want : d.A === d.also ? 'raté' : d.want; __seen[got] = (__seen[got] || 0) + 1; } return o(c, d, p, ov, t); }; })()""")
        ev(pg, "play(S.segStart)"); pg.wait_for_timeout(16000)
        seen = pg.evaluate('() => __seen'); print('   lecture', seen, ev(pg, "tape.n"))
        kinds = {i[0] for i in items if i[2]}
        check(tag + ' : lecture : chaque effet est dessiné', all(any(k.startswith(n) for k in seen) for n in kinds) and seen.get('raté', 0) <= 3, seen); ev(pg, 'stop()')
        # the switch
        if ph:
            ev(pg, 'go(4)'); pg.locator('button[data-tool="fx"]').click(); pg.wait_for_timeout(700)
        check(tag + ' : le choix des effets, « Avec » allumé', vis(pg, '#fxsSeg') and not vis(pg, '#fxSeg') and not vis(pg, '.m3-fxno') and pg.locator('#fxsSeg [data-v=oui]').get_attribute('aria-pressed') == 'true'); X.shot(pg, 'choix-pro-' + size)
        pg.locator('#fxsSeg [data-v=non]').click(); check(tag + ' : « Sans » : plus aucun effet', ev(pg, 'fxPlan() === null') and pg.locator('#fxsSeg [data-v=non]').get_attribute('aria-pressed') == 'true')
        pg.locator('#fxsSeg [data-v=oui]').click(); check(tag + ' : « Avec » : ils reviennent', ev(pg, '!!fxPlan()'))
        if ph: pg.locator('#m3Sh_fx .m3-rd').click(); pg.wait_for_timeout(400)
        X.export(pg)
        out = '%s/export-pro-%s.mp4' % (SHOTS, size); open(out, 'wb').write(base64.b64decode(ev(pg, "new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(lastBlob); })")))
        n = int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip().strip(','))
        want = ev(pg, 'Math.round((S.segEnd - S.segStart) * OUT_FPS)')
        check(tag + ' : export Pro, toutes les images', n == want, (n, want)); check(tag + ' : Pro, pas de comparaison', not vis(pg, '#dvCmp')); check(tag + ' : aucune erreur (Pro)', not errs, errs); ctx.close()
        # ---- free
        ctx, pg, errs, events, st = X.page(b, size, lang); edit(pg, site)
        check(tag + ' : gratuit : que des coupes, le même montage, aucun visage regardé', ev(pg, '!S.takes.some(t => t.faces) && fxPlan() === null && S.fxAuto.length > 0 && !S.cuts.some(c => Math.abs(c.t0 - 3.06) < .03)'))
        if ph: pg.locator('button[data-tool="fx"]').click(); pg.wait_for_timeout(700)
        X.shot(pg, 'choix-gratuit-' + size)
        pg.locator('#fxsSeg [data-v=oui]').click(); pg.wait_for_timeout(900)
        check(tag + ' : gratuit : « Avec » ouvre les formules', vis(pg, '#acctPage') and ev(pg, 'fxPlan() === null')); X.shot(pg, 'formules-' + size)
        pg.evaluate("() => { const x = [...document.querySelectorAll('#acctPage button')].find(b => b.getClientRects().length && (/ferm|close|retour|back/i.test((b.getAttribute('aria-label') || '') + b.textContent))); if (x) x.click(); }"); pg.wait_for_timeout(1200)
        check(tag + ' : les formules se referment', not vis(pg, '#acctPage'))
        if ph and vis(pg, '#m3Sh_fx .m3-rd'): pg.locator('#m3Sh_fx .m3-rd').click(); pg.wait_for_timeout(400)
        X.export(pg)
        try: pg.wait_for_function("() => __ev('!!cmpFilm')", timeout=30000)
        except Exception: pass
        film = ev(pg, "cmpFilm && { n: cmpFilm.film.length, fx: cmpFilm.film.filter(f => f[0] !== f[1]).length }")
        check(tag + ' : gratuit : la comparaison bouge et montre un effet', bool(film) and film['fx'] >= 4, film); print('   comparaison', film)
        if film:
            for k in range(4): X.shot(pg, 'fin-%s-%d' % (size, k)); pg.wait_for_timeout(130)
            check(tag + ' : ses mots', (pg.locator('.m4-ba-x').inner_text() + pg.locator('.m4-ba-y').inner_text() if ph else pg.locator('#dvCmp .cmp-pro figcaption').inner_text()) in ('GratuitPro', 'FreePro') if ph else 'effects' in pg.locator('#dvCmp .cmp-pro figcaption').inner_text())
        check(tag + ' : export gratuit sans effet', ev(pg, '!S.lastEdits || !S.lastEdits[0].fxp')); check(tag + ' : aucune erreur (gratuit)', not errs, errs); ctx.close()
    b.close()
  print('%d/%d' % (sum(X.results), len(X.results))); sys.exit(0 if all(X.results) else 1)
