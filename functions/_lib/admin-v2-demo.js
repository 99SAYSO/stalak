// Tableau de bord v2 — MAQUETTE (Comptes, 3/12, docs/handoff/chef-dashboard-v2.md, étape 1 « maquette d'abord »).
// Made-up figures only, drawn in the page (seeded, the same at each visit); asks the server for nothing. Served by
// functions/admin-demo/[[path]].js at /admin-demo/v2/ on branch previews only. The real dashboard (admin-page.js) is untouched
// until the owner's « ok ». Charts follow the dataviz skill: one axis per chart (visitors and videos = two small charts),
// categorical colours in a fixed order, a tooltip on every mark, a table view, versions drawn as thin vertical lines.
export const ADMIN_V2_DEMO_HTML = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Stalak · tableau de bord v2 (maquette)</title>
<style nonce="__NONCE__">
:root{color-scheme:light;--bg:#eef5fd;--card:#fff;--sunk:#f3f8ff;--text:#0a0d14;--text2:#3f5170;--muted:#6b7a92;--line:#dbe5f2;--grid:#e7edf5;--axis:#c2cbd8;
 --s1:#257de0;--s2:#f47230;--s3:#00b894;--s4:#f2a600;--s5:#ee7fac;--s6:#008a17;--s7:#6a4ce2;--s8:#ec4647;
 --q1:#e3eefc;--q2:#b6d5f8;--q3:#84b9f3;--q4:#519ced;--q5:#2370cd;--q6:#0f4a96;
 --good:#006c10;--good-bg:#e3f6ea;--warn:#8a5200;--warn-bg:#fff2dc;--bad:#b42318;--bad-bg:#fde8e6;--ver:#7a3e00}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#0c1220;--card:#141b2a;--sunk:#101727;--text:#eef3fb;--text2:#b9c6da;--muted:#8796ad;--line:#26314a;--grid:#222c40;--axis:#3a4660;
 --s1:#338ced;--s2:#e76624;--s3:#00a888;--s4:#d28e05;--s5:#e24d8b;--s6:#0aac23;--s7:#9887ef;--s8:#eb6263;
 --q1:#16243a;--q2:#1d3a63;--q3:#245594;--q4:#2f74c4;--q5:#5097ea;--q6:#9cc8ff;
 --good:#53c556;--good-bg:#173323;--warn:#f0b44c;--warn-bg:#3a2c12;--bad:#ff8a80;--bad-bg:#3d1c19;--ver:#ffd28a}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
button,select,input{font:inherit;color:inherit}
.demo{background:#ffe7b8;color:#4a2a00;text-align:center;font-weight:700;padding:8px 12px;font-size:14px}
header{padding:14px 16px 0;max-width:1240px;margin:0 auto}
h1{font-size:22px;margin:0 0 2px}.sub{color:var(--text2);margin:0 0 10px;font-size:14px}
.bar{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line)}
.bar-in{max-width:1240px;margin:0 auto;padding:8px 16px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--card)}
.seg button{border:0;background:none;padding:7px 11px;min-height:36px;cursor:pointer;font-size:14px;white-space:nowrap}
.seg button[aria-pressed=true]{background:var(--s1);color:#fff;font-weight:700}
.bar select{border:1px solid var(--line);border-radius:10px;background:var(--card);padding:6px 8px;min-height:36px;font-size:14px;max-width:170px}
.bar label.lb{font-size:12px;color:var(--muted);white-space:nowrap}
.flt{display:contents}.flt>summary{display:none}.flt-in{display:contents}
@media (max-width:700px){.bar{position:static}.flt{display:block;width:100%}.flt>summary{display:block;padding:6px 0}.flt-in{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding-bottom:6px}}
.tabs{max-width:1240px;margin:0 auto;padding:6px 16px 0;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tabs button{border:0;background:none;padding:9px 12px;border-radius:10px 10px 0 0;cursor:pointer;white-space:nowrap;font-weight:600;color:var(--text2);font-size:14px}
.tabs button[aria-selected=true]{background:var(--card);color:var(--text);box-shadow:inset 0 -3px 0 var(--s1)}
main{max-width:1240px;margin:0 auto;padding:14px 16px 60px}
.grid{display:grid;gap:14px;grid-template-columns:repeat(12,1fr)}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;grid-column:span 12;min-width:0}
.c6{grid-column:span 6}.c4{grid-column:span 4}.c8{grid-column:span 8}
@media (max-width:860px){.c6,.c4,.c8{grid-column:span 12}}
.card h2{font-size:16px;margin:0 0 2px}.card .take{color:var(--text2);font-size:13px;margin:0 0 10px}
.tiles{display:grid;gap:10px;grid-template-columns:repeat(6,1fr);margin-bottom:14px}
@media (max-width:1100px){.tiles{grid-template-columns:repeat(3,1fr)}}@media (max-width:560px){.tiles{grid-template-columns:repeat(2,1fr)}}
.tile{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;min-width:0}
.tile .k{font-size:12px;color:var(--text2);font-weight:600}.tile .v{font-size:26px;font-weight:800;line-height:1.15;margin:2px 0}
.tile .d{font-size:12px;font-weight:700}.up{color:var(--good)}.down{color:var(--bad)}.flat{color:var(--muted)}
.tile svg{display:block;width:100%;height:30px;margin-top:4px}
.alert{border-radius:12px;padding:10px 12px;margin:0 0 12px;font-weight:600;font-size:14px;display:flex;gap:8px;align-items:flex-start}
.alert.bad{background:var(--bad-bg);color:var(--bad)}.alert.warn{background:var(--warn-bg);color:var(--warn)}.alert.ok{background:var(--good-bg);color:var(--good)}
.note{font-size:12px;color:var(--muted)}
.chart{position:relative;width:100%}.chart svg{display:block;width:100%;overflow:visible}
.legend{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--text2);margin:6px 0 0}
.legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.sw1{background:var(--s1)}.sw2{background:var(--s2)}.sw3{background:var(--s3)}.sw4{background:var(--s4)}.sw5{background:var(--s5)}.sw6{background:var(--s6)}.sw7{background:var(--s7)}.sw8{background:var(--s8)}
.tip{position:fixed;z-index:20;pointer-events:none;background:var(--card);color:var(--text);border:1px solid var(--line);border-radius:10px;padding:7px 9px;font-size:12px;box-shadow:0 6px 20px rgba(0,0,0,.15);display:none;max-width:260px}
.tip b{display:block;margin-bottom:2px}.tip b.dim{display:inline;margin:0}.tip i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px}
table{border-collapse:collapse;width:100%;font-size:13px}th,td{padding:7px 8px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap}
th:first-child,td:first-child{text-align:left}th{color:var(--text2);font-weight:600;font-size:12px}td{font-variant-numeric:tabular-nums}
.tw{overflow-x:auto}
details{margin-top:10px}summary{cursor:pointer;color:var(--s1);font-weight:600;font-size:13px}
.funnel .row{display:grid;grid-template-columns:minmax(120px,190px) 1fr 70px;gap:8px;align-items:center;margin:0 0 6px}
.funnel .lbl{font-size:13px}.funnel .trk{background:var(--sunk);border-radius:6px;height:26px;position:relative}
.funnel .fill{background:var(--q5);height:100%;border-radius:4px;min-width:3px}.funnel .lbl b{font-variant-numeric:tabular-nums;margin-left:4px}
@media (max-width:560px){.funnel .row{grid-template-columns:1fr 64px;row-gap:2px}.funnel .lbl{grid-column:1/-1}.funnel .trk{height:18px}}
.funnel .lost{font-size:12px;text-align:right;color:var(--muted)}.funnel .row.worst .fill{background:var(--s2)}.funnel .row.worst .lost{color:var(--bad);font-weight:800}
.pill{display:inline-block;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700;background:var(--sunk);color:var(--text2)}
.pill.warn{background:var(--warn-bg);color:var(--warn)}.pill.good{background:var(--good-bg);color:var(--good)}.pill.bad{background:var(--bad-bg);color:var(--bad)}
.heat{display:grid;grid-template-columns:34px repeat(24,1fr);gap:2px;font-size:10px;color:var(--muted)}
.heat div{height:18px;border-radius:3px}.heat .h{background:none;height:auto;text-align:center}.heat .d{background:none;height:18px;line-height:18px}
.hq1{background:var(--q1)}.hq2{background:var(--q2)}.hq3{background:var(--q3)}.hq4{background:var(--q4)}.hq5{background:var(--q5)}.hq6{background:var(--q6)}
.cq1{background:var(--q1)}.cq2{background:var(--q2)}.cq3{background:var(--q3)}.cq4{background:var(--q4);color:#fff}.cq5{background:var(--q5);color:#fff}.cq6{background:var(--q6);color:#fff}
.cohort td{text-align:center;border-bottom:2px solid var(--card);border-right:2px solid var(--card)}.cohort td:first-child{text-align:left}
.hbar .r{display:grid;grid-template-columns:minmax(90px,150px) 1fr auto;gap:8px;align-items:center;margin:0 0 5px;font-size:13px}
.hbar .t{background:var(--sunk);border-radius:4px;height:16px}.hbar .f{height:100%;border-radius:0 4px 4px 0;background:var(--s1)}.hbar .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;min-width:48px}
.vs{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
.form{display:grid;gap:8px;grid-template-columns:80px 1fr 2fr auto;margin-top:10px;align-items:center}.form .note{grid-column:1/-1}
table.txt td,table.txt th{text-align:left;white-space:normal}.form input{border:1px solid var(--line);border-radius:8px;padding:7px;background:var(--card);min-width:0}
@media (max-width:560px){.form{grid-template-columns:1fr}}
.btn{border:1px solid var(--s1);background:var(--s1);color:#fff;border-radius:10px;padding:7px 14px;font-weight:700;cursor:pointer;min-height:36px}
.map td:first-child{white-space:normal}.dim{color:var(--muted)}
.sr{position:absolute;left:-9999px}
</style></head><body>
<div class="demo">MAQUETTE du tableau de bord v2 · données inventées · rien n’est encore changé sur le vrai tableau</div>
<header><h1>Stalak · tableau de bord</h1><p class="sub" id="sub"></p></header>
<div class="bar"><div class="bar-in">
 <div class="seg" role="group" aria-label="Période" id="per"><button data-p="1">Aujourd’hui</button><button data-p="7" aria-pressed="true">7 j</button><button data-p="30">30 j</button><button data-p="90">90 j</button><button data-p="0">Tout</button></div>
 <details class="flt" id="flt"><summary>Comparer et filtrer</summary><div class="flt-in"><label class="lb" for="cmp">Comparer à</label><select id="cmp"></select>
 <label class="lb" for="fCountry">Pays</label><select id="fCountry"><option value="">Tous</option><option value="us">🇺🇸 États-Unis</option><option value="fr">🇫🇷 France</option><option value="gb">🇬🇧 Royaume-Uni</option><option value="ca">🇨🇦 Canada</option><option value="other">Autres</option></select>
 <label class="lb" for="fDevice">Appareil</label><select id="fDevice"><option value="">Tous</option><option value="ios">iPhone</option><option value="android">Android</option><option value="desktop">Ordinateur</option></select>
 <label class="lb" for="fLang">Langue</label><select id="fLang"><option value="">Toutes</option><option value="en">Anglais</option><option value="fr">Français</option></select>
 <label class="lb" for="fSource">Source</label><select id="fSource"><option value="">Toutes</option></select>
 <label class="lb" for="fVer">Version</label><select id="fVer"><option value="">Toutes</option></select>
 <label class="lb" for="tz">Fuseau</label><select id="tz"><option value="paris">Paris</option><option value="ny">New York</option></select></div></details>
</div>
<nav class="tabs" role="tablist" id="tabs"></nav></div>
<main id="main"></main>
<div class="tip" id="tip" role="status"></div>
<script nonce="__NONCE__">
(function(){
'use strict';
// ---------- made-up data, seeded (the same at each visit) ----------
var seed = 20261203; function rnd(){ seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
var DAY = 864e5, START = Date.UTC(2026, 9, 31), N = 33;   // 31/10 → 2/12
var VERS = [
  { v: 'v1', d: '2026-10-31', title: 'Lancement', notes: 'Offre gratuite + Pro, premiers exports' },
  { v: 'v2', d: '2026-11-01', title: 'Anglais d’abord, Paddle', notes: 'Site en anglais à l’adresse principale, paiements Paddle' },
  { v: 'v3', d: '2026-11-24', title: 'Refonte mobile, offre 1 €', notes: 'Refonte mobile (lot 1) et offre à 1 €' },
  { v: 'v4', d: '2026-11-26', title: 'Essai Pro 7 jours', notes: 'Essai gratuit de Pro, carte demandée au début' },
  { v: 'v5', d: '2026-11-29', title: 'Activation rapide', notes: 'Le « wow » plus tôt dans l’éditeur' },
  { v: 'v6', d: '2026-12-02', title: 'Exports corrigés', notes: 'Exports iPhone et Android, test A/B de l’accueil, e-mails d’essai' },
  { v: 'v7', d: null, title: 'Badges à collectionner', notes: 'À venir' }];
VERS.forEach(function(x){ x.t = x.d ? Date.parse(x.d + 'T00:00:00Z') : null; });
function verOf(t){ var r = 'v1'; VERS.forEach(function(x){ if (x.t != null && t >= x.t) r = x.v; }); return r; }
var RATE = { v1: { ed: .10, ex: .34, ok: .80, tr: 0, pay: .0016 }, v2: { ed: .11, ex: .36, ok: .82, tr: 0, pay: .0021 }, v3: { ed: .13, ex: .40, ok: .84, tr: 0, pay: .0030 },
  v4: { ed: .13, ex: .41, ok: .85, tr: .0052, pay: .0024 }, v5: { ed: .16, ex: .46, ok: .86, tr: .0061, pay: .0026 }, v6: { ed: .18, ex: .52, ok: .94, tr: .0066, pay: .0028 } };
var DAYS = [];
for (var i = 0; i < N; i++) {
  var t = START + i * DAY, wd = new Date(t).getUTCDay(), v = verOf(t), R = RATE[v];
  var base = 40 + i * 17 + (wd === 0 || wd === 6 ? 45 : 0) + (i === 24 ? 330 : 0) + (i === 25 ? 160 : 0);
  var vis = Math.round(base * (0.85 + rnd() * 0.3));
  var ed = Math.round(vis * R.ed * (0.9 + rnd() * 0.2)), exl = Math.round(ed * R.ex * (0.9 + rnd() * 0.2)), ok = Math.round(exl * R.ok);
  DAYS.push({ t: t, v: v, vis: vis, ed: ed, exl: exl, ok: ok, tr: Math.round(vis * R.tr * (0.6 + rnd() * 0.8)), pay: Math.round(vis * R.pay * (0.5 + rnd())),
    rev: 0, acc: Math.round(vis * 0.035 * (0.8 + rnd() * 0.4)) });
}
DAYS.forEach(function(d){ d.rev = d.pay * (7.99 + (rnd() < .2 ? 7 : 0)); });
// filters: a share of the traffic (made up), the same on every figure
var SHARE = { country: { us: .46, fr: .21, gb: .08, ca: .06, other: .19 }, device: { ios: .52, android: .31, desktop: .17 }, lang: { en: .71, fr: .29 } };
var SOURCES = [['tiktok', 'TikTok', .34], ['direct', 'Direct', .22], ['google', 'Google', .12], ['instagram', 'Instagram', .1], ['producthunt', 'Product Hunt', .07], ['reddit', 'Reddit', .05], ['youtube', 'YouTube', .04], ['other', 'Autres', .06]];
SOURCES.forEach(function(s){ SHARE.source = SHARE.source || {}; SHARE.source[s[0]] = s[2]; });
// ---------- state ----------
var S = { tab: 'overview', per: 7, cmp: 'prev', country: '', device: '', lang: '', source: '', ver: '', tz: 'paris', vA: 'v5', vB: 'v6', split: 'device' };
var TABS = [['overview', 'Vue d’ensemble'], ['journey', 'Parcours'], ['money', 'Argent'], ['versions', 'Versions'], ['acq', 'Acquisition'], ['ret', 'Rétention'], ['quality', 'Exports et qualité'], ['behav', 'Comportement'], ['users', 'Utilisateurs'], ['where', 'Où est passé quoi ?']];
var $ = function(s, r){ return (r || document).querySelector(s); }, $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var nf = new Intl.NumberFormat('fr-FR'), nf1 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }), eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function pc(x){ return nf1.format(x * 100) + ' %'; }
function dshort(t){ var d = new Date(t); return d.getUTCDate() + '/' + (d.getUTCMonth() + 1); }
function factor(){ var f = 1; if (S.country) f *= SHARE.country[S.country]; if (S.device) f *= SHARE.device[S.device]; if (S.lang) f *= SHARE.lang[S.lang]; if (S.source) f *= SHARE.source[S.source]; return f; }
function devAdj(d){ // Android exports failed before v6 (made up, like the real bug)
  return S.device === 'android' && d.v !== 'v6' ? 0.62 : 1; }
function rows(from, to){ var f = factor(); return DAYS.filter(function(d){ return d.t >= from && d.t <= to && (!S.ver || d.v === S.ver); }).map(function(d){
  var a = devAdj(d); return { t: d.t, v: d.v, vis: Math.round(d.vis * f), ed: Math.round(d.ed * f), exl: Math.round(d.exl * f), ok: Math.round(d.ok * f * a), tr: Math.round(d.tr * f), pay: Math.round(d.pay * f), rev: d.rev * f, acc: Math.round(d.acc * f) }; }); }
function range(){ var last = DAYS[N - 1].t, n = S.per || N; return { from: last - (n - 1) * DAY, to: last, n: Math.min(n, N) }; }
function cmpRange(){ var r = range(); if (S.cmp === 'prev') return { from: r.from - r.n * DAY, to: r.from - DAY, label: 'période d’avant' };
  var V = VERS.filter(function(x){ return x.v === S.cmp; })[0], nx = VERS[VERS.indexOf(V) + 1]; return { from: V.t, to: nx && nx.t ? nx.t - DAY : DAYS[N - 1].t, label: V.v, ver: V.v }; }
function sum(R, k){ return R.reduce(function(a, d){ return a + d[k]; }, 0); }
function tipShow(ev, html){ var tp = $('#tip'); tp.innerHTML = html; tp.style.display = 'block'; var x = ev.clientX + 14, y = ev.clientY + 14, w = tp.offsetWidth, h = tp.offsetHeight;
  if (x + w > innerWidth - 8) x = ev.clientX - w - 14; if (y + h > innerHeight - 8) y = ev.clientY - h - 14; tp.style.left = Math.max(8, x) + 'px'; tp.style.top = Math.max(8, y) + 'px'; }
function tipHide(){ $('#tip').style.display = 'none'; }
// ---------- charts (SVG; colours from CSS variables; one axis each) ----------
function nice(max){ if (max <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(max))), m = max / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }
// series: [{name, cls (s1..s8), vals[]}], xs: times; fmt: value formatter; opts.versions: draw the version lines
function lineChart(box, xs, series, fmt, opts){
  opts = opts || {}; var W = Math.max(280, box.clientWidth), H = opts.h || 200, L = 44, Rt = 10, T = 18, B = 26, w = W - L - Rt, h = H - T - B;
  var max = nice(Math.max.apply(null, series.map(function(s){ return Math.max.apply(null, s.vals.concat([0])); })) * 1.05), n = xs.length;
  var X = function(i){ return L + (n <= 1 ? w / 2 : i * w / (n - 1)); }, Y = function(v){ return T + h - v / max * h; };
  var g = '';
  for (var k = 0; k <= 4; k++) { var yv = max * k / 4; g += '<line x1="' + L + '" x2="' + (W - Rt) + '" y1="' + Y(yv) + '" y2="' + Y(yv) + '" stroke="var(--grid)" stroke-width="1"/><text x="' + (L - 6) + '" y="' + (Y(yv) + 4) + '" text-anchor="end" font-size="11" fill="var(--muted)">' + esc(fmt(yv, true)) + '</text>'; }
  var step = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 56))));
  for (var i2 = 0; i2 < n; i2 += step) g += '<text x="' + X(i2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="11" fill="var(--muted)">' + dshort(xs[i2]) + '</text>';
  if (opts.versions !== false) VERS.forEach(function(V){ if (V.t == null) return; var idx = xs.indexOf(V.t); if (idx < 0) return; var x = X(idx);
    g += '<line x1="' + x + '" x2="' + x + '" y1="' + (T - 6) + '" y2="' + (T + h) + '" stroke="var(--ver)" stroke-width="1" stroke-dasharray="3 3"/><text x="' + (x + 3) + '" y="' + (T - 8) + '" font-size="10" font-weight="700" fill="var(--ver)">' + V.v + '</text>'; });
  series.forEach(function(s){ var d = s.vals.map(function(v, i){ return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' ');
    g += '<path d="' + d + '" fill="none" stroke="var(--' + s.cls + ')" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"' + (s.dash ? ' stroke-dasharray="5 4" opacity=".7"' : '') + '/>'; });
  g += '<line class="xh" x1="0" x2="0" y1="' + T + '" y2="' + (T + h) + '" stroke="var(--axis)" stroke-width="1" visibility="hidden"/>';
  series.forEach(function(s, k){ g += '<circle class="dot' + k + '" r="4" fill="var(--' + s.cls + ')" stroke="var(--card)" stroke-width="2" visibility="hidden"/>'; });
  g += '<rect x="' + L + '" y="' + T + '" width="' + w + '" height="' + h + '" fill="transparent" class="hit"/>';
  box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="' + esc(opts.label || '') + '">' + g + '</svg>';
  var svg = $('svg', box), hit = $('.hit', svg);
  hit.addEventListener('pointermove', function(ev){ var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width, i = Math.max(0, Math.min(n - 1, Math.round((px - L) / (w / Math.max(1, n - 1)))));
    var xh = $('.xh', svg); xh.setAttribute('x1', X(i)); xh.setAttribute('x2', X(i)); xh.setAttribute('visibility', 'visible');
    series.forEach(function(s, k){ var c = $('.dot' + k, svg); c.setAttribute('cx', X(i)); c.setAttribute('cy', Y(s.vals[i])); c.setAttribute('visibility', 'visible'); });
    tipShow(ev, '<b>' + new Date(xs[i]).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }) + ' · ' + verOf(xs[i]) + '</b>' + series.map(function(s){ return '<i class="sw' + s.cls.slice(1) + '"></i>' + esc(s.name) + ' : <b class="dim">' + esc(fmt(s.vals[i])) + '</b>'; }).join('<br>')); });
  hit.addEventListener('pointerleave', function(){ tipHide(); $$('[visibility]', svg).forEach(function(e){ if (e !== hit) e.setAttribute('visibility', 'hidden'); }); });
}
function spark(vals, cls){ var W = 120, H = 30, max = Math.max.apply(null, vals.concat([1])), n = vals.length;
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + vals.map(function(v, i){ return (i ? 'L' : 'M') + (n <= 1 ? W / 2 : i * W / (n - 1)).toFixed(1) + ' ' + (H - 3 - v / max * (H - 6)).toFixed(1); }).join(' ') + '" fill="none" stroke="var(--' + (cls || 's1') + ')" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>'; }
function hbars(items, fmt, cls){ var max = Math.max.apply(null, items.map(function(x){ return x[1]; }).concat([1]));
  return '<div class="hbar">' + items.map(function(x, i){ return '<div class="r" data-tip="' + esc('<b>' + x[0] + '</b>' + fmt(x[1]) + (x[2] ? '<br>' + x[2] : '')) + '"><span>' + esc(x[0]) + '</span><div class="t"><div class="f" data-w="' + (x[1] / max * 100).toFixed(1) + '"></div></div><span class="n">' + esc(fmt(x[1])) + '</span></div>'; }).join('') + '</div>'; }
var CMP_OK = true;
function delta(a, b, inv){ if (!b || !CMP_OK) return '<span class="d flat">—</span>'; var r = (a - b) / b, good = inv ? r < 0 : r > 0, cls = Math.abs(r) < .005 ? 'flat' : good ? 'up' : 'down';
  return '<span class="d ' + cls + '">' + (r > 0 ? '▲ +' : r < 0 ? '▼ ' : '') + nf1.format(r * 100) + ' %</span>'; }
function tile(k, v, d, sp, cls){ return '<div class="tile"><div class="k">' + k + '</div><div class="v">' + v + '</div>' + d + spark(sp, cls) + '</div>'; }
function card(cls, title, take, body){ return '<section class="card ' + (cls || '') + '"><h2>' + title + '</h2>' + (take ? '<p class="take">' + take + '</p>' : '') + body + '</section>'; }
function table(head, body, cls){ return '<div class="tw"><table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' + head.map(function(h){ return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + body.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
function few(vis, days){ return vis < 100 || days < 7 ? ' <span class="pill warn">⚠ pas assez de données (' + nf.format(vis) + ' visiteurs, ' + days + ' j)</span>' : ''; }
// ---------- the tabs ----------
var VIEW = {};
VIEW.overview = function(){
  var r = range(), R = rows(r.from, r.to), c = cmpRange(), C = rows(c.from, c.to), xs = R.map(function(d){ return d.t; });
  CMP_OK = S.cmp !== 'prev' || C.length >= R.length;
  var k = S.cmp !== 'prev' && C.length ? R.length / C.length : 1;   // a version: its daily average × the days of the period
  C = C.map(function(d){ return { vis: d.vis * k, ed: d.ed * k, exl: d.exl * k, ok: d.ok * k, tr: d.tr * k, pay: d.pay * k, rev: d.rev * k }; });
  var subs = Math.round(42 * factor()), subsC = Math.round(29 * factor()), mrr = subs * 8.4, mrrC = subsC * 8.2;
  var h = '<div class="alert warn" role="alert">⚠ Exports Android : 31 % d’échecs du 28/11 au 1/12, corrigé en v6 (2/12). Taux d’aujourd’hui : 93 %.</div>';
  h += '<div class="tiles">' + [
    tile('Visiteurs', nf.format(sum(R, 'vis')), delta(sum(R, 'vis'), sum(C, 'vis')), R.map(function(d){ return d.vis; }), 's1'),
    tile('Éditeur ouvert', pc(sum(R, 'ed') / Math.max(1, sum(R, 'vis'))), delta(sum(R, 'ed') / Math.max(1, sum(R, 'vis')), sum(C, 'ed') / Math.max(1, sum(C, 'vis'))) + ' <span class="note">des visiteurs</span>', R.map(function(d){ return d.ed / Math.max(1, d.vis); }), 's1'),
    tile('Vidéos exportées', nf.format(sum(R, 'ok')), delta(sum(R, 'ok'), sum(C, 'ok')), R.map(function(d){ return d.ok; }), 's1'),
    tile('Essais démarrés', nf.format(sum(R, 'tr')), delta(sum(R, 'tr'), sum(C, 'tr')), R.map(function(d){ return d.tr; }), 's1'),
    tile('Revenu mensuel récurrent', eur.format(mrr), delta(mrr, mrrC), R.map(function(d, i){ return i; }), 's1'),
    tile('Abonnés payants', nf.format(subs), delta(subs, subsC), R.map(function(d, i){ return Math.round(i * subs / R.length); }), 's1')].join('') + '</div>';
  h += '<p class="note">' + (CMP_OK ? 'Comparé à : ' + esc(c.label) + (S.cmp !== 'prev' ? ' (même nombre de jours, en moyenne par jour)' : '') + '.' : 'Pas de comparaison : Stalak n’existait pas pendant toute la période d’avant (choisis 7 j ou une version).') + ' Les flèches comparent la période choisie à celle-là. Lignes pointillées sur les graphiques = une nouvelle version de Stalak.</p>';
  h += '<div class="grid">' + card('c6', 'Visiteurs par jour', 'Le pic du 24/11 suit la refonte mobile (v3) et le post TikTok.', '<div class="chart" data-ch="vis"></div>' + tableView(R, [['vis', 'Visiteurs']]))
    + card('c6', 'Vidéos exportées par jour', 'Plus de vidéos depuis v5 : l’éditeur montre le montage plus tôt.', '<div class="chart" data-ch="ok"></div>' + tableView(R, [['ok', 'Vidéos']])) + '</div>';
  setTimeout(function(){ lineChart($('[data-ch=vis]'), xs, [{ name: 'Visiteurs', cls: 's1', vals: R.map(function(d){ return d.vis; }) }], function(v){ return nf.format(Math.round(v)); }, { label: 'Visiteurs par jour' });
    lineChart($('[data-ch=ok]'), xs, [{ name: 'Vidéos exportées', cls: 's1', vals: R.map(function(d){ return d.ok; }) }], function(v){ return nf.format(Math.round(v)); }, { label: 'Vidéos par jour' }); });
  return h;
};
function tableView(R, cols){ return '<details><summary>Voir le tableau</summary>' + table(['Jour', 'Version'].concat(cols.map(function(c){ return c[1]; })), R.slice().reverse().map(function(d){ return [dshort(d.t), d.v].concat(cols.map(function(c){ return nf.format(Math.round(d[c[0]])); })); })) + '</details>'; }
VIEW.journey = function(){
  var r = range(), R = rows(r.from, r.to), vis = sum(R, 'vis'), ed = sum(R, 'ed'), exl = sum(R, 'exl'), ok = sum(R, 'ok');
  var steps = [['Visite', vis], ['« Choisir mon son »', Math.round(vis * .34)], ['Son chargé', Math.round(vis * .22)], ['Éditeur ouvert (1re prise)', ed], ['2 prises', Math.round(ed * .71)], ['Montage vu (le « wow »)', Math.round(ed * .62)],
    ['Export lancé', exl], ['Vidéo faite', ok], ['Formules ouvertes', Math.round(ok * .31)], ['Essai ou paiement', sum(R, 'tr') + sum(R, 'pay')]];
  var worst = 1, wl = 0; for (var i = 1; i < steps.length; i++) { var l = 1 - steps[i][1] / Math.max(1, steps[i - 1][1]); if (l > wl) { wl = l; worst = i; } }
  var f = '<div class="funnel" role="list">' + steps.map(function(s, i){ var p = s[1] / Math.max(1, vis), lost = i ? 1 - s[1] / Math.max(1, steps[i - 1][1]) : 0;
    return '<div class="row' + (i === worst ? ' worst' : '') + '" role="listitem" data-tip="' + esc('<b>' + s[0] + '</b>' + nf.format(s[1]) + ' personnes (' + pc(p) + ' des visiteurs)' + (i ? '<br>' + pc(lost) + ' perdus depuis la marche d’avant' : '')) + '"><span class="lbl">' + esc(s[0]) + ' <b>' + nf.format(s[1]) + '</b></span><div class="trk"><div class="fill" data-w="' + Math.max(1, p * 100).toFixed(1) + '"></div></div><span class="lost">' + (i ? '−' + pc(lost) : '') + '</span></div>'; }).join('') + '</div>';
  var h = '<div class="grid">' + card('', 'Le parcours, en personnes uniques', 'La marche qui perd le plus : <b>' + esc(steps[worst][0]) + '</b> (' + pc(wl) + ' perdus). C’est là qu’il faut travailler.', f + '<p class="note">Une personne compte une fois par marche, même si elle refait l’étape. Avant v6, certaines marches sont estimées à partir des événements (voir « Où est passé quoi ? »).</p>');
  var segs = S.split === 'device' ? [['iPhone', .52, 1.05], ['Android', .31, .78], ['Ordinateur', .17, 1.2]] : S.split === 'source' ? SOURCES.slice(0, 5).map(function(s, k){ return [s[1], s[2], [1.3, .8, 1.1, .9, 1.5][k]]; }) : S.split === 'lang' ? [['Anglais', .71, 1], ['Français', .29, 1.1]] : VERS.filter(function(x){ return x.t != null; }).map(function(x){ return [x.v, 1 / 6, RATE[x.v].ed / .13]; });
  h += card('', 'Le même parcours, découpé', 'Comparer les taux, pas les totaux.', '<div class="seg" role="group" aria-label="Découper par" id="split">' + [['device', 'Appareil'], ['source', 'Source'], ['lang', 'Langue'], ['version', 'Version']].map(function(x){ return '<button data-s="' + x[0] + '" aria-pressed="' + (S.split === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'
    + table(['Groupe', 'Visiteurs', 'Éditeur ouvert', 'Vidéo faite', 'Essai ou paiement'], segs.map(function(s){ var v = Math.round(vis * s[1]); return [esc(s[0]) + few(v, 7).replace(/, 7 j/, ''), nf.format(v), pc(Math.min(.9, ed / Math.max(1, vis) * s[2])), pc(Math.min(.9, ok / Math.max(1, vis) * s[2])), pc(Math.min(.2, (sum(R, 'tr') + sum(R, 'pay')) / Math.max(1, vis) * s[2]))]; })));
  h += card('c6', 'Test A/B de l’écran d’accueil (depuis v6)', 'Version b (vrai snippet + mascotte) devant, mais trop tôt pour conclure.', table(['Version de l’écran', 'Visiteurs', '« Choisir mon son »', 'Éditeur ouvert'], [['a (actuelle)', '412', '31,1 %', '15,8 %'], ['b (snippet + mascotte)', '398', '36,4 %', '18,3 %']]) + '<p><span class="pill warn">⚠ pas assez de données : il faut environ 1 000 visiteurs par version et 7 jours</span></p>');
  h += card('c6', 'Temps jusqu’au « wow »', 'Moitié des éditeurs voient leur montage en moins de 58 s (v6).', hbars([['< 30 s', 31], ['30 s – 1 min', 27], ['1 – 2 min', 22], ['2 – 5 min', 13], ['plus', 7]], function(v){ return v + ' %'; })) + '</div>';
  return h;
};
VIEW.money = function(){
  var f = factor(), W = [['S44 (26/10)', 0, 0, 0, 0], ['S45', 31, 0, 0, -8], ['S46', 48, 0, 8, -16], ['S47', 64, 8, 0, -24], ['S48', 122, 16, 15, -40], ['S49 (en cours)', 56, 0, 7, -16]].map(function(x){ return [x[0], x[1] * f, x[2] * f, x[3] * f, x[4] * f]; });
  var mrr = 0, mrrLine = W.map(function(x){ mrr += x[1] + x[2] + x[3] + x[4]; return mrr; });
  var h = '<div class="tiles">' + [tile('MRR', eur.format(mrr), delta(mrr, mrr - 63 * f), mrrLine, 's1'), tile('Encaissé (30 j)', eur.format(512 * f), delta(512, 388), [3, 5, 4, 8, 9, 12], 's1'), tile('Net après Paddle et taxes', eur.format(402 * f), delta(402, 301), [3, 4, 4, 7, 8, 10], 's1'),
    tile('Essais en cours', nf.format(Math.round(7 * f)), '<span class="d flat">2 finissent dans 24 h</span>', [1, 2, 4, 6, 7], 's1'), tile('Essai → payant', '38 %', '<span class="note">8 essais terminés</span> <span class="pill warn">peu de données</span>', [0, 0, 30, 40, 38], 's1'), tile('Revenu par abonné (ARPU)', eur.format(8.4), '<span class="note">LTV estimée : 54 $</span> <span class="pill warn">estimation fragile</span>', [8, 8.1, 8.2, 8.4], 's1')].join('') + '</div>';
  // MRR movements: stacked bars around zero (new, expansion, reactivation up; churn down)
  var box = '<div class="chart" data-ch="mrr"></div><div class="legend"><span><i class="sw1"></i>Nouveaux</span><span><i class="sw3"></i>Formule plus chère</span><span><i class="sw7"></i>Réactivations</span><span><i class="sw2"></i>Arrêts</span></div>';
  h += '<div class="grid">' + card('c8', 'Ce qui a fait bouger le revenu mensuel, semaine par semaine', 'La semaine 48 (refonte + essai) a ajouté 113 $ de MRR net ; les arrêts restent petits.', box + '<details><summary>Voir le tableau</summary>' + table(['Semaine', 'Nouveaux', 'Plus chère', 'Réactivations', 'Arrêts', 'MRR à la fin'], W.map(function(x, i){ return [x[0], eur.format(x[1]), eur.format(x[2]), eur.format(x[3]), eur.format(x[4]), eur.format(mrrLine[i])]; })) + '</details>')
    + card('c4', 'Les essais', 'Sur 21 essais : 8 finis, 3 devenus payants.', hbars([['Démarrés', 21 * f], ['En cours', 7 * f], ['Devenus payants', 3 * f], ['Annulés', 5 * f], ['Refusés (carte)', 0]], function(v){ return nf.format(Math.round(v)); }))
    + card('c6', 'Pourquoi ils arrêtent', 'Réponses à « Pourquoi tu arrêtes ? » (30 j).', hbars([['Voulait juste essayer', 4], ['Trop cher', 3], ['Marche mal sur son téléphone', 2], ['Il manque quelque chose', 1]], function(v){ return v + ' réponse' + (v > 1 ? 's' : ''); }) + '<p class="note">Arrêts : 5 sur 47 abonnés ce mois-ci (10,6 %).</p>')
    + card('c6', 'Encaissé par source (depuis le premier clic)', 'TikTok ramène le plus d’argent ; Product Hunt paie mieux par visiteur.', table(['Source', 'Abonnés', 'Encaissé', 'Par visiteur'], [['TikTok', '17', '214 $', '0,09 $'], ['Direct', '9', '118 $', '0,07 $'], ['Product Hunt', '6', '96 $', '0,19 $'], ['Google', '5', '51 $', '0,06 $'], ['Instagram', '3', '33 $', '0,05 $']]))
    + card('', 'Le reste, rangé', '', '<details><summary>Offre à 1 €</summary>' + table(['', '30 j'], [['Offres montrées', '311'], ['Prises', '14'], ['Devenues Pro à 7,99', '4']]) + '</details><details><summary>Formules et devises</summary>' + table(['Formule', 'Abonnés', 'MRR'], [['Pro mensuel', '33', '264 $'], ['Pro annuel', '6', '25 $'], ['Creator Plus mensuel', '3', '45 $']]) + '</details><details><summary>Paiements refusés</summary>' + table(['Raison', '30 j'], [['Carte refusée', '4'], ['Fonds insuffisants', '2'], ['3-D Secure abandonné', '3']]) + '</details>') + '</div>';
  setTimeout(function(){ stackBars($('[data-ch=mrr]'), W); });
  return h;
};
function stackBars(box, W){
  var Wd = Math.max(280, box.clientWidth), H = 220, L = 44, T = 10, B = 26, w = Wd - L - 10, h = H - T - B;
  var hi = nice(Math.max.apply(null, W.map(function(x){ return x[1] + x[2] + x[3]; }))), lo = nice(-Math.min.apply(null, W.map(function(x){ return x[4]; })) || 1), span = hi + lo;
  var Y = function(v){ return T + (hi - v) / span * h; }, bw = Math.min(46, w / W.length * .55), g = '';
  [hi, hi / 2, 0, -lo].forEach(function(v){ g += '<line x1="' + L + '" x2="' + (Wd - 10) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v === 0 ? 'var(--axis)' : 'var(--grid)') + '"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="11" fill="var(--muted)">' + eur.format(v) + '</text>'; });
  W.forEach(function(x, i){ var cx = L + (i + .5) * w / W.length, y0 = 0;
    [[x[1], 's1'], [x[2], 's3'], [x[3], 's7']].forEach(function(p){ if (p[0] <= 0) return; var a = Y(y0 + p[0]), b = Y(y0); g += '<rect x="' + (cx - bw / 2) + '" y="' + (a + 1) + '" width="' + bw + '" height="' + Math.max(1, b - a - 2) + '" rx="3" fill="var(--' + p[1] + ')"/>'; y0 += p[0]; });
    if (x[4] < 0) g += '<rect x="' + (cx - bw / 2) + '" y="' + (Y(0) + 1) + '" width="' + bw + '" height="' + Math.max(1, Y(x[4]) - Y(0) - 1) + '" rx="3" fill="var(--s2)"/>';
    g += '<rect class="hit" data-i="' + i + '" x="' + (cx - w / W.length / 2) + '" y="' + T + '" width="' + (w / W.length) + '" height="' + h + '" fill="transparent"/><text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" font-size="11" fill="var(--muted)">' + esc(x[0].split(' ')[0]) + '</text>'; });
  box.innerHTML = '<svg viewBox="0 0 ' + Wd + ' ' + H + '" height="' + H + '" role="img" aria-label="Mouvements du revenu mensuel par semaine">' + g + '</svg>';
  $$('.hit', box).forEach(function(r){ r.addEventListener('pointermove', function(ev){ var x = W[+r.dataset.i]; tipShow(ev, '<b>' + esc(x[0]) + '</b>Nouveaux : ' + eur.format(x[1]) + '<br>Formule plus chère : ' + eur.format(x[2]) + '<br>Réactivations : ' + eur.format(x[3]) + '<br>Arrêts : ' + eur.format(x[4]) + '<br><b>Net : ' + eur.format(x[1] + x[2] + x[3] + x[4]) + '</b>'); }); r.addEventListener('pointerleave', tipHide); });
}
function verStats(v){ var V = VERS.filter(function(x){ return x.v === v; })[0], nx = VERS[VERS.indexOf(V) + 1], f = factor();
  var R = DAYS.filter(function(d){ return d.v === v; }).map(function(d){ var a = devAdj(d); return { vis: d.vis * f, ed: d.ed * f, exl: d.exl * f, ok: d.ok * f * a, tr: d.tr * f, pay: d.pay * f, rev: d.rev * f }; });
  var vis = sum(R, 'vis'); return { v: v, V: V, days: R.length, vis: Math.round(vis), ed: sum(R, 'ed') / Math.max(1, vis), ok: sum(R, 'ok') / Math.max(1, vis), exOk: sum(R, 'ok') / Math.max(1, sum(R, 'exl')), tr: sum(R, 'tr') / Math.max(1, vis), pay: sum(R, 'pay') / Math.max(1, vis), rpv: sum(R, 'rev') / Math.max(1, vis), until: nx && nx.t ? dshort(nx.t - DAY) : 'aujourd’hui' }; }
VIEW.versions = function(){
  var opts = VERS.filter(function(x){ return x.t != null; }).map(function(x){ return x.v; });
  var sel = function(id, val){ return '<select id="' + id + '">' + opts.map(function(v){ return '<option' + (v === val ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select>'; };
  var A = verStats(S.vA), B = verStats(S.vB);
  var line = function(k, lbl, fmt){ var a = A[k], b = B[k], r = a ? (b - a) / a : 0, cls = Math.abs(r) < .02 ? 'flat' : r > 0 ? 'up' : 'down';
    return [lbl, fmt(a), fmt(b), '<span class="d ' + cls + '">' + (r > 0 ? '▲ +' : r < 0 ? '▼ ' : '') + nf1.format(r * 100) + ' %</span>']; };
  var warn = (A.vis < 100 || A.days < 7 || B.vis < 100 || B.days < 7) ? '<div class="alert warn">⚠ Pas assez de données pour conclure : ' + [A, B].filter(function(x){ return x.vis < 100 || x.days < 7; }).map(function(x){ return x.v + ' n’a que ' + x.days + ' jour' + (x.days > 1 ? 's' : '') + ' et ' + nf.format(x.vis) + ' visiteurs'; }).join(' ; ') + ' (il faut au moins 7 jours et 100 visiteurs). Les écarts ci-dessous peuvent venir du hasard.</div>' : '';
  var h = '<div class="grid">' + card('', 'Comparer deux versions', 'Des taux, jamais des totaux : les versions n’ont pas duré le même nombre de jours.', '<div class="vs"><label for="vA">Version</label>' + sel('vA', S.vA) + '<span>contre</span><label for="vB" class="sr">Version</label>' + sel('vB', S.vB) + '</div>' + warn
    + table(['', A.v + ' (' + A.V.d.split('-').reverse().slice(0, 2).join('/') + ' → ' + A.until + ')', B.v + ' (' + B.V.d.split('-').reverse().slice(0, 2).join('/') + ' → ' + B.until + ')', 'Écart'], [
      ['Jours', A.days, B.days, ''], ['Visiteurs', nf.format(A.vis), nf.format(B.vis), ''],
      line('ed', 'Éditeur ouvert (par visiteur)', pc), line('ok', 'Vidéo faite (par visiteur)', pc), line('exOk', 'Export réussi (par export lancé)', pc),
      line('tr', 'Essai démarré (par visiteur)', function(x){ return pc(x); }), line('pay', 'Paiement (par visiteur)', function(x){ return pc(x); }), line('rpv', 'Revenu par visiteur', function(x){ return '$' + x.toFixed(3); })]))
  + card('', 'Les versions de Stalak', 'Le Chef ajoute une ligne à chaque grosse mise en ligne. Avant la mesure par version, chaque jour est rangé dans la version en cours ce jour-là.',
    table(['Version', 'Date', 'Titre', 'Ce qui a changé'], VERS.slice().reverse().map(function(x){ return ['<b>' + x.v + '</b>', x.d ? x.d.split('-').reverse().join('/') : '<span class="pill">à venir</span>', esc(x.title), esc(x.notes)]; }), 'txt')
    + '<form class="form" id="relForm" novalidate><input aria-label="Version" placeholder="v8" maxlength="6"><input aria-label="Titre (5 mots)" placeholder="Titre (5 mots)" maxlength="40"><input aria-label="Ce qui a changé" placeholder="Ce qui a changé (1 ligne)" maxlength="120"><button class="btn" type="submit">Ajouter la version</button><span class="note" id="relOut" role="status"></span></form>') + '</div>';
  return h;
};
VIEW.acq = function(){
  var r = range(), R = rows(r.from, r.to), vis = sum(R, 'vis');
  var src = SOURCES.map(function(s, k){ var v = Math.round(vis * s[2]), q = [1.25, .9, 1.1, .85, 1.6, 1, .9, .8][k]; return [s[1], v, q]; });
  var h = '<div class="grid">' + card('', 'Quelle source ramène des gens qui paient ?', 'TikTok amène le plus de monde ; Product Hunt convertit le mieux.', table(['Source', 'Visiteurs', 'Éditeur ouvert', 'Vidéo faite', 'Essais', 'Abonnés', 'Encaissé'], src.map(function(s){ return [s[0], nf.format(s[1]), pc(.14 * s[2]), pc(.06 * s[2]), nf.format(Math.round(s[1] * .006 * s[2])), nf.format(Math.round(s[1] * .002 * s[2])), eur.format(s[1] * .02 * s[2])]; })) + '<details><summary>Campagnes (utm) et pages d’entrée</summary>' + table(['Campagne / page', 'Visiteurs', 'Éditeur ouvert'], [['utm_campaign=essai-bienvenue', '64', '41 %'], ['ref=producthunt', '233', '19 %'], ['/ (accueil)', nf.format(Math.round(vis * .71)), '15 %'], ['/triller-alternative', '188', '12 %'], ['/pricing', '96', '9 %']]) + '</details>')
    + card('c4', 'Pays', 'La moitié des visiteurs viennent des États-Unis (la cible).', hbars([['🇺🇸 États-Unis', vis * .46], ['🇫🇷 France', vis * .21], ['🇬🇧 Royaume-Uni', vis * .08], ['🇨🇦 Canada', vis * .06], ['Autres', vis * .19]], function(v){ return nf.format(Math.round(v)); }))
    + card('c4', 'Appareils', 'Le téléphone d’abord : 83 % des visites.', hbars([['iPhone', vis * .52], ['Android', vis * .31], ['Ordinateur', vis * .17]], function(v){ return nf.format(Math.round(v)); }))
    + card('c4', 'Langues', 'Anglais pour 71 % des visites.', hbars([['Anglais', vis * .71], ['Français', vis * .29]], function(v){ return nf.format(Math.round(v)); }))
    + card('', 'Quand ils viennent (heure de ' + (S.tz === 'ny' ? 'New York' : 'Paris') + ')', 'Le soir et la nuit en Europe = la fin d’après-midi aux États-Unis.', heat()) + '</div>';
  return h;
};
function heat(){ var days = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'], shift = S.tz === 'ny' ? -6 : 0, h = '<div class="heat" role="img" aria-label="Visites par heure et jour"><div class="h"></div>';
  for (var x = 0; x < 24; x++) h += '<div class="h">' + (x % 3 ? '' : x) + '</div>';
  days.forEach(function(d, di){ h += '<div class="d">' + d + '</div>'; for (var hh = 0; hh < 24; hh++) { var p = (hh - shift + 24) % 24, v = Math.max(0, Math.sin((p - 8) / 24 * Math.PI * 2 - .6) + (p >= 19 || p <= 2 ? .9 : 0) + (di >= 5 ? .35 : 0) + rnd() * .25), q = Math.min(6, 1 + Math.floor(v * 2.6));
    h += '<div class="hq' + q + '" data-tip="' + esc('<b>' + d + ' ' + hh + ' h</b>' + Math.round(v * 14) + ' visites en moyenne') + '"></div>'; } });
  return h + '</div><div class="legend"><span>moins</span><span><i class="hq1"></i><i class="hq3"></i><i class="hq5"></i><i class="hq6"></i></span><span>plus</span></div>'; }
VIEW.ret = function(){
  var C = [['S45 (2/11)', 412, [100, 14, 9, 7, 6]], ['S46 (9/11)', 655, [100, 16, 10, 8]], ['S47 (16/11)', 820, [100, 17, 11]], ['S48 (23/11)', 1960, [100, 21]], ['S49 (30/11)', 1240, [100]]];
  var cq = function(p){ return p >= 100 ? 6 : p >= 20 ? 5 : p >= 14 ? 4 : p >= 9 ? 3 : p >= 5 ? 2 : 1; };
  var t = '<div class="tw"><table class="cohort"><thead><tr><th scope="col">Semaine de 1re visite</th><th scope="col">Personnes</th>' + [0, 1, 2, 3, 4].map(function(w){ return '<th scope="col">Sem. ' + w + '</th>'; }).join('') + '</tr></thead><tbody>'
    + C.map(function(r){ return '<tr><td>' + r[0] + '</td><td>' + nf.format(r[1]) + '</td>' + [0, 1, 2, 3, 4].map(function(w){ var p = r[2][w]; return p == null ? '<td></td>' : '<td class="cq' + cq(p) + '" data-tip="' + esc('<b>' + r[0] + '</b>' + p + ' % revenus en semaine ' + w + ' (' + Math.round(r[1] * p / 100) + ' personnes)') + '">' + p + ' %</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  var h = '<div class="grid">' + card('', 'Combien reviennent, semaine après semaine', 'Le retour en semaine 1 monte : 14 % (S45) → 21 % (S48).', t + '<p class="note">Une personne = un appareil (l’identifiant de visite). Les comptes connectés sont suivis d’un appareil à l’autre dans la version réelle.</p>')
    + card('c6', 'Actifs', 'Personnes qui ont ouvert Stalak.', table(['', 'Aujourd’hui', '7 j', '30 j'], [['Actifs (DAU / WAU / MAU)', '212', '1 140', '3 980'], ['Qui font une vidéo', '48', '231', '612'], ['Collant (DAU / MAU)', '5,3 %', '', '']]))
    + card('c6', 'Abonnés encore là', 'Sur les abonnés de chaque mois.', table(['Mois du 1er paiement', 'Abonnés', 'Après 1 mois', 'Après 2 mois'], [['Novembre', '38', '87 %', '—'], ['Décembre', '4', '—', '—']]) + '<p><span class="pill warn">⚠ Stalak a 1 mois : ces chiffres seront solides en février</span></p>') + '</div>';
  return h;
};
VIEW.quality = function(){
  var r = range(), R = rows(r.from, r.to), xs = R.map(function(d){ return d.t; });
  var dev = function(base, bug){ return R.map(function(d){ var v = base + (rnd() - .5) * .03; if (bug && d.v !== 'v6' && d.t >= Date.UTC(2026, 10, 28)) v -= .3; return Math.max(0, Math.min(1, v)); }); };
  var h = '<div class="grid">' + card('', 'Exports réussis, par appareil', 'Android est remonté de 64 % à 93 % avec v6.', '<div class="chart" data-ch="exok"></div><div class="legend"><span><i class="sw1"></i>iPhone</span><span><i class="sw2"></i>Android</span><span><i class="sw3"></i>Ordinateur</span></div>')
    + card('c6', 'Pourquoi les exports ratent (30 j)', 'La mémoire du téléphone reste la 1re cause.', hbars([['Mémoire pleine', 41], ['Page fermée pendant l’export', 23], ['Lecteur vidéo (décodeur)', 14], ['Encodeur', 9], ['Annulé', 8], ['Autre', 5]], function(v){ return v + ' %'; }) + '<details><summary>Le détail actuel (étape, format, chemin, durée, mémoire)</summary><p class="note">Les 7 tableaux d’aujourd’hui, rangés ici sans changement.</p></details>')
    + card('c6', 'Santé du serveur', 'Tout va bien, rien ne s’approche d’une limite.', table(['', 'Utilisé', 'Limite'], [['Base D1', '1,9 Mo', '10 Go'], ['Fichiers R2', '3,1 Go', '10 Go gratuits'], ['Requêtes aujourd’hui', '41 200', '100 000 gratuites'], ['Paroles auto (Whisper)', '86 min', '—'], ['E-mails Resend (mois)', '412', '3 000 gratuits']]) + '<p><span class="pill good">✓ Aucune erreur serveur depuis 48 h</span></p>') + '</div>';
  setTimeout(function(){ lineChart($('[data-ch=exok]'), xs, [{ name: 'iPhone', cls: 's1', vals: dev(.92) }, { name: 'Android', cls: 's2', vals: dev(.93, true) }, { name: 'Ordinateur', cls: 's3', vals: dev(.96) }], function(v){ return Math.round(v * 100) + ' %'; }, { label: 'Exports réussis par appareil' }); });
  return h;
};
VIEW.behav = function(){
  return '<div class="grid">' + card('', 'Ce que font les gens sur chaque page (Clarity)', 'Clics de rage sur le bouton d’export Android avant v6 ; défilement court sur /pricing. <span class="pill">cookies acceptés seulement</span>',
    table(['Page', 'Appareil', 'Sessions vues', 'Clics morts', 'Clics de rage', 'Défilement moyen', 'Retours rapides', ''], [
      ['/ (accueil)', 'iPhone', '612', '4,1 %', '0,8 %', '62 %', '9 %', '<a href="#" class="rec">Enregistrements</a>'],
      ['/ (éditeur)', 'Android', '288', '6,9 %', '<b>3,4 %</b>', '—', '5 %', '<a href="#" class="rec">Enregistrements</a>'],
      ['/pricing', 'iPhone', '141', '2,2 %', '0,4 %', '<b>38 %</b>', '14 %', '<a href="#" class="rec">Enregistrements</a>'],
      ['/triller-alternative', 'Ordinateur', '77', '1,0 %', '0 %', '71 %', '6 %', '<a href="#" class="rec">Enregistrements</a>']]) + '<p class="note">Seulement ce que nos chiffres n’ont pas. Les visites, sources, pays et appareils de Clarity et de Google Analytics ne sont plus montrés : nos chiffres les comptent déjà, pour tout le monde.</p>')
    + card('', 'Google (Search Console)', 'Les mots tapés sur Google pour arriver chez nous. <span class="pill">Google seulement</span>', table(['Recherche', 'Clics', 'Affichages', 'Position'], [['triller alternative', '41', '1 220', '6,2'], ['lip sync video app', '12', '2 900', '14'], ['stalak', '38', '61', '1,0']])) + '</div>';
};
VIEW.users = function(){
  return '<div class="grid">' + card('c8', 'Derniers inscrits', '', table(['Quand', 'Compte', 'Langue', 'Source', 'Formule', 'Vidéos'], [['il y a 12 min', 'ja***@gmail.com', 'en', 'TikTok', 'Gratuit', '1'], ['il y a 40 min', 'lil***@gmail.com', 'en', 'Direct', 'Essai Pro', '0'], ['il y a 2 h', 'ma***@outlook.fr', 'fr', 'Instagram', 'Gratuit', '3'], ['il y a 5 h', 'dr***@icloud.com', 'en', 'Product Hunt', 'Pro', '7']]) + '<p class="note">Toucher une ligne ouvre la fiche du compte (comme aujourd’hui).</p>')
    + card('c4', 'Messages', '2 non lus.', table(['De', 'Sujet', 'Quand'], [['Creator Plus', 'Export 16:9 trop lent', 'hier'], ['Pro', 'Merci !', '30/11']]))
    + card('', 'Réglages', '', table(['', 'État'], [['Alertes Telegram / ntfy', '<span class="pill good">✓ allumées</span>'], ['E-mails d’essai', '<span class="pill good">✓ allumés</span>'], ['E-mail de remerciement', '<span class="pill good">✓ allumé</span>'], ['Fuseau du tableau', 'Paris (réglage unique, en haut)']])) + '</div>';
};
VIEW.where = function(){
  var M = [['Accueil', 'Vue d’ensemble (6 grands chiffres + 2 courbes)', ''], ['Aujourd’hui', 'Vue d’ensemble avec la période « Aujourd’hui »', 'doublon d’Accueil'], ['Heures', 'Acquisition → « Quand ils viennent » (heure × jour)', 'doublon, rangé'],
    ['Inscrits', 'Utilisateurs', ''], ['Visiteurs : sources, pays, appareils, langues', 'Acquisition (avec les essais, abonnés et l’argent de chaque source)', 'gardé, enrichi'],
    ['Argent', 'Argent (MRR façon ChartMogul, essais, arrêts, ARPU)', 'détails repliés'], ['Entonnoir', 'Parcours (personnes uniques, marche qui perd le plus)', ''],
    ['« Vidéos exportées » (2 fois)', 'Vue d’ensemble (le chiffre) + Exports et qualité (le détail)', 'doublon enlevé'], ['Pourquoi les exports ratent', 'Exports et qualité', 'détail replié'],
    ['Analytics : sessions, canaux, appareils Clarity et GA', 'Retiré : nos chiffres comptent tout le monde (Clarity et GA, seulement les cookies acceptés)', 'doublon (3 chiffres différents)'],
    ['Analytics : clics morts, rage, défilement', 'Comportement', ''], ['Search Console', 'Comportement → Google', ''], ['Messages', 'Utilisateurs → Messages', ''], ['Santé', 'Exports et qualité → Santé du serveur', ''],
    ['Pourquoi ils annulent, Drops de badges, E-mails d’essai', 'Argent (arrêts) ; Rétention (badges, à venir) ; Utilisateurs → Réglages (e-mails)', ''], ['(nouveau)', 'Versions, Rétention, filtres communs, comparer à une version', 'nouveau']];
  return '<div class="grid">' + card('', 'Où est passé quoi ?', 'Rien n’est perdu : chaque carte d’aujourd’hui a sa place. On enlève seulement les doublons.', '<div class="tw map">' + table(['Aujourd’hui (10 onglets)', 'Dans la v2 (9 onglets)', ''], M.map(function(m){ return [esc(m[0]), esc(m[1]), m[2] ? '<span class="pill' + (m[2] === 'nouveau' ? ' good' : '') + '">' + esc(m[2]) + '</span>' : '']; }), 'txt') + '</div>')
    + card('', 'Une seule source pour compter', '', '<p><b>Nos chiffres</b> (la base de Stalak) comptent tout le monde : visites, sources, pays, appareils, langues, étapes, argent. <b>Clarity</b> sert à comprendre le comportement (clics, défilement, enregistrements). <b>Google</b> sert aux mots tapés sur Google. Tout chiffre de Clarity ou de Google est marqué « cookies acceptés seulement ».</p>') + '</div>';
};
// ---------- render ----------
function render(){
  var r = range(); $('#sub').textContent = (S.per === 1 ? 'Aujourd’hui, 2 décembre' : 'Du ' + dshort(r.from) + ' au ' + dshort(r.to) + ' (' + r.n + ' jours)') + (S.ver ? ' · version ' + S.ver : '') + ' · Stalak existe depuis 33 jours · heure de ' + (S.tz === 'ny' ? 'New York' : 'Paris');
  $$('#per button').forEach(function(b){ b.setAttribute('aria-pressed', String(+b.dataset.p === S.per)); });
  $$('#tabs button').forEach(function(b){ b.setAttribute('aria-selected', String(b.dataset.t === S.tab)); });
  $('#main').innerHTML = VIEW[S.tab]();
  $$('[data-w]').forEach(function(e){ e.style.width = e.dataset.w + '%'; });
}
$('#tabs').innerHTML = TABS.map(function(t){ return '<button role="tab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('');
$('#cmp').innerHTML = '<option value="prev">la période d’avant</option>' + VERS.filter(function(x){ return x.t != null; }).map(function(x){ return '<option value="' + x.v + '">' + x.v + ' · ' + esc(x.title) + '</option>'; }).join('');
$('#fSource').innerHTML += SOURCES.map(function(s){ return '<option value="' + s[0] + '">' + s[1] + '</option>'; }).join('');
$('#fVer').innerHTML += VERS.filter(function(x){ return x.t != null; }).map(function(x){ return '<option value="' + x.v + '">' + x.v + '</option>'; }).join('');
$('#tabs').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; S.tab = b.dataset.t; render(); scrollTo(0, 0); });
$('#per').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; S.per = +b.dataset.p; render(); });
[['cmp', 'cmp'], ['fCountry', 'country'], ['fDevice', 'device'], ['fLang', 'lang'], ['fSource', 'source'], ['fVer', 'ver'], ['tz', 'tz']].forEach(function(x){ $('#' + x[0]).addEventListener('change', function(e){ S[x[1]] = e.target.value; render(); }); });
document.addEventListener('change', function(e){ if (e.target.id === 'vA' || e.target.id === 'vB') { S[e.target.id] = e.target.value; render(); } });
document.addEventListener('click', function(e){ var b = e.target.closest('#split button'); if (b) { S.split = b.dataset.s; render(); }
  if (e.target.closest('a.rec')) { e.preventDefault(); } });
document.addEventListener('submit', function(e){ if (e.target.id === 'relForm') { e.preventDefault(); $('#relOut').textContent = 'Maquette : rien n’est enregistré. Dans la vraie version, la ligne s’ajoute aux versions.'; } });
document.addEventListener('pointermove', function(e){ var t = e.target.closest && e.target.closest('[data-tip]'); if (t) tipShow(e, t.dataset.tip); else if (!(e.target.closest && e.target.closest('.hit'))) tipHide(); });
var rz; addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(render, 150); });
if (innerWidth > 700) $('#flt').open = true;
render();
})();
</script></body></html>`;
