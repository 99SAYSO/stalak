"""App & montage (3/12, bug seen by the owner): a phone turned sideways is about 850 px wide, so every « (max-width:899px) »
rule (the phone version) stopped and the computer version showed, with bits of the phone version under it. A phone is now told
apart by its screen too: a touch screen with no mouse (hover:none, pointer:coarse) and a small height (500 px at most: the
tallest phones turned sideways are about 430 px high, the smallest tablet sideways is 744 px high).

At build time, every @media of the site's styles (also those written inside the phone scripts) is rewritten:
- a rule for phones (max-width of 430 px or more, a width every phone held upright has) also holds for a phone sideways;
- a rule for wide screens (min-width of 431 px or more, a width no phone held upright has) never holds for a phone sideways.
Nothing changes on a computer (it has a mouse) nor on a tablet (taller than 500 px). The scripts ask the same question with
PHONE_MQ. The phone held sideways is then covered by « Tourne ton téléphone » (src/mobile.css .rot-ask)."""
import re

PL = '(hover:none) and (pointer:coarse) and (max-height:500px)'           # a phone held sideways
NOT_PL = ['(hover:hover)', '(pointer:fine)', '(pointer:none)', '(min-height:500.02px)']   # anything else
PHONE_MQ = '(max-width:899px),' + PL                                       # « the phone version », for matchMedia

_MEDIA = re.compile(r'@media([^{};]*)\{')


def _query(q):
    q = q.strip()
    if not q or 'print' in q or q.startswith('not ') or PL in q or '(hover:hover)' in q: return [q] if q else []
    mx = re.search(r'\(\s*max-width\s*:\s*(\d+(?:\.\d+)?)px\s*\)', q)
    mn = re.search(r'\(\s*min-width\s*:\s*(\d+(?:\.\d+)?)px\s*\)', q)
    wide = mn is not None and float(mn.group(1)) >= 431
    out = [q + ' and ' + n for n in NOT_PL] if wide else [q]
    if mx and float(mx.group(1)) >= 430 and not wide: out.append(q.replace(mx.group(0), PL))
    return out


def rewrite(text):
    """every « @media … { » of a stylesheet (or of a script that writes one) made to know a phone held sideways"""
    def fix(m):
        parts = []
        for q in m.group(1).split(','): parts += _query(q)
        return '@media ' + ','.join(parts) + '{'
    return _MEDIA.sub(fix, text)


if __name__ == '__main__':
    for t in ['@media (max-width:899px){', '@media (max-width:899px) and (max-height:600px){', '@media (min-width:900px){',
              '@media (min-width:641px) and (max-width:799px){', '@media (max-width:420px){', '@media (pointer:coarse){',
              '@media (prefers-reduced-motion:reduce){', '@media print{']:
        print(t, '->', rewrite(t))
