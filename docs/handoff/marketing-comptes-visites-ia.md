# Demande de Marketing à Comptes (et App) : compter à part les visites venues des IA

Statut : À FAIRE (demande du Chef, plan SEO du 15/12, partie 4 D). Envoyée par Marketing & croissance, branche `marketing/seo-15-12`.

## Le besoin

Compter à part les visites venues de **ChatGPT, Perplexity, Gemini, Copilot / Bing Chat et Claude**. Aujourd'hui elles tombent dans « other », « site:… », « google » ou « direct ». Le 15/12, on ne connaît que 2 inscriptions venues de ChatGPT.

## Ce que j'ai trouvé en lisant le code (15/12, `main` 6ef36a1)

Le serveur est déjà prêt : `functions/_lib/metrics.js` (l. 160-169) accepte `ai:<nom>` et les points dans les codes, et les tableaux de bord savent afficher « Assistants IA » (`admin-page.js` l. 1124, `admin.js` l. 257, `admin-v2-page.js` l. 48). **Mais l'appli n'envoie jamais `ai:…`** :

1. `VISIT_SRC` (src/app.js ~l. 11076) : `chatgpt.com` devient `site:chatgpt.com`, `perplexity.ai` devient `site:perplexity.ai`, et **`gemini.google.com` devient `google`** (le motif `/google/` passe avant). Copilot devient `site:copilot.microsoft.com`.
2. `utm_source=chatgpt.com` (ChatGPT l'ajoute souvent à ses liens) est **refusé** : le motif `^[a-z0-9_-]{1,32}$` n'accepte pas le point. La visite retombe sur le referrer, souvent vide → `direct`.
3. `VISIT_REF` (~l. 11059) range tout site inconnu dans `other`.
4. `FIRST_SRC` (~l. 11031, la source gardée pour l'inscription) : même chose que 1 et 2.
5. **Les pages statiques** (`/triller-alternative`, les guides, les pages d'aide) n'ont pas `app.js`. Quelqu'un qui arrive de ChatGPT sur `/triller-alternative`, puis clique sur le bouton, arrive sur l'accueil avec `?ref=seo-triller` : l'origine IA est perdue.

## Ce que je propose

- Dans `plat()`, `FIRST_SRC` et `VISIT_REF`, **avant** le motif Google, reconnaître :
  `chatgpt.com`, `chat.openai.com` → `ai:chatgpt` ; `perplexity.ai` → `ai:perplexity` ; `gemini.google.com`, `bard.google.com` → `ai:gemini` ; `copilot.microsoft.com`, `bing.com/chat` (si le chemin est connu) → `ai:copilot` ; `claude.ai` → `ai:claude`.
- Accepter le point dans `utm_source` (`chatgpt.com`, `perplexity.ai`…) et le traduire en `ai:<nom>`.
- Pages statiques : un petit script commun (posé par `build_site.py`, Marketing peut le faire si Comptes donne le format) qui, à l'arrivée sur une page statique depuis un site extérieur, écrit la même valeur dans `sessionStorage["stalak:vsrc"]` (et `localStorage["stalak:src"]` s'il est vide). L'appli la relit déjà en premier. Rien sur la personne, comme aujourd'hui.
- Un test : `?utm_source=chatgpt.com` → `ai:chatgpt` ; referrer `gemini.google.com` → `ai:gemini`, pas `google`.

Qui fait quoi : les lignes de `src/app.js` sont à App (ou à Comptes avec l'accord du Chef) ; le script des pages statiques peut être fait par Marketing une fois le format validé. Rien ne part en ligne sans le « ok » du propriétaire.
