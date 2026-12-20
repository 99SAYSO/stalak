# Marketing & croissance (20/12/2026, mission docs/handoff/chef-mission-seo-20-12.md, action 2): ONE ?ref= label per page,
# so the counters fs:<step>:ref:<label> and vs:ref:<label> tell which page brings the exports and the payments.
# Before: the 10 help pages (make_aide.py) and the 6 guides (make_pages.py) all sent « ?ref=seo ».
# Form: seo-<short name>; the French page adds « -fr ». The list for the owner: docs/stats/compteurs.md.
# Do NOT use a word that src/app.js plat() turns into a platform: tiktok, instagram, ig…/insta… at the start, yt…/youtu,
# google, discord, triller, twitter, reddit, facebook, bing (« seo-promo-tk », not « seo-promo-tiktok »).
REF = {
    # help pages (site_drafts/make_aide.py)
    'how-to-make-a-music-video-on-your-phone': 'seo-mv-phone',
    'music-video-ideas': 'seo-mv-ideas',
    'how-to-lip-sync': 'seo-lipsync',
    'how-to-film-yourself-rapping': 'seo-film-rapping',
    'sync-video-to-music': 'seo-sync-music',
    'add-lyrics-to-video': 'seo-add-lyrics',
    'promote-your-music-on-tiktok': 'seo-promo-tk',
    'promote-your-music-on-instagram': 'seo-promo-insta',
    'how-to-tease-a-song': 'seo-tease',
    'music-video-format': 'seo-mv-format',
    # guides (site_drafts/make_pages.py)
    'lip-sync-video-editor': 'seo-lipsync-editor',
    'music-video-maker-for-rappers': 'seo-mvmaker',
    'rap-snippet-video': 'seo-snippet',
    'lip-sync-videos-for-singers': 'seo-singers',
    'how-to-make-a-lip-sync-video': 'seo-make-lipsync',
    'edit-video-to-the-beat': 'seo-beat-edit',
}
PLATFORM_WORDS = ('tiktok', 'instagram', 'youtu', 'google', 'discord', 'triller', 'twitter', 'reddit', 'facebook', 'bing')

def ref(en_slug, lang='en'):
    """the ?ref= label of a page (by its English slug); « -fr » on the French page"""
    r = REF[en_slug] + ('-fr' if lang == 'fr' else '')
    assert len(r) <= 32 and not any(w in r for w in PLATFORM_WORDS) and not r.startswith(('ig', 'insta', 'yt', 'x-')), r
    return r
