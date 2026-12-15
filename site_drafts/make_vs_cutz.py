# Marketing & croissance (15/12/2026, plan SEO du Chef, point 6): DRAFT of the comparison page « Stalak vs CUTZ ».
# The owner's decision of 2/12 allows ONE more comparison page; the Chef proposes it for CUTZ (competitor confirmed by the owner on 15/12).
# DRAFT ONLY, on the mock-up: <meta name="robots" content="noindex">, not in the sitemap, linked from nowhere, a yellow « draft » band.
# If the owner says yes: remove DRAFT below, add ('', 'stalak-vs-cutz') handling in src/footer.py COMPARE (or a French page), rebuild.
# If he says no: delete this file and site_src/stalak-vs-cutz.html before the Chef merges the branch.
# Every fact about CUTZ comes from its own page (cutz.cr4tes.lol), read on 15/12/2026. Re-check before any change.
# Run: python3 site_drafts/make_vs_cutz.py   (then python3 build_site.py …)
import html as H, json, pathlib, re
REPO = pathlib.Path(__file__).resolve().parent.parent
DRAFT = True
DATE = '2026-12-15'
CSS = re.search(r'CSS = """(.*?)"""', (REPO / 'site_drafts' / 'make_triller.py').read_text(encoding='utf-8'), re.S).group(1)
CSS += '\n.draft{background:#ffd23f;border:3px solid var(--ink);border-radius:14px;padding:10px 14px;margin:0 0 16px;font-weight:600}'

SRC = [('https://cutz.cr4tes.lol/cutz/', 'CUTZ, “Music Video Maker” (cutz.cr4tes.lol), read on December 15, 2026',
        'what CUTZ does (pick a song, record selfie cuts to the beat, shuffle, export an MP4), free with no account, PRO at $7.50/mo, “a simple Triller alternative”'),
       ('https://apps.apple.com/us/app/-/id6471255076', 'App Store (US), “Cutz - Reel Templates & Trends” by WOTO Dijital Hizmetleri, read on December 15, 2026',
        'a different app with a similar name: Reel templates with beat matching, iPhone only'),
       ('https://stalak.app/pricing', 'Stalak pricing', 'Stalak’s plans and prices on December 15, 2026')]

ANSWER = ('CUTZ and Stalak both turn a song and a few selfie takes into a video cut on the beat, right in the browser, free with a watermark. '
          'CUTZ has you record short cuts to the beat inside the app. Stalak takes full takes you filmed anywhere, lines each one up with your song, '
          'puts your lyrics on screen and can make a 16:9 music video.')
ROWS = [('Where it runs', 'In the browser: iPhone, Android, computer', 'In the browser (its site also says it is on the App Store)'),
        ('Your song', 'Your own file (MP3, WAV, M4A) or the sound of a video', 'A song from your music library'),
        ('Your takes', 'Full takes filmed anywhere (or filmed in Stalak); each one is lined up with the song by its sound', 'Short selfie cuts recorded to the beat in the app'),
        ('How it cuts', 'On the beat, phrase by phrase, on your lines or every bar; shuffle, swap a take, exclude a part', 'Lines your cuts up on the song’s beats; shuffle and rearrange on a timeline'),
        ('Lyrics on screen', 'Yes: line by line free, word by word and karaoke with Pro', 'Not mentioned'),
        ('Formats', '9:16 for TikTok, Reels and Shorts; 16:9 music video with Pro', 'MP4 export (format not stated)'),
        ('Account', 'Not needed for the free plan', 'Not needed'),
        ('Where editing happens', 'On your device (except cloud projects and auto lyrics)', 'On your device (“no uploads”)'),
        ('Free version', 'Unlimited videos, small watermark', 'Free, with a watermark'),
        ('Paid plan', 'Pro $7.99/mo or $49.99/yr (the app offers a $1 first week once)', 'PRO $7.50/mo: no watermark, longer videos')]
CUTZ_BETTER = ['You want to record quick selfie cuts right to the beat, in one go, without filming full takes first.',
               'You only need the monthly plan: CUTZ PRO is $7.50/mo, Stalak Pro is $7.99/mo (Stalak’s yearly plan is cheaper per month: $4.17).']
STALAK_BETTER = ['You already filmed full takes, on your phone or elsewhere, and want them lined up with the song for you.',
                 'You want your lyrics on screen, cut on your words, or a full 16:9 music video for YouTube.',
                 'You want several different edits of the same takes (shuffle, or packs of 5 to 30 videos with Creator Plus).']
FAQ = [('Is CUTZ a Triller alternative?', 'Yes, CUTZ calls itself “a simple Triller alternative”: you pick a song, record selfie cuts to the beat and it lines them up on the music. Stalak does the same job from full takes, with lyrics on screen.'),
       ('Is “Cutz - Reel Templates & Trends” the same app?', 'No. That is a different iPhone app, by WOTO, made of Reel templates with beat matching. This page compares Stalak with CUTZ, the browser music video maker at cutz.cr4tes.lol.'),
       ('Which is cheaper, Stalak or CUTZ?', 'Both are free with a watermark. To remove it, CUTZ PRO is $7.50/mo; Stalak Pro is $7.99/mo or $49.99/yr, and the app offers a first week of Pro for $1 once.'),
       ('Do I need an account?', 'No, for either one: both free versions work without an account.')]

def page():
    url = '{{URL}}/stalak-vs-cutz'
    li = lambda xs: ''.join(f'<li>{x}</li>' for x in xs)
    rows = ''.join(f'<tr><th scope="row">{a}</th><td class="us">{b}</td><td>{c}</td></tr>' for a, b, c in ROWS)
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Article', 'headline': 'Stalak vs CUTZ', 'inLanguage': 'en', 'datePublished': DATE, 'dateModified': DATE, 'abstract': ANSWER,
         'author': {'@type': 'Organization', 'name': 'Stalak'}, 'citation': [u for u, _, _ in SRC]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ]}]}
    robots = '<meta name="robots" content="noindex,nofollow">\n' if DRAFT else ''
    band = ('<p class="draft">DRAFT — not online. Shown on the mock-up only, for the owner to approve (plan SEO, 15/12). '
            'Brouillon : rien n’est publié sans ton accord.</p>\n') if DRAFT else ''
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Stalak vs CUTZ (2026): Two Triller Alternatives Compared | Stalak</title>
<meta name="description" content="Stalak vs CUTZ: both cut your selfie takes on the beat in the browser. How they differ on takes, lyrics, formats and price, with sources.">
{robots}<link rel="canonical" href="{url}">
<link rel="icon" href="/icons/icon-192.png"><link rel="stylesheet" href="/fonts/fonts.css">
<style>
{CSS}
</style>
<link rel="stylesheet" href="/site.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head><body>
<a class="back" href="/">← Back to Stalak</a>
<main>
{band}<h1>Stalak vs CUTZ: two Triller alternatives compared</h1>
<section class="answer" aria-labelledby="answer-h"><h2 id="answer-h">Short answer</h2><p>{ANSWER}</p></section>
<p class="updated">Updated December 15, 2026 · Written by the team that makes Stalak, so read it knowing that. Every fact about CUTZ comes from its own page, linked at the bottom.</p>
<h2>How do Stalak and CUTZ compare?</h2>
<div class="tbl"><table>
<thead><tr><td></td><th scope="col">Stalak</th><th scope="col">CUTZ</th></tr></thead>
<tbody>{rows}</tbody></table></div>
<h2>When is CUTZ the better pick?</h2>
<ul>{li(CUTZ_BETTER)}</ul>
<h2>When is Stalak the better pick?</h2>
<ul>{li(STALAK_BETTER)}</ul>
<p><a class="cta" href="/?ref=seo-vs-cutz">Try Stalak, free</a></p>
<h2>FAQ</h2>
{"".join(f"<details><summary>{H.escape(q)}</summary><p>{H.escape(a)}</p></details>" for q, a in FAQ)}
<h2>Sources</h2>
<ul class="src">{"".join(f'<li><a href="{H.escape(u)}" rel="noopener">{H.escape(t)}</a>: {H.escape(n)}.</li>' for u, t, n in SRC)}</ul>
<p class="tm">CUTZ, Cutz and Triller are trademarks of their owners. Stalak is an independent product, not affiliated with any of them.</p>
</main>
<footer></footer>
</body></html>
'''

(REPO / 'site_src' / 'stalak-vs-cutz.html').write_text(page(), encoding='utf-8')
print('ok (draft)' if DRAFT else 'ok')
