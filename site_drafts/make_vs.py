# Marketing & croissance (15/12/2026, plan SEO du Chef + complément de 16 h 55, point 2): the two comparison pages the owner asked for,
# written by hand, honest, with a table: « Stalak vs CUTZ » (CUTZ = cutz.cr4tes.lol, the browser competitor, NOT the woto iPhone app)
# and « CapCut Auto Cut alternative for rappers ». Every fact about CUTZ and CapCut comes from their OWN pages, read and dated
# (SRC below). Re-check them before any change. English only (the searches are in English).
# Listed in src/footer.py VS (plan du site) ; linked from nowhere else on the site (same rule as /triller-alternative).
# Online only after the owner's « publie ».
# Run: python3 site_drafts/make_vs.py   (then python3 build_site.py …)
import html as H, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import make_aide as A   # the shared « quick answers » (price, devices, account, watermark)
REPO = pathlib.Path(__file__).resolve().parent.parent
DATE = '2026-12-15'
CSS = re.search(r'CSS = """(.*?)"""', (REPO / 'site_drafts' / 'make_triller.py').read_text(encoding='utf-8'), re.S).group(1)
CSS += '\n.updated{font-size:13.5px;color:#3f5170;margin:-6px 0 12px} .pick li{margin:4px 0}'


STALAK_PRICE = 'Pro $7.99/mo or $49.99/yr; the app offers a $1 first week once'

PAGES = [
 dict(slug='stalak-vs-cutz', ref='seo-vs-cutz', other='CUTZ',
  title='Stalak vs CUTZ (2026): Two Triller Alternatives Compared | Stalak',
  desc='Stalak vs CUTZ: both cut your selfie takes on the beat in the browser, free with a watermark. How they differ on takes, lyrics, formats and price, with sources.',
  h1='Stalak vs CUTZ: two Triller alternatives compared',
  answer=('CUTZ and Stalak both turn a song and a few selfie takes into a video cut on the beat, right in the browser, free with a watermark. '
          'CUTZ has you record short cuts to the beat inside the app. Stalak takes full takes you filmed anywhere, lines each one up with your song, '
          'puts your lyrics on screen and can make a 16:9 music video.'),
  rows=[('Where it runs', 'In the browser: iPhone, Android, computer', 'In the browser (its site also says it is on the App Store)'),
        ('Your song', 'Your own file (MP3, WAV, M4A) or the sound of a video', 'A song from your music library'),
        ('Your takes', 'Full takes filmed anywhere (or filmed in Stalak); each one is lined up with the song by its sound', 'Short selfie cuts recorded to the beat in the app'),
        ('How it cuts', 'On the beat, phrase by phrase, on your lines or every bar; shuffle, swap a take, exclude a part', 'Lines your cuts up on the song’s beats; shuffle and rearrange on a timeline'),
        ('Lyrics on screen', 'Yes: line by line free, word by word and karaoke with Pro', 'Not mentioned'),
        ('Formats', '9:16 for TikTok, Reels and Shorts; 16:9 music video with Pro', 'MP4 export (format not stated)'),
        ('Account', 'Not needed for the free plan', 'Not needed'),
        ('Where editing happens', 'On your device (except cloud projects and auto lyrics)', 'On your device (“no uploads”)'),
        ('Free version', 'Unlimited videos, small watermark', 'Free, with a watermark'),
        ('Paid plan', STALAK_PRICE, 'PRO $7.50/mo: no watermark, longer videos')],
  other_better=('When is CUTZ the better pick?', [
     'You want to record quick selfie cuts right to the beat, in one go, without filming full takes first.',
     'You only want a monthly plan: CUTZ PRO is $7.50/mo, Stalak Pro $7.99/mo (Stalak’s yearly plan works out at $4.17/mo).']),
  stalak_better=('When is Stalak the better pick?', [
     'You already filmed full takes, on your phone or elsewhere, and want them lined up with the song for you.',
     'You want your lyrics on screen, cut on your words, or a full 16:9 music video for YouTube.',
     'You want several different edits of the same takes (shuffle, or packs of 5 to 30 videos with Creator Plus).']),
  faq=[('Is CUTZ a Triller alternative?', 'Yes, CUTZ calls itself “a simple Triller alternative”: you pick a song, record selfie cuts to the beat and it lines them up on the music. Stalak does the same job from full takes, with lyrics on screen.'),
       ('Is “Cutz - Reel Templates & Trends” the same app?', 'No. That is a different iPhone app, by WOTO, made of Reel templates with beat matching. This page compares Stalak with CUTZ, the browser music video maker at cutz.cr4tes.lol.'),
       ('Which is cheaper, Stalak or CUTZ?', 'Both are free with a watermark. To remove it, CUTZ PRO is $7.50/mo; Stalak Pro is $7.99/mo or $49.99/yr, and the app offers a first week of Pro for $1 once.'),
       ('Do I need an account?', 'No, for either one: both free versions work without an account.')],
  src=[('https://cutz.cr4tes.lol/cutz/', 'CUTZ, “Music Video Maker” (cutz.cr4tes.lol), read on December 15, 2026',
        'what CUTZ does (pick a song, record selfie cuts to the beat, shuffle, export an MP4), free with no account, PRO at $7.50/mo, “a simple Triller alternative”'),
       ('https://apps.apple.com/us/app/-/id6471255076', 'App Store (US), “Cutz - Reel Templates & Trends” by WOTO Dijital Hizmetleri, read on December 15, 2026',
        'a different app with a similar name: Reel templates with beat matching, iPhone only'),
       ('https://stalak.app/pricing', 'Stalak pricing', 'Stalak’s plans and prices on December 15, 2026')],
  tm='CUTZ, Cutz and Triller are trademarks of their owners. Stalak is an independent product, not affiliated with any of them.'),

 dict(slug='capcut-auto-cut-alternative-for-rappers', ref='seo-vs-capcut', other='CapCut Auto Cut',
  title='CapCut Auto Cut Alternative for Rappers: Lip-Sync Takes on the Beat | Stalak',
  desc='CapCut Auto Cut cuts clips to a song’s beat. For rappers with several lip-sync takes of one song, here is what each tool does, side by side, with sources.',
  h1='A CapCut Auto Cut alternative for rappers',
  answer=('CapCut’s Auto Cut cuts your clips to the beat of a song you pick, inside the CapCut app on a phone or computer. '
          'Stalak is a web app made for one job: several lip-sync takes of the same song, each one lined up with the track by its sound, '
          'then cut between on the beat, with your lyrics on screen. If you edit all kinds of videos, CapCut does more; if you edit rap takes, Stalak is shorter.'),
  rows=[('What it is', 'A web app for lip-sync and performance videos from several takes', 'A feature of CapCut, a general video editor'),
        ('Where it runs', 'In the browser: iPhone, Android, computer', 'CapCut mobile app and desktop app; “not supported on CapCut Web” (CapCut help, 2026)'),
        ('Your song', 'Your own file (MP3, WAV, M4A) or the sound of a video', 'A song from CapCut’s library or your device'),
        ('Keeps each take in sync with the song', 'Yes: each take is lined up with the track by its sound, so the lip sync holds after every cut', 'Not described on CapCut’s Auto Cut pages: it places cuts on the beat'),
        ('How it cuts', 'On the beat, phrase by phrase, on your lines or every bar; swap a take, exclude a part', 'Modes: beat sync, speech pauses, or a text prompt; then edit by hand on the timeline'),
        ('Lyrics on screen', 'Yes: line by line free, word by word and karaoke with Pro', 'Captions and text are separate CapCut tools'),
        ('Account', 'Not needed for the free plan', 'Not stated on the Auto Cut help page'),
        ('Price', 'Free with a small watermark; ' + STALAK_PRICE, 'CapCut is free to download; some features need CapCut Pro (price on capcut.com)')],
  other_better=('When is CapCut the better pick?', [
     'You edit all kinds of videos, not only performances: vlogs, interviews, voiceovers, templates.',
     'You want a full timeline, effects, transitions and auto captions in one app.',
     'You already have CapCut and only need quick cuts on the beat, not takes kept in sync.']),
  stalak_better=('When is Stalak the better pick?', [
     'You filmed the same verse or hook several times and want the lip sync to hold on every cut.',
     'You want your lyrics on screen, cut on your words or every bar, without building the edit by hand.',
     'You want it in the browser, with no app to install and no account for the free plan.']),
  faq=[('Does CapCut have an auto cut to the beat?', 'Yes. CapCut’s Auto Cut has a beat mode that cuts your clips on the beat of a song from CapCut’s library or your device, in the mobile and desktop apps. CapCut’s help says it is not on CapCut Web.'),
       ('Is there a CapCut alternative for lip-sync rap videos?', 'Stalak is made for that: upload your song and 2 to 4 takes, it lines each take up with the track, cuts between them on the beat and puts your lyrics on screen. It runs in the browser and is free with a small watermark.'),
       ('Can I use both?', 'Yes. You can make the cut in Stalak, export it, then add effects or text in CapCut.'),
       ('Is Stalak free?', 'Yes, forever, with a small watermark and no account. Pro removes it for $7.99/mo or $49.99/yr, and the app offers a first week of Pro for $1 once.')],
  src=[('https://www.capcut.com/help/how-to-use-auto-cut', 'CapCut help, “How to Use Auto Cut?”, dated February 3, 2026, read on December 15, 2026',
        'where Auto Cut is (mobile and desktop, not CapCut Web), its modes (beat sync, speech pauses, text prompt), the song from CapCut’s library or your device'),
       ('https://www.capcut.com/resource/capcut-autocut', 'CapCut, “CapCut AutoCut: Effortless Video Editing Powered by AI”, May 16, 2025',
        'Auto Cut uses templates and beat detection to sync clips with music'),
       ('https://stalak.app/pricing', 'Stalak pricing', 'Stalak’s plans and prices on December 15, 2026')],
  tm='CapCut is a trademark of its owner. Stalak is an independent product, not affiliated with, endorsed or sponsored by CapCut.'),
]

def page(P):
    url = '{{URL}}/' + P['slug']
    li = lambda xs: ''.join(f'<li>{x}</li>' for x in xs)
    rows = ''.join(f'<tr><th scope="row">{a}</th><td class="us">{b}</td><td>{c}</td></tr>' for a, b, c in P['rows'])
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Article', 'headline': P['h1'], 'description': P['desc'], 'inLanguage': 'en', 'datePublished': DATE, 'dateModified': DATE,
         'abstract': P['answer'], 'mainEntityOfPage': 'https://stalak.app/' + P['slug'],
         'author': {'@type': 'Person', 'name': '99Sayso'}, 'publisher': {'@type': 'Organization', 'name': 'Stalak', 'url': 'https://stalak.app/'},
         'citation': [u for u, _, _ in P['src']]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in P['faq']]}]}
    ob, sb = P['other_better'], P['stalak_better']
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{H.escape(P['title'])}</title>
<meta name="description" content="{H.escape(P['desc'])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article"><meta property="og:title" content="{H.escape(P['title'])}"><meta property="og:description" content="{H.escape(P['desc'])}">
<meta property="og:url" content="{url}"><meta property="og:image" content="https://stalak.app/og-en.png">
<link rel="icon" href="/icons/icon-192.png"><link rel="stylesheet" href="/fonts/fonts.css">
<style>
{CSS}
</style>
<link rel="stylesheet" href="/site.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head><body>
<a class="back" href="/">← Back to Stalak</a>
<main>
<h1>{H.escape(P['h1'])}</h1>
<section class="answer" aria-labelledby="answer-h"><h2 id="answer-h">Short answer</h2><p>{H.escape(P['answer'])}</p></section>
<p class="updated">Updated December 15, 2026 · Written by 99Sayso, who makes Stalak, so read it knowing that. Every fact about {H.escape(P['other'])} comes from its own pages, linked at the bottom.</p>
<h2>How do Stalak and {H.escape(P['other'])} compare?</h2>
<div class="tbl"><table>
<thead><tr><td></td><th scope="col">Stalak</th><th scope="col">{H.escape(P['other'])}</th></tr></thead>
<tbody>{rows}</tbody></table></div>
<h2>{H.escape(ob[0])}</h2>
<ul class="pick">{li(ob[1])}</ul>
<h2>{H.escape(sb[0])}</h2>
<ul class="pick">{li(sb[1])}</ul>
<p><a class="cta" href="/?ref={P['ref']}">Try Stalak, free</a></p>
{A.plans_html('en')}<h2>FAQ</h2>
{"".join(f"<details><summary>{H.escape(q)}</summary><p>{H.escape(a)}</p></details>" for q, a in P['faq'])}
<h2>Sources</h2>
<ul class="src">{"".join(f'<li><a href="{H.escape(u)}" rel="noopener">{H.escape(t)}</a>: {H.escape(n)}.</li>' for u, t, n in P['src'])}</ul>
<p class="tm">{H.escape(P['tm'])}</p>
</main>
<footer></footer>
</body></html>
"""

if __name__ == '__main__':
    for P in PAGES:
        (REPO / 'site_src' / (P['slug'] + '.html')).write_text(page(P), encoding='utf-8')
        print('wrote', P['slug'])
