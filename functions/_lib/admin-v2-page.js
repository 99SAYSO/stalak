// Tableau de bord v2 — the REAL page (Comptes, 3/12, docs/handoff/compte-dashboard-v2.md). The mock-up validated by the owner
// on 3/12 (admin-v2-demo.js: look, tabs, charts) fed with our own figures: /api/admin/v2 (dash2.js) for everything about
// visitors (with the common filters), and the routes of the first dashboard for money, trials, cancels, Clarity, accounts and
// messages. Served at /admin/ (functions/admin/[[path]].js); the first dashboard stays whole at /admin/v1/ (nothing is lost).
// The demo of previews (/admin-demo/) is the same page answered by made-up figures built with the real code on a fake
// database (admin-demo-data.js, tools/admin_demo_data.mjs). Charts: dataviz skill (one axis each, fixed palette, tooltips,
// table view, dark mode), like the mock-up.
import { ADMIN_V2_DEMO_HTML as M } from './admin-v2-demo.js';
import { DEMO_DATA } from './admin-demo-data.js';

const part = (a, b) => { const i = M.indexOf(a), j = M.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('admin-v2-page: mock-up changed (' + a + ')'); return M.slice(i, j); };
// from the mock-up: the styles, the bar (period, filters, tabs) and the chart helpers
const HEAD = part('<!doctype html>', '</style>').replace('(maquette)', '').replace('<html lang="fr">', '<html lang="fr">');
const BAR = part('<header>', '<main id="main">')
  .replace(/<select id="fCountry">[\s\S]*?<\/select>/, '<select id="fCountry"><option value="">Tous</option></select>');
const HELPERS = part('var $ = function', 'function factor()') + part('function sum(R, k)', '// ---------- charts') + part('// ---------- charts', '// ---------- the tabs');

const EXTRA_CSS = `
.load{padding:40px 0;text-align:center;color:var(--muted)}.err{color:var(--bad);font-weight:600}
a{color:var(--s1)}.nf{color:var(--muted);font-size:12px;font-weight:600}
#split,#xsplit{flex-wrap:wrap;margin-bottom:8px}
.pf{grid-template-columns:110px 1fr 110px 1fr 120px auto}@media (max-width:860px){.pf{grid-template-columns:1fr 1fr}}
.po-list{display:none}.po-m{border-top:1px solid var(--line,#e5e7eb);padding:10px 0}.po-l{display:flex;justify-content:space-between;gap:12px;margin-top:6px;font-size:14px}.po-l>span:first-child{color:var(--muted)}.po-l>:last-child{text-align:right}
@media (max-width:700px){.po-table{display:none}.po-list{display:block}}
.where-note{background:var(--warn-bg);color:var(--warn);border-radius:12px;padding:8px 12px;font-size:13px;margin:0 0 12px}`;

const SCRIPT = String.raw`
(function(){
'use strict';
var DEMO = __DEMO__;
__DEMO_JS__
var DAY = 864e5, VERS = [], DAYS = [], N = 0, D = null, X = {}, LOADING = false, LOAD_ERR = null, CMP_OK = true;
function verOf(t){ var r = 'v1'; VERS.forEach(function(x){ if (x.t != null && t >= x.t) r = x.v; }); return r; }
var S = { tab: 'overview', per: 7, cmp: 'prev', country: '', device: '', lang: '', source: '', ver: '', tz: 'paris', vA: 'v5', vB: 'v6', split: 'device' };
var TABS = [['overview', 'Vue d’ensemble'], ['journey', 'Parcours'], ['money', 'Argent'], ['versions', 'Versions'], ['acq', 'Acquisition'], ['ret', 'Rétention'], ['quality', 'Exports et qualité'], ['behav', 'Comportement'], ['users', 'Utilisateurs'], ['where', 'Où est passé quoi ?']];
__HELPERS__
// (appsec 3/12) the mock-up's bars, with the name escaped in the tooltip too (names can come from the database)
function hbars(items, fmt){ var max = Math.max.apply(null, items.map(function(x){ return x[1]; }).concat([1]));
  return '<div class="hbar">' + items.map(function(x){ return '<div class="r" data-tip="' + esc('<b>' + esc(x[0]) + '</b>' + esc(fmt(x[1])) + (x[2] ? '<br>' + esc(x[2]) : '')) + '"><span>' + esc(x[0]) + '</span><div class="t"><div class="f" data-w="' + (x[1] / max * 100).toFixed(1) + '"></div></div><span class="n">' + esc(fmt(x[1])) + '</span></div>'; }).join('') + '</div>'; }
var V1 = DEMO ? '/admin-demo/v1/' : '/admin/v1/';
function old(tab, txt){ return '<a href="' + V1 + '#' + tab + '">' + (txt || 'Le détail dans l’ancien tableau') + ' ↗</a>'; }
function iso(t){ return new Date(t).toISOString().slice(0, 10); }
function nz(v){ return v == null ? 0 : v; }
var NF = '<span class="nf" title="Les comptes et les paiements ne sont pas liés à une visite : pas de filtre possible">non filtrable</span>';
// names of the sources, devices, languages, countries
var SRC_NAMES = { tiktok: 'TikTok', ig: 'Instagram', yt: 'YouTube', x: 'X', reddit: 'Reddit', discord: 'Discord', google: 'Google', bing: 'Bing', other: 'Autres sites', direct: 'Direct', producthunt: 'Product Hunt', ai: 'Assistants IA (ChatGPT…)', chatgpt: 'ChatGPT', perplexity: 'Perplexity', claude: 'Claude', gemini: 'Gemini', triller: 'Triller', facebook: 'Facebook' };
function srcName(k){ return SRC_NAMES[k] || (k.indexOf('ai:') === 0 ? k.slice(3) : k.indexOf('ref:') === 0 ? 'lien ' + k.slice(4) : k); }
var DEV_NAMES = { ios: 'iPhone', android: 'Android', desktop: 'Ordinateur' }, LANG_NAMES = { en: 'Anglais', fr: 'Français' };
var cn = (function(){ try { return new Intl.DisplayNames(['fr'], { type: 'region' }); } catch (e) { return null; } })();
function flag(c){ return /^[A-Z]{2}$/.test(c) && c !== 'XX' ? String.fromCodePoint.apply(null, c.split('').map(function(x){ return 0x1F1A5 + x.charCodeAt(0); })) + ' ' : ''; }
function ctyName(c){ if (c === 'XX') return 'Inconnu'; var n = null; try { n = cn && cn.of(c); } catch (e) {} return flag(c) + (n || c); }
function cutName(kind, k){ return kind === 'device' ? (DEV_NAMES[k] || k) : kind === 'lang' ? (LANG_NAMES[k] || k) : kind === 'country' ? ctyName(k) : kind === 'source' ? srcName(k) : k; }

// ---------- data ----------
function api(path){
  if (DEMO) return DEMO_API('GET', path);
  return fetch('/api/admin/' + path, { credentials: 'same-origin', cache: 'no-store', redirect: 'manual', headers: { Accept: 'application/json' } }).then(function(r){
    if (r.type === 'opaqueredirect' || r.status === 401 || r.status === 403) throw new Error('Ta session Cloudflare Access est finie : recharge la page.');
    return r.json().catch(function(){ return {}; }).then(function(d){ if (!r.ok) throw new Error(d.message || ('Erreur ' + r.status)); return d; });
  });
}
function post(path, body){
  if (DEMO) return DEMO_API('POST', path, body);
  return fetch('/api/admin/' + path, { method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'manual', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function(r){
    return r.json().catch(function(){ return {}; }).then(function(d){ if (!r.ok) throw new Error(d.message || ('Erreur ' + r.status)); return d; });
  });
}
// the answers of the first dashboard's routes, asked once when a tab needs them
var PATHS = { projects: 'projects?days=30', payouts: 'payouts', partners: 'partners', stats: 'stats?days=30', trials: 'trials', cancels: 'cancels', analytics: 'analytics?days=7', signups: 'signups?limit=30', tickets: 'tickets?status=open' };
function need(keys){
  var out = {}, wait = false, err = null;
  keys.forEach(function(k){
    var x = X[k];
    if (!x) { X[k] = x = { loading: true }; api(PATHS[k]).then(function(d){ X[k] = { data: d }; render(); }, function(e){ X[k] = { err: e.message || 'erreur' }; render(); }); }
    if (x.loading) wait = true; else if (x.err) err = x.err; else out[k] = x.data;
  });
  return wait ? null : err ? { _err: err } : out;
}
function waiting(r){ return !r ? '<div class="load">Chargement…</div>' : '<div class="load err">Pas de réponse du serveur : ' + esc(r._err) + '</div>'; }

function range(){ var last = DAYS[N - 1].t, n = S.per || N; return { from: Math.max(DAYS[0].t, last - (n - 1) * DAY), to: last, n: Math.min(n, N) }; }
function cmpRange(){ var r = range(); if (S.cmp === 'prev') return { from: r.from - r.n * DAY, to: r.from - DAY, label: 'période d’avant' };
  var V = VERS.filter(function(x){ return x.v === S.cmp; })[0], nx = VERS[VERS.indexOf(V) + 1]; return { from: V.t, to: nx && nx.t ? nx.t - DAY : DAYS[N - 1].t, label: V.v, ver: V.v }; }
function rows(from, to){ return DAYS.filter(function(d){ return d.t >= from && d.t <= to && (!S.ver || d.v === S.ver); }); }
function load(){
  if (!DAYS.length && !D) { LOADING = true; }
  var r = DAYS.length ? range() : { from: Date.now() - 6 * DAY, to: Date.now() };
  var q = 'v2?from=' + iso(r.from) + '&to=' + iso(r.to) + '&tz=' + S.tz + ['country', 'device', 'lang', 'source'].map(function(k){ return S[k] ? '&' + k + '=' + encodeURIComponent(S[k]) : ''; }).join('');
  LOADING = true; render();
  api(q).then(function(d){
    D = d; LOADING = false; LOAD_ERR = null;
    VERS = d.versions.map(function(x){ return { v: x.v, d: x.d, t: x.d ? Date.parse(x.d + 'T00:00:00Z') : null, title: x.title, notes: x.notes }; });
    DAYS = d.days.map(function(x){ var o = {}; for (var k in x) o[k] = x[k]; o.t = Date.parse(x.d + 'T00:00:00Z'); return o; }); N = DAYS.length;
    var known = VERS.filter(function(x){ return x.t != null; }).map(function(x){ return x.v; });
    if (known.indexOf(S.vB) < 0) S.vB = known[known.length - 1]; if (known.indexOf(S.vA) < 0) S.vA = known[Math.max(0, known.length - 2)];
    fillSelects(); render();
  }, function(e){ LOADING = false; LOAD_ERR = e.message || 'erreur'; render(); });
}
function fillSelects(){
  var keep = function(sel, items, cur){ var el = $(sel), first = el.options[0].outerHTML; el.innerHTML = first + items.map(function(x){ return '<option value="' + esc(x[0]) + '"' + (x[0] === cur ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); };
  var ctys = D.cuts.country.filter(function(c){ return c.k !== 'XX'; }).slice(0, 15).map(function(c){ return [c.k, ctyName(c.k)]; });
  if (S.country && !ctys.some(function(x){ return x[0] === S.country; })) ctys.push([S.country, ctyName(S.country)]);
  keep('#fCountry', ctys, S.country);
  var srcs = D.cuts.source.slice(0, 15).map(function(c){ return [c.k, srcName(c.k)]; });
  if (S.source && !srcs.some(function(x){ return x[0] === S.source; })) srcs.push([S.source, srcName(S.source)]);
  keep('#fSource', srcs, S.source);
  keep('#fVer', VERS.filter(function(x){ return x.t != null; }).map(function(x){ return [x.v, x.v]; }), S.ver);
  $('#cmp').innerHTML = '<option value="prev">la période d’avant</option>' + VERS.filter(function(x){ return x.t != null; }).map(function(x){ return '<option value="' + x.v + '"' + (S.cmp === x.v ? ' selected' : '') + '>' + x.v + ' · ' + esc(x.title) + '</option>'; }).join('');
}

// ---------- the tabs ----------
var VIEW = {};
function filtNote(){ return D.filtered ? ' <span class="pill">filtre : ' + esc([S.country && ctyName(S.country), S.device && DEV_NAMES[S.device], S.lang && LANG_NAMES[S.lang], S.source && srcName(S.source)].filter(Boolean).join(', ')) + '</span>' : ''; }
function tableView(R, cols){ return '<details><summary>Voir le tableau</summary>' + table(['Jour', 'Version'].concat(cols.map(function(c){ return c[1]; })), R.slice().reverse().map(function(d){ return [dshort(d.t), d.v].concat(cols.map(function(c){ return d[c[0]] == null ? '—' : nf.format(Math.round(d[c[0]])); })); })) + '</details>'; }
function rate(a, b){ return b ? a / b : 0; }
VIEW.overview = function(){
  var r = range(), R = rows(r.from, r.to), c = cmpRange(), C = rows(c.from, c.to), xs = R.map(function(d){ return d.t; });
  CMP_OK = S.cmp !== 'prev' || C.length >= R.length;
  var k = S.cmp !== 'prev' && C.length ? R.length / C.length : 1;
  var sc = function(key){ return sum(C, key) * k; };
  var st = need(['stats']), money = st && !st._err ? st.stats.totals : null;
  var h = '';
  // exports that fail: an alert when the last 3 days are under 85 % (all visitors; the counters are not filtrable)
  var L3 = DAYS.slice(-3), ok3 = L3.reduce(function(a, d){ return a + nz(d.exOk); }, 0), ko3 = L3.reduce(function(a, d){ return a + nz(d.exFail); }, 0);
  if (!D.filtered && ok3 + ko3 >= 20 && ok3 / (ok3 + ko3) < .85) h += '<div class="alert warn" role="alert">⚠ Exports : seulement ' + pc(ok3 / (ok3 + ko3)) + ' réussis ces 3 derniers jours (' + nf.format(ko3) + ' ratés). Voir « Exports et qualité ».</div>';
  var tr = D.filtered ? null : sum(R, 'tr');
  h += '<div class="tiles">' + [
    tile('Visiteurs', nf.format(sum(R, 'vis')), delta(sum(R, 'vis'), sc('vis')), R.map(function(d){ return d.vis; }), 's1'),
    tile('Éditeur ouvert', pc(rate(sum(R, 'ed'), sum(R, 'vis'))), delta(rate(sum(R, 'ed'), sum(R, 'vis')), rate(sc('ed'), sc('vis'))) + ' <span class="note">des visiteurs</span>', R.map(function(d){ return rate(d.ed, d.vis); }), 's1'),
    tile('Vidéos exportées', nf.format(sum(R, 'videos')), delta(sum(R, 'videos'), sc('videos')), R.map(function(d){ return d.videos; }), 's1'),
    tile('Essais démarrés', tr == null ? '—' : nf.format(tr), tr == null ? NF : delta(tr, sc('tr')), R.map(function(d){ return nz(d.tr); }), 's1'),
    tile('Revenu mensuel récurrent', money ? eur.format((money.mrrCents || 0) / 100) : '…', '<span class="note">aujourd’hui</span>', [], 's1'),
    tile('Abonnés payants', money ? nf.format(money.pro.total) : '…', money ? '<span class="note">' + nf.format(money.pro.ending) + ' finissent</span>' : '', [], 's1')].join('') + '</div>';
  h += '<p class="note">' + (CMP_OK ? 'Comparé à : ' + esc(c.label) + (S.cmp !== 'prev' ? ' (même nombre de jours, en moyenne par jour)' : '') + '.' : 'Pas de comparaison : Stalak n’existait pas pendant toute la période d’avant (choisis 7 j ou une version).') + ' Lignes pointillées = une nouvelle version de Stalak.' + filtNote() + '</p>';
  h += '<div class="grid">' + card('c6', 'Visiteurs par jour', '', '<div class="chart" data-ch="vis"></div>' + tableView(R, [['vis', 'Visiteurs']]))
    + card('c6', 'Vidéos exportées par jour', '', '<div class="chart" data-ch="ok"></div>' + tableView(R, [['videos', 'Vidéos']])) + '</div>';
  setTimeout(function(){
    lineChart($('[data-ch=vis]'), xs, [{ name: 'Visiteurs', cls: 's1', vals: R.map(function(d){ return d.vis; }) }], function(v){ return nf.format(Math.round(v)); }, { label: 'Visiteurs par jour' });
    lineChart($('[data-ch=ok]'), xs, [{ name: 'Vidéos exportées', cls: 's1', vals: R.map(function(d){ return d.videos; }) }], function(v){ return nf.format(Math.round(v)); }, { label: 'Vidéos par jour' }); });
  return h;
};
VIEW.journey = function(){
  var r = range(), R = rows(r.from, r.to), vis = sum(R, 'vis');
  // a step counted only since a date is shown only when the whole period comes after it (else it would look like a loss)
  var since = function(d){ return r.from >= Date.parse(d + 'T00:00:00Z'); };
  var steps = [['Visite', vis]].concat(since('2026-12-02') ? [['« Choisir mon son » (accueil)', sum(R, 'song')]] : []).concat(since('2026-11-26') ? [['Son chargé', sum(R, 'loaded')], ['Éditeur ouvert (1re prise)', sum(R, 'ed')], ['Toutes les prises', sum(R, 'take3')],
    ['Montage vu (le « wow »)', sum(R, 'wow')], ['Export lancé', sum(R, 'exl')]] : []).concat([['Vidéo faite', sum(R, 'ok')]]);
  var worst = 1, wl = 0; for (var i = 1; i < steps.length; i++) { if (!steps[i][1]) continue; var l = 1 - steps[i][1] / Math.max(1, steps[i - 1][1]); if (l > wl) { wl = l; worst = i; } }
  var f = '<div class="funnel" role="list">' + steps.map(function(s, i){ var p = s[1] / Math.max(1, vis), lost = i ? Math.max(0, 1 - s[1] / Math.max(1, steps[i - 1][1])) : 0;
    return '<div class="row' + (i === worst ? ' worst' : '') + '" role="listitem" data-tip="' + esc('<b>' + s[0] + '</b>' + nf.format(s[1]) + ' (' + pc(p) + ' des visiteurs)' + (i ? '<br>' + pc(lost) + ' perdus depuis la marche d’avant' : '')) + '"><span class="lbl">' + esc(s[0]) + ' <b>' + nf.format(s[1]) + '</b></span><div class="trk"><div class="fill" data-w="' + Math.min(100, Math.max(1, p * 100)).toFixed(1) + '"></div></div><span class="lost">' + (i ? '−' + pc(lost) : '') + '</span></div>'; }).join('') + '</div>';
  var h = '<div class="grid">' + card('', 'Le parcours' + filtNote(), 'La marche qui perd le plus : <b>' + esc(steps[worst][0]) + '</b> (' + pc(wl) + ' perdus).', f
    + (D.filtered ? '<p class="note">Après la vidéo (formules, essais, paiements) : ' + NF + '.</p>' : '<p><b>Après la vidéo</b> : formules ouvertes ' + nf.format(sum(R, 'plans')) + ' fois, ' + nf.format(sum(R, 'tr')) + ' essais démarrés, ' + nf.format(sum(R, 'pay')) + ' nouveaux payants (comptés à part : pas liés à une visite).</p>')
    + '<p class="note">Une visite = une page ouverte ce jour-là (un numéro au hasard, sans cookie) ; chaque marche compte une fois par visite. « Choisir mon son » est compté depuis le 2/12 et les étapes de l’éditeur depuis le 26/11 : elles s’affichent quand toute la période est après ces dates.</p>');
  var kinds = [['device', 'Appareil'], ['source', 'Source'], ['lang', 'Langue'], ['country', 'Pays'], ['version', 'Version']];
  var cuts = (D.cuts[S.split] || []).filter(function(c){ return c.vis > 0; }).slice(0, 12);
  h += card('', 'Le même parcours, découpé', 'Comparer les taux, pas les totaux.' + (S.split === 'version' ? ' Versions : depuis le premier jour (pas seulement la période).' : ''), '<div class="seg" role="group" aria-label="Découper par" id="split">' + kinds.map(function(x){ return '<button data-s="' + x[0] + '" aria-pressed="' + (S.split === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'
    + table(['Groupe', 'Visiteurs', 'Éditeur ouvert', 'Export lancé', 'Vidéo faite'], cuts.map(function(c){ return [esc(cutName(S.split, c.k)) + (c.vis < 100 ? ' <span class="pill warn">peu de données</span>' : ''), nf.format(c.vis), pc(rate(c.ed, c.vis)), pc(rate(c.exl, c.vis)), pc(rate(c.ok, c.vis))]; })));
  var A = D.ab.a || {}, B = D.ab.b || {}, ab = function(x){ return [nf.format(x.home_view || 0), pc(rate(x.home_song || 0, x.home_view || 0)), pc(rate(x.step_take1 || 0, x.home_view || 0))]; };
  var abFew = (A.home_view || 0) < 1000 || (B.home_view || 0) < 1000;
  h += card('c6', 'Test A/B de l’écran d’accueil (téléphones)', 'Sur la période choisie, tous visiteurs (sans filtre).', (A.home_view || B.home_view) ? table(['Version de l’écran', 'Visiteurs', '« Choisir mon son »', 'Éditeur ouvert'], [['a'].concat(ab(A)), ['b'].concat(ab(B))]) + (abFew ? '<p><span class="pill warn">⚠ pas assez de données : il faut environ 1 000 visiteurs par version et 7 jours</span></p>' : '') : '<p class="note">Pas de test A/B sur cette période.</p>');
  var W = D.wow, lbl = ['< 30 s', '30 s – 1 min', '1 – 2 min', '2 – 5 min', 'plus'];
  h += card('c6', 'Temps jusqu’au « wow »', W.n ? 'La moitié voient leur montage en moins de ' + (W.median < 60 ? W.median + ' s' : nf1.format(W.median / 60) + ' min') + ' (' + nf.format(W.n) + ' montages).' : 'Pas encore de montage vu sur la période.', W.n ? hbars(lbl.map(function(l, i){ return [l, Math.round(W.buckets[i] / W.n * 100)]; }), function(v){ return v + ' %'; }) : '')
    + editCard(R) + projectsCard() + '</div>';
  return h;
};
// 3/12 (App): the editing screen: full screen opened, take changed from the thumbnails (counters of all visitors, not filtrable)
function editCard(R){
  if (D.filtered) return card('', 'Écran de montage', '', '<p class="note">Plein écran et prises changées : ' + NF + ' (des compteurs, pas liés à une visite). Enlève les filtres pour les voir.</p>');
  var full = sum(R, 'full'), pick = sum(R, 'takePick'), ed = sum(R, 'ed'), xs = R.map(function(d){ return d.t; });
  setTimeout(function(){ var b = $('[data-ch=edit]'); if (b) lineChart(b, xs, [{ name: 'Plein écran ouvert', cls: 's1', vals: R.map(function(d){ return nz(d.full); }) }, { name: 'Prise changée (vignettes)', cls: 's2', vals: R.map(function(d){ return nz(d.takePick); }) }], function(v){ return nf.format(Math.round(v)); }, { label: 'Écran de montage par jour' }); });
  return card('', 'Écran de montage', (full || pick) ? 'Sur la période : plein écran ouvert ' + nf.format(full) + ' fois, prise changée depuis les vignettes ' + nf.format(pick) + ' fois' + (ed ? ' (pour ' + nf.format(ed) + ' éditeurs ouverts : ' + nf1.format(full / ed) + ' et ' + nf1.format(pick / ed) + ' par éditeur)' : '') + '.' : 'Pas encore de mesure : les deux compteurs arrivent avec la prochaine version de l’écran de montage.',
    '<div class="legend"><span><i class="sw1"></i>Plein écran ouvert</span><span><i class="sw2"></i>Prise changée (vignettes)</span></div><div class="chart" data-ch="edit"></div>' + tableView(R, [['full', 'Plein écran'], ['takePick', 'Prise changée']]) + '<p class="note">Chaque ouverture compte (pas une fois par personne). Comptés depuis la mise en ligne d’App.</p>');
}
// 7/12 (Sprint conversion, App): each video started on a phone (a random project number), step by step, over 30 days
// (projects.js, GET /api/admin/projects). Not linked to the filters above: its own table, by day of the project.
function projectsCard(){
  var got = need(['projects']), T = 'Projets : du son à l’export (30 j)';
  if (!got || got._err) return card('', T, '', waiting(got));
  var P = got.projects, n0 = P.total.projects;
  if (!n0) return card('', T, 'Pas encore de projet reçu : l’app envoie ces étapes depuis sa prochaine version.', '');
  var prev = n0, worst = null, wl = 0;
  var rows = P.steps.map(function(k){ var v = P.total.steps[k], lost = prev ? Math.max(0, 1 - v / prev) : 0; if (k !== P.steps[0] && lost > wl) { wl = lost; worst = k; } prev = v || prev;
    return [esc(P.names[k]), nf.format(v), pc(v / n0), k === P.steps[0] ? '—' : pc(lost)]; });
  var daily = P.days.filter(function(d){ return d.projects; });
  var DV = { ios: 'iPhone / iPad', android: 'Android', desktop: 'Ordinateur' };
  return card('', T, nf.format(n0) + ' projets commencés' + (worst ? ' ; la marche qui perd le plus : <b>' + esc(P.names[worst]) + '</b> (' + pc(wl) + ' perdus).' : '.'),
    table(['Étape', 'Projets', 'Part', 'Perdus'], rows)
    + '<details><summary>Jour par jour</summary>' + table(['Jour du projet', 'Projets'].concat(P.steps.map(function(k){ return esc(P.names[k]); })), daily.map(function(d){ return [dshort(Date.parse(d.day + 'T00:00:00Z')), nf.format(d.projects)].concat(P.steps.map(function(k){ return nf.format(d.steps[k]); })); })) + '</details>'
    + '<p class="note">Part = sur les projets commencés ; perdus = depuis l’étape d’avant. Un projet = une vidéo commencée (un numéro tiré au hasard par l’app, sans compte ni e-mail), compté le jour de sa première étape ; chaque étape une seule fois. Appareils : ' + Object.keys(P.devices).map(function(k){ return esc(DV[k] || k) + ' ' + nf.format(P.devices[k]); }).join(', ') + '. Les filtres du haut ne s’appliquent pas ici.</p>');
}
// 5/12: « Mes versements » (payouts.js): month by month, what customers paid, what really comes back, Paddle's payouts
var SYNCED = false;
function dlong(t){ var x = new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); return x.replace(/^1 /, '1er '); }
function mname(m){ var x = new Date(m + '-01T00:00:00Z').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }); return x.charAt(0).toUpperCase() + x.slice(1); }
function payoutsCard(){
  var got = need(['payouts']);
  if (!got || got._err) return card('', 'Mes versements', '', waiting(got));
  var V = got.payouts;
  if (!V.on) return card('', 'Mes versements', '', '<p class="note">La migration 0032 n’est pas encore lancée.</p>');
  // read Paddle again once per opening when it is old (12 h) or a report is being prepared
  if (!SYNCED && (!V.sync || Date.now() - V.sync.at > 12 * 3600e3 || (V.report && V.report.status === 'pending'))) {
    SYNCED = true; post('payouts/sync', {}).then(function(d){ X.payouts = { data: d.view }; render(); }, function(){});
  }
  var C = V.balanceCurrency, M = function(v){ return money(Object.fromEntries ? Object.fromEntries([[C, v]]) : { USD: v }); }, N = V.next;
  var head = '<div class="tiles">' + tile('Versé depuis le début', M(V.totalPaid), '<span class="note">' + V.paidCount + ' versement' + (V.paidCount > 1 ? 's' : '') + ' de Paddle</span>', [], 's1')
    + tile('Prochain versement', N ? M(N.amount) + (N.status === 'running' ? ' <span class="note">au moins</span>' : '') : '—',
      N ? (N.status === 'sent' ? '<span class="note">en route : Paddle l’envoie au plus tard le ' + dlong(N.sentBy) + '</span>'
        : '<span class="note">vers le ' + dlong(N.sentBy) + ' — <b>estimé</b>, d’après le calendrier de versement Paddle</span>') : '', [], 's1') + '</div>';
  var run = (V.months.filter(function(m){ return m.payout && m.payout.status === 'running'; })[0] || {}).payout;
  if (run && run.below) head += '<div class="alert warn" role="alert">⚠ Ce mois-ci : ' + M(run.amount) + ' gagnés jusqu’ici, sous le seuil minimum de Paddle (' + M(V.threshold) + '). Si le solde reste sous ce seuil à la fin du mois, le versement du ' + dlong(run.created) + ' est reporté au mois suivant.</div>';
  var st = function(p, m){
    if (!p) return '—';
    if (p.included) return '<span class="note">dans le versement d’avant</span>';
    if (p.status === 'paid') return '<b>' + M(p.amount) + '</b> <span class="pill good">versé</span><br><span class="note">créé le ' + dlong(p.created) + ', envoyé au plus tard le ' + dlong(p.sentBy) + '</span>';
    if (p.status === 'sent') return '<b>' + M(p.amount) + '</b> <span class="pill">en route</span><br><span class="note">au plus tard le ' + dlong(p.sentBy) + '</span>';
    if (p.status === 'running') return M(p.amount) + ' <span class="pill">mois en cours</span><br><span class="note">gagnés jusqu’ici ; versement vers le ' + dlong(p.sentBy) + ' (estimé)</span>' + (p.below ? '<br><span class="pill warn">seuil non atteint</span>' : '');
    if (p.status === 'planned') return M(p.amount) + ' <span class="pill">prévu</span><br><span class="note">vers le ' + dlong(p.sentBy) + ' (estimé)</span>';
    if (p.status === 'unconfirmed') return M(p.amount) + ' <span class="pill">sans doute versé</span><br><span class="note">vers le ' + dlong(p.sentBy) + ' — à confirmer (rapport Paddle pas encore lu)</span>';
    if (p.status === 'carried') return '<span class="pill warn">reporté</span><br><span class="note">seuil de ' + M(V.threshold) + ' non atteint : ajouté au mois suivant</span>';
    return '—';
  };
  var shown = V.months.filter(function(m){ return m.n || m.net || (m.payout && !m.payout.included && m.payout.status !== 'carried'); });
  // on a phone: one block per month (the table would not fit)
  var list = '<div class="po-list">' + shown.map(function(m){ return '<div class="po-m"><b>' + mname(m.month) + '</b><div class="po-l"><span>Payé par les clients</span><span>' + money(m.paid) + ' <span class="note">(taxes : ' + money(m.tax) + ')</span></span></div>'
    + '<div class="po-l"><span>Ce qui te revient</span><b>' + M(m.net) + (m.netEstimated ? ' <span class="note">(à confirmer)</span>' : '') + '</b></div><div class="po-l"><span>Versement</span><span>' + st(m.payout, m) + '</span></div></div>'; }).join('') + '</div>';
  var rows = shown.map(function(m){
    return ['<b>' + mname(m.month) + '</b>', money(m.paid), '<span class="note">' + money(m.tax) + '</span>', '<b>' + M(m.net) + '</b>' + (m.netEstimated ? ' <span class="note">(à confirmer)</span>' : '') + (m.refunded ? '<br><span class="note">remboursé : −' + M(m.refunded) + '</span>' : ''), st(m.payout, m)]; });
  var S2 = V.sync, err = S2 && S2.error;
  var foot = '<p class="note">« Payé par les clients » : dans la monnaie de chaque paiement (dollars et euros jamais additionnés). « Ce qui te revient » et les versements : en ' + C + ', la monnaie de ton solde Paddle, après taxes et frais Paddle, convertis par Paddle à son propre taux : c’est ce qui part vers ta banque (ta banque peut encore convertir à l’arrivée). Les versements sont lus dans le rapport de rapprochement de Paddle ; leur date d’arrivée n’y est pas : « versé » = créé par Paddle et passé le 15 + 3 jours ouvrés. Seuil de versement : ' + M(V.threshold) + ' (réglage Paddle).</p>'
    + (err ? '<div class="alert warn">⚠ ' + (err === 'forbidden' ? 'Paddle refuse de donner les versements à Stalak : la clé API de Paddle doit avoir le droit de lire et créer les rapports (« Reports ») et de lire les transactions. À régler dans Paddle, réglages développeur, ta clé API, ses permissions. Les montants des versements restent estimés d’ici là.' : 'La dernière relecture de Paddle n’a pas marché (' + esc(err) + ').') + '</div>' : '')
    + '<p class="note">Dernière relecture de Paddle : ' + (S2 ? dlong(S2.at) : 'jamais') + (V.report && V.report.status === 'pending' ? ' · rapport en préparation chez Paddle (quelques minutes)' : '') + '. <button class="btn" id="poSync" type="button">Relire Paddle</button></p>';
  return card('', 'Mes versements', 'Mois par mois : ce que les clients ont payé, ce qui te revient vraiment, et le versement de Paddle sur ton compte. Que des totaux, rien sur les clients.',
    head + '<div class="po-table">' + table(['Mois', 'Payé par les clients (taxes comprises)', 'dont taxes', 'Ce qui te revient', 'Versement Paddle'], rows, 'txt') + '</div>' + list + foot);
}
VIEW.money = function(){
  var pc0 = payoutsCard();
  var got = need(['stats', 'trials', 'cancels']); if (!got || got._err) return '<div class="grid">' + pc0 + '</div>' + waiting(got);
  var T = got.stats.totals, F = got.stats.usage.funnel, tr = got.trials.d30, cx = got.cancels.d30 || {};
  var mrr = (T.mrrCents || 0) / 100, cash30 = ((T.revenue.last30.USD || {}).total || 0) / 100, subs = T.pro.total || 0;
  var r = range(), R = rows(r.from, r.to), xs = R.map(function(d){ return d.t; });
  var h = '<div class="tiles">' + [tile('MRR (aujourd’hui)', eur.format(mrr), '<span class="note">dollars</span>', [], 's1'), tile('Encaissé (30 j)', eur.format(cash30), '<span class="note">' + nf.format((T.revenue.last30.USD || {}).n || 0) + ' paiements</span>', [], 's1'),
    tile('Abonnés payants', nf.format(subs), '<span class="note">' + nf.format(T.pro.ending) + ' finissent, ' + nf.format(T.pro.pastDue) + ' en retard</span>', [], 's1'),
    tile('Essais (30 j)', nf.format(tr.started), '<span class="note">' + nf.format(got.trials.running ? got.trials.running.length : 0) + ' en cours</span>', [], 's1'),
    tile('Essai → payant', tr.conversion.ended ? nf1.format(tr.conversion.paidPct) + ' %' : '—', '<span class="note">' + nf.format(tr.conversion.ended) + ' essais finis</span>' + (tr.conversion.ended < 30 ? ' <span class="pill warn">peu de données</span>' : ''), [], 's1'),
    tile('Revenu par abonné', T.pro.month + T.pro.year ? eur.format(mrr / (T.pro.month + T.pro.year)) : '—', '<span class="note">par mois (prix actuels)</span>', [], 's1')].join('') + '</div>';
  var plans = T.plans || {}, pl = function(k, n){ var p = plans[k]; return p ? [n, nf.format(p.month), nf.format(p.year), nf.format(p.total), eur.format(((p.mrr || {}).USD || 0) / 100)] : null; };
  var WHY = { too_expensive: 'Trop cher', just_trying: 'Voulait juste essayer', phone_issue: 'Marche mal sur son téléphone', missing_feature: 'Il manque quelque chose', not_using: 'Ne s’en sert pas', other: 'Autre', skip: 'Sans réponse' };
  h = '<div class="grid">' + pc0 + '</div>' + h;
  h += '<div class="grid">' + card('c8', 'Encaissé par jour (dollars)', D.filtered ? 'Non filtrable : enlève les filtres pour voir l’argent par jour.' : 'Les paiements du jour (premiers paiements et renouvellements).', D.filtered ? '' : '<div class="chart" data-ch="rev"></div>' + tableView(R, [['rev', 'Encaissé ($)'], ['pay', 'Nouveaux payants']]))
    + card('c4', 'Les essais (30 j)', 'Sur ' + nf.format(tr.started) + ' essais : ' + nf.format(tr.conversion.paid) + ' devenus payants.', hbars([['Démarrés', tr.started], ['Finis', tr.conversion.ended], ['Devenus payants', tr.conversion.paid], ['Annulés', tr.conversion.canceled], ['Paiement raté', tr.conversion.failed]], function(v){ return nf.format(v); }))
    + card('c6', 'Pourquoi ils arrêtent (30 j)', nf.format(cx.cancels || 0) + ' arrêts, ' + nf.format(cx.answered || 0) + ' réponses.', (cx.reasons || []).length ? hbars(cx.reasons.map(function(x){ return [WHY[x.reason] || x.reason, x.n]; }), function(v){ return v + ' réponse' + (v > 1 ? 's' : ''); }) : '<p class="note">Pas encore de réponse.</p>')
    + card('c6', 'Formules', '', table(['Formule', 'Mensuels', 'Annuels', 'Total', 'MRR'], [pl('pro', 'Stalak Pro'), pl('creator', 'Creator Plus')].filter(Boolean)) + '<p class="note">Les comptes « Pro offert » ne sont pas comptés.</p>')
    + card('', 'Argent par source (30 j, depuis le premier clic)', '', table(['Source', 'Visites', 'Vidéos', 'Formules ouvertes', 'Paiement ouvert', 'Payé'], (F.bySource || []).map(function(s){ return [esc(srcName(s.source)), nf.format(s.visits), nf.format(s.videos), nf.format(s.plans), nf.format(s.checkout), nf.format(s.paid)]; }))
      + '<details><summary>Le reste (offre à 1 €, paiements abandonnés, test payant, devises)</summary><p>' + old('money') + '</p></details>') + '</div>';
  if (!D.filtered) setTimeout(function(){ lineChart($('[data-ch=rev]'), xs, [{ name: 'Encaissé', cls: 's1', vals: R.map(function(d){ return nz(d.rev); }) }], function(v){ return eur.format(v); }, { label: 'Encaissé par jour' }); });
  return h;
};
function verStats(v){ var x = D.versions.filter(function(y){ return y.v === v; })[0] || { v: v, vis: 0, ed: 0, exl: 0, ok: 0, days: 0, events: {} }, V = VERS.filter(function(y){ return y.v === v; })[0], nx = VERS[VERS.indexOf(V) + 1];
  var e = x.events || {}, exOk = e.export_start ? rate(e.export_ok || 0, e.export_start) : rate(x.ok, x.exl);
  return { v: v, V: V, days: x.days, vis: x.vis, ed: rate(x.ed, x.vis), ok: rate(x.ok, x.vis), exOk: exOk, tr: x.tr == null ? null : rate(x.tr, x.vis), pay: x.pay == null ? null : rate(x.pay, x.vis), rpv: x.rev == null ? null : rate(x.rev, x.vis),
    until: nx && nx.t ? dshort(nx.t - DAY) : 'aujourd’hui' }; }
VIEW.versions = function(){
  var opts = VERS.filter(function(x){ return x.t != null; }).map(function(x){ return x.v; });
  var sel = function(id, val){ return '<select id="' + id + '">' + opts.map(function(v){ return '<option' + (v === val ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select>'; };
  var A = verStats(S.vA), B = verStats(S.vB);
  var line = function(k, lbl, fmt){ var a = A[k], b = B[k]; if (a == null || b == null) return [lbl, a == null ? NF : fmt(a), b == null ? NF : fmt(b), '']; var r = a ? (b - a) / a : 0, cls = Math.abs(r) < .02 ? 'flat' : r > 0 ? 'up' : 'down';
    return [lbl, fmt(a), fmt(b), a ? '<span class="d ' + cls + '">' + (r > 0 ? '▲ +' : r < 0 ? '▼ ' : '') + nf1.format(r * 100) + ' %</span>' : '']; };
  var warn = (A.vis < 100 || A.days < 7 || B.vis < 100 || B.days < 7) ? '<div class="alert warn">⚠ Pas assez de données pour conclure : ' + [A, B].filter(function(x){ return x.vis < 100 || x.days < 7; }).map(function(x){ return x.v + ' n’a que ' + x.days + ' jour' + (x.days > 1 ? 's' : '') + ' et ' + nf.format(x.vis) + ' visiteurs'; }).join(' ; ') + ' (il faut au moins 7 jours et 100 visiteurs). Les écarts peuvent venir du hasard.</div>' : '';
  var per = function(x){ return x.V && x.V.d ? x.V.d.split('-').reverse().slice(0, 2).join('/') + ' → ' + x.until : ''; };
  var h = '<div class="grid">' + card('', 'Comparer deux versions' + filtNote(), 'Des taux, jamais des totaux : les versions n’ont pas duré le même nombre de jours.' + (D.hasAv ? '' : ' Pour l’instant chaque visite est rangée dans la version en ligne ce jour-là.'), '<div class="vs"><label for="vA">Version</label>' + sel('vA', S.vA) + '<span>contre</span><label for="vB" class="sr">Version</label>' + sel('vB', S.vB) + '</div>' + warn
    + table(['', A.v + ' (' + per(A) + ')', B.v + ' (' + per(B) + ')', 'Écart'], [
      ['Jours', A.days, B.days, ''], ['Visiteurs', nf.format(A.vis), nf.format(B.vis), ''],
      line('ed', 'Éditeur ouvert (par visiteur)', pc), line('ok', 'Vidéo faite (par visiteur)', pc), line('exOk', 'Export réussi (par export lancé)', pc),
      line('tr', 'Essai démarré (par visiteur)', pc), line('pay', 'Nouveau payant (par visiteur)', pc), line('rpv', 'Encaissé par visiteur', function(x){ return '$' + x.toFixed(3); })]))
  + card('', 'Les versions de Stalak', 'Une ligne à chaque grosse mise en ligne.',
    table(['Version', 'Date', 'Titre', 'Ce qui a changé'], VERS.slice().reverse().map(function(x){ return ['<b>' + x.v + '</b>', x.d ? x.d.split('-').reverse().join('/') : '<span class="pill">à venir</span>', esc(x.title), esc(x.notes)]; }), 'txt')
    + '<p class="note">Pour ajouter une version : le Chef de projet l’ajoute dans la liste des versions (functions/_lib/releases.js) et écrit son nom dans le fichier VERSION ; elle apparaît ici à la mise en ligne.</p>') + '</div>';
  return h;
};
VIEW.acq = function(){
  var src = D.cuts.source.slice(0, 15), vis = D.cuts.device.reduce(function(a, c){ return a + c.vis; }, 0);
  var bars = function(kind, n){ return hbars(D.cuts[kind].slice().sort(function(a, b){ return b.vis - a.vis; }).slice(0, n || 8).map(function(c){ return [cutName(kind, c.k), c.vis, vis ? pc(c.vis / vis) + ' des visiteurs' : '']; }), function(v){ return nf.format(v); }); };
  var top = src[0];
  var h = '<div class="grid">' + card('', 'D’où viennent les visiteurs' + filtNote(), top ? 'Première source : <b>' + esc(srcName(top.k)) + '</b> (' + pc(rate(top.vis, vis)) + ' des visiteurs).' : '', table(['Source', 'Visiteurs', 'Éditeur ouvert', 'Vidéo faite'], src.map(function(c){ return [esc(srcName(c.k)), nf.format(c.vis), pc(rate(c.ed, c.vis)), pc(rate(c.ok, c.vis))]; }))
      + '<p class="note">Source = le lien ?ref= ou le site qui a envoyé la visite. Les essais et l’argent par source : onglet Argent (« Argent par source »).</p>')
    + card('c4', 'Pays', '', bars('country', 10)) + card('c4', 'Appareils', '', bars('device')) + card('c4', 'Langues', '', bars('lang'))
    + card('', 'Quand ils viennent (heure de ' + (S.tz === 'ny' ? 'New York' : 'Paris') + ')', 'Nouvelles visites, par jour de la semaine et heure, sur la période.', heat())
    + partnersCard() + '</div>';
  return h;
};
// 3/12: « Partenaires » (serveurs Discord, créateurs): depuis le début, sans filtre (partners.js)
function money(o){ var k = Object.keys(o || {}); if (!k.length) return '0 $'; return k.map(function(c){ try { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: c }).format(o[c]); } catch (e) { return o[c] + ' ' + c; } }).join(' + '); }
function partnersCard(){
  var got = need(['partners']);
  if (!got || got._err) return card('', 'Partenaires', '', waiting(got));
  var P = got.partners;
  if (!P.on) return card('', 'Partenaires', '', '<p class="note">La migration 0030 n’est pas encore lancée.</p>');
  var rate = function(x){ return x.rate.fixed ? x.rate.fixed + ' % (fixe)' : x.rateNow + ' %' + (x.subscribers < 25 ? ' <span class="note">(' + (x.subscribers < 10 ? 10 - x.subscribers + ' abonnés avant 35 %' : 25 - x.subscribers + ' avant 40 %') + ')</span>' : ''); };
  var rows = P.partners.map(function(x){ return ['<b>' + esc(x.name) + '</b><br><span class="note">stalak.app' + esc(x.link) + '</span>' + (x.active ? '' : ' <span class="pill">arrêté</span>'),
    x.code ? esc(x.code) + (x.ready ? ' <span class="pill good">prêt</span>' : ' <span class="pill warn">réduction Paddle à créer</span>') : '—',
    nf.format(x.clicks), nf.format(x.accounts), nf.format(x.videos), nf.format(x.trials), nf.format(x.subscribers), money(x.cashed) + (x.pending ? ' <span class="note">(' + x.pending + ' en attente de Paddle)</span>' : ''),
    '<b>' + money(x.commission) + '</b><br><span class="note">ce mois : ' + money(x.commissionMonth) + '</span>', rate(x)]; });
  return card('', 'Partenaires', 'Depuis le début, tous visiteurs (sans filtre). Leurs membres ont −' + P.pct + ' % sur le 1er mois. Commission : 30 % de ce qu’on touche vraiment (après taxes et frais Paddle, remboursements enlevés) pendant 12 mois, 35 % dès 10 abonnés payants actifs, 40 % dès 25.',
    table(['Serveur et lien', 'Code', 'Clics', 'Comptes', 'Vidéos', 'Essais', 'Abonnés', 'Encaissé', 'Commission due', 'Taux'], rows)
    + '<p class="note">Clics = visites arrivées par le lien. Un compte compte pour le serveur de son code, sinon de son lien. « Abonnés » = payants actifs aujourd’hui.</p>'
    + '<details><summary>Ajouter ou changer un partenaire (sans redéployer)</summary><form class="form pf" id="pForm" novalidate>'
    + '<input name="ref" aria-label="Lien (ref)" placeholder="lien : coa" maxlength="24"><input name="name" aria-label="Nom" placeholder="Nom du serveur" maxlength="60">'
    + '<input name="code" aria-label="Code" placeholder="CODE" maxlength="32"><input name="discount_id" aria-label="Réduction Paddle" placeholder="dsc_… (Paddle)" maxlength="44">'
    + '<input name="rate_pct" aria-label="Commission fixe" placeholder="% fixe (vide = paliers)" maxlength="2" inputmode="numeric"><button class="btn" type="submit">Enregistrer</button><span class="note" id="pOut" role="status"></span></form>'
    + '<p class="note">Même lien qu’un partenaire existant = on le change. Le lien marche tout de suite : stalak.app/?ref=&lt;lien&gt;.</p></details>');
}
function heat(){ var days = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'], M = D.heat, max = Math.max.apply(null, M.map(function(r){ return Math.max.apply(null, r); }).concat([1]));
  var h = '<div class="heat" role="img" aria-label="Visites par heure et jour"><div class="h"></div>';
  for (var x = 0; x < 24; x++) h += '<div class="h">' + (x % 3 ? '' : x) + '</div>';
  days.forEach(function(d, di){ h += '<div class="d">' + d + '</div>'; for (var hh = 0; hh < 24; hh++) { var v = M[di][hh], q = v ? Math.min(6, 1 + Math.floor(v / max * 5.999)) : 1;
    h += '<div class="hq' + q + '" data-tip="' + esc('<b>' + d + ' ' + hh + ' h</b>' + nf.format(v) + ' visite' + (v > 1 ? 's' : '')) + '"></div>'; } });
  return h + '</div><div class="legend"><span>moins</span><span><i class="hq1"></i><i class="hq3"></i><i class="hq5"></i><i class="hq6"></i></span><span>plus</span></div>'; }
VIEW.ret = function(){
  var r = range(), R = rows(r.from, r.to), xs = R.map(function(d){ return d.t; }), got = need(['trials']);
  var m2 = got && !got._err ? got.trials.d30.conversion.month2 : null;
  var h = '<div class="grid">' + card('', 'Ceux qui reviennent' + filtNote(), 'Part des visiteurs du jour déjà venus un autre jour : ' + pc(rate(sum(R, 'back'), sum(R, 'vis'))) + ' sur la période.', '<div class="chart" data-ch="back"></div>' + tableView(R, [['vis', 'Visiteurs'], ['back', 'Déjà venus']])
      + '<p class="note">Le navigateur garde seulement la date de la dernière visite (rien n’est envoyé que oui / non). Pas de suivi semaine par semaine d’une même personne : la visite n’a pas de numéro durable, c’est voulu (pas de cookie).</p>')
    + card('c6', 'Abonnés encore là après 1 mois', m2 && m2.measured ? nf.format(m2.still) + ' sur ' + nf.format(m2.measured) + ' (' + nf1.format(m2.pct) + ' %) ont payé un 2e mois.' : 'Pas encore mesurable (il faut 32 jours après la fin de l’essai).', m2 && m2.measured < 30 ? '<p><span class="pill warn">⚠ peu de données : ces chiffres seront solides dans quelques semaines</span></p>' : '')
    + card('c6', 'Comptes actifs pendant l’essai', '', got && !got._err ? table(['30 j', ''], [['Revenus 2 jours ou plus', nf1.format(got.trials.d30.usage.twoDaysPct) + ' %'], ['Vidéos par essai (moyenne)', nf1.format(got.trials.d30.usage.exportsAvg)]]) : waiting(got)) + '</div>';
  setTimeout(function(){ var b = $('[data-ch=back]'); if (b) lineChart(b, xs, [{ name: 'Déjà venus', cls: 's1', vals: R.map(function(d){ return rate(d.back, d.vis); }) }], function(v){ return Math.round(v * 100) + ' %'; }, { label: 'Part des visiteurs déjà venus' }); });
  return h;
};
VIEW.quality = function(){
  var r = range(), R = rows(r.from, r.to), xs = R.map(function(d){ return d.t; }), got = need(['stats']);
  var h = '<div class="grid">' + card('', 'Exports réussis par jour', D.filtered ? 'Non filtrable (les compteurs d’export ne sont pas liés à une visite) : tous les visiteurs.' : 'Vidéos faites sur vidéos faites + ratées, chaque jour.', '<div class="chart" data-ch="exok"></div>' + '<details><summary>Voir le tableau</summary>' + table(['Jour', 'Version', 'Réussis', 'Ratés', 'Taux'], R.slice().reverse().map(function(d){ var o = nz(d.exOk), f = nz(d.exFail); return [dshort(d.t), d.v, nf.format(o), nf.format(f), o + f ? pc(o / (o + f)) : '—']; })) + '</details>');
  if (!got || got._err) h += card('', 'Par appareil et pourquoi ça rate', '', waiting(got));
  else {
    var F = got.stats.usage.funnel, H = got.stats.usage.health, okD = F.okDev || {}, stD = F.startDev || {};
    var WHY = { memory: 'Mémoire pleine', hidden: 'Page quittée pendant l’export', decoder: 'Lecteur vidéo (décodeur)', encoder: 'Encodeur', cancel: 'Annulé', other: 'Autre' };
    var why = Object.keys(F.exportFailWhy || {}).map(function(k){ return [WHY[k] || k, F.exportFailWhy[k]]; }).sort(function(a, b){ return b[1] - a[1]; });
    h += card('c6', 'Exports réussis par appareil (30 j)', '', table(['Appareil', 'Lancés', 'Réussis', 'Taux'], ['ios', 'android', 'desktop'].map(function(k){ return [DEV_NAMES[k], nf.format(stD[k] || 0), nf.format(okD[k] || 0), stD[k] ? pc((okD[k] || 0) / stD[k]) : '—']; })))
      + card('c6', 'Pourquoi les exports ratent (30 j)', '', why.length ? hbars(why, function(v){ return nf.format(v); }) + '<details><summary>Le détail (étape, format, chemin, durée, mémoire)</summary><p>' + old('funnel') + '</p></details>' : '<p class="note">Aucun export raté.</p>')
      + card('', 'Santé du serveur (30 j)', H.errors30 ? '' : 'Aucune erreur serveur sur 30 jours.', table(['', '30 j'], [['Erreurs serveur', nf.format(H.errors30)], ['Alertes envoyées', nf.format(H.alerts30)], ['E-mails de code (aujourd’hui)', nf.format(H.codeMailsToday)], ['Projets dans le cloud', nf.format(got.stats.usage.cloud.projects)]]) + '<p>' + old('health', 'Santé complète et réglages') + '</p>');
  }
  h += crashCard() + '</div>';
  setTimeout(function(){ var b = $('[data-ch=exok]'); if (b) lineChart(b, xs, [{ name: 'Exports réussis', cls: 's1', vals: R.map(function(d){ var o = nz(d.exOk), f = nz(d.exFail); return o + f ? o / (o + f) : 0; }) }], function(v){ return Math.round(v * 100) + ' %'; }, { label: 'Exports réussis par jour' }); });
  return h;
};
// 3/12 (« Exports qui plantent »): the crash rate (failed but not stopped by the person, ÷ failed + made) per device and per detail
// of the export, in the period (dash2.js crash: counters ev_xk_ / ev_xo_, comparable since they are kept for both)
var XDIMS = [['dev', 'Appareil'], ['dur', 'Durée du passage'], ['res', 'Taille des prises'], ['takes', 'Nombre de prises'], ['mem', 'Mémoire'], ['path', 'Méthode'], ['took', 'Temps depuis le clic'], ['fmt', 'Format']];
var XNAMES = { dur: { d15: '≤ 15 s', d30: '15 – 30 s', d60: '30 – 60 s', dlong: 'plus d’1 min' }, res: { r720: '≤ 720p', r1080: '1080p', r4k: 'plus (4K…)' },
  takes: { k2: '2 prises', k3: '3 prises', k4p: '4 ou plus' }, mem: { m1: '1 Go', m2: '2 Go', m4: '4 Go', m8: '8 Go ou plus', unk: 'inconnue (iPhone)' },
  path: { wc: 'WebCodecs', wr: 'WebCodecs, son enregistré', rt: 'en temps réel', none: 'aucune' }, took: { t10: '< 10 s', t30: '10 – 30 s', t60: '30 – 60 s', t180: '1 – 3 min', tlong: 'plus' },
  fmt: { '916': '9:16', '45': '4:5', '11': '1:1', '169': '16:9' } };
S.xdim = 'dev';
function crashCard(){
  var C = D.crash || { dev: {}, dims: {} }, src = S.xdim === 'dev' ? C.dev : (C.dims[S.xdim] || {});
  var keys = Object.keys(src), tot = Object.keys(C.dev).reduce(function(a, k){ return { k: a.k + C.dev[k].k, o: a.o + C.dev[k].o }; }, { k: 0, o: 0 });
  var name = function(k){ return S.xdim === 'dev' ? (DEV_NAMES[k] || k) : ((XNAMES[S.xdim] || {})[k] || k); };
  var order = S.xdim === 'dev' ? ['ios', 'android', 'desktop'] : Object.keys(XNAMES[S.xdim] || {});
  keys.sort(function(a, b){ return order.indexOf(a) - order.indexOf(b); });
  var rows = keys.map(function(k){ var c = src[k], n = c.k + c.o; return [esc(name(k)) + (n < 20 ? ' <span class="pill warn">peu de données</span>' : ''), nf.format(c.o), nf.format(c.k), n ? '<b>' + pc(c.k / n) + '</b>' : '—']; });
  var worst = keys.filter(function(k){ return src[k].k + src[k].o >= 20; }).sort(function(a, b){ var A = src[a], B = src[b]; return B.k / (B.k + B.o) - A.k / (A.k + A.o); })[0];
  return card('', 'Exports qui plantent', tot.k + tot.o ? 'Sur la période : ' + nf.format(tot.k) + ' plantages pour ' + nf.format(tot.k + tot.o) + ' exports finis ou plantés (' + pc(tot.k / (tot.k + tot.o)) + ').' + (worst ? ' Le pire : <b>' + esc(name(worst)) + '</b>.' : '') : 'Pas encore de mesure : les détails sont gardés depuis cette mise en ligne.',
    '<div class="seg" role="group" aria-label="Plantages selon" id="xsplit">' + XDIMS.map(function(x){ return '<button data-x="' + x[0] + '" aria-pressed="' + (S.xdim === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'
    + (rows.length ? table(['', 'Réussis', 'Plantés', 'Taux de plantage'], rows) : '<p class="note">Rien pour ce détail sur la période' + (S.xdim === 'res' || S.xdim === 'takes' ? ' (envoyé par l’app depuis sa prochaine version)' : '') + '.</p>')
    + '<p class="note">Plantage = export raté que la personne n’a pas arrêté elle-même (mémoire, page fermée, lecteur vidéo…). Compteurs anonymes par jour, rien sur la personne. Le filtre « appareil » s’applique, pas les autres.</p>');
}
VIEW.behav = function(){
  var got = need(['analytics']); if (!got || got._err) return waiting(got);
  var c = got.analytics.clarity || {}, s = c.snapshot;
  if (!s) return '<div class="grid">' + card('', 'Ce que font les gens sur chaque page (Clarity)', '', '<p class="note">Pas encore de relevé Clarity (' + esc(c.state || 'éteint') + ').</p><p>' + old('analytics') + '</p>') + '</div>';
  var SIG = { dead: 'Clics morts', rage: 'Clics de rage', quickback: 'Retours rapides', jsError: 'Erreurs de la page', errorClick: 'Clics sur une erreur', scroll: 'Défilement excessif' };
  return '<div class="grid">' + card('', 'Ce que font les gens sur chaque page (Clarity)', 'Relevé du ' + esc(new Date(s.at).toLocaleDateString('fr-FR')) + '. <span class="pill">cookies acceptés seulement</span>',
    table(['Signal', 'Page', 'Appareil', 'Sessions', '%'], (s.friction || []).slice(0, 12).map(function(f){ return [esc(SIG[f.signal] || f.signal), esc(f.page), esc(f.device), nf.format(f.count), nf1.format(f.pct) + ' %']; }))
    + '<p class="note">Seulement ce que nos chiffres n’ont pas. Les visites, sources, pays et appareils de Clarity et de Google Analytics ne sont plus montrés : nos chiffres les comptent déjà, pour tout le monde.</p><p>' + old('analytics', 'Enregistrements et détail Clarity') + '</p>')
    + card('c6', 'Signaux (toutes pages)', '', table(['Signal', 'Sessions', '%'], Object.keys(s.signals || {}).map(function(k){ var x = s.signals[k]; return [esc(SIG[k] || k), nf.format(x.count), nf1.format(x.pct) + ' %']; })))
    + card('c6', 'Google (Search Console)', '', '<p class="note">Pas encore relié : les mots tapés sur Google arriveront ici quand Search Console sera branché.</p>') + '</div>';
};
VIEW.users = function(){
  var got = need(['signups', 'tickets']); if (!got || got._err) return waiting(got);
  var ago = function(t){ var m = Math.round((Date.now() - Date.parse(t)) / 6e4); return m < 60 ? 'il y a ' + m + ' min' : m < 1440 ? 'il y a ' + Math.round(m / 60) + ' h' : new Date(t).toLocaleDateString('fr-FR'); };
  var PLAN = { free: 'Gratuit', pro: 'Pro', creator: 'Creator Plus', trial: 'Essai Pro' };
  var T = got.tickets.tickets || [];
  return '<div class="grid">' + card('c8', 'Derniers inscrits', '', table(['Quand', 'Compte', 'Pays', 'Source', 'Formule'], (got.signups.signups || []).slice(0, 30).map(function(u){ return [ago(u.at), esc(u.email || ''), esc(u.country ? ctyName(u.country) : '—'), esc(u.source ? srcName(u.source) : '—'), esc(PLAN[u.plan] || u.plan || '')]; }), 'txt') + '<p>' + old('signups', 'Tous les comptes et leur fiche') + '</p>')
    + card('c4', 'Messages', T.filter(function(t){ return t.unread; }).length + ' non lu(s).', (T.length ? table(['De', 'Dernier message'], T.slice(0, 8).map(function(t){ return [esc(t.email || 'visiteur'), esc(String(t.lastText || '').slice(0, 60))]; }), 'txt') : '<p class="note">Aucun message ouvert.</p>') + '<p>' + old('msgs', 'Répondre') + '</p>')
    + card('', 'Réglages', '', '<p>Alertes Telegram / ntfy, e-mails de test, « disponible » pour le chat : ' + old('health', 'dans l’ancien tableau') + '.</p>') + '</div>';
};
VIEW.where = function(){
  var M = [['Accueil', 'Vue d’ensemble (6 grands chiffres + 2 courbes)', ''], ['Aujourd’hui', 'Vue d’ensemble avec la période « Aujourd’hui »', 'doublon'], ['Heure par heure', 'Acquisition → « Quand ils viennent »', 'rangé'],
    ['Nouveaux comptes', 'Utilisateurs', ''], ['Visiteurs et pays', 'Acquisition (sources, pays, appareils, langues)', ''], ['Argent', 'Argent (MRR, essais, arrêts, formules, argent par source)', 'détails dans l’ancien'],
    ['Du visiteur à l’abonné', 'Parcours (marche qui perd le plus) + Exports et qualité', ''], ['Pourquoi les exports ratent', 'Exports et qualité', 'détail dans l’ancien'],
    ['Clarity et GA : sessions, canaux, appareils', 'Retiré : nos chiffres comptent tout le monde', 'doublon'], ['Clarity : clics morts, rage, défilement', 'Comportement', ''],
    ['Messages', 'Utilisateurs → Messages (répondre : ancien tableau)', ''], ['Santé du serveur', 'Exports et qualité → Santé', ''], ['(nouveau)', 'Versions, Rétention, filtres communs, comparer à une version', 'nouveau']];
  return '<div class="where-note">Cet onglet reste 2 semaines après la mise en ligne, puis il est retiré.</div><div class="grid">' + card('', 'Où est passé quoi ?', 'Rien n’est perdu : chaque carte d’avant a sa place, et l’ancien tableau reste ouvert en entier.', '<p><a href="' + V1 + '">Ouvrir l’ancien tableau ↗</a></p><div class="tw map">' + table(['Avant', 'Maintenant', ''], M.map(function(m){ return [esc(m[0]), esc(m[1]), m[2] ? '<span class="pill' + (m[2] === 'nouveau' ? ' good' : '') + '">' + esc(m[2]) + '</span>' : '']; }), 'txt') + '</div>')
    + card('', 'Une seule source pour compter', '', '<p><b>Nos chiffres</b> (la base de Stalak) comptent tout le monde : visites, sources, pays, appareils, langues, étapes, argent. <b>Clarity</b> sert à comprendre le comportement (clics, défilement, enregistrements). Tout chiffre de Clarity est marqué « cookies acceptés seulement ».</p>') + '</div>';
};
// ---------- render ----------
function render(){
  $$('#per button').forEach(function(b){ b.setAttribute('aria-pressed', String(+b.dataset.p === S.per)); });
  $$('#tabs button').forEach(function(b){ b.setAttribute('aria-selected', String(b.dataset.t === S.tab)); });
  if (!D) { $('#sub').textContent = LOAD_ERR ? '' : 'Chargement…'; $('#main').innerHTML = LOAD_ERR ? '<div class="load err">Pas de réponse du serveur : ' + esc(LOAD_ERR) + '</div>' : '<div class="load">Chargement…</div>'; return; }
  var r = range();
  $('#sub').textContent = (S.per === 1 ? 'Aujourd’hui' : 'Du ' + dshort(r.from) + ' au ' + dshort(r.to) + ' (' + r.n + ' jours)') + (S.ver ? ' · version ' + S.ver : '') + ' · Stalak existe depuis ' + Math.round((DAYS[N - 1].t - Date.parse(D.start + 'T00:00:00Z')) / DAY + 1) + ' jours · heure de ' + (S.tz === 'ny' ? 'New York' : 'Paris') + (LOADING ? ' · mise à jour…' : '') + (LOAD_ERR ? ' · ⚠ ' + LOAD_ERR : '');
  var y = scrollY;
  try { $('#main').innerHTML = VIEW[S.tab](); } catch (e) { $('#main').innerHTML = '<div class="load err">Cet onglet n’a pas pu s’afficher : ' + esc(e.message) + '</div>'; }
  $$('[data-w]').forEach(function(e){ e.style.width = e.dataset.w + '%'; });
  if (scrollY !== y) scrollTo(0, y);
}
$('#tabs').innerHTML = TABS.map(function(t){ return '<button role="tab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('');
$('#tabs').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; S.tab = b.dataset.t; try { history.replaceState(null, '', '#' + S.tab); } catch (x) {} render(); scrollTo(0, 0); });
$('#per').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; S.per = +b.dataset.p; load(); });
[['cmp', 'cmp', 0], ['fCountry', 'country', 1], ['fDevice', 'device', 1], ['fLang', 'lang', 1], ['fSource', 'source', 1], ['fVer', 'ver', 0], ['tz', 'tz', 1]].forEach(function(x){
  $('#' + x[0]).addEventListener('change', function(e){ S[x[1]] = e.target.value; if (x[2]) load(); else render(); }); });
$('#main').addEventListener('click', function(e){ var b = e.target.closest('#split button'); if (b) { S.split = b.dataset.s; render(); } });
$('#main').addEventListener('click', function(e){ var b = e.target.closest('#xsplit button'); if (b) { S.xdim = b.dataset.x; render(); } });
$('#main').addEventListener('click', function(e){
  if (!e.target.closest('#poSync')) return; var b = e.target.closest('#poSync'); b.disabled = true; b.textContent = 'Relecture…';
  post('payouts/sync', {}).then(function(d){ X.payouts = { data: d.view }; render(); }, function(err){ b.disabled = false; b.textContent = '⚠ ' + err.message; });
});
$('#main').addEventListener('submit', function(e){
  if (e.target.id !== 'pForm') return; e.preventDefault();
  var f = e.target, b = {}; ['ref', 'name', 'code', 'discount_id', 'rate_pct'].forEach(function(k){ var v = f.elements[k].value.trim(); if (v) b[k] = k === 'rate_pct' ? Number(v) : v; });
  var out = $('#pOut'); out.textContent = 'Enregistrement…';
  post('partners', b).then(function(d){ X.partners = { data: d }; render(); }, function(err){ out.textContent = '⚠ ' + err.message; });
});
$('#main').addEventListener('change', function(e){ if (e.target.id === 'vA' || e.target.id === 'vB') { S[e.target.id] = e.target.value; render(); } });
document.addEventListener('pointermove', function(e){ var t = e.target.closest && e.target.closest('[data-tip]'); if (t) tipShow(e, t.dataset.tip); else if (!(e.target.closest && e.target.closest('.hit'))) tipHide(); });
var rz; addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(render, 150); });
if (innerWidth > 700) $('#flt').open = true;
function fromHash(){ var h0 = location.hash.replace('#', ''); if (TABS.some(function(t){ return t[0] === h0; }) && S.tab !== h0) { S.tab = h0; return true; } return false; }
fromHash(); addEventListener('hashchange', function(){ if (fromHash()) { render(); scrollTo(0, 0); } });
render(); load();
})();`;

// the demo of previews: /api/admin/* answered in the page by made-up figures (the real code on a fake database)
const DEMO_JS = String.raw`var DD = __DEMO_DATA__;
  function DEMO_API(method, path, body) {
    var p = path.split('?')[0], q = new URLSearchParams(path.split('?')[1] || ''), r = null;
    if (p === 'v2') { var n = Math.round((Date.parse(q.get('to')) - Date.parse(q.get('from'))) / 864e5) + 1; r = DD.v2[n <= 1 ? '1' : n <= 7 ? '7' : n <= 30 ? '30' : 'all']; r = JSON.parse(JSON.stringify(r)); r.filtered = !!(q.get('country') || q.get('device') || q.get('lang') || q.get('source')); r.demoFilters = true; }
    else if (p === 'partners' && method === 'POST') { var x = DD.partners.partners.filter(function (y) { return y.ref === body.ref; })[0];
      if (!x) { x = { ref: body.ref, name: body.name, link: '/?ref=' + body.ref, active: true, clicks: 0, accounts: 0, videos: 0, trials: 0, subscribers: 0, cashed: {}, net: {}, commission: {}, commissionMonth: {}, pending: 0, rateNow: 30, rate: { steps: [30, 35, 40] } }; DD.partners.partners.push(x); }
      x.name = body.name || x.name; x.code = body.code || null; x.discountId = body.discount_id || null; x.ready = !!(x.code && x.discountId); if (body.rate_pct) { x.rate = { fixed: body.rate_pct }; x.rateNow = body.rate_pct; } r = DD.partners; }
    else if (p === 'payouts/sync') r = { sync: { filled: 0, report: { status: 'done' } }, view: DD.payouts };
    else if (p === 'payouts') r = DD.payouts;
    else if (p === 'projects') r = DD.projects;
    else if (p === 'partners') r = DD.partners;
    else if (p === 'stats') r = DD.stats['30'];
    else if (p === 'trials') r = DD.trials;
    else if (p === 'cancels') r = DD.cancels;
    else if (p === 'analytics') r = DD.analytics['7'];
    else if (p === 'signups') r = DD.signups[0];
    else if (p === 'tickets') r = { tickets: [{ id: 't_demo1', email: 'fan12_3@demo.stalak', unread: true, lastText: 'Hi! My export stops at 80% on my iPhone, what can I do?' }] };
    else return Promise.reject(new Error('Pas dans la démo'));
    return new Promise(function (res) { setTimeout(function () { res(JSON.parse(JSON.stringify(r))); }, 120); });
  }`;

const PAGE = HEAD + EXTRA_CSS + '\n</style></head><body>\n__BANNER__' + BAR.replace('<h1>Stalak · tableau de bord</h1>', '<h1>Stalak · tableau de bord</h1>')
  + '<main id="main"></main>\n<div class="tip" id="tip" role="status"></div>\n<script nonce="__NONCE__">' + SCRIPT.replace('__HELPERS__', () => HELPERS) + '\n</script></body></html>';

const fill = (demo) => PAGE
  .replace('__DEMO__', demo ? 'true' : 'false')
  .replace('__DEMO_JS__', () => (demo ? DEMO_JS.replace('__DEMO_DATA__', () => JSON.stringify({ v2: DEMO_DATA.v2, stats: { 30: DEMO_DATA.stats['30'] }, trials: DEMO_DATA.trials, cancels: DEMO_DATA.cancels,
    analytics: { 7: DEMO_DATA.analytics['7'] }, signups: [DEMO_DATA.signups[0]], partners: DEMO_DATA.partners, payouts: DEMO_DATA.payouts, projects: DEMO_DATA.projects }).replace(/</g, '\\u003c')) : 'var DEMO_API = null;'))
  .replace('__BANNER__', demo ? '<div class="demo" role="note">DÉMO du tableau de bord v2 avec de fausses données (le vrai code sur une fausse base). Le vrai est sur admin.stalak.app/admin/.</div>\n' : '');
export const ADMIN_V2_HTML = fill(false);
export const ADMIN_V2_DEMO_HTML = fill(true);
