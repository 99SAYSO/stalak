"""The door between the V2 and the V1's program: src/app.js stays as it is, a copy of it gets the few lines below at build time.

Each change is (the text as it is, the text with the V2, how many times it is there). If src/app.js moves on and a text is no
longer found, the build stops and says which: it is then to be put right here."""
import json
import pathlib
import re
SWAPS = [
    # signed in from the V2's paywall: its payment opens over the video (porte.js: v2Back)
    ("function plResume(){\n", "function plResume(){\n  if (v2Back()) return;\n"),
    # (the plans page is only gone through on the way, it is not counted)
    ("    acctEvent('plans_open', { why: apWhyK ?", "    if (!v2Buy) acctEvent('plans_open', { why: apWhyK ?"),
    # the language of the page, never guessed again
    ("let LANG = (() => {\n", "let LANG = (() => {\n  if (window.STALAK_V2) return window.STALAK_V2.lang;\n"),
    # leaving the page: the V2 says if something would be lost
    ("window.addEventListener('beforeunload', e => { if (S.exporting || lpUnsaved()){", "window.addEventListener('beforeunload', e => { if (S.exporting || v2Do('unsaved')){"),
    # the end screen of the V1 stays closed (the V2 has its own)
    ("const r = $('#result'); if (r && !r.hidden && lastBlob) doneShow(); }, 1600);", "}, 1600);"),
    # the export of one video: no question of the V1 in between, the edit of the V2, its progress and its end
    ("    if (!(await blackGate())) return;\n  }\n  if (!S.cuts.length || S.exporting || exportGate) return;\n", "  }\n  if (!S.cuts.length || S.exporting || exportGate) return;\n"),
    ("      { const P = fxPlan(); if (P){ S.lastEdits[0].fxp = P;", "      if (v2Job) S.lastEdits[0].v2 = v2Edit(v2Job.list[0]);\n      else { const P = fxPlan(); if (P){ S.lastEdits[0].fxp = P;"),
    ("await renderVideos(S.lastEdits, vcfg, acfg, p => { progress(p); say('exp.render'", "await renderVideos(S.lastEdits, vcfg, acfg, p => { progress(p); if (v2Job) v2Job.on(p); say('exp.render'"),
    ("    const cat = expFailCat(e);\n    // (made again only an export that really began", "    const cat = expFailCat(e); if (v2Job) v2Job.cat = cat;\n    // (made again only an export that really began"),
    ("  endExport(made);\n  if (lite) setRes(PREV);", "  endExport(made); if (v2Job) v2Job.end(made, retry);\n  if (lite) setRes(PREV);"),
    # the pictures of an export: those of the V2's edit
    ("  const P = (cutsIn && cutsIn.fxp) || null;\n", "  const P = (cutsIn && cutsIn.fxp) || null, v2 = (cutsIn && cutsIn.v2) || null;\n"),
    ("  const need = Array.from({ length: totalV }, (_, f) => {\n    if (f >= total) return [];\n", "  const need = Array.from({ length: totalV }, (_, f) => {\n    if (f >= total) return []; if (v2) return v2.need(f);\n"),
    ("        if (f >= total) drawOutro(g, (f - total) / OUT_FPS);\n        else {\n          const fd = fxOf(f);", "        if (f >= total) drawOutro(g, (f - total) / OUT_FPS);\n        else if (v2) await v2.draw(f, t, src);\n        else {\n          const fd = fxOf(f);"),
    # on a phone, one take decoded at a time from the start: with effects, all of them open at once closed the page of an iPhone (31/12)
    ("gentle = PHONE_DEV && S.lightNextWas;", "gentle = PHONE_DEV && (S.lightNextWas || !!v2Job);"),
    # what is kept in the phone and sent to the cloud by itself: the V1's own work only
    ("function lpWorth(){ return !!S.song", "function lpWorth(){ return !window.STALAK_V2 && !!S.song"),
    ("function asOn(){ return !!CL", "function asOn(){ return !window.STALAK_V2 && !!CL"),
    ("\n  lpOffer();\n", "\n  if (!window.STALAK_V2) lpOffer();\n"),
    ("if (VOIT_SITE) setInterval(voitAsk, 700);", "if (VOIT_SITE && !window.STALAK_V2) setInterval(voitAsk, 700);"),
    # « Cancel » touched while the export was getting ready (porte.js: v2Off)
    ("S.cancel = false; setBusy(true); progress(0);", "S.cancel = v2Off(); setBusy(true); progress(0);"),
    # an encoder of the sound that refuses for a moment (Chrome on a Mac) is asked again (porte.js: v2Sound)
    ("async function encodeAudio(acfg, total){\n", "function encodeAudio(acfg, total){ return v2Sound(() => encodeAudio1(acfg, total), acfg.rec); }\nasync function encodeAudio1(acfg, total){\n"),
    # the sound made by an AAC encoder comes out late: how late is measured on its pieces, then said in the file (porte.js: v2Late, v2OnTime)
    ("  return { chunks: out, meta, aac, sr };\n", "  if (v2Job){ v2Job.late = aac ? await v2Late(out, sr, (p, n) => exportAudioData(sp, a0 + p, n), a1 - a0).catch(e => (diag('V2 : son pas mesuré, ' + (e && e.message || e)), null)) : null; if (aac) diag('V2 : le son sort de l’encodeur ' + (v2Job.late == null ? '? ms' : (v2Job.late / sr * 1000).toFixed(1) + ' ms') + ' trop tard'); }\n  return { chunks: out, meta, aac, sr };\n"),
    # the noise put before a recorded sound, found even before a very loud song (porte.js: v2Mark)
    ("function recFindMark(mono, sr){\n", "function recFindMark(mono, sr){\n  if (window.STALAK_V2) return v2Mark(mono, sr, recMark(sr));\n"),
    # the last way to export, played and recorded: the pictures of the V2's edit, read one by one (porte.js: v2Live)
    ("  for (const tk of new Set(S.cuts.map(c => baseOf(c.take)))) if (tk.kind === 'video'){ await reloadEl(tk);", "  const live = v2Job ? await v2Live(v2Job.list[0]) : null;\n  if (!live) for (const tk of new Set(S.cuts.map(c => baseOf(c.take)))) if (tk.kind === 'video'){ await reloadEl(tk);"),
    ("  const first = S.cuts[0].take; if (first.kind === 'video') await seekTo(", "  const first = S.cuts[0].take; if (!live && first.kind === 'video') await seekTo("),
    ("  await new Promise(res => { const tick = () => { const t = S.segStart + (c.currentTime - t0); if (t >= endT || S.cancel)", "  if (live) await live.play(() => S.segStart + (c.currentTime - t0), endT); else await new Promise(res => { const tick = () => { const t = S.segStart + (c.currentTime - t0); if (t >= endT || S.cancel)"),
    # a pack of the V2 is made one video after the other: it counts as one export, as in the V1
    ("function acctEvent(name, extra){ try {\n", "function acctEvent(name, extra){ try {\n  if (v2Job && v2Job.quiet && (name === 'export_start' || name === 'export_ok')) return;\n"),
    # one visit, one number: the V2 has already counted its home with it
    ("const VISIT_ID = HELP_SITE ? Array.from(", "const VISIT_ID = HELP_SITE ? (window.V2 && window.V2.vid) || Array.from("),
    # the V2 counts its own home, before this program is there
    ("function homeEv(name){\n", "function homeEv(name){\n  if (window.STALAK_V2) return;\n"),
    # after a payment: the V2 makes the video again by itself, and the thanks (« Bienvenue ») wait until it is there. Last question before the page: it is out in the same moment
    ("  ptSeen.add(id); try { localStorage.setItem(k, String(Date.now())); } catch(e){}\n  ptOpen();\n", "  if (v2Do('thanks')){ clearTimeout(ptWait); ptWait = setTimeout(proThanksMaybe, 1000); return; }\n  ptSeen.add(id); try { localStorage.setItem(k, String(Date.now())); } catch(e){}\n  ptOpen();\n"),
    ("const projOpen = () => !!(S.song", "const projOpen = () => !window.STALAK_V2 && !!(S.song"),
    # the projects saved online hang on the line of « Mes snippets » (nuage.js)
    ("  const v = apResolve(view), page = $('#acctPage'), first = !isShown(page);\n", "  const v = apResolve(view), page = $('#acctPage'), first = !isShown(page);\n  if (v === 'gallery' && window.STALAK_V2){ apHide(); v2Do('gallery'); return; }\n"),
    # the badges (collection, choice, drop) are shown by the V2; a pack drops one badge at most, with its first video, as in the V1
    ("function dropUi(d){\n", "function dropUi(d){\n  if (window.STALAK_V2){ v2Drop(d); return; }\n"),
    ("async function badgeRoll(){\n", "async function badgeRoll(){\n  if (v2Job && v2Job.quiet){ S.dropX = null; return; }\n"),
    ("async function badgeClaim(){\n", "async function badgeClaim(){\n  if (v2Job && v2Job.quiet) return;\n"),
    # the thanks of a new subscriber: the page of the V2 (compte.js), in the same window
    ("function ptOpen(){\n", "function ptOpen(){\n  if (window.V2 && V2.merci){ const box = $('#proThx'), u = ACCT.state.user; ptBackEl = document.activeElement; ptPhase = 3; V2.merci({ plan: acctPlan(), name: acctName(u), av: el => acctAvatar(el, u), close: ptClose }); layerIn(box); modalOn(true); $('#acctPage').setAttribute('inert', ''); if (!ptCalm()) ptBurst(); diag('compte : merci Pro'); try { box.focus({ preventScroll: true }); } catch(e){} return; }\n"),
    # the language changed from the account page: the V2 behind it follows
    ("  diag('langue : ' + LANG);\n  applyLang();\n};\n", "  diag('langue : ' + LANG);\n  applyLang(); v2Do('lang');\n};\n"),
    # the help: what the person sees is the V2, and the guide of the server is the V2's (functions/_lib/help-guide.js)
    ("function helpContext(maxShown = 2500, maxLog = 3000){\n", "function helpContext(maxShown = 2500, maxLog = 3000){\n  if (window.STALAK_V2) return v2Where(maxLog);\n"),
    ("body: JSON.stringify({ lang: LANG === 'en' ? 'en' : 'fr', messages: help.turns.slice(-10), context: helpContext(1500, 1500) }) });", "body: JSON.stringify({ lang: LANG === 'en' ? 'en' : 'fr', ui: window.STALAK_V2 ? 'v2' : undefined, messages: help.turns.slice(-10), context: helpContext(1500, 1500) }) });"),
]
# only for the test address of a branch (STALAK_ABONNE=1 python3 build_site.py …), where signing in does not work: ?abonne shows the app as a Pro subscriber sees it
# ?voir=merci | merci-creator | compte | compte-creator | compte-gratuit: these pages with a made-up account, on the same test addresses only
VOIR = '''const V2_VOIR = !!window.STALAK_V2 && /^(localhost|127\\.0\\.0\\.1)$|^claude-[\\w-]+\\.stalak-site\\.pages\\.dev$/.test(location.hostname) && (/[?&]voir=(merci|compte)(-creator|-gratuit)?\\b/.exec(location.search) || null);
const ACCT = !V2_VOIR ? ACCT0 : (() => { const plan = V2_VOIR[2] === '-creator' ? 'creator' : V2_VOIR[2] === '-gratuit' ? 'free' : 'pro', F = ['nowm', 'fx', 'text', 'filters', 'lyrics', 'tiktok'];
  const st = { user: { id: 'essai', email: 'ton-adresse@exemple.com', displayName: 'sayso', avatarUrl: null, hasPassword: true, passwordSetAt: '2026-11-26T10:00:00Z', providers: ['google'] }, session: {}, badges: plan === 'free' ? { starter: [], owned: [], keep: false, pending: [{ id: 'grillz', until: new Date(Date.now() + 18e6).toISOString() }] } : { starter: ['glace', 'gun', 'dollars', 'spirale'], owned: ['lunettes', 'micro', 'grillz'], keep: true, pending: [] }, stats: {},
    entitlements: { plan, features: plan === 'free' ? ['unlimited'] : plan === 'pro' ? F : [...F, 'pack5', 'pack10', 'pack30', 'cloud', 'human'], limits: {} }, subscription: plan === 'free' ? null : { status: 'active', plan, interval: 'month', currentPeriodEnd: '2027-01-26T10:00:00Z', cancelAt: null } };
  return Object.create(ACCT0, { state: { get: () => st }, me: { value: () => Promise.resolve(st) }, has: { value: f => st.entitlements.features.includes(f) }, updateProfile: { value: p => { st.user = Object.assign({}, st.user, p); return Promise.resolve(st); } } }); })();
'''
ABONNE = [
    ("const ACCT = window.StalakAccount || null;\n", "const ACCT0 = window.StalakAccount || null;\nconst V2_ABO = !!window.STALAK_V2 && /^(localhost|127\\.0\\.0\\.1)$|^claude-[\\w-]+\\.stalak-site\\.pages\\.dev$/.test(location.hostname) && /[?&]abonne\\b/.test(location.search);\n" + VOIR),
    ("function acctHas(feature){ return ", "function acctHas(feature){ if (V2_ABO && ['nowm', 'fx', 'text', 'filters', 'lyrics', 'clip', 'tiktok', 'pack5', 'pack10', 'pack30', 'cloud'].includes(feature)) return true; return "),
    # nobody can sign in there: three badges already won, and each export wins one more
    ("function badgeWon(){ ", "var v2Won; function badgeWon(){ if (V2_ABO) return v2Won = v2Won || ['peace', 'micro', 'grillz']; "),
    ("async function badgeClaim(){\n", "async function badgeClaim(){\n  if (V2_ABO && !(v2Job && v2Job.quiet)){ const l = BADGES.filter(b => b.rare !== 'depart' && !badgeWon().includes(b.id)), b = l[Math.floor(Math.random() * l.length)]; if (b) v2Won.push(b.id); dropUi(b ? { id: b.id, kept: true, isNew: true } : null); return; }\n"),
    ("function acctPlan(){ return ", "function acctPlan(){ if (V2_ABO) return 'creator'; return "),
]


def formules(): return json.loads((pathlib.Path(__file__).parent / 'formules.json').read_text(encoding='utf-8'))

def offer(t, lang):
    """the page of the plans says what the V2 does: other words, and the lines about the previous version's functions taken out (formules.json)"""
    f = formules()
    for k in f['gone']:
        t, n = re.subn(r'<li(?: class="[^"]*")? data-i18n="' + re.escape(k) + r'">.*?</li>\s*|<tr><th scope="row" data-i18n="' + re.escape(k) + r'">.*?</tr>\s*', '', t, flags=re.S)
        assert n == 1, 'formules.json: ' + k + ' found ' + str(n) + ' times'
    for k, v in f[lang].items():
        t = re.sub(r'(<(\w+)[^>]*\bdata-i18n="' + re.escape(k) + r'"[^>]*>).*?(</\2>)', lambda m: m.group(1) + v + m.group(3), t, flags=re.S)
    return t

def patch(js, door, abonne=False):
    for old, new in SWAPS + (ABONNE if abonne else []):
        n = js.count(old)
        assert n == 1, 'src/v2/porte.py: found ' + str(n) + ' times in src/app.js instead of once: ' + repr(old[:110])
        js = js.replace(old, new)
    end = js.rindex('applyLang();\n})();')
    f = formules(); words = 'Object.assign(I18N_FR, ' + json.dumps(f['fr'], ensure_ascii=False) + '); Object.assign(I18N_EN, ' + json.dumps(f['en'], ensure_ascii=False) + ');\nfor (const k of ["pl.p.clip"]){ delete I18N_FR[k]; delete I18N_EN[k]; }\n'
    at = 'if (!STATIC_FR){\n'; assert js.count(at) == 1; js = js.replace(at, words + at); end += len(words)   # with the dictionaries, before anything is drawn
    show = "if (V2_VOIR) { ptSeen.add('essai'); setTimeout(() => { if (V2_VOIR[1] === 'merci') ptOpen(); else apGo('account'); }, 700); }\n" if abonne else ''
    return js[:end] + door.rstrip() + '\n' + show + js[end:]
