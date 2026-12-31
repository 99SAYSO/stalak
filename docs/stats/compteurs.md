# Les compteurs du tableau de bord (où les lire dans la base)

> Tenu par 3. Comptes. Mis à jour le 7/11/2026 (rapport chiffres du 7/11, pistes 1, 2, 5 et 8).
> Tous ces compteurs sont des **totaux anonymes par jour** (table `daily_counts` : `day`, `name`, `n`), sauf mention contraire.
> Aucun n'est relié à une personne, un compte ou un numéro de visite.

## Visites
| Nom | Ce que c'est |
|---|---|
| table `visits` | une ligne par page ouverte et par jour (numéro au hasard, langue, pays, appareil, `?ref=`) ; 90 jours |
| `vs:<source>:<pays>` | **7/11** : une nouvelle visite, par provenance et pays (Cloudflare ; `XX` = inconnu) |
| `fs:visit:<source>` | **7/11** : la même visite, 1ʳᵉ étape de l'entonnoir par source |

`<source>` : `tiktok`, `ig` (Instagram), `yt` (YouTube), `google`, `discord`, `triller`, `x`, `reddit`, `facebook`, `bing`,
`ref:<code>` (un `?ref=` / `utm_source` qui n'est pas une plateforme connue), `site:<domaine>` (site d'origine), `direct`.
Calculée par la page (`src/app.js` `VISIT_SRC`) à partir de `?ref=`, puis `utm_source`, puis du site d'origine ; gardée
seulement le temps de l'onglet (`sessionStorage` « stalak:vsrc »). Un `?ref=` qui contient le nom d'une plateforme
(`seo-triller`, `ytshort`…) compte pour cette plateforme.

## La V2 (29/12, 21 h 52)
La caméra remplace l'accueil. Mêmes noms d'étapes que la V1 (`home_view`, `home_song`, `step_song`, `step_passage`, `step_take1`, `step_take3`, `step_lyrics`, `step_preview`, `step_export_*`), pour comparer. `visits.av` = `v9`, puis `v10` depuis les corrections du 30/12 (« v2.1 » dans le tableau de bord). La V1 et `/v1/` : `v8`.
| Nom | Ce que c'est |
|---|---|
| `home_song` | le bouton jaune « Filmer ma 1re prise » (dans la V1 : « Créer mon snippet ») |
| `take_cam_open` / `take_cam_denied` | la caméra s'est ouverte / a été refusée ou n'existe pas. **Après le son** depuis les corrections du 30/12, comme dans la V1 ; **avant le son** du 29/12, 21 h 52 jusque-là : ne pas comparer les deux périodes sur cette étape |
| `take_import` | des vidéos déjà filmées ont été choisies |
| `home_src_files` / `home_src_gallery` / `home_src_msg` | touché : « Mon fichier » (ou « Ouvrir Fichiers ») / « Une vidéo de ma galerie » / « Tu ne trouves pas ton son ? » (à partir de `v11` : « Choisir mon son » / « Mon son est dans une vidéo » / un onglet touché dans l'aide, qui s'ouvre seule quand on revient sans son) |
| `home_pick_none` | le choix d'un son ouvert, puis refermé sans rien prendre |
| `song_ko` | un son choisi que l'app n'a pas pu lire |
| `song_back` | la flèche (ou « retour ») touchée sur la page de la cassette, sans avoir mis de son (à partir de `v11`) |
| `song_later` | « Pas maintenant ? Garde le lien », dans l'aide du son (à partir de `v14`) ; les visites qui en reviennent ont la source `ref:later` |
| `take_gallery` / `take_pick_none` | « J'ai déjà filmé » touché / sa galerie refermée sans vidéo (à partir de `v18`) |
| `len_30` / `len_60` | 30 ou 60 secondes choisies avant de filmer (à partir de `v18`). À 60 s, l'app filme 2 prises au lieu de 3 : `step_take3` ne monte pas pour ces visites |
| `home_out` | Android, dans Instagram, Facebook, Messenger, TikTok… : le bouton jaune a proposé le vrai navigateur (dans ces applis une vidéo ne s'enregistre pas) |
| `home_in` | la même visite est arrivée dans le vrai navigateur. `home_in` / `home_out` = la part de ceux qui y arrivent |
| `take_back` | la flèche touchée pendant le tournage (ou « retour ») |
| `app_shown` / `app_go` / `app_ok` | la page « Mets Stalak sur ton téléphone » vue / le bouton « Ajouter Stalak » touché (Android) / Stalak installé (Android seulement, un iPhone ne le dit jamais) (à partir de `v11`) |
| `app_in` | une visite ouverte depuis l'icône de l'écran d'accueil du téléphone, iPhone compris (à partir de `v11`) |
| `nx_shown` / `nx_cut` / `nx_part` | la vidéo est récupérée (« C'est enregistré ! ») / « D'autres coupes » / « Un autre passage ». Mêmes noms que la V1 |

« Éditeur ouvert » dans le tableau de bord = au moins une prise (`step_take1`), par visite. Une personne qui n'a pas accepté les cookies et recharge la page compte pour deux visites : les taux par visite de la V2 sont donc un peu plus bas que les taux par personne.
**Toujours comparer le même public** : le 30/12 au matin, Instagram faisait 47 % des visites de la V2 et 5 % de celles de la V1 (8 au 29/12), et ces visiteurs vont beaucoup moins loin que ceux qui viennent en direct.

## Robots (23/12)
| Nom | Ce que c'est |
|---|---|
| `vs_bot` | une page ouverte par un robot : elle n'est **ni une visite, ni une étape** (rien dans `visits`, `vs:`, `ev_`, `st:`) |
| `vs_bot:ua` / `:wd` / `:net` | pourquoi : le navigateur dit qu'il est un robot ; la page est pilotée par un programme (`navigator.webdriver`) ; la visite vient d'un grand hébergeur (Amazon, Google Cloud, Azure, DigitalOcean, Hetzner, Alibaba, Tencent) |

Règle dans `functions/_lib/metrics.js` (`botOf`). Jamais écartés : le relais privé d'iCloud, le VPN de Google, un compte connecté
derrière un hébergeur, un navigateur sans nom. **À partir du 23/12 les visites baissent donc un peu : ce sont les robots qui partent.**

## L'aperçu du montage (23/12)
Une fois par visite, par appareil : `st:<nom>:<ios|android|desktop>` ; le détail dans `ev_<nom>_<détail>`. Affiché sous « Du son au wow ».
| Nom | Ce que c'est |
|---|---|
| `preview_play` (`auto`, `tap`) | 2 secondes du montage **vraiment lues avec le son** (tout seul, ou touché). `step_preview`, lui, compte l'écran ouvert |
| `preview_full` | montage lu jusqu'au bout |
| `preview_blocked` | le téléphone a bloqué le son : bouton « Écouter » affiché |
| `preview_black` (`hole`, `pic`, `dark`) | image noire pendant 1 s : aucune prise à ce moment, vidéo illisible, vidéo très sombre |
| `take_doubt` (`sound`, `none`, `pic`, `far`) | vidéo importée douteuse : pas le bon son, sans son, illisible, autre moment du son |
| `take_doubt_swap`, `take_doubt_keep` | « Choisir une autre vidéo » touché, ou vidéo gardée quand même |
| `seg_moved` | passage déplacé tout seul là où sont les vidéos |
| `export_black_ask`, `export_black_go` | export prévenu d'une partie noire, exporté quand même |

## Entonnoir
| Nom | Ce que c'est |
|---|---|
| `ev_export_start`, `ev_export_ok`, `ev_export_fail`, `ev_export_fail_<raison>` | exports lancés, réussis, ratés (raison) |
| `ev_pro_offer` | offre Pro vue après la 1ʳᵉ vidéo |
| `ev_plans_open`, `ev_plans_why_<raison>` | page des formules ouverte, et pourquoi : une fonction Pro (`filters`, `clip`, `fx`, `text`, `lyrics`, `pack`, `cloud`, `human`, `wm`) ou, **13/11**, d'où vient la personne sans fonction précise : `menu` (menu du compte ou bouton Pro en haut), `account` (page Mon compte), `pricing` (page Tarifs, « Choose Pro »), `link` (lien `#pro`) ; `other` = le reste (retour en arrière…) |
| `ev_clip_ask_pro` / `_reel` / `_none` | **7/11** : réponse à la question « Clip sans Pro » (Pro / TikTok-Reels / Annuler). `ev_plans_why_clip` ne compte que ceux qui ont choisi « Pro » ici : c'est pourquoi il est tombé à 0 après le 7/11 |
| `trial_upgraded` | **30/12**, passé à Creator Plus pendant la semaine à 1 € (`weekup.js`) : Creator Plus payé au prix normal, la semaine arrêtée tout de suite chez Paddle, Pro jamais prélevé. Compté une fois par semaine arrêtée. Dans les taux du tableau de bord, une semaine finie comme ça compte comme payée |
| `trial_start`, `trial_paid`, `trial_canceled`, `trial_failed`, `trial_refused`, `trial_cancel_link` | **23/11**, essai gratuit de 7 jours de Pro (`trial.js`) : essai commencé, devenu payant, annulé pendant l'essai, 1er prélèvement raté, essai refusé (le compte y avait déjà eu droit), annulé depuis le lien de l'e-mail. Le tableau de bord compte à partir des abonnements (colonnes `trial_*`) |
| `ev_consent_yes`, `ev_consent_no` | **23/11** : réponse au bandeau cookies (Accepter / Refuser), rien d'autre |
| `tt_conv_ok`, `tt_conv_fail` | **23/11** : achats envoyés à l'API de conversion TikTok (avec accord), ou refusés par TikTok |
| `offer1_refunded` | **23/11** : offre à 1 € prise sans droit (déjà eu un essai) : arrêtée et remboursée |
| `ev_clip_open` | **13/11** : le mode Clip choisi (une fois par page) ; envoyé par l'app à partir de la branche App qui l'ajoute |
| `ev_checkout_open` | fenêtre de paiement Paddle ouverte |
| `ev_checkout_done` | **7/11** : la fenêtre a fini par un achat (vu par la page) |
| `ev_checkout_close_start` / `_details` / `_payment` | **7/11** : fenêtre fermée **sans acheter** : tout de suite / après l'e-mail (et le pays) / en payant (carte remplie ou paiement essayé) |
| `fs:<étape>:<source>` | **7/11** : `export_ok`, `plans_open`, `checkout_open`, `checkout_done` par provenance |
| `ev_pro_link_home` | **23/12** : lien partagé qui contenait `#pro` (la page des formules), ouvert depuis l'extérieur sans être connecté : la personne arrive sur l'accueil. Avant, il comptait dans `ev_plans_open` (6 à 16 par jour depuis Instagram du 20 au 22/12) : cette ligne baisse donc sans que ce soit une perte |
| `ev_nx_shown`, `ev_nx_cut`, `ev_nx_part`, `ev_nx_later` | **23/12** : fenêtre « On en fait un deuxième ? » après l'enregistrement : vue, « D'autres coupes », « Un autre passage », « Plus tard ». Elle remplace la fenêtre à 1 € (`of1_shown_pop`, `of1_go_pop`, qui restent donc à 0) |
| `ev_paid_proj_auto` | **23/12** : vidéo refaite toute seule sans le filigrane juste après le paiement |
| `paid_first` | 1ᵉʳ paiement (vu par le serveur, webhook Paddle) |
| `ios_<étape>` | la même étape sur iPhone / iPad |
| `ev_ad_*` | anciens évènements pub (plus affichés depuis le 6/11) |

À savoir : `fs:checkout_done` vient de la page (un bloqueur peut l'empêcher) ; le vrai nombre d'achats reste `paid_first`.

## Autres
| Nom | Ce que c'est |
|---|---|
| `src_eu:<source>` | provenance des comptes créés en Europe, anonyme (branche `compte/provenance-ue`, en attente) |
| table `hourly_counts` | exports par heure (UTC) ; 90 jours |
| table `video_counts` | vidéos par numéro de visite et par jour (« vidéos par personne ») ; 90 jours |
| table `email_optins` | **7/11** : e-mails donnés librement à la fin d'une vidéo, avec accord ; pas un compteur (voir BACKEND 15.7) |
| `code_mail`, `help_q`, `err_5xx`, `alert` | e-mails de code, questions à l'assistant, erreurs serveur, alertes |

## Lire les chiffres (console D1, lecture seule)
```sql
-- visites par source sur 7 jours
SELECT substr(name, 10) AS source, SUM(n) FROM daily_counts WHERE name LIKE 'fs:visit:%' AND day >= date('now', '-6 days') GROUP BY 1 ORDER BY 2 DESC;
-- fenêtre de paiement fermée sans acheter, par étape
SELECT name, SUM(n) FROM daily_counts WHERE name LIKE 'ev_checkout_close_%' AND day >= date('now', '-6 days') GROUP BY 1;
-- e-mails confirmés
SELECT COUNT(*) FROM email_optins WHERE confirmed_at IS NOT NULL;
```


## GA4 (23/11, après « Accepter » seulement)
Les mêmes étapes partent aussi dans Google Analytics 4 quand la personne a accepté les cookies (`src/consent.js`). Correspondance : `ev_export_start` → `export_lance`, `ev_export_ok` → `export_ok`, `ev_plans_open` → `paywall_vu` (paramètre `endroit` = la raison), `ev_checkout_open` → `checkout_ouvert`, `ev_clip_open` → `clip_ouvert`, achat vu par la page → `achat` (`formule`, `periode`, `offre`, `value`, `currency`), page d'accueil → `accueil_vue`. L'app envoie elle-même `onboarding_etape_N` et `montage_lance` (`StalakConsent.track`). Les compteurs anonymes ci-dessus restent : eux comptent tout le monde, sans cookie.

## Étiquettes `?ref=` des pages du site (20/12/2026, Marketing)

Une étiquette par page, pour savoir quelle page apporte les visites, les exports et les paiements
(compteurs `vs:ref:<étiquette>:<pays>` et `fs:<étape>:ref:<étiquette>`). Avant le 20/12, les 10 pages d'aide et les 6 guides
envoyaient tous `?ref=seo`. La liste vient de `site_drafts/refs.py` (utilisée par `make_aide.py` et `make_pages.py`).
Le serveur accepte ces valeurs sans liste à tenir (`functions/_lib/metrics.js` : `ref:[a-z0-9._-]{1,40}`).

| Page (anglais) | Étiquette | Page française |
|---|---|---|
| `/how-to-make-a-music-video-on-your-phone` | `seo-mv-phone` | `seo-mv-phone-fr` |
| `/music-video-ideas` | `seo-mv-ideas` | `seo-mv-ideas-fr` |
| `/how-to-lip-sync` | `seo-lipsync` | `seo-lipsync-fr` |
| `/how-to-film-yourself-rapping` | `seo-film-rapping` | `seo-film-rapping-fr` |
| `/sync-video-to-music` | `seo-sync-music` | `seo-sync-music-fr` |
| `/add-lyrics-to-video` | `seo-add-lyrics` | `seo-add-lyrics-fr` |
| `/promote-your-music-on-tiktok` | `seo-promo-tk` | `seo-promo-tk-fr` |
| `/promote-your-music-on-instagram` | `seo-promo-insta` | `seo-promo-insta-fr` |
| `/how-to-tease-a-song` | `seo-tease` | `seo-tease-fr` |
| `/music-video-format` | `seo-mv-format` | `seo-mv-format-fr` |
| `/lip-sync-video-editor` | `seo-lipsync-editor` | `seo-lipsync-editor-fr` |
| `/music-video-maker-for-rappers` | `seo-mvmaker` | `seo-mvmaker-fr` |
| `/rap-snippet-video` | `seo-snippet` | `seo-snippet-fr` |
| `/lip-sync-videos-for-singers` | `seo-singers` | `seo-singers-fr` |
| `/how-to-make-a-lip-sync-video` | `seo-make-lipsync` | `seo-make-lipsync-fr` |
| `/edit-video-to-the-beat` | `seo-beat-edit` | `seo-beat-edit-fr` |

Étiquettes qui ne changent pas : `seo-triller` (`/triller-alternative` et `/fr/alternative-triller`), `seo-compare`
(page comparative), `seo-percer` (les 3 pages « Percer »), `seo-vs-cutz`, `seo-vs-capcut`, `seo-lipsync-rap`,
`seo-aeo-lipsync`, `seo-aeo-promote`, `tool-bpm`, `tool-safezone`.

⚠️ `seo-triller` contient « triller » : `src/app.js` (`plat()`) le compte comme la plateforme **`triller`**, pas comme
`ref:seo-triller` (voir plus haut). Les visites de la page Triller sont donc dans la source `triller`. Les nouvelles
étiquettes évitent ces mots (tiktok, instagram, youtu, google, discord, triller, twitter, reddit, facebook, bing).
