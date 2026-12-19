"""The footer of Stalak: the ONE source of its content (owner, 01/11), for every page, in French and English:
- the app (/ and /fr/, built by build_site.py from src/markup.html, where <!--FOOTER--> stands for it);
- the Pricing and legal pages, the 6 guides, the Triller page and the help pages (site_src/, built by build_site.py: their <footer> is replaced);
  the 6 guides exist in English only, so only the English footer links them (13/11 audit);
- the claude.ai version (build.py): a light footer (brand, language, last line), the site's pages do not exist there.

    render(lang, page=None, lite=False, i18n=None) -> the whole <footer>

  page: the address of the static page being built ('/pricing', '/fr/tarifs'…): its « Français / English » are then two links
  to the same page in the other language. None = the app: the FR / EN buttons of the app (the language changes in place, the
  work stays; app.js), and the footer's content is written again in the other language (key i18n, see build_site.py).

Its look: src/footer.css (added to the app's style and to /site.css). Only our own sites are linked (owner's decision):
Stalak's pages and Stalak's Instagram and TikTok accounts.
Marketing & croissance: the 6 guides and the official accounts are listed HERE now (build_site.py reads them from here:
sitemap, schema.org « sameAs »). Written by App & montage, 01/11/2026."""
import html as H
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
ICONS = ROOT / 'site_src' / 'icons'

# Marketing & croissance : comptes officiels de Stalak (adresse complète du profil ; une case vide n'apparaît nulle part)
SOCIAL = {'Instagram': 'https://www.instagram.com/stalak_app/', 'TikTok': 'https://www.tiktok.com/@stalak_app', 'YouTube': 'https://www.youtube.com/@stalak_app'}
SOCIAL = {k: v for k, v in SOCIAL.items() if v}
# Marketing & croissance : les 6 guides par cas d'usage (anglais seulement, sans page française ; décision du 31/10).
# Dans le pied de page ANGLAIS seulement (audit du 13/11) : une page française ne renvoie pas vers des pages en anglais ;
# en français, la colonne « Tutos » couvre les mêmes sujets (playback, clip, teaser, synchro, paroles, format).
GUIDES = [('lip-sync-video-editor', 'Lip-sync video editor'), ('music-video-maker-for-rappers', 'Music video maker for rappers'),
          ('rap-snippet-video', 'Rap snippet video'), ('lip-sync-videos-for-singers', 'Performance videos for singers'),
          ('how-to-make-a-lip-sync-video', 'How to make a lip-sync video'), ('edit-video-to-the-beat', 'Edit video to the beat')]
# Marketing & croissance (25/11, point SEO/AEO) : les 6 guides existent aussi en français (page FR, page EN, nom FR), écrits par
# site_drafts/make_pages.py ; le pied de page français les liste à son tour, et ils ont leurs liens FR / EN.
GUIDES_FR = [('editeur-video-playback', 'lip-sync-video-editor', 'Éditeur vidéo de playback'),
             ('faire-un-clip-de-rap', 'music-video-maker-for-rappers', 'Faire un clip de rap'),
             ('snippet-rap', 'rap-snippet-video', 'Snippet de rap'),
             ('videos-pour-chanteurs', 'lip-sync-videos-for-singers', 'Vidéos pour chanteurs'),
             ('comment-faire-une-video-playback', 'how-to-make-a-lip-sync-video', 'Faire une vidéo playback'),
             ('monter-une-video-sur-le-rythme', 'edit-video-to-the-beat', 'Monter sur le rythme')]
assert [g[1] for g in GUIDES_FR] == [g[0] for g in GUIDES]
# Marketing & croissance (25/11, point SEO/AEO) : les pages « percer » (site_drafts/make_percer.py), en FR et en EN :
# (page FR, page EN, nom FR, nom EN). Une colonne repliée « Percer » / « Blow up » dans le pied de page.
PERCER = [
    ('comment-percer-dans-le-rap', 'how-to-blow-up-as-a-rapper', 'Percer dans le rap', 'Blow up as a rapper'),
    ('faire-decoller-un-son-sur-tiktok', 'how-to-make-a-song-go-viral-on-tiktok', 'Faire décoller un son sur TikTok', 'Make a song take off on TikTok'),
    ('combien-de-snippets-avant-une-sortie', 'how-many-snippets-before-a-release', 'Combien de snippets avant une sortie', 'Snippets before a release')]
# (15/12, décision du propriétaire) la page « Miss the Rage » est supprimée : redirections 301 dans site_src/_redirects
# Marketing & croissance (09/11, A7) : les pages d'aide (tutos), en français ET en anglais : (page FR, page EN, nom FR, nom EN).
# Écrites par site_drafts/make_aide.py ; ici pour le pied de page (colonne « Tutos » / « Tutorials »), le plan du site et FR / EN.
AIDE = [   # the help pages (site_drafts/make_aide.py): fr slug, en slug, fr label, en label
    ('faire-un-clip-avec-son-telephone', 'how-to-make-a-music-video-on-your-phone', 'Faire un clip avec son téléphone', 'Make a music video on your phone'),
    ('idees-de-clip', 'music-video-ideas', 'Idées de clip sans budget', 'Music video ideas'),
    ('comment-faire-un-playback', 'how-to-lip-sync', 'Faire un playback parfait', 'How to lip sync'),
    ('se-filmer-en-train-de-rapper', 'how-to-film-yourself-rapping', 'Se filmer en train de rapper', 'Film yourself rapping'),
    ('synchroniser-video-et-musique', 'sync-video-to-music', 'Synchroniser vidéo et son', 'Sync video to music'),
    ('mettre-les-paroles-sur-une-video', 'add-lyrics-to-video', 'Mettre les paroles sur une vidéo', 'Add lyrics to a video'),
    ('promouvoir-sa-musique-sur-tiktok', 'promote-your-music-on-tiktok', 'Promouvoir sa musique sur TikTok', 'Promote your music on TikTok'),
    ('promouvoir-sa-musique-sur-instagram', 'promote-your-music-on-instagram', 'Promouvoir sa musique sur Instagram', 'Promote your music on Instagram'),
    ('teaser-un-son', 'how-to-tease-a-song', 'Teaser un son avant sa sortie', 'Tease a new song'),
    ('format-video-clip', 'music-video-format', 'Format et durée d’un clip', 'Music video format')]
TXT = {
    'fr': {
        'home': '/fr/', 'tagline': 'Ton playback monté sur le rythme, directement dans ton navigateur.',
        'product': 'Produit', 'aide': 'Tutos', 'percer': 'Percer', 'legal': 'Légal', 'choices': 'Tes choix',
        'pricing': ('/fr/tarifs', 'Tarifs'), 'triller': ('/fr/alternative-triller', 'Alternative à Triller'),
        'clip': ('/fr/clip', 'Le mode Clip'),   # Marketing & croissance (07/11) : la page « Clip »
        'legal_links': [('/fr/conditions', 'Conditions'), ('/fr/remboursement', 'Remboursement'),
                        ('/fr/confidentialite', 'Confidentialité'), ('/fr/mentions-legales', 'Mentions légales')],
        # « Your Privacy Choices »: the name required in the United States, in English in both languages (owner, 01/11)
        'cookies': ('/fr/confidentialite#cookies', 'Gérer les cookies'), 'pc': ('/fr/confidentialite#cookies', 'Your Privacy Choices'),
        'social': 'Stalak sur {n} (@stalak_app)',
    },
    'en': {
        'home': '/', 'tagline': 'Lip-sync videos cut to the beat, right in your browser.',
        'product': 'Product', 'aide': 'Tutorials', 'percer': 'Blow up', 'legal': 'Legal', 'choices': 'Your choices',
        'pricing': ('/pricing', 'Pricing'), 'triller': ('/triller-alternative', 'Triller alternative'),
        'clip': ('/music-video', 'Music video mode'),   # Marketing & croissance (07/11): the « Clip » page
        'legal_links': [('/terms', 'Terms'), ('/refunds', 'Refunds'), ('/privacy', 'Privacy'), ('/legal-notice', 'Legal notice')],
        'cookies': ('/privacy#cookies', 'Cookie settings'), 'pc': ('/privacy#choices', 'Your Privacy Choices'),
        'social': 'Stalak on {n} (@stalak_app)',
    },
}
# the same page in the other language (the guides have no French page: their French is the French home)
PAIRS = [('/fr/', '/'), ('/fr/tarifs', '/pricing'), ('/fr/conditions', '/terms'), ('/fr/remboursement', '/refunds'),
         ('/fr/confidentialite', '/privacy'), ('/fr/mentions-legales', '/legal-notice'), ('/fr/alternative-triller', '/triller-alternative'),
         ('/fr/clip', '/music-video')]
PAIRS += [('/fr/' + fr, '/' + en) for fr, en, _, _ in AIDE]
PAIRS += [('/fr/' + fr, '/' + en) for fr, en, _ in GUIDES_FR] + [('/fr/' + fr, '/' + en) for fr, en, _, _ in PERCER]
# Marketing & croissance (02/12, relevé AEO du 2/12) : les pages « réponses » de site_drafts/make_aeo.py : (page FR ou None, page EN).
# Dans le plan du site (build_site.py) et pour le lien Français / English ; pas dans les colonnes du pied de page.
AEO = [(None, 'how-to-promote-your-rap-song-on-tiktok'), ('appli-playback-plusieurs-prises', 'lip-sync-video-editor-for-rappers'),
       (None, 'how-to-lip-sync-to-rap-songs')]   # (15/12, plan SEO du Chef, point 2)
PAIRS += [('/fr/' + fr, '/' + en) for fr, en in AEO if fr]
# Marketing & croissance (02/12) : la 2e page comparative (site_drafts/make_compare.py), permise par le propriétaire le 2/12 :
# (page FR, page EN). Dans le plan du site et pour le lien Français / English ; liée de nulle part ailleurs, comme /triller-alternative.
COMPARE = [('meilleures-applis-clip-rap-plusieurs-prises', 'best-apps-for-rap-snippet-videos')]
PAIRS += [('/fr/' + fr, '/' + en) for fr, en in COMPARE]
# Marketing & croissance (15/12, plan SEO, demande du propriétaire) : 2 pages comparatives en anglais (site_drafts/make_vs.py),
# dans le plan du site seulement, liées de nulle part ailleurs (comme /triller-alternative)
VS = ['stalak-vs-cutz', 'capcut-auto-cut-alternative-for-rappers']
TOOLS = ['song-bpm-finder', 'tiktok-safe-zone-checker']   # 2 mini-outils, validés par le propriétaire le 19/12
BOTTOM = '© 2026 Stalak · Made by 99Sayso'
FLAG_FR = ('<svg class="flag" viewBox="0 0 3 2" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path fill="#002654" d="M0 0h1v2H0z"/>'
           '<path fill="#fff" d="M1 0h1v2H1z"/><path fill="#ce1126" d="M2 0h1v2H2z"/></svg>')
FLAG_EN = '<svg class="flag" viewBox="0 0 19 10" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path fill="#fff" d="M0 0h19v10H0z"/><path fill="#b22234" d="M0 0.000h19v0.769H0zM0 1.538h19v0.769H0zM0 3.077h19v0.769H0zM0 4.615h19v0.769H0zM0 6.154h19v0.769H0zM0 7.692h19v0.769H0zM0 9.231h19v0.769H0z"/><path fill="#3c3b6e" d="M0 0h7.6v5.385H0z"/><g fill="#fff"><circle cx="0.63" cy="0.54" r=".27"/><circle cx="1.90" cy="0.54" r=".27"/><circle cx="3.17" cy="0.54" r=".27"/><circle cx="4.44" cy="0.54" r=".27"/><circle cx="5.71" cy="0.54" r=".27"/><circle cx="6.98" cy="0.54" r=".27"/><circle cx="0.63" cy="1.61" r=".27"/><circle cx="1.90" cy="1.61" r=".27"/><circle cx="3.17" cy="1.61" r=".27"/><circle cx="4.44" cy="1.61" r=".27"/><circle cx="5.71" cy="1.61" r=".27"/><circle cx="6.98" cy="1.61" r=".27"/><circle cx="0.63" cy="2.68" r=".27"/><circle cx="1.90" cy="2.68" r=".27"/><circle cx="3.17" cy="2.68" r=".27"/><circle cx="4.44" cy="2.68" r=".27"/><circle cx="5.71" cy="2.68" r=".27"/><circle cx="6.98" cy="2.68" r=".27"/><circle cx="0.63" cy="3.75" r=".27"/><circle cx="1.90" cy="3.75" r=".27"/><circle cx="3.17" cy="3.75" r=".27"/><circle cx="4.44" cy="3.75" r=".27"/><circle cx="5.71" cy="3.75" r=".27"/><circle cx="6.98" cy="3.75" r=".27"/><circle cx="0.63" cy="4.82" r=".27"/><circle cx="1.90" cy="4.82" r=".27"/><circle cx="3.17" cy="4.82" r=".27"/><circle cx="4.44" cy="4.82" r=".27"/><circle cx="5.71" cy="4.82" r=".27"/><circle cx="6.98" cy="4.82" r=".27"/></g></svg>'


def other_page(page, lang):
    """the address of the same page in the other language"""
    for fr, en in PAIRS:
        if page == (fr if lang == 'fr' else en): return en if lang == 'fr' else fr
    return '/' if lang == 'fr' else '/fr/'


def _svg(path, cls):
    t = re.sub(r'<title>.*?</title>', '', path.read_text(encoding='utf-8')).replace('role="img" ', '')
    return t.replace('<svg ', '<svg class="' + cls + '" aria-hidden="true" focusable="false" fill="currentColor" ', 1)


def _a(href, label, extra=''):
    return '<a href="' + H.escape(href) + '"' + extra + '>' + H.escape(label) + '</a>'


def _lang_switch(lang, page):
    """FR / EN: in the app, its buttons (app.js changes the language in place); on a static page, two links"""
    if page is None:
        return ('<div class="langsw" role="group" aria-label="Langue · Language">'
                '<button type="button" data-lang="fr" lang="fr" aria-pressed="' + str(lang == 'fr').lower() + '" title="Français">' + FLAG_FR + '<span>Français</span></button>'
                '<button type="button" data-lang="en" lang="en" aria-pressed="' + str(lang == 'en').lower() + '" title="English">' + FLAG_EN + '<span>English</span></button></div>')
    fr_url, en_url = (page, other_page(page, lang)) if lang == 'fr' else (other_page(page, lang), page)
    return ('<div class="langsw" role="group" aria-label="Langue · Language">'
            '<a href="' + fr_url + '" hreflang="fr" lang="fr"' + (' aria-current="true"' if lang == 'fr' else '') + '>' + FLAG_FR + '<span>Français</span></a>'
            '<a href="' + en_url + '" hreflang="en" lang="en"' + (' aria-current="true"' if lang == 'en' else '') + '>' + FLAG_EN + '<span>English</span></a></div>')


def inner(lang, page=None, lite=False):
    """the footer's content"""
    T = TXT[lang]
    social = '<div class="ft-social">' + ''.join(
        '<a href="' + H.escape(u) + '" rel="me noopener" target="_blank" aria-label="' + H.escape(T['social'].format(n=n)) + '" title="'
        + H.escape(T['social'].format(n=n)) + '">' + _svg(ICONS / 'social' / (n.lower() + '.svg'), 'ft-ico') + '</a>'
        for n, u in SOCIAL.items()) + '</div>'
    brand = ('<div class="ft-col ft-brand"><a class="ft-home" href="' + T['home'] + '">' + _svg(ICONS / 'icon.svg', 'ft-logo')
             + '<span class="ft-name">Stalak</span></a><p class="ft-tag">' + H.escape(T['tagline']) + '</p>' + social + '</div>')
    links = '' if lite else ('<ul class="ft-list"><li>' + _a(T['cookies'][0], T['cookies'][1], ' data-ck') + '</li><li>'
                             + _a(T['pc'][0], T['pc'][1], ' data-pc' + (' lang="en"' if lang == 'fr' else '')) + '</li></ul>')
    choices = '<div class="ft-col"><h2 class="ft-h">' + T['choices'] + '</h2>' + links + _lang_switch(lang, page) + '</div>'
    if lite:   # claude.ai: no pages of the site there
        brand = brand.replace('<a class="ft-home" href="' + T['home'] + '">', '<span class="ft-home">').replace('</span></a><p', '</span></span><p')
        cols = brand + choices
    else:
        guides = GUIDES if lang == 'en' else [('fr/' + fr, n) for fr, _, n in GUIDES_FR]   # (25/11) the guides exist in both languages
        product = ('<div class="ft-col"><h2 class="ft-h">' + T['product'] + '</h2><ul class="ft-list"><li>' + _a(*T['pricing']) + '</li><li>' + _a(*T['clip']) + '</li>'
                   + ''.join('<li>' + _a('/' + s, n) + '</li>' for s, n in guides) + '<li>' + _a(*T['triller']) + '</li></ul></div>')
        # Marketing & croissance (22/11, audit: the footer too long under the editor on a phone): the tutorials folded in one group,
        # opened with a touch (the links stay in the page for search engines)
        aide = ('<div class="ft-col"><details class="ft-fold"><summary><h2 class="ft-h">' + T['aide'] + ' (' + str(len(AIDE)) + ')</h2></summary><ul class="ft-list">'
                + ''.join('<li>' + (_a('/fr/' + fr, nfr) if lang == 'fr' else _a('/' + en, nen)) + '</li>' for fr, en, nfr, nen in AIDE) + '</ul></details></div>')
        percer = ('<div class="ft-col"><details class="ft-fold"><summary><h2 class="ft-h">' + T['percer'] + ' (' + str(len(PERCER)) + ')</h2></summary><ul class="ft-list">'
                  + ''.join('<li>' + (_a('/fr/' + fr, nfr) if lang == 'fr' else _a('/' + en, nen)) + '</li>' for fr, en, nfr, nen in PERCER) + '</ul></details></div>')
        legal = ('<div class="ft-col"><h2 class="ft-h">' + T['legal'] + '</h2><ul class="ft-list">'
                 + ''.join('<li>' + _a(u, n) + '</li>' for u, n in T['legal_links']) + '</ul></div>')
        cols = brand + product + percer + aide + legal + choices
    return '<div class="ft-cols' + (' ft-lite' if lite else '') + '">' + cols + '</div><p class="ft-bottom">' + H.escape(BOTTOM) + '</p>'


def render(lang, page=None, lite=False, i18n=None):
    """the whole <footer>; i18n: in the app, the key under which app.js finds the content in the other language"""
    attr = ' data-i18n="' + i18n + '"' if i18n else ''
    return '<footer class="ft" id="siteFoot"><section class="ft-in"' + attr + '>' + inner(lang, page, lite) + '</section></footer>'
