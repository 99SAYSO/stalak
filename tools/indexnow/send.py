"""Marketing & croissance (5/12/2026): IndexNow. Tells Bing (and through it Copilot and ChatGPT's search), Yandex, Seznam and
Naver that pages of stalak.app changed, so they read them again in hours instead of weeks.

The key is NOT a secret: IndexNow asks for it to be public. It sits at https://stalak.app/<key>.txt (site_src/<key>.txt), and
only someone who can put a file on stalak.app can send pages for stalak.app.

Which pages: those of the sitemap that are new or whose <lastmod> changed between two versions of public/sitemap.xml (the
lastmod is the date of the last commit touching the page's source, build_site.py). --all sends every page of the sitemap.

    python3 tools/indexnow/send.py --before <commit> [--after HEAD] [--dry]
    python3 tools/indexnow/send.py --all [--dry]
Run by .github/workflows/indexnow.yml after each push to main that changes public/sitemap.xml.
"""
import argparse, glob, json, os, re, subprocess, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HOST = 'stalak.app'
LOC = re.compile(r'<url><loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>')


def key():
    ks = [os.path.basename(p)[:-4] for p in glob.glob(os.path.join(ROOT, 'site_src', '*.txt')) if re.fullmatch(r'[0-9a-f]{32}\.txt', os.path.basename(p))]
    assert len(ks) == 1, 'one IndexNow key file expected in site_src/, found %d' % len(ks)
    k = ks[0]; assert open(os.path.join(ROOT, 'site_src', k + '.txt')).read().strip() == k, 'key file must contain the key'
    return k


def pages(rev):
    try: x = subprocess.run(['git', 'show', rev + ':public/sitemap.xml'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    except subprocess.CalledProcessError: return {}
    return dict(LOC.findall(x))


def changed(before, after):
    a, b = pages(before), pages(after)
    return sorted(u for u, d in b.items() if a.get(u) != d)


def live(k, tries=10):
    """Wait until the key file answers on the live site (Cloudflare Pages publishes a few minutes after the push)."""
    for i in range(tries):
        try:
            with urllib.request.urlopen('https://%s/%s.txt' % (HOST, k), timeout=20) as r:
                if r.read().decode().strip() == k: return True
        except Exception: pass
        time.sleep(30)
    return False


def send(urls, k):
    body = json.dumps({'host': HOST, 'key': k, 'keyLocation': 'https://%s/%s.txt' % (HOST, k), 'urlList': urls}).encode()
    req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body, headers={'Content-Type': 'application/json; charset=utf-8'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r: return r.status
    except urllib.error.HTTPError as e: return e.code


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--before'); ap.add_argument('--after', default='HEAD'); ap.add_argument('--all', action='store_true'); ap.add_argument('--dry', action='store_true')
    a = ap.parse_args(); k = key()
    urls = sorted(pages(a.after)) if a.all else changed(a.before, a.after)
    urls = [u for u in urls if u.startswith('https://%s/' % HOST)][:10000]
    print('%d page(s) to send' % len(urls)); [print('  ' + u) for u in urls]
    if not urls or a.dry: return
    if not live(k): print('::error::key file not live on https://%s/%s.txt' % (HOST, k)); sys.exit(1)
    st = send(urls, k); print('IndexNow answered', st)
    # 200 OK, 202 accepted (key being checked); anything else is an error worth seeing in the Actions tab
    if st not in (200, 202): sys.exit(1)


if __name__ == '__main__':
    main()
