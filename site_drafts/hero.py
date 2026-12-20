# Marketing & croissance (20/12/2026, mission docs/handoff/chef-mission-seo-20-12.md, « Ajout de 10 h 10 »):
# the top of a content page as in ChatGPT's mock-ups (docs/handoff/maquettes-chatgpt-20-12/): a small line above the title,
# the title, one hook sentence, the button and a small line under it, so they are in the FIRST SCREEN of an iPhone
# (390 x 664); then the demo. Plus the blocks taken from the mock-ups: numbered steps with a small title (shot list…),
# « Keep going » links and the last call to action. Rule of the mission: we ADD to the pages, we never replace them.
# Used by make_triller.py, make_pages.py (music-video-maker-for-rappers), make_aeo.py (how-to-lip-sync-to-rap-songs)
# and make_aide.py (/fr/comment-faire-un-playback).
import html as H

CSS = """
.kicker{font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#1f6fd6;margin:0 0 6px}
.hook{font-size:18px;line-height:1.45;margin:8px 0 12px}
.cta-top{margin:0 0 6px} .trust{font-size:14px;font-weight:600;margin:0 0 14px;opacity:.85}
.shots{list-style:none;padding:0;margin:10px 0 16px;counter-reset:shot}
.shots li{border:3px solid var(--ink,#0a0d14);border-radius:14px;padding:10px 14px 10px 48px;margin:10px 0;background:#fff;position:relative;counter-increment:shot}
.shots li::before{content:counter(shot);position:absolute;left:12px;top:10px;width:26px;height:26px;border-radius:50%;background:#1f6fd6;color:#fff;font-weight:700;text-align:center;line-height:26px;font-size:14px}
.shots h3{margin:0 0 4px;font-size:17px} .shots p{margin:0}
.diag p{margin:8px 0} .keep{padding-left:20px} .keep li{margin:6px 0}
.endcall{border:3px solid var(--ink,#0a0d14);border-radius:18px;background:#d6ecff;padding:14px 16px;margin:22px 0 8px}
.endcall h2{margin:0 0 4px} .endcall p{margin:4px 0}
@media (max-width:480px){h1{margin-bottom:6px}.hook{font-size:17px}}
"""

def top(kicker, h1, hook, href, cta, line):
    """kicker, title, hook, button, small line: the first screen"""
    return (f'<p class="kicker">{H.escape(kicker)}</p>\n<h1>{H.escape(h1)}</h1>\n<p class="hook">{hook}</p>\n'
            f'<p class="cta-top"><a class="cta" href="{href}">{H.escape(cta)}</a></p>\n<p class="trust">{H.escape(line)}</p>\n')

def steps(h2, items, intro='', outro=''):
    """an h2, then numbered steps, each with a small title (h3) and one paragraph"""
    li = ''.join(f'<li><h3>{H.escape(t)}</h3><p>{p}</p></li>' for t, p in items)
    return (f'<h2>{H.escape(h2)}</h2>\n' + (f'<p>{intro}</p>\n' if intro else '') + f'<ol class="shots">{li}</ol>\n'
            + (f'<p>{outro}</p>\n' if outro else ''))

def h3steps(items):
    """the same numbered steps, without their own h2 (added under an existing section)"""
    return '<ol class="shots">' + ''.join(f'<li><h3>{H.escape(t)}</h3><p>{p}</p></li>' for t, p in items) + '</ol>'

def paras(h2, ps, cls='diag'):
    return f'<h2>{H.escape(h2)}</h2>\n<div class="{cls}">' + ''.join(f'<p>{p}</p>' for p in ps) + '</div>\n'

def keep(h2, links):
    """« Keep going »: links to pages that exist"""
    return f'<h2>{H.escape(h2)}</h2>\n<ul class="keep">' + ''.join(f'<li><a href="{u}">{H.escape(t)}</a></li>' for u, t in links) + '</ul>\n'

def end(h2, text, href, cta):
    return (f'<section class="endcall"><h2>{H.escape(h2)}</h2><p>{H.escape(text)}</p>'
            f'<p><a class="cta" href="{href}">{H.escape(cta)}</a></p></section>\n')
