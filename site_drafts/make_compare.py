# Marketing & croissance (02/12/2026): the 2nd comparison page, allowed by the owner on 2/12 (« une page comparative de plus,
# neutre et vraie » ; the rule « no competitor named on the site » stays everywhere else). It answers the questions of the
# relevé AEO of 2/12 where other tools are cited and Stalak isn't: « best app for a rap snippet with several takes cut on the
# beat » (EN) and « appli pour un playback avec plusieurs prises coupées sur le rythme » (FR, camrip n° 1 on ChatGPT).
# Every fact about another tool comes from its own website (or a dated source), checked on 02/12/2026, listed at the bottom.
# We say we make Stalak. Linked from nowhere else on the site (like /triller-alternative): sitemap + FR / EN switch only.
# Run: python3 site_drafts/make_compare.py [--no-og] -> site_src/<en>.html, site_src/fr/<fr>.html, site_src/og/<slug>.jpg
import html as H, json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'site_drafts')); sys.path.insert(0, str(ROOT / 'src'))
import make_aide as A
import footer as FOOT
TODAY = '2026-12-02'
EN_SLUG, FR_SLUG = 'best-apps-for-rap-snippet-videos', 'meilleures-applis-clip-rap-plusieurs-prises'
AUTHOR = {'@type': 'Person', 'name': '99Sayso', 'url': 'https://stalak.app/', 'description': 'Independent rapper (Alaska collective), creator of Stalak'}

CSS = A.CSS + """
.byline{font-size:14px;color:#3f5170;margin:-6px 0 14px}
.answer{border:3px solid var(--ink);border-radius:18px;background:#fff8e1;padding:12px 16px;margin:6px 0 14px}
.answer h2{margin:0 0 4px;font-size:17px}.answer p{margin:0;font-size:17px}
.disc{font-size:14px;background:var(--frost);border-radius:12px;padding:10px 12px}
.tbl{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:12px 0;border:2px solid var(--ink);border-radius:14px}
table{border-collapse:collapse;width:100%;min-width:640px;font-size:14px}
th,td{padding:8px 9px;border-bottom:1px solid #d5dbe6;text-align:left;vertical-align:top}
thead th{background:var(--frost);font-weight:700} tbody th{font-weight:600;width:22%} td.us{background:#f2f8ff}
tr:last-child th,tr:last-child td{border-bottom:0}
.src{font-size:13.5px}.src li{margin:3px 0}
.tool{border-left:4px solid var(--sky);padding-left:12px;margin:10px 0}"""

S = [  # sources, read on 02/12/2026
 ('camrip, home page (plans, how it works)', 'https://camrip.app/'),
 ('CUTZ, home page', 'https://cutz.cr4tes.lol/cutz/'),
 ('Dupple, « Is CapCut free in 2026? » (CapCut’s pricing page checked on 10/10/2026)', 'https://dupple.com/learn/is-capcut-free'),
 ('BIGVU, « CapCut Free vs Pro in 2026 » (CapCut’s pricing and help pages checked on 03/11/2026)', 'https://bigvu.tv/blog/capcut-free-vs-pro-what-2026s-restructure-gives-you/'),
 ('Stalak pricing', 'https://stalak.app/pricing'),
]

T = {
 'en': dict(
  home='/', lang='en-US', locale='en_US', crumb='Best apps for rap snippets',
  title='Best Apps for Rap Snippet Videos From Several Takes (2026) | Stalak',
  desc='Stalak, camrip, CUTZ and CapCut compared for rap snippets made from several takes cut on the beat: what each does, lyrics, formats and prices, checked on December 2, 2026.',
  h1='The best apps to turn several takes of your rap into one snippet (2026)',
  answer_h='Short answer',
  answer='Stalak, camrip and CUTZ line several takes of your song up and cut between them for you, while CapCut is a free general editor where you build that edit yourself. Stalak is the one made for rap snippets: lyrics on screen, a new edit of the same takes on every Shuffle, and a 16:9 music video mode.',
  by='By 99Sayso, the rapper who makes Stalak · Checked on December 2, 2026',
  disc='We make Stalak, so read this with that in mind. Every fact about the other apps comes from their own website or a dated source, listed at the bottom. Prices change: check them before you pay.',
  sections=[
   ('What should an app for rap snippets do?',
    'It should take a few takes of you rapping the same part, line each one up with the song so your mouth always matches, and cut between them on the beat. For TikTok, Reels and Shorts it needs a vertical export, and lyrics on screen help people catch the bars with the sound off.'),
   ('How do Stalak, camrip, CUTZ and CapCut compare?',
    'Three of them do the multi-take edit for you: Stalak, camrip and CUTZ. They differ on how you bring the takes in, on lyrics, on formats and on price. CapCut can do almost anything, but as a general editor it leaves the lining up and the cutting to you, on its timeline.'),
  ],
  cols=('', 'Stalak', 'camrip', 'CUTZ', 'CapCut'),
  rows=[('Does the multi-take edit for you', 'Yes: lines takes up by sound, cuts on the beat, phrase by phrase, on your lines or every bar', 'Yes: syncs 1 to 4 takes by sound, picks a shot at each cut', 'Yes: you record cuts to the beat in the app', 'No: general editor, you build the edit on a timeline'),
        ('How you add takes', 'Import videos filmed with the song playing, or film in Stalak', 'Upload MP4 or MOV (up to 4 takes)', 'Record selfie cuts in the app (importing not mentioned)', 'Import any clips'),
        ('Lyrics on screen', 'Yes (word-by-word and karaoke with Pro)', 'Not mentioned on its site', 'Not mentioned on its site', 'Auto captions'),
        ('Formats', '9:16; 16:9 music video for subscribers', 'Vertical 9:16', 'MP4 (format not detailed)', 'Any'),
        ('Where it runs', 'Browser (iPhone, Android, computer)', 'Browser, and a mobile app', 'Browser', 'Phone, computer and web apps'),
        ('Free plan', 'Unlimited videos, small watermark', '3 reels a month', 'Yes, with a watermark', 'Yes, basic editing and free templates'),
        ('Paid', 'Pro $7.99/mo or $49.99/yr; Creator Plus $14.99/mo', 'Creator $14.99/mo (30 reels); Studio $24.99/mo; 5 reels for $4.99', 'PRO $7.50/mo', 'Pro $19.99/mo or $179.99/yr (US pricing page, Oct 2026)')],
  tools=[
   ('Stalak', 'Made by a rapper for rap and singing snippets. Bring your song and 2 or more takes: Stalak lines them up by sound and cuts on the beat, with your lyrics on screen. Shuffle gives a new edit of the same takes, Creator Plus makes packs of 5 to 30 videos, and Pro adds a full 16:9 music video. No song catalog: you bring your own track.'),
   ('camrip', 'An “auto multicam” tool for singers and vloggers: upload 1 to 4 takes of the same performance, it syncs them by sound, picks a shot at each cut and renders a vertical reel, with no timeline. It counts reels: 3 a month for free, then paid plans or a pack of credits.'),
   ('CUTZ', 'A free browser music video maker presented as a Triller alternative: pick a song, record selfie cuts to the beat in the app, shuffle the cuts and export an MP4. Everything stays on your device. Free exports carry a watermark; PRO removes it and unlocks longer videos.'),
   ('CapCut', 'The big free general editor: templates, effects, auto captions, beat tools, on phone, computer and web. Nothing is pre-built for several lip-sync takes of one song: you line them up and cut them yourself. It is the most flexible choice if you like editing.'),
  ],
  pick_h='Which one should you pick?',
  pick='Pick Stalak if you rap or sing your own song and want lyrics on screen, many different edits from one session, or a 16:9 music video. Pick camrip for a few polished multicam reels of a performance. Pick CUTZ to record quick cuts straight in the browser. Pick CapCut if you want full manual control and like editing.',
  faq=[('Which app is the closest to the old Triller editor?', 'Triller’s editor turned several takes of one song into one video cut to the music. Stalak, camrip and CUTZ all do a version of that; CUTZ presents itself as a Triller alternative, and Stalak has its own comparison page with Triller.'),
       ('Is there a free app that cuts several takes on the beat?', 'Yes. Stalak is free with unlimited videos and a small watermark, CUTZ is free with a watermark, and camrip gives 3 reels a month for free, according to their sites on December 2, 2026.'),
       ('Do these apps use AI to fake lip sync?', 'Stalak, camrip and CUTZ work with your real takes: they line them up with the song and choose the cuts, they don’t generate a mouth. AI lip-sync tools that animate a photo are a different kind of product.')],
  more=[('/triller-alternative', 'Stalak vs Triller'), ('/lip-sync-video-editor', 'How Stalak lines up and cuts your takes'), ('/how-to-lip-sync', 'How to lip sync perfectly to your own song'), ('/pricing', 'Stalak pricing')],
  src_h='Sources', more_h='Keep reading', cta='Try Stalak, free',
  tm='camrip, CUTZ, CapCut and Triller are trademarks of their owners. Stalak is not affiliated with them.'),
 'fr': dict(
  home='/fr/', lang='fr-FR', locale='fr_FR', crumb='Meilleures applis pour un clip de rap',
  title='Meilleures applis pour un clip de rap avec plusieurs prises | Stalak',
  desc='Stalak, camrip, CUTZ et CapCut comparés pour monter un playback avec plusieurs prises coupées sur le rythme : fonctions, paroles, formats et prix, vérifiés le 2 décembre 2026.',
  h1='Les meilleures applis pour monter un playback avec plusieurs prises (2026)',
  answer_h='En bref',
  answer='Stalak, camrip et CUTZ calent plusieurs prises de ton son et coupent de l’une à l’autre à ta place ; CapCut, éditeur gratuit et généraliste, te laisse faire ce montage toi-même. Stalak est celle faite pour les snippets de rap : paroles à l’écran, un nouveau montage à chaque « Régénérer », et un clip en 16:9.',
  by='Par 99Sayso, le rappeur qui fait Stalak · Vérifié le 2 décembre 2026',
  disc='C’est nous qui faisons Stalak : lis cette page en le sachant. Chaque info sur les autres applis vient de leur propre site ou d’une source datée, citée en bas. Les prix changent : vérifie-les avant de payer.',
  sections=[
   ('Que doit faire une appli pour les snippets de rap ?',
    'Elle doit prendre quelques prises où tu rappes le même passage, caler chacune sur le son pour que ta bouche suive toujours, et couper de l’une à l’autre sur le rythme. Pour TikTok, Reels et Shorts, il faut un export vertical, et les paroles à l’écran aident à comprendre les phases sans le son.'),
   ('Comment se comparent Stalak, camrip, CUTZ et CapCut ?',
    'Trois d’entre elles font le montage multi-prises à ta place : Stalak, camrip et CUTZ. Elles diffèrent sur la façon d’ajouter les prises, les paroles, les formats et le prix. CapCut sait presque tout faire, mais comme éditeur généraliste, il te laisse caler et couper toi-même, sur sa ligne de temps.'),
  ],
  cols=('', 'Stalak', 'camrip', 'CUTZ', 'CapCut'),
  rows=[('Fait le montage multi-prises pour toi', 'Oui : cale les prises par le son, coupe sur le rythme, phrase par phrase, sur tes phrases ou par mesure', 'Oui : synchronise 1 à 4 prises par le son, choisit un plan à chaque coupe', 'Oui : tu enregistres des plans sur le rythme dans l’appli', 'Non : éditeur généraliste, tu montes sur une ligne de temps'),
        ('Comment ajouter les prises', 'Importer des vidéos filmées avec le son, ou filmer dans Stalak', 'Envoyer des MP4 ou MOV (jusqu’à 4 prises)', 'Enregistrer des selfies dans l’appli (import non mentionné)', 'Importer n’importe quels plans'),
        ('Paroles à l’écran', 'Oui (mot par mot et karaoké avec Pro)', 'Pas mentionné sur son site', 'Pas mentionné sur son site', 'Sous-titres automatiques'),
        ('Formats', '9:16 ; clip 16:9 pour les abonnés', 'Vertical 9:16', 'MP4 (format non détaillé)', 'Tous'),
        ('Où ça marche', 'Navigateur (iPhone, Android, ordinateur)', 'Navigateur, et une appli mobile', 'Navigateur', 'Applis téléphone, ordinateur et web'),
        ('Gratuit', 'Vidéos illimitées, petit filigrane', '3 vidéos par mois', 'Oui, avec un filigrane', 'Oui, montage de base et modèles gratuits'),
        ('Payant', 'Pro 7,99 $/mois ou 49,99 $/an ; Creator Plus 14,99 $/mois', 'Creator 14,99 $/mois (30 vidéos) ; Studio 24,99 $/mois ; 5 vidéos pour 4,99 $', 'PRO 7,50 $/mois', 'Pro 19,99 $/mois ou 179,99 $/an (page des prix américaine, oct. 2026)')],
  tools=[
   ('Stalak', 'Fait par un rappeur pour les snippets de rap et de chant. Tu ajoutes ton son et au moins 2 prises : Stalak les cale par le son et coupe sur le rythme, avec tes paroles à l’écran. « Régénérer » donne un nouveau montage des mêmes prises, Creator Plus fait des packs de 5 à 30 vidéos, et Pro ajoute un clip 16:9. Pas de catalogue : tu apportes ton morceau.'),
   ('camrip', 'Un outil « multicam automatique » pour chanteurs et vlogueurs : tu envoies 1 à 4 prises de la même performance, il les synchronise par le son, choisit un plan à chaque coupe et sort une vidéo verticale, sans ligne de temps. Il compte les vidéos : 3 par mois en gratuit, puis des formules payantes ou un pack de crédits.'),
   ('CUTZ', 'Un créateur de clips gratuit dans le navigateur, présenté comme une alternative à Triller : tu choisis un son, tu enregistres des selfies sur le rythme dans l’appli, tu mélanges les plans et tu exportes un MP4. Tout reste sur ton appareil. Les exports gratuits ont un filigrane ; PRO l’enlève et permet des vidéos plus longues.'),
   ('CapCut', 'Le grand éditeur gratuit et généraliste : modèles, effets, sous-titres automatiques, outils de rythme, sur téléphone, ordinateur et web. Rien n’est prévu tout fait pour plusieurs prises de playback d’un même son : tu les cales et tu coupes toi-même. C’est le choix le plus libre si tu aimes monter.'),
  ],
  pick_h='Laquelle choisir ?',
  pick='Prends Stalak si tu rappes ou chantes ton propre son et que tu veux tes paroles à l’écran, beaucoup de montages différents d’une seule séance, ou un clip 16:9. Prends camrip pour quelques vidéos multicam soignées d’une performance. Prends CUTZ pour enregistrer vite des plans dans le navigateur. Prends CapCut si tu veux tout régler à la main.',
  faq=[('Quelle appli ressemble le plus à l’ancien éditeur de Triller ?', 'L’éditeur de Triller transformait plusieurs prises d’un son en une vidéo montée sur la musique. Stalak, camrip et CUTZ font chacun une version de ça ; CUTZ se présente comme une alternative à Triller, et Stalak a sa propre page de comparaison avec Triller.'),
       ('Existe-t-il une appli gratuite qui coupe plusieurs prises sur le rythme ?', 'Oui. Stalak est gratuit avec des vidéos illimitées et un petit filigrane, CUTZ est gratuit avec un filigrane, et camrip donne 3 vidéos par mois en gratuit, d’après leurs sites le 2 décembre 2026.'),
       ('Ces applis utilisent-elles une IA pour truquer le playback ?', 'Stalak, camrip et CUTZ travaillent avec tes vraies prises : elles les calent sur le son et choisissent les coupes, elles ne fabriquent pas de bouche. Les outils d’IA qui animent une photo sont un autre type de produit.')],
  more=[('/fr/alternative-triller', 'Stalak et Triller'), ('/fr/comment-faire-un-playback', 'Faire un playback parfait'), ('/fr/se-filmer-en-train-de-rapper', 'Se filmer seul en train de rapper'), ('/fr/tarifs', 'Les tarifs de Stalak')],
  src_h='Sources (en anglais)', more_h='Pour aller plus loin', cta='Essayer Stalak, gratuit',
  tm='camrip, CUTZ, CapCut et Triller sont des marques de leurs propriétaires. Stalak n’a aucun lien avec eux.'),
}


def words(s):
    return len(re.sub(r'<[^>]+>', ' ', s).split())


def page(lang):
    P = T[lang]; U = A.UI[lang]
    path = '/fr/' + FR_SLUG if lang == 'fr' else '/' + EN_SLUG
    url = '{{URL}}' + path; en_url = '{{URL}}/' + EN_SLUG; fr_url = '{{URL}}/fr/' + FR_SLUG
    slug = FR_SLUG if lang == 'fr' else EN_SLUG
    names = ['Stalak', 'camrip', 'CUTZ', 'CapCut']
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Article', 'headline': P['h1'], 'name': P['title'], 'description': P['desc'], 'abstract': P['answer'], 'inLanguage': P['lang'],
         'url': url, 'mainEntityOfPage': url, 'datePublished': TODAY, 'dateModified': TODAY, 'author': AUTHOR,
         'publisher': {'@type': 'Organization', 'name': 'Stalak', 'url': '{{URL}}/', 'logo': {'@type': 'ImageObject', 'url': '{{URL}}/icons/icon-512.png'}},
         'image': 'https://stalak.app/og/' + slug + '.jpg', 'citation': [u for _, u in S],
         'about': [{'@type': 'SoftwareApplication', 'name': n} for n in names]},
        {'@type': 'ItemList', 'name': P['h1'], 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n} for i, n in enumerate(names)]},
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Stalak', 'item': '{{URL}}' + P['home']},
                                                        {'@type': 'ListItem', 'position': 2, 'name': P['crumb'], 'item': url}]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in P['faq']]}]}
    (h_what, a_what), (h_cmp, a_cmp) = P['sections']
    head_cells = ''.join(f'<th scope="col">{c}</th>' for c in P['cols'][1:])
    US = ' class="us"'
    rows = ''.join('<tr><th scope="row">' + r[0] + '</th>' + ''.join('<td' + (US if i == 0 else '') + '>' + H.escape(c) + '</td>' for i, c in enumerate(r[1:])) + '</tr>' for r in P['rows'])
    tools = ''.join(f'<h3>{n}</h3>\n<p class="tool">{H.escape(t)}</p>\n' for n, t in P['tools'])
    return f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{H.escape(P["title"])}</title>
<meta name="description" content="{H.escape(P["desc"])}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Stalak"><meta property="og:locale" content="{P["locale"]}">
<meta property="og:title" content="{H.escape(P["title"])}"><meta property="og:description" content="{H.escape(P["desc"])}">
<meta property="og:url" content="https://stalak.app{path}"><meta property="og:image" content="https://stalak.app/og/{slug}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta property="article:published_time" content="{TODAY}"><meta property="article:modified_time" content="{TODAY}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{en_url}">
<link rel="alternate" hreflang="fr" href="{fr_url}">
<link rel="alternate" hreflang="x-default" href="{en_url}">
<link rel="icon" href="/icons/icon-192.png"><link rel="stylesheet" href="/fonts/fonts.css">
<style>
{CSS}
</style>
<link rel="stylesheet" href="/site.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head><body>
<a class="back" href="{P["home"]}">{U["back"]}</a>
<main>
<article>
<h1>{H.escape(P["h1"])}</h1>
<section class="answer" aria-labelledby="answer-h"><h2 id="answer-h">{P["answer_h"]}</h2><p>{H.escape(P["answer"])}</p></section>
<p class="byline">{P["by"]}</p>
<p class="disc">{H.escape(P["disc"])}</p>
<h2>{H.escape(h_what)}</h2>
<p>{H.escape(a_what)}</p>
<h2>{H.escape(h_cmp)}</h2>
<p>{H.escape(a_cmp)}</p>
<div class="tbl"><table><thead><tr><td></td>{head_cells}</tr></thead><tbody>{rows}</tbody></table></div>
{tools}<h2>{H.escape(P["pick_h"])}</h2>
<p>{H.escape(P["pick"])}</p>
<p><a class="cta" href="{P["home"]}?ref=seo-compare">{P["cta"]}</a></p>
<p class="small">{U["free_line"]}</p>
<h2>{U["faq"]}</h2>
{"".join(f"<details><summary>{H.escape(q)}</summary><p>{H.escape(a)}</p></details>" for q, a in P["faq"])}
<h2>{P["src_h"]}</h2>
<ul class="src">{"".join(f'<li><a href="{H.escape(u)}" rel="noopener" target="_blank">{H.escape(n)}</a></li>' for n, u in S)}</ul>
<p class="founder">{U["founder"]}</p>
<h2>{P["more_h"]}</h2>
<ul class="more">{"".join(f'<li><a href="{u}">{H.escape(n)}</a></li>' for u, n in P["more"])}</ul>
<p class="small">{H.escape(P["tm"])}</p>
</article>
</main>
<footer></footer>
</body></html>
'''


def check():
    bad = []
    for lang in ('en', 'fr'):
        P = T[lang]
        for name, txt in [('answer', P['answer']), ('pick', P['pick'])] + list(P['sections']):
            n = words(txt)
            if not 40 <= n <= 60: bad.append(f'{lang} « {name[:40]} »: {n} words')
        assert len(P['title']) <= 70, (P['title'], len(P['title']))
        assert 110 <= len(P['desc']) <= 175, (lang, len(P['desc']))
        assert P['answer'].count('. ') + 1 == 2, 'the short answer is 2 sentences'
    assert not bad, 'answers not between 40 and 60 words:\n' + '\n'.join(bad)


def og_images():
    import make_og as O
    from playwright.sync_api import sync_playwright
    pics = [(EN_SLUG, 'Best apps for rap snippets', 'Several takes, cut on the beat (2026)', 'Checked December 2, 2026'),
            (FR_SLUG, 'Les meilleures applis pour un clip de rap', 'Plusieurs prises, coupées sur le rythme', 'Vérifié le 2 décembre 2026')]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=1)
        for slug, title, sub, free in pics:
            pg.set_content(O.PAGE.format(lilita=O.LILITA, rubik=O.RUBIK, flakes=O.flakes(), logo=O.LOGO, title=H.escape(title), sub=H.escape(sub),
                                         mascot=O.data(ROOT / 'site_src' / 'emoji' / 'think.webp', 'image/webp'), free=H.escape(free)), wait_until='load')
            pg.evaluate('document.fonts.ready.then(() => document.fonts.size)'); pg.wait_for_timeout(250)
            pg.screenshot(path=str(ROOT / 'site_src' / 'og' / (slug + '.jpg')), type='jpeg', quality=86)
        b.close()


def main():
    check()
    assert FOOT.COMPARE == [(FR_SLUG, EN_SLUG)], 'src/footer.py COMPARE and make_compare.py differ'
    (ROOT / 'site_src' / (EN_SLUG + '.html')).write_text(page('en'), encoding='utf-8')
    (ROOT / 'site_src' / 'fr' / (FR_SLUG + '.html')).write_text(A.fr_typo(page('fr')), encoding='utf-8')
    print('wrote', EN_SLUG, '+ fr/' + FR_SLUG)
    if '--no-og' not in sys.argv:
        og_images(); print('wrote the share pictures')


if __name__ == '__main__':
    main()
