# Marketing & croissance (20/12/2026, mission docs/handoff/chef-mission-seo-20-12.md, partie 3): the LOOK of ChatGPT's mock-ups
# (docs/handoff/maquettes-chatgpt-20-12/*.html, Stalak-apercu.png) on the 4 rebuilt pages ONLY:
#   /triller-alternative (+ /fr/alternative-triller), /music-video-maker-for-rappers, /how-to-lip-sync-to-rap-songs,
#   /fr/comment-faire-un-playback.
# The owner's decision (20/12, 10 h 33): « le même affichage » as the mock-ups, the yellow adopted on these pages.
# Only the PRESENTATION changes: every word, link, ref label, the title, the meta description and the structured data of the
# page stay as the generator wrote them. apply() takes the finished HTML of a page and returns it skinned:
#   1. a full-blue top bar: the white « Stalak » logo (to the home page) and a white « Pricing → » / « Tarifs → » pill,
#      instead of « ← Back to Stalak »;
#   2. the kicker in capitals between two yellow stars; 3. the H1 centred, white with a black outline, its end in yellow;
#   4. the yellow button with a hard shadow and « → »; 5. the demo as 3 takes in a fan (/demo/takes.jpg, 70 KB), a yellow star,
#      « ▶ Play the edit » that opens the real /demo/edit.mp4 (loaded only then); 6. white cards with a black outline on the
#      blue, one per section, with a small blue category line.
# Called by make_triller.py, make_pages.py, make_aeo.py and make_aide.py when they write these pages.
import re
from bs4 import BeautifulSoup, NavigableString

LOGO = ('<svg viewBox="-4 -5 227 99" width="116" height="51" aria-hidden="true"><defs><g id="st-letters" stroke-linecap="round" '
        'stroke-linejoin="round"><path fill="none" d="M37 15 C17 4 -1 22 17 30 C24 34 39 33 37 47 C34 61 14 59 8 51 M56 11V45Q56 56 68 55 '
        'M47 27H66 M106 28V56 M106 41a15 15 0 1 1-30 0a15 15 0 1 1 30 0 M126 9V55 M170 28V56 M170 41a15 15 0 1 1-30 0a15 15 0 1 1 30 0 '
        'M189 9V56 M209 26L190 43L201 40L213 56"/></g></defs><path d="M9 55L16 81L21 60L31 63L36 54M69 53L77 72L79 59M120 54L129 73L133 56M180 '
        '54L188 88L193 54" fill="white" stroke="#101016" stroke-width="5"/><use href="#st-letters" stroke="#101016" stroke-width="21" y="4"/>'
        '<use href="#st-letters" stroke="#101016" stroke-width="21"/><use href="#st-letters" stroke="white" stroke-width="13"/></svg>')
ARROW = ('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" '
         'stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>')
PLAY = '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M6 4v16l14-8z"/></svg>'

# the mock-ups' look (their CSS, adapted: real links instead of buttons, the existing content inside the cards)
CSS = r"""
*{box-sizing:border-box}
html{background:#1f6fd6;color:#11121a;-webkit-text-size-adjust:100%;--k:#101016;--y:#ffe553;--b:#1f6fd6}
body.gpt{margin:0;padding:0 16px;font:16px/1.49 Rubik,Arial,sans-serif;background:linear-gradient(180deg,#1f6fd6,#2872d5 700px,#2869c7 1350px) fixed}
body.gpt::before{opacity:.55}
.gpt-wrap{max-width:430px;margin:0 auto}
@media(min-width:900px){.gpt-wrap{max-width:720px}}
.gpt-top{display:flex;align-items:center;justify-content:space-between;height:74px;padding-top:2px}
.gpt-top .brand{display:flex;align-items:center;min-height:44px}.gpt-top .brand svg{width:117px;height:52px}
.toplink{display:inline-flex;align-items:center;gap:6px;border:2.5px solid var(--k);background:#fff;min-height:44px;border-radius:32px;
  box-shadow:0 3px var(--k);font-weight:650;font-size:15px;padding:0 14px;color:var(--k);text-decoration:none}
.toplink svg{width:17px;height:17px}
main.gpt{padding:0;margin:0;background:none;border:0;box-shadow:none;max-width:none;animation:none}
main.gpt::before{display:none}
.gpt .gtop{text-align:center;padding-top:12px;color:#fff}
.gpt .gtop .kicker{font-size:12px;text-transform:uppercase;letter-spacing:1.35px;font-weight:750;color:#fff;margin:0;text-shadow:0 1px 2px #194989}
.gpt .gtop .kicker::before,.gpt .gtop .kicker::after{content:"✦";font-size:16px;line-height:0;color:var(--y);margin:0 8px;vertical-align:-1px}
.gpt h1,.gpt h2,.gpt .cta,.gpt .demo-fan b{font-family:"Lilita One",sans-serif;font-weight:400;line-height:1.04;margin:0}
.gpt h1{font-size:42px;letter-spacing:-.85px;text-wrap:balance;margin:9px auto 13px;color:#fff;-webkit-text-stroke:5px var(--k);
  paint-order:stroke fill;filter:drop-shadow(0 3px var(--k))}
.gpt h1 em{color:var(--y);font-style:normal}
.gpt .gtop .hook{font-size:16px;line-height:1.42;max-width:346px;margin:auto;font-weight:450;text-shadow:0 1px 2px #133d76a6;text-wrap:balance;color:#fff}
.gpt .cta{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;padding:12px 16px;min-height:56px;font-size:22px;
  border:3px solid var(--k);border-radius:17px;color:var(--k)!important;background:var(--y);box-shadow:0 5px var(--k);margin-top:20px;text-decoration:none}
.gpt .cta svg{width:21px;height:21px;flex-shrink:0}
.gpt .cta:active{box-shadow:0 2px var(--k);translate:0 2px}
.gpt .gtop .cta-top{margin:0}
.gpt .gtop .trust{font-size:13px;font-weight:520;line-height:1.4;margin-top:13px;text-align:center;color:#fff;text-shadow:0 1px 2px #153d80;opacity:1}
.gpt figure.fan,main.gpt figure.fan{margin:21px 0 0;text-align:center;background:none;border:0;box-shadow:none;padding:0;border-radius:0;max-width:none}
.gpt .demo-fan{display:block;width:100%;height:207px;position:relative;isolation:isolate;padding:0;border:0;background:none;cursor:pointer;font:inherit}
.gpt .reel{position:absolute;inset:0 4px 21px;display:flex;align-items:center;justify-content:center}
.gpt .reel i{position:absolute;width:34.5%;height:91%;border:3px solid var(--k);border-radius:14px;background:#0a0d14 url(/demo/takes.jpg) no-repeat;
  background-size:307% auto;background-position:left 19%;box-shadow:0 4px var(--k);left:3%;transform:rotate(-8deg);top:9%}
.gpt .reel i:nth-child(2){height:100%;background-position:50% 20%;z-index:2;top:0;left:32.75%;transform:rotate(1deg)}
.gpt .reel i:nth-child(3){left:auto;right:3%;background-position:100% 20%;transform:rotate(8deg)}
.gpt .demo-fan b{position:absolute;bottom:2px;left:50%;transform:translateX(-50%) rotate(-2deg);width:max-content;display:flex;align-items:center;gap:7px;
  background:#fff;border-radius:100px;border:3px solid var(--k);padding:10px 17px 10px 13px;box-shadow:0 4px var(--k);font-size:19px;color:var(--k);z-index:5}
.gpt .demo-fan b svg{width:19px;height:19px;color:var(--b)}
.gpt .burst{position:absolute;top:-3px;left:4px;width:44px;height:48px;z-index:3;filter:drop-shadow(0 2px var(--k))}
.gpt .burst::after,.gpt .burst::before{content:'';position:absolute;inset:0;background:var(--k);clip-path:polygon(47% 0,62% 35%,100% 48%,64% 61%,52% 100%,37% 65%,0 53%,34% 37%)}
.gpt .burst::after{background:var(--y);inset:7px}
.gpt figure.fan figcaption{font-size:13px;font-weight:520;margin-top:13px;color:#fff!important;opacity:1;text-shadow:0 1px 2px #153d80}
.gpt .block{margin-top:23px;background:#fff;border:3px solid var(--k);border-radius:23px;box-shadow:0 5px var(--k);padding:20px 18px 22px;overflow-wrap:anywhere;color:#11121a}
.gpt .block.ice{background:#dff2ff}.gpt .block.end{background:var(--y);text-align:center}.gpt .block.end .cta{background:#fff}
.gpt .block .tag{font-size:12px;text-transform:uppercase;letter-spacing:1.35px;font-weight:750;color:#174c9e;margin-bottom:9px}
.gpt .block h2{font-size:29px;letter-spacing:-.5px;line-height:1.06;margin:0 0 13px;text-wrap:pretty}
.gpt .block h2+h2{margin-top:6px}
.gpt .block h3{font-size:17px;line-height:1.3;margin:0 0 5px;font-weight:690;font-family:Rubik,Arial,sans-serif}
.gpt .block p{margin:0}.gpt .block p+p,.gpt .block ul+p,.gpt .block ol+p,.gpt .block div+p,.gpt .block p+ul,.gpt .block p+ol,.gpt .block p+div,.gpt .block p+details{margin-top:14px}
.gpt .block a{color:#104da9}
.gpt .block ul{margin:12px 0 0;padding:0;list-style:none}.gpt .block ul li{position:relative;padding-left:27px;line-height:1.45}.gpt .block ul li+li{margin-top:10px}
.gpt .block ul li::before{content:"";position:absolute;left:0;top:4px;width:17px;height:17px;background:#185dbc;
  -webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 12 5 5L20 6'/%3E%3C/svg%3E") center/contain no-repeat;
  mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 12 5 5L20 6'/%3E%3C/svg%3E") center/contain no-repeat}
.gpt .block ul.keep li,.gpt .block ul.more li,.gpt .block ul.src li{padding-left:0}
.gpt .block ul.keep li::before,.gpt .block ul.more li::before,.gpt .block ul.src li::before{display:none}
.gpt .block ul.keep,.gpt .block ul.more{margin-top:4px}
.gpt .block ul.keep li+li,.gpt .block ul.more li+li{margin-top:0}
.gpt .block ul.keep a,.gpt .block ul.more a{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:50px;padding:12px 5px 12px 0;
  border-top:1.5px solid #c9d6e5;font-weight:600;color:#104da9;text-decoration:none;line-height:1.3}
.gpt .block ul.keep a::after,.gpt .block ul.more a::after{content:"→";font-weight:700;transform:rotate(-35deg)}
.gpt .block ul.src{font-size:14px}.gpt .block ul.src li+li{margin-top:8px}
.gpt .block ol{margin:14px 0 0;list-style:none;padding:0;counter-reset:num}
.gpt .block ol>li{padding-left:42px;counter-increment:num;position:relative}.gpt .block ol>li+li{margin-top:19px}
.gpt .block ol>li::before{content:counter(num);position:absolute;left:0;top:-2px;display:grid;place-items:center;background:var(--y);font:20px "Lilita One";
  border:2px solid #111;border-radius:12px;box-shadow:0 2px #111;width:28px;height:28px;transform:rotate(-5deg)}
.gpt .block ol.shots>li{border:0;padding:0 0 0 42px;margin:0;background:none}
.gpt .block ol.shots>li+li{margin-top:19px}
.gpt .block ol.steps figure{margin:0}.gpt .block ol.steps img{max-width:100%;height:auto;border:2px solid var(--k);border-radius:12px;display:block}
.gpt .block ol.steps figcaption{font-size:15px;margin-top:6px}
.gpt .block details{border-top:1.5px solid #c9d6e5}.gpt .block details:first-of-type{margin-top:4px}
.gpt .block summary{display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;list-style:none;min-height:50px;padding:12px 5px 12px 0;font-weight:600;line-height:1.3}
.gpt .block summary::-webkit-details-marker{display:none}
.gpt .block summary::after{content:"+";font:24px/1 "Lilita One";color:#185dbc;transition:transform .2s}
.gpt .block details[open] summary::after{transform:rotate(45deg)}
.gpt .block details p{padding:0 0 14px}
.gpt .block .tbl{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:12px 0;border:2px solid var(--k);border-radius:14px}
.gpt .block table{border-collapse:collapse;width:100%;min-width:520px;font-size:14.5px}
.gpt .block th,.gpt .block td{padding:9px 10px;border-bottom:1px solid #d5dbe6;text-align:left;vertical-align:top}
.gpt .block thead th{background:#f3f8ff}.gpt .block td.us{background:#fffbe0}
.gpt .block .note,.gpt .block .updated,.gpt .block .byline,.gpt .block .small,.gpt .block .tm{font-size:13.5px;color:#39455c}
.gpt .block .founder{font-style:italic}
.gpt .block.answer{background:#fff1b7}
.gpt .block .cta{margin-top:18px}
.gpt-film{background:#111;padding:6px 6px 9px;border:3px solid var(--k);border-radius:22px;width:fit-content;max-width:94vw}
.gpt-film::backdrop{background:#001231cf}
.gpt-film video{display:block;aspect-ratio:9/16;width:min(100%,40vh);max-height:74dvh;margin:auto;background:#111;border-radius:13px}
.gpt-film .x{display:grid;place-items:center;width:44px;height:44px;background:#fff;border:2px solid #111;border-radius:50%;margin:0 0 5px auto;font-size:22px;cursor:pointer}
body.gpt>footer{margin-top:31px}
@media(max-width:365px){.gpt h1{font-size:36px}.gpt .demo-fan{height:174px}.gpt .reel{inset-inline:0}.gpt .block{padding-inline:14px}.gpt .cta{font-size:20px}}
@media(min-width:900px){.gpt h1{font-size:56px}.gpt .gtop .hook{max-width:560px;font-size:18px}.gpt .gtop .cta-top{max-width:430px;margin:0 auto}
  .gpt .demo-fan{height:300px;max-width:470px;margin:0 auto}}

/* 20/12 (owner): the snow falls behind these pages too, like the rest of the site (two layers; stopped by prefers-reduced-motion) */
html{background:linear-gradient(180deg,#1f6fd6,#2872d5 700px,#2869c7 1350px) fixed #1f6fd6}
body.gpt{background:transparent}
body.gpt::before,body.gpt::after{content:"";position:fixed;left:-60px;right:-60px;top:-240px;height:calc(100vh + 480px);height:calc(100lvh + 480px);background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'%3E%3Cg fill='%23ffffff'%3E%3Ccircle cx='18' cy='22' r='3' opacity='.9'/%3E%3Ccircle cx='96' cy='12' r='2' opacity='.6'/%3E%3Ccircle cx='170' cy='40' r='3.5' opacity='.85'/%3E%3Ccircle cx='222' cy='96' r='2' opacity='.6'/%3E%3Ccircle cx='60' cy='88' r='2.5' opacity='.7'/%3E%3Ccircle cx='132' cy='120' r='3' opacity='.85'/%3E%3Ccircle cx='28' cy='160' r='2' opacity='.6'/%3E%3Ccircle cx='196' cy='176' r='3' opacity='.8'/%3E%3Ccircle cx='100' cy='204' r='2.5' opacity='.7'/%3E%3Ccircle cx='150' cy='226' r='1.6' opacity='.5'/%3E%3C/g%3E%3C/svg%3E") 0 0/240px 240px;pointer-events:none;z-index:-1;will-change:transform}
body.gpt::before{background-size:150px 150px;background-position:70px 40px;opacity:.4;animation:gpt-snow-far 19s linear infinite}
body.gpt::after{opacity:.85;animation:gpt-snow-near 13s linear infinite}
@keyframes gpt-snow-near{0%{transform:translate3d(0,0,0)}25%{transform:translate3d(14px,60px,0)}50%{transform:translate3d(0,120px,0)}75%{transform:translate3d(-14px,180px,0)}100%{transform:translate3d(0,240px,0)}}
@keyframes gpt-snow-far{0%{transform:translate3d(0,0,0)}25%{transform:translate3d(-8px,37.5px,0)}50%{transform:translate3d(0,75px,0)}75%{transform:translate3d(8px,112.5px,0)}100%{transform:translate3d(0,150px,0)}}
@media (prefers-reduced-motion:reduce){body.gpt::before,body.gpt::after{animation:none}}
"""

JS = """(function(){var d=document.querySelector('.gpt-film'),v=d&&d.querySelector('video'),b=document.querySelector('.demo-fan');if(!d||!b)return;
b.addEventListener('click',function(){if(!v.src)v.src=v.dataset.src;if(d.showModal)d.showModal();else d.setAttribute('open','');v.currentTime=0;var p=v.play();if(p&&p.catch)p.catch(function(){})});
d.querySelector('.x').addEventListener('click',function(){d.close()});d.addEventListener('click',function(e){if(e.target===d)d.close()});d.addEventListener('close',function(){v.pause()});})();"""

# one small category line per card (« FROM THE STALAK TEAM », « ON SET »…), by the card's title
TAGS = {
 'en': {'Short answer': 'In short', 'What happened to Triller?': 'From the Stalak team', 'What does Stalak replace?': 'What you get',
        'How do I get that Triller look?': 'On set', 'What is the new Triller app?': 'The facts',
        'Triller replacement: apps like Triller in 2026': 'Compare', 'How does Stalak compare with Triller?': 'Compare',
        'What does Stalak do that Triller didn’t?': 'What’s new', 'What doesn’t Stalak do?': 'Honest limits', 'Is Stalak the right fit?': 'Who it’s for',
        'How do you make a Triller-style video with Stalak?': 'Step by step', 'Price, devices, account, watermark: quick answers': 'Pricing',
        'FAQ': 'Quick answers', 'Sources': 'Sources', 'Keep going': 'Next', 'Keep reading': 'Next', 'More guides': 'Guides',
        'Made for how rappers actually post': 'Why Stalak', 'Plan a shoot that cuts well': 'Before you shoot', 'Steal this shot list': 'On set',
        'Pick the frame before you shoot': 'Framing', 'Tips for a rap video from your phone': 'Tips', 'Cut it to your track': 'In Stalak',
        'How do you check your lip sync? Try the “back” test': 'Practice drill', 'How do you lip sync to a fast rap verse?': 'Fast verses',
        'Why does a rap lip sync look fake?': 'Fix it', 'How do you film multiple takes for a rap lip sync?': 'On set',
        'How do you cut rap lip sync takes on the beat?': 'In the edit', 'Can you lip sync to someone else’s rap song?': 'Rights',
        'Our own numbers': 'Our numbers', 'Where Stalak fits': 'Stalak'},
 'fr': {'En bref': 'En bref', 'Que s’est-il passé avec Triller ?': 'L’équipe Stalak', 'Que remplace Stalak ?': 'Ce que tu as',
        'Comment retrouver le style Triller ?': 'Au tournage', 'Quelle est la nouvelle appli Triller ?': 'Les faits',
        'Remplacer Triller : les applis comme Triller en 2026': 'Comparatif', 'Comment Stalak se compare à Triller ?': 'Comparatif',
        'Que fait Stalak de plus que Triller ?': 'En plus', 'Qu’est-ce que Stalak ne fait pas ?': 'Les limites', 'Stalak est-il fait pour toi ?': 'Pour qui',
        'Comment refaire une vidéo façon Triller avec Stalak ?': 'Pas à pas', 'Prix, appareils, compte, filigrane : en bref': 'Tarifs',
        'Questions fréquentes': 'Questions', 'Sources': 'Sources', 'Pour aller plus loin': 'La suite',
        'Comment caler les lèvres sur le son ? Le test du B': 'Le test du B', 'Comment se filmer seul ?': 'Au tournage',
        'Comment fait-on un playback parfait ?': 'La méthode', 'Comment devenir bon en playback ?': 'Entraînement',
        'Pourquoi mon playback n’est pas calé ?': 'Corriger', 'Peut-on rattraper un playback décalé ?': 'Corriger',
        'Comment monter plusieurs prises ?': 'Au montage', 'Stalak en une minute': 'Stalak'},
}
UI = {'en': dict(pricing=('/pricing', 'Pricing'), home='/', caption='99Sayso · 3 takes · 1 cut per bar', close='Close', film='The real edit'),
      'fr': dict(pricing=('/fr/tarifs', 'Tarifs'), home='/fr/', caption='99Sayso · 3 prises · 1 coupe par mesure', close='Fermer', film='Le vrai montage')}

def _norm(s):
    return re.sub(r'\s+', ' ', s.replace('\u00a0', ' ')).strip()

def apply(html, lang, em, play):
    """em: the end of the H1 to put in yellow (exact text); play: the label of the demo button"""
    U, tags = UI[lang], {_norm(k): v for k, v in TAGS[lang].items()}
    s = BeautifulSoup(html, 'html.parser')
    st = s.new_tag('style'); st.string = CSS   # after the page's own style, so it wins
    s.head.append(st)
    body = s.body
    body['class'] = (body.get('class') or []) + ['gpt']
    back = body.find('a', class_='back')
    top = BeautifulSoup(f'<header class="gpt-top"><a class="brand" href="{U["home"]}" aria-label="Stalak">{LOGO}</a>'
                        f'<a class="toplink" href="{U["pricing"][0]}">{U["pricing"][1]}{ARROW}</a></header>', 'html.parser')
    main = body.find('main')
    main['class'] = (main.get('class') or []) + ['gpt']
    art = main.find('article')
    if art: art.unwrap()
    # 1. the top: kicker … trust, then the demo → one centred block
    kicker = main.find('p', class_='kicker')
    lead = s.new_tag('div', attrs={'class': 'gtop'})
    kicker.insert_before(lead)
    node = lead.next_sibling
    while node is not None:
        nxt = node.next_sibling
        if getattr(node, 'name', None) == 'p' and 'trust' in (node.get('class') or []):
            lead.append(node.extract()); break
        lead.append(node.extract())
        node = nxt
    h1 = lead.find('h1')
    t = h1.get_text()
    i = t.rfind(em)
    assert i >= 0, (t, em)
    h1.clear(); h1.append(t[:i]); e = s.new_tag('em'); e.string = em; h1.append(e)
    if t[i + len(em):]: h1.append(t[i + len(em):])
    for a in lead.find_all('a', class_='cta'):
        a.append(BeautifulSoup(ARROW, 'html.parser'))
    # the old demo (a <figure> right after, between <!--DEMO--> marks or not) is replaced by the fan
    old = lead.find_next_sibling(lambda n: getattr(n, 'name', None) == 'figure')
    assert old is not None and old.find('video') is not None, 'demo not found'
    fan = BeautifulSoup(f'<figure class="fan"><button type="button" class="demo-fan" aria-label="{play}"><i class="burst"></i>'
                        f'<span class="reel"><i></i><i></i><i></i></span><b>{PLAY}{play}</b></button>'
                        f'<figcaption>{U["caption"]}</figcaption></figure>', 'html.parser').figure
    old.extract()
    lead.append(fan)
    # 2. the rest: one white card per section (a new card at each h2, or for each existing <section>)
    cards, cur = [], None
    for node in list(lead.next_siblings):
        if isinstance(node, NavigableString):
            if cur is not None and node.strip(): cur.append(node.extract())
            else: node.extract()
            continue
        name, cls = node.name, node.get('class') or []
        if name == 'section':
            node['class'] = cls + ['block'] + (['end'] if 'endcall' in cls else [])
            cards.append(node); cur = None
            continue
        if name == 'h2' or cur is None:
            cur = s.new_tag('section', attrs={'class': 'block'})
            node.insert_before(cur); cards.append(cur)
        cur.append(node.extract())
    for c in cards:
        h2 = c.find('h2')
        if h2 is None: continue
        tag = tags.get(_norm(h2.get_text()))
        if tag:
            d = s.new_tag('div', attrs={'class': 'tag'}); d.string = tag; h2.insert_before(d)
        if _norm(h2.get_text()) in ('What does Stalak replace?', 'Que remplace Stalak ?'):
            c['class'] = c['class'] + ['ice']
    for a in main.find_all('a', class_='cta'):
        if not a.find('svg'): a.append(BeautifulSoup(ARROW, 'html.parser'))
    # the wrapper, the top bar, the film window
    wrap = s.new_tag('div', attrs={'class': 'gpt-wrap'})
    main.insert_before(wrap)
    wrap.append(top); wrap.append(main.extract())
    if back: back.decompose()
    film = BeautifulSoup(f'<dialog class="gpt-film" aria-label="{U["film"]}"><button type="button" class="x" aria-label="{U["close"]}">×</button>'
                         f'<video controls playsinline preload="none" data-src="/demo/edit.mp4" poster="/demo/edit.jpg"></video></dialog>', 'html.parser')
    wrap.insert_after(film)
    sc = s.new_tag('script'); sc.string = JS
    body.append(sc)
    return str(s)
