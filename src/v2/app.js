/* Stalak V2 (29/12/2026, « ca sera la v2 »): the camera is the home screen. Its look is the mock-up the owner approved (site_src/maquette/).
   This page listens to the song, films, places the takes, cuts on the beat and shows the edit (engine.js, montage.js, lecteur.js…). What comes after is the app's own,
   loaded behind it (chargeur.js, porte.js): the export, the filters, the lyrics, the watermark, the account, the payment, TikTok. D: the door to it, null until it is there */
(() => { 'use strict';
const V2 = window.V2, CFG = window.STALAK_V2, RT = V2.root, host = V2.host, $ = (q, r) => (r || RT).querySelector(q), $$ = (q, r) => [...(r || RT).querySelectorAll(q)];
const app = $('#app'), dock = $('#dock'), ex = $('#ex'), cam = $('#cam'), pv = $('#pv'), rec = $('#rec');
const E = window.Engine, RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms)), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const QS = new URLSearchParams(location.search), TEST = /^(localhost|127\.0\.0\.1|\[::1\])$|^[\w-]+\.stalak-site\.pages\.dev$/.test(location.hostname);   // TEST: ?m=demo and ?s=<screen> work, never on stalak.app
const EX = '/demo/example/', abs = u => new URL(u, document.baseURI).href;
// The test address sends a video whole or not at all (no partial downloads): read straight from it, a video cannot jump, and Safari may refuse to start it.
// So every example video is downloaded first and played from memory.
const mem = {}, whole = u => mem[u] || (mem[u] = fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer(); }).then(b => URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))).catch(() => { delete mem[u]; return u; }));
const takeUrl = i => EX + 'take' + i + '.mp4';

/* ================= words ================= */
const T = {
fr: {
  home: ['Filme-toi sur ton son.', 'On te fait le montage.', ''], ask: ['Touche « Autoriser »', '', 'Tes vidéos restent sur ton téléphone.'],
  live: ['Choisis ton son,', 'et filme.', ''], ready: ['Ton son passe {x} fois.', 'Rappe dessus.', ''], ready2: ['Prise {n}.', 'Rappe-la en entier.', ''],
  foot: '4,7/5 · Gratuit · Sans inscription', footReady: 'Un seul appui : {x} prises à la suite', footLive: 'Tes vidéos restent sur ton téléphone', footBetween: 'Ça repart tout seul', footPause: 'Touche le bouton rouge quand tu es prêt', footRec: 'Ça s’arrête tout seul', footR2: 'Un seul appui : encore 2 prises', footR3: 'Un seul appui : la dernière prise',
  take: 'Prise {n} sur {x}', left: '{s} s', ready0: 'Dans {s} s',
  film: 'Filmer', filmN: 'Prise {n}', now: 'Prise {n}', stop: 'Arrêter',
  gallery: 'J’ai déjà\nfilmé', how: 'Comment\nça marche', go: 'Filmer ma 1re prise', have: 'J’ai déjà filmé', howS: 'Comment ça marche', youF: 'Tu filmes', song: 'Mon son', redo: 'Refaire', pause: 'Pause',
  res: 'Ton snippet', resN: 'Voir avec {n}',
  tCam: 'La caméra s’est coupée. Appuie pour refaire cette prise.', tSnd: 'Le son s’est coupé. Appuie pour refaire cette prise.', tip2: 'Bien ! Prise 2 : viens plus près.', tip3: 'La dernière : tourne\u2060-\u2060toi, change de décor.', tipR: 'On refait la prise {n}. Prêt ?', tShort: 'C’était trop court. On la refait ?', tPick: 'Prends 2 ou 3 vidéos où tu rappes ce son, ou touche Filmer.', tipW: 'C’est dans la boîte ! Je monte ton snippet.', tipB: 'Touche une prise pour la refaire.', see: 'Voir mon snippet', all: 'Refaire les {x} prises', aTake: 'Refaire la prise {n}', filmT: 'Filmer la prise {n}',
  hwT: 'Comment ça marche', hw1: 'Choisis ton son', hw1s: 'Un fichier, ou le son d’une vidéo.', hw2: 'Rappe-le 3 fois', hw2s: 'Il passe, tu rappes face à la caméra. Change d’endroit à chaque fois.', hw3: 'On fait le montage', hw3s: 'Les coupes tombent pile sur le beat. Tu n’as plus qu’à poster.', hwGo: 'C’est parti',
  k7T: 'Mets ton son dedans.', k7C: 'Change de son.', k7D: 'À ton tour.', k7L: 'TON SON', k7G: 'Choisir mon son', k7V: 'Mon son est dans une vidéo', k7Vs: 'BandLab, galerie, enregistrement d’écran', sg4: 'Tu ne trouves pas ton son ?', sfP: 'Ton son doit d’abord aller dans Fichiers.', sfGo: 'Ouvrir Fichiers',
  sfwa: ['Dans la conversation, appuie longtemps sur ton son.', 'Touche « Partager », puis « Enregistrer dans Fichiers ».', 'Reviens ici et touche « Ouvrir Fichiers » : ton son est dans « Récents ».'],
  sfwa2: ['Dans la conversation, touche ton son pour le télécharger.', 'Reviens ici et touche « Ouvrir mes fichiers » : cherche-le dans « Audio » ou « Téléchargements ».'],
  sfbl: ['Dans BandLab, ouvre ton son dans ta bibliothèque.', 'Touche la flèche, « Télécharger », puis choisis la vidéo.', 'Reviens ici et touche « Ouvrir mes vidéos ».'],
  sfre: ['Lance l’enregistrement d’écran de ton téléphone.', 'Joue ton son dans l’appli, puis arrête l’enregistrement.', 'Reviens ici et touche « Ouvrir mes vidéos ».'], sfPv: 'Une vidéo suffit : on prend juste le son.', sfGv: 'Ouvrir mes vidéos', sfRe: 'Autre appli', ltGo: 'Pas maintenant ? Garde le lien', ltOk: 'Lien copié. Colle-le dans tes notes.',
  sfad: ['Accepte le son reçu par AirDrop : il va dans « Téléchargements », dans Fichiers.', 'Reviens ici et touche « Ouvrir Fichiers ».'],
  sfP2: 'Il doit d’abord être dans ton téléphone.', sfGo2: 'Ouvrir mes fichiers',
  wBeat: 'Je trouve le beat…', wTakes: 'Je cale tes prises sur le son…', wTake: 'Vidéo {i} sur {n} : je la cale sur ton son…', wTake1: 'Je cale ta vidéo sur ton son…',
  svPl0: '{y}\u00a0par\u00a0an,\u00a0ou\u00a0{m}\u00a0par\u00a0mois. Annulable\u00a0à\u00a0tout\u00a0moment.',
  wdT: 'Paroles', wd1: 'Paroles automatiques', wd1s: 'Stalak écoute et les écrit pour toi', wd2: 'Je les écris', wd2s: 'Gratuit', wd0: 'Sans paroles', wdH: 'Colle tes paroles', wdP: 'Celles de ce passage, une phrase par ligne.', wdGo: 'Les poser sur la vidéo', wdBusy: 'J’écoute ta voix…', wdE: 'Tes paroles', wdEp: 'Corrige un mot, avance ou retarde une phrase.', wdN: 'En coller d’autres', wdK: 'C’est bon', aEarly: 'Plus tôt', aLate: 'Plus tard',
  tWdOk: 'Tes paroles sont posées', tWdEven: 'Je n’entends pas bien ta voix : je les ai réparties. Décale-les si besoin.', tWdNo: 'Je n’ai pas réussi à les écrire. Colle-les, je les pose sur ta voix.',
  lkT: 'Filtre', fxT: 'Effets', fxP: 'Touche un effet pour le poser. Sur la frise, glisse‑le ou tire son bord pour l’allonger.', fx1: 'Clignote', fx2: 'Rejoue', fx3: '1, 2, 3', fx4: 'Ralenti', tFxFace: 'Pour cet effet, il faut voir ton visage en entier.', tFxNo: 'Pas la place pour cet effet avec ces coupes. Essaie de remixer.', fmT: 'Format',
  nvT: 'Je n’arrive pas à lire cette vidéo', nvTn: 'Je n’arrive pas à lire ces vidéos', nvopen: '« {n} » ne s’ouvre pas. Si elle est dans iCloud, télécharge-la d’abord.', nvpic: '« {n} » : ses images ne se lisent pas ici. Enregistre-la en MP4 et réessaie.', nvshort: '« {n} » dure moins d’une seconde.', nvGo: 'Choisir une autre vidéo', nvFilm: 'Me filmer maintenant',
  aVid: 'cette vidéo', oneT: 'Il m’en faut au moins une autre', oneP: 'Ta 1re vidéo est prête. Avec 2 ou 3 vidéos, le montage peut changer de plan sur le beat.',
  tBad: '{x} vidéos laissées de côté : je n’arrive pas à les lire.', tOdd: 'Je ne reconnais pas ton son dans « {n} » : tes lèvres n’y seront pas calées.', tMute: '« {n} » n’a pas de son : tes lèvres n’y seront pas calées.', tOdds: 'Je ne reconnais pas ton son dans {x} vidéos : tes lèvres n’y seront pas calées.', tFar: '« {n} » montre un autre moment du son : elle n’est pas dans ce montage.', tMax: '5 vidéos maximum : j’ai pris les premières.', tMoved: 'J’ai pris le moment du son où l’on te voit.',
  dnT: 'La caméra est bloquée', dnP: 'Pas grave : ton snippet marche aussi avec des vidéos déjà filmées.', dnGo: 'Choisir mes vidéos', dnRe: 'Réessayer la caméra', dnHow: 'Pour la rallumer : réglages du site dans ton navigateur, puis Caméra et Micro sur « Autoriser ».',
  inT: 'Filme dans ton navigateur', in1: 'Touche ••• en haut à droite', in2: 'Choisis « Ouvrir dans le navigateur »',
  ouT: 'Ouvre Stalak dans ton navigateur', ouP: '{n} ne laisse pas enregistrer une vidéo. Ton navigateur, si.', ouGo: 'Ouvrir mon navigateur', ouNo: 'Continuer ici quand même', ouA: 'Cette appli', tOut: 'J’ouvre ton navigateur…', tStuck: '{n} bloque l’enregistrement. Ouvre stalak.app dans ton navigateur.',
  bdT: 'Je coupe sur ton beat', flip: 'Retourner', tRemix: 'Remixer', tWords: 'Paroles', tLook: 'Filtres', n_chaleur: 'Chaleur', n_code: 'Code', n_nuit: 'Nuit', n_clones: 'Clones', n_eclat: 'Éclats', n_glace: 'Glace', n_feu: 'Feu', n_vide: 'Rouge', n_reperage: 'Repérage', n_fantome: 'Fantôme', n_paillettes: 'Paillettes', n_etoiles: 'Étoiles', n_negatif: 'Négatif', n_relief: 'Depth map', n_billets: 'Billets', n_entrees: '1 par 1', n_cale: 'Visage calé', n_panneaux: 'Panneaux', n_miroir: 'Miroir', n_papier: 'Papier', n_tele: 'Vieille télé', n_saccade: 'Saccade', n_coule: 'Coule', n_flash: 'Flash relief', n_bave: 'Bave', n_cadre: 'Mains', tFxHand: 'Pour cet effet, il faut voir tes deux mains dans une vidéo.', tFxClean: 'Pour cet effet, il ne faut rien devant toi (volant, table…).', tFxLoad: 'Je prépare l’effet, une seule fois…', tFxKo: 'Cet effet n’a pas pu se charger. Réessaie.', tFxOut: '{n} laisse sa place : c’est plein.', n_clin: 'Clignotement', n_replay: 'Replay', n_pile: 'Plan répété', n_glisse: 'Ralenti', n_lent: 'Ralenti', tFx: 'Effets', tFormat: 'Format', tCuts: 'Coupes', pace: { pose: 'Posées', normal: 'Normales', nerveux: 'Nerveuses' },
  save: 'Enregistrer ma vidéo', saveO: 'Enregistrer',
  mkT: 'Ta vidéo se prépare', mkP: 'Reste sur cette page, ça va vite.', mkX: 'Annuler', mkS: 'J’arrête…', doT: 'Ta vidéo est prête', ofT: 'Poste-la', ofTb: 'sans filigrane', ofA: 'Gratuit', ofP: '7 jours de Pro compris', ofP0: 'dès {e} par mois', ofS: 'Enregistrer gratuitement', ofSs: 'avec le filigrane', ofSsfx: 'avec le filigrane, sans les effets', ofSslk: 'avec le filigrane, sans le filtre', ofSsal: 'avec le filigrane, sans effet ni filtre',
  pyL: 'Payer au mois ou à l’année', pyP: 'Choisir la formule', pyX: 'Fermer', pyM: 'Mensuel', pyY: 'Annuel', pyBest: 'Le plus choisi', pyCr: 'Packs de 5 à 30 vidéos · tout Pro', pyPr: 'Sans filigrane · filtres · effets', pyPm: '{p}/mois', py12: '12 mois • {p}', pyBm: 'facturé au mois',
  pyFy: '{p}\u00a0par\u00a0an. Annulable\u00a0à\u00a0tout\u00a0moment\u00a0en\u00a0ligne.', pyFm: '{p}\u00a0par\u00a0mois. Annulable\u00a0à\u00a0tout\u00a0moment\u00a0en\u00a0ligne.', pyGoP: 'Prendre Pro', pyGoC: 'Prendre Creator Plus', pyNo: 'Garder la version gratuite', pyAll: 'Voir toutes les formules', peGo: 'Ouverture du paiement…', peOk: 'Paiement reçu, un instant…',
  // the paywall: the films, then the title that goes with each, then the ones of what was touched
  pf: { wm: 'Sans filigrane', fx: 'Effets', ly: 'Paroles', lk: 'Filtres', pk: '5 à 30 vidéos', cl: 'Sauvegarde', bg: 'Tes badges' },
  pw: { wm: 'Poste-la *sans filigrane*', fx: 'Des effets *sur le beat*', ly: 'Tes paroles *automatiques*', lk: 'Change *d’ambiance*', pk: 'Poste *tout le mois*', cl: 'Retrouve *tes projets*', bg: 'Choisis *ton badge*', pro: 'Fais décoller *ton son*', ofx: 'Garde *tes effets*', olook: 'Garde *ce filtre*', owords: 'Tes paroles *mot par mot*' },
  ofE: 'et', ofEb: 'avec les effets', edGo: 'La version Pro pour {p}', edGo0: 'Avoir la version Pro', okT: 'C’est enregistré !', okP: 'Ton snippet est sur ton téléphone. Poste-le.', okPd: 'Ton snippet est dans tes téléchargements. Poste-le.', okS: 'Partager', nxT: 'On en fait un deuxième ?', nxP: 'Ton son est déjà là. Choisis la suite.', nx1: 'D’autres coupes', nx2: 'Un autre passage', nx3: '5 à 30 vidéos d’un coup', okE: 'Voir mes snippets', tryT: 'Tu essaies les effets Pro', tryL: 'Tu essaies un filtre Pro', tryG: 'Garder pour {p}', tryG0: 'Passer Pro',
  aNw: 'Retirer le filigrane', aEdit: 'Retour au montage',
  apT: 'Mets Stalak sur ton téléphone', apP: 'Il s’ouvre en un appui, comme une appli.', apL: 'Plus tard', apGo: 'Ajouter Stalak', apD: 'C’est fait !', apDp: 'Stalak est avec tes applis.', apI: 'Ouvre d’abord Stalak dans ton navigateur', apIp: 'Ensuite, reviens ici : « Mon compte ».', apN: 'Tes snippets déjà faits restent dans ton navigateur.',
  apS: 'Partager', apH: 'Sur l’écran d’accueil', apHa: 'Ajouter à l’écran d’accueil', apA: 'Ajouter', apO: 'Ouvrir dans le navigateur',
  ap: { i27: [['lines', 'Touche les trois traits', 'en bas, à gauche de l’adresse'], ['share', 'Touche « Partager »', 'puis « Afficher plus »'], ['add', 'Touche « Sur l’écran d’accueil »'], ['', 'Touche « Ajouter »']], i26: [['dots', 'Touche les trois points', 'en bas, à droite de l’adresse'], ['share', 'Touche « Partager »', 'puis « Afficher plus »'], ['add', 'Touche « Sur l’écran d’accueil »'], ['', 'Touche « Ajouter »']],
    i18: [['share', 'Touche « Partager »', 'en bas de l’écran, au milieu'], ['add', 'Touche « Sur l’écran d’accueil »', 'descends un peu dans la liste'], ['', 'Touche « Ajouter »']], pad: [['share', 'Touche « Partager »', 'en haut, à droite'], ['add', 'Touche « Sur l’écran d’accueil »', 'descends un peu dans la liste'], ['', 'Touche « Ajouter »']], cr: [['share', 'Touche « Partager »', 'à côté de l’adresse'], ['add', 'Touche « Sur l’écran d’accueil »', 'descends un peu dans la liste'], ['', 'Touche « Ajouter »']],
    and: [['more', 'Touche les trois points', 'en haut, à droite'], ['add', 'Touche « Ajouter à l’écran d’accueil »'], ['', 'Touche « Installer »']], in: [['dots', 'Touche les trois points', 'en haut, à droite'], ['go', 'Touche « Ouvrir dans le navigateur »']] },
  lbT: 'Mes snippets', lbA: 'Mon compte', lbC: 'Compte', lbGo: 'Filmer un nouveau snippet', lbGo1: 'Filmer mon 1er snippet', lbN: 'Nouveau', lbNx: '\nTon prochain\nsnippet', lbN1: '\nTon premier\nsnippet', lbTod: 'Aujourd’hui', lbYes: 'Hier', lbS: '{s} s', snE: 'Modifier le montage', acF: 'Ta formule', acP: 'Passer Pro', acPm: 'Gérer', acL: 'Me connecter', acLm: 'Mon compte Stalak', acX: 'Installer sur mon téléphone', acO: 'L’ancienne version', acOs: 'Coupes à la main, rythme au tap', acA: 'À propos de Stalak', acW: 'Nous écrire', acG: 'Langue', acGn: 'Français',
  tNet: 'Pas de connexion pour l’instant. Réessaie dans un moment.', xMem: 'Pas assez de mémoire ici pour une vidéo aussi longue. Choisis un passage plus court.', xHid: 'Tu as quitté Stalak pendant l’export. Relance-le et reste sur la page.', xOff: 'L’export n’a pas marché. Réessaie, et si ça recommence, écris-nous depuis « Mon compte ».',
  tKeepE: 'Ton montage est gardé dans «\u00a0Mes\u00a0snippets\u00a0»', tKeepN: 'Tes prises sont gardées', tKeep1: 'Ta prise est gardée',
  tPaid: 'C’est payé ! Je refais ta vidéo sans filigrane.', tSub: 'Tu es abonné : je refais ta vidéo sans filigrane.', bkT: 'Je retrouve ta vidéo…', bkQ: 'On reprend ton montage ?', bkP: '« {n} », avec tes {x} vidéos. Rien n’est perdu.', bkY: 'Reprendre', bkN: 'Non, je recommence', lbD: 'À finir', tPaid2: 'C’est payé ! Plus de filigrane, et les effets sont à toi.', tPaidN: 'C’est payé ! Je prépare tes vidéos.', tPaidW: 'Ton paiement est bien passé. Ton abonnement arrive d’ici quelques minutes, ne paie pas une deuxième fois.', tPost: 'Ouvre {n} et choisis ta vidéo : elle est dans tes téléchargements.', tPostS: 'ton application', tOpen: 'Je rouvre ton montage…', tGone: 'Ce montage n’est plus sur cet appareil.',
  tBdg: 'Badge', bgT: 'Ton badge', bgC: '{n} sur {t}', bg0: 'Aucun', bgN: 'Aucun badge : ta vidéo est à toi, sans rien dessus.', bgOn: '{n}, en haut à gauche de tes vidéos.', bgLk: '{n}, {r} : pas encore gagné.', bgHow: 'Un export sur trois fait tomber un badge.', bgR: 'Voir les chances', bgFr: 'Avec Pro, tu choisis ton badge, ou aucun, et tu gardes ceux que tu gagnes.', bgGo: 'Choisir mon badge', bgX: 'Fermer', bgNo: 'Ce badge n’arrive pas. Réessaie dans un moment.', drK: 'Badge gagné !', drF: 'Badge tombé !', drS: '{n}, {r}', drFs: '{n}, {r}. Garde-le avec Pro', bgA: 'Badge {n}, {r}', bgAl: 'pas encore gagné',
  paT: 'Filme une fois, poste tout le mois', paP: 'Le même passage, monté autrement à chaque fois.', pa5: 'une semaine', pa10: 'dix jours', pa30: 'un mois', paV: 'vidéos', paM: 'environ {m} min', paN: 'Pas maintenant', paC: 'Plusieurs vidéos d’un coup', paCs: '5, 10 ou 30 montages différents', pkL: 'Vidéo {i} sur {n}, encore {m} min environ. Reste sur cette page.', pkSo: 'Enregistrer {a} à {b}', pkSn: '{b} sur {n} enregistrées. Touche encore pour la suite.',
  wsT: 'Le style', wsW: 'Le texte', wsA: 'Apparition', wsline: 'Phrase', wsword: 'Mot par mot', wskara: 'Karaoké', wsC: 'Couleur', wsF: 'Écriture', wsS: 'mes paroles', wsX: 'la nuit danse', ofSswd: 'avec le filigrane, sans le mot par mot', ofSsmx: 'avec le filigrane, sans tes options Pro', tryW: 'Tu essaies les paroles Pro',
  clOk: 'Sauvegardé en ligne', clUp: 'Sauvegarde en ligne, {p}', clWait: 'La sauvegarde en ligne reprend bientôt', clNet: 'Hors ligne, la sauvegarde reprendra seule', clFull: 'Ton espace en ligne est plein', clGet: 'Je récupère ta vidéo… {p}', clOpen: 'Je récupère ton montage… {p}', clNo: 'Je n’arrive pas à la récupérer. Réessaie dans un moment.', clOld: 'Refaire le montage', clOldT: 'Tes prises et ton son sont là. Les coupes sont refaites.', clIn: 'En ligne', dlB: 'Supprimer cette vidéo', dlQ: 'Supprimer ?', dlOk: 'Vidéo supprimée', dlNo: 'Pas supprimée en ligne. Réessaie avec une connexion.',
  pkT: 'Tes {n} vidéos se préparent', pkD: 'Tes {n} vidéos sont prêtes', pkS: 'Toutes différentes, sur le même passage', pkP: 'Vidéo {i} sur {n}. Reste sur cette page.', pkMin: 'Il faut au moins deux vidéos de toi pour faire des montages différents.', pkA: 'Enregistrer les {n}', pkZ: 'Je les range dans un dossier…', pkOk: 'C’est bon, tes {n} vidéos sont sur ton téléphone', pkOkd: 'Tes {n} vidéos sont dans tes téléchargements, dans un dossier compressé.', frGo: 'Français',
  aDuo: 'Comparer la version gratuite et la version Pro', tProLook: 'Filtre Pro : à essayer ici, à exporter avec l’abonnement', tFxOn: 'Regarde, c’est là', tFxRoom: 'Plus de place : raccourcis ou enlève un effet.', tFxBig: 'Ton appareil n’a pas assez de mémoire pour cet effet.', tFxNext: 'Pas plus long ici : la place est prise.', tFxStay: 'Avec ces coupes, il n’a pas d’autre place.', fxB1: '1 temps', fxBn: '{n} temps', fxMv: '{n} : flèches pour déplacer, Maj et flèches pour la durée', wHint: 'Passage déjà choisi. Glisse pour changer.', wAll: 'Ton son dure {s} s : il est pris en entier', tLen: 'Ton son dure {s} s', tSong: 'Je n’arrive pas à lire ce fichier. Essaie un MP3.', tRemixed: 'Nouveau montage', tDemo: 'Mode exemple : ces prises sont celles de 99Sayso',
  aSound: 'Son de l’exemple', aRec: 'Filmer', aStop: 'J’ai fini cette prise', aHold: 'Attendre', aPlay: 'Lecture ou pause', aWin: 'Passage du son', aBack: 'Retour à la caméra', aRet: 'Retour', aSnip: 'Revoir {n}', aMenu: 'Mes snippets et mon compte', aClose: 'Fermer',
  words: ['tes', 'paroles', 'sur', 'le beat']
},
en: {
  home: ['Rap your song on camera.', 'We do the edit.', ''], ask: ['Tap “Allow”', '', 'Your videos stay on your phone.'],
  live: ['Pick your song,', 'then film.', ''], ready: ['Song plays {x} times.', 'Rap along.', ''], ready2: ['Take {n}.', 'Rap it all the way.', ''],
  foot: '4.7/5 · Free · No signup', footReady: 'One tap: {x} takes in a row', footLive: 'Your videos stay on your phone', footBetween: 'It starts again by itself', footPause: 'Tap the red button when you’re ready', footRec: 'It stops by itself', footR2: 'One tap: 2 more takes', footR3: 'One tap: the last take',
  take: 'Take {n} of {x}', left: '{s}s', ready0: 'In {s}s',
  film: 'Film', filmN: 'Take {n}', now: 'Take {n}', stop: 'Stop',
  gallery: 'I already\nfilmed', how: 'How it\nworks', go: 'Film my first take', have: 'I already filmed', howS: 'How it works', youF: 'You film', song: 'My song', redo: 'Redo', pause: 'Pause',
  res: 'Your snippet', resN: 'See with {n}',
  tCam: 'The camera stopped. Tap to film this take again.', tSnd: 'The sound stopped. Tap to film this take again.', tip2: 'Nice! Take 2: come closer.', tip3: 'Last one: turn around, new background.', tipR: 'Let’s redo take {n}. Ready?', tShort: 'That was too short. Film it again?', tPick: 'Pick 2 or 3 videos of you rapping this song, or tap Film.', tipW: 'That’s a wrap! Editing your snippet.', tipB: 'Tap a take to film it again.', see: 'See my snippet', all: 'Film all {x} again', aTake: 'Film take {n} again', filmT: 'Film take {n}',
  hwT: 'How it works', hw1: 'Pick your song', hw1s: 'A file, or the sound of a video.', hw2: 'Rap it 3 times', hw2s: 'It plays, you rap to the camera. Switch spots each time.', hw3: 'We edit the video', hw3s: 'Every cut lands on the beat. All you do is post.', hwGo: 'Let’s go',
  k7T: 'Drop your song in.', k7C: 'Change your song.', k7D: 'Your turn.', k7L: 'YOUR SONG', k7G: 'Choose my song', k7V: 'My song is in a video', k7Vs: 'BandLab, camera roll, screen recording', sg4: 'Can’t find your song?', sfP: 'Your song first has to go to Files.', sfGo: 'Open Files',
  sfwa: ['In the chat, press and hold your song.', 'Tap “Share”, then “Save to Files”.', 'Come back here and tap “Open Files”: your song is in “Recents”.'],
  sfwa2: ['In the chat, tap your song to download it.', 'Come back here and tap “Open my files”: look in “Audio” or “Downloads”.'],
  sfbl: ['In BandLab, open your song in your Library.', 'Tap the arrow, “Download”, then “Download as Video”.', 'Come back here and tap “Open my videos”.'],
  sfre: ['Start your phone’s screen recording.', 'Play your song in the app, then stop recording.', 'Come back here and tap “Open my videos”.'], sfPv: 'A video is enough: we just take the sound.', sfGv: 'Open my videos', sfRe: 'Other app', ltGo: 'Not now? Keep the link', ltOk: 'Link copied. Paste it in your notes.',
  sfad: ['Accept the song sent by AirDrop: it goes to “Downloads”, in Files.', 'Come back here and tap “Open Files”.'],
  sfP2: 'It first has to be on your phone.', sfGo2: 'Open my files',
  wBeat: 'Finding the beat…', wTakes: 'Syncing your takes to the song…', wTake: 'Video {i} of {n}: syncing it to your song…', wTake1: 'Syncing your video to your song…',
  svPl0: '{y}\u00a0a\u00a0year,\u00a0or\u00a0{m}\u00a0a\u00a0month. Cancel\u00a0anytime.',
  wdT: 'Lyrics', wd1: 'Auto lyrics', wd1s: 'Stalak listens and writes them for you', wd2: 'I’ll type them', wd2s: 'Free', wd0: 'No lyrics', wdH: 'Paste your lyrics', wdP: 'The ones of this part, one line at a time.', wdGo: 'Put them on the video', wdBusy: 'Listening to your voice…', wdE: 'Your lyrics', wdEp: 'Fix a word, or move a line earlier or later.', wdN: 'Paste other ones', wdK: 'Done', aEarly: 'Earlier', aLate: 'Later',
  tWdOk: 'Your lyrics are on', tWdEven: 'I can’t hear your voice well: I spread them out. Move them if needed.', tWdNo: 'I couldn’t write them. Paste them and I’ll sync them to your voice.',
  lkT: 'Filter', fxT: 'Effects', fxP: 'Tap an effect to add it. On the strip, slide it or pull its edge to make it longer.', fx1: 'Blink', fx2: 'Replay', fx3: '1, 2, 3', fx4: 'Slow-mo', tFxFace: 'This one needs your whole face in the shot.', tFxNo: 'No room for this effect in this part. Try a remix.', fmT: 'Format',
  nvT: 'I can’t read this video', nvTn: 'I can’t read these videos', nvopen: '“{n}” won’t open. If it’s in iCloud, download it first.', nvpic: '“{n}”: its pictures can’t be read here. Save it as an MP4 and try again.', nvshort: '“{n}” is under a second long.', nvGo: 'Pick another video', nvFilm: 'Film myself now',
  aVid: 'this video', oneT: 'I need at least one more', oneP: 'Your 1st video is ready. With 2 or 3 videos, the edit can cut on the beat.',
  tBad: '{x} videos left out: I can’t read them.', tOdd: 'I can’t hear your song in “{n}”: your lips won’t be in sync there.', tMute: '“{n}” has no sound: your lips won’t be in sync there.', tOdds: 'I can’t hear your song in {x} videos: your lips won’t be in sync there.', tFar: '“{n}” shows another moment of the song: it isn’t in this edit.', tMax: '5 videos at most: I took the first ones.', tMoved: 'I picked the moment of the song where we see you.',
  dnT: 'Your camera is blocked', dnP: 'No problem: your snippet also works with videos you already filmed.', dnGo: 'Pick my videos', dnRe: 'Try the camera again', dnHow: 'To turn it back on: site settings in your browser, then Camera and Microphone on “Allow”.',
  inT: 'Film in your browser', in1: 'Tap ••• at the top right', in2: 'Choose “Open in browser”',
  ouT: 'Open Stalak in your browser', ouP: '{n} won’t let you save a video. Your browser will.', ouGo: 'Open my browser', ouNo: 'Stay here anyway', ouA: 'This app', tOut: 'Opening your browser…', tStuck: '{n} blocks saving. Open stalak.app in your browser.',
  bdT: 'Cutting on your beat', flip: 'Flip', tRemix: 'Remix', tWords: 'Lyrics', tLook: 'Filters', n_chaleur: 'Heat', n_code: 'Code', n_nuit: 'Night', n_clones: 'Clones', n_eclat: 'Burst', n_glace: 'Ice', n_feu: 'Fire', n_vide: 'Red', n_reperage: 'Tracking', n_fantome: 'Ghost', n_paillettes: 'Glitter', n_etoiles: 'Stars', n_negatif: 'Negative', n_relief: 'Depth map', n_billets: 'Cash rain', n_entrees: 'One by one', n_cale: 'Face lock', n_panneaux: 'Panels', n_miroir: 'Mirror', n_papier: 'Paper', n_tele: 'Old TV', n_saccade: 'Jerk', n_coule: 'Drip', n_flash: 'Depth flash', n_bave: 'Datamosh', n_cadre: 'Hands', tFxHand: 'This one needs both your hands in a video.', tFxClean: 'This one needs nothing in front of you (wheel, table…).', tFxLoad: 'Getting this effect ready, just once…', tFxKo: 'This effect could not load. Try again.', tFxOut: '{n} makes room: it’s full.', n_clin: 'Blink', n_replay: 'Replay', n_pile: 'Repeated shot', n_glisse: 'Slow motion', n_lent: 'Slow motion', tFx: 'Effects', tFormat: 'Format', tCuts: 'Cuts', pace: { pose: 'Chill', normal: 'Normal', nerveux: 'Fast' },
  save: 'Save my video', saveO: 'Save',
  mkT: 'Getting your video ready', mkP: 'Stay on this page, it’s quick.', mkX: 'Cancel', mkS: 'Stopping…', doT: 'Your video is ready', ofT: 'Post it', ofTb: 'without the watermark', ofA: 'Free', ofP: '7 days of Pro included', ofP0: 'from {e} a month', ofS: 'Save for free', ofSs: 'with the watermark', ofSsfx: 'with the watermark, no effects', ofSslk: 'with the watermark, no filter', ofSsal: 'with the watermark, no effects or filter',
  pyL: 'Pay monthly or yearly', pyP: 'Choose the plan', pyX: 'Close', pyM: 'Monthly', pyY: 'Yearly', pyBest: 'Most popular', pyCr: 'Packs of 5 to 30 videos · all of Pro', pyPr: 'No watermark · filters · effects', pyPm: '{p}/mo', py12: '12 mo • {p}', pyBm: 'billed monthly',
  pyFy: '{p}\u00a0a\u00a0year. Cancel\u00a0anytime\u00a0online.', pyFm: '{p}\u00a0a\u00a0month. Cancel\u00a0anytime\u00a0online.', pyGoP: 'Get Pro', pyGoC: 'Get Creator Plus', pyNo: 'Keep the free version', pyAll: 'View all plans', peGo: 'Opening the payment…', peOk: 'Payment received, one moment…',
  pf: { wm: 'No watermark', fx: 'Effects', ly: 'Lyrics', lk: 'Filters', pk: '5 to 30 videos', cl: 'Saved online', bg: 'Your badges' },
  pw: { wm: 'Lose *the watermark*', fx: 'Effects *on the beat*', ly: 'Get *automatic lyrics*', lk: 'Change *the mood*', pk: 'Post *all month*', cl: 'Your projects *anywhere*', bg: 'Pick *your badge*', pro: 'Make *your song* take off', ofx: 'Keep *your effects*', olook: 'Keep *this filter*', owords: 'Lyrics *word by word*' },
  ofE: 'and', ofEb: 'with the effects', edGo: 'The Pro version for {p}', edGo0: 'Get the Pro version', okT: 'It’s saved!', okP: 'Your snippet is on your phone. Post it.', okPd: 'Your snippet is in your downloads. Post it.', okS: 'Share', nxT: 'Make a second one?', nxP: 'Your song is ready. Pick what’s next.', nx1: 'Other cuts', nx2: 'Another part', nx3: '5 to 30 videos at once', okE: 'See my snippets', tryT: 'You’re trying the Pro effects', tryL: 'You’re trying a Pro filter', tryG: 'Keep for {p}', tryG0: 'Go Pro',
  aNw: 'Remove the watermark', aEdit: 'Back to the edit',
  apT: 'Put Stalak on your phone', apP: 'It opens in one tap, like an app.', apL: 'Later', apGo: 'Add Stalak', apD: 'Done!', apDp: 'Stalak is with your apps.', apI: 'First, open Stalak in your browser', apIp: 'Then come back here: “My account”.', apN: 'The snippets you already made stay in your browser.',
  apS: 'Share', apH: 'Add to Home Screen', apHa: 'Add to Home screen', apA: 'Add', apO: 'Open in browser',
  ap: { i27: [['lines', 'Tap the three lines', 'at the bottom, left of the address'], ['share', 'Tap “Share”', 'then “View More”'], ['add', 'Tap “Add to Home Screen”'], ['', 'Tap “Add”']], i26: [['dots', 'Tap the three dots', 'at the bottom, right of the address'], ['share', 'Tap “Share”', 'then “View More”'], ['add', 'Tap “Add to Home Screen”'], ['', 'Tap “Add”']],
    i18: [['share', 'Tap “Share”', 'at the bottom, in the middle'], ['add', 'Tap “Add to Home Screen”', 'a little further down the list'], ['', 'Tap “Add”']], pad: [['share', 'Tap “Share”', 'at the top right'], ['add', 'Tap “Add to Home Screen”', 'a little further down the list'], ['', 'Tap “Add”']], cr: [['share', 'Tap “Share”', 'next to the address'], ['add', 'Tap “Add to Home Screen”', 'a little further down the list'], ['', 'Tap “Add”']],
    and: [['more', 'Tap the three dots', 'at the top right'], ['add', 'Tap “Add to Home screen”'], ['', 'Tap “Install”']], in: [['dots', 'Tap the three dots', 'at the top right'], ['go', 'Tap “Open in browser”']] },
  lbT: 'My snippets', lbA: 'My account', lbC: 'Account', lbGo: 'Film a new snippet', lbGo1: 'Film my first snippet', lbN: 'New', lbNx: '\nYour next\nsnippet', lbN1: '\nYour first\nsnippet', lbTod: 'Today', lbYes: 'Yesterday', lbS: '{s}s', snE: 'Change the edit', acF: 'Your plan', acP: 'Go Pro', acPm: 'Manage', acL: 'Log in', acLm: 'My Stalak account', acX: 'Install on my phone', acO: 'The previous version', acOs: 'Cuts by hand, tapped tempo', acA: 'About Stalak', acW: 'Contact us', acG: 'Language', acGn: 'English',
  tNet: 'No connection right now. Try again in a moment.', xMem: 'Not enough memory here for a video this long. Pick a shorter part.', xHid: 'You left Stalak while the video was being made. Start it again and stay on the page.', xOff: 'The export didn’t work. Try again, and if it keeps failing, contact us from “My account”.',
  tKeepE: 'Your edit is kept in “My\u00a0snippets”', tKeepN: 'Your takes are kept', tKeep1: 'Your take is kept',
  tPaid: 'Paid! I’m making your video again, no watermark.', tSub: 'You’re on a plan: I’m making your video again, no watermark.', bkT: 'Getting your video back…', bkQ: 'Pick up your edit?', bkP: '“{n}”, with your {x} videos. Nothing is lost.', bkY: 'Pick it up', bkN: 'No, start over', lbD: 'Unfinished', tPaid2: 'Paid! No more watermark, and the effects are yours.', tPaidN: 'Paid! I’m making your videos.', tPaidW: 'Your payment went through. Your plan starts within a few minutes, don’t pay again.', tPost: 'Open {n} and pick your video: it’s in your downloads.', tPostS: 'your app', tOpen: 'Opening your edit…', tGone: 'This edit is no longer on this device.',
  tBdg: 'Badge', bgT: 'Your badge', bgC: '{n} of {t}', bg0: 'None', bgN: 'No badge: your video is all yours, nothing on it.', bgOn: '{n}, at the top left of your videos.', bgLk: '{n}, {r}: not won yet.', bgHow: 'One export in three drops a badge.', bgR: 'See the odds', bgFr: 'With Pro, you pick your badge, or none, and you keep the ones you win.', bgGo: 'Pick my badge', bgX: 'Close', bgNo: 'This badge won’t load. Try again in a moment.', drK: 'You won a badge!', drF: 'A badge dropped!', drS: '{n}, {r}', drFs: '{n}, {r}. Keep it with Pro', bgA: '{n} badge, {r}', bgAl: 'not won yet',
  paT: 'Film once, post all month', paP: 'The same part, cut a different way every time.', pa5: 'one week', pa10: 'ten days', pa30: 'one month', paV: 'videos', paM: 'about {m} min', paN: 'Not now', paC: 'Several videos at once', paCs: '5, 10 or 30 different edits', pkL: 'Video {i} of {n}, about {m} min left. Stay on this page.', pkSo: 'Save {a} to {b}', pkSn: '{b} of {n} saved. Tap again for the next ones.',
  wsT: 'Style', wsW: 'Words', wsA: 'How they show up', wsline: 'Full line', wsword: 'Word by word', wskara: 'Karaoke', wsC: 'Color', wsF: 'Font', wsS: 'my lyrics', wsX: 'late night dance', ofSswd: 'with the watermark, no word by word', ofSsmx: 'with the watermark, without your Pro picks', tryW: 'You’re trying Pro lyrics',
  clOk: 'Saved online', clUp: 'Saving online, {p}', clWait: 'Online saving picks up again soon', clNet: 'Offline, saving will pick up on its own', clFull: 'Your online space is full', clGet: 'Getting your video… {p}', clOpen: 'Getting your edit… {p}', clNo: 'Couldn’t get it. Try again in a moment.', clOld: 'Make the edit again', clOldT: 'Your takes and your song are here. The cuts are new.', clIn: 'Online', dlB: 'Delete this video', dlQ: 'Delete it?', dlOk: 'Video deleted', dlNo: 'Not deleted online. Try again with a connection.',
  pkT: 'Getting your {n} videos ready', pkD: 'Your {n} videos are ready', pkS: 'All different, on the same part', pkP: 'Video {i} of {n}. Stay on this page.', pkMin: 'You need at least two videos of you to make different edits.', pkA: 'Save all {n}', pkZ: 'Putting them in a folder…', pkOk: 'Done, your {n} videos are on your phone', pkOkd: 'Your {n} videos are in your downloads, in one zip file.', frGo: 'Français',
  aDuo: 'Compare the free version and the Pro one', tProLook: 'Pro filter: try it here, export it with a subscription', tFxOn: 'Watch, here it is', tFxRoom: 'No room left: shorten or remove an effect.', tFxBig: 'Your device does not have enough memory for this effect.', tFxNext: 'No longer here: the room is taken.', tFxStay: 'With these cuts, it has no other place.', fxB1: '1 beat', fxBn: '{n} beats', fxMv: '{n}: arrows to move it, Shift and arrows for its length', wHint: 'Part already picked. Slide to change it.', wAll: 'Your song is {s}s long: we use all of it', tLen: 'Your song is {s}s long', tSong: 'I can’t read this file. Try an MP3.', tRemixed: 'New edit', tDemo: 'Example mode: these takes are 99Sayso’s',
  aSound: 'Example sound', aRec: 'Film', aStop: 'I’m done with this take', aHold: 'Wait', aPlay: 'Play or pause', aWin: 'Part of the song', aBack: 'Back to the camera', aRet: 'Back', aSnip: 'Watch {n}', aMenu: 'My snippets and account', aClose: 'Close',
  words: ['your', 'lyrics', 'on', 'the beat']
} };
for (const l of ['fr', 'en']) T[l].foot = T[l].foot.replace(/^[\d.,]+/, CFG.note.split('/')[0].replace(/[.,]/, l === 'fr' ? ',' : '.'));   // the real mean of the reviews (build_site.py)
for (const k in T.fr){ const f = v => typeof v === 'string' ? v.replace(/« /g, '«\u00a0').replace(/ (»|\?|!|:|€|%|·)/g, '\u00a0$1') : Array.isArray(v) ? v.map(f) : v; T.fr[k] = f(T.fr[k]); }
const FMTS = [['9:16', 34, 60, ''], ['4:5', 44, 55, ''], ['1:1', 48, 48, '']];

const S = { s: 'home', mode: TEST && QS.get('m') === 'demo' ? 'demo' : 'real', lang: CFG.lang, sub: false, wall: null, tier: 'pro', per: 'year', run: 0, stream: null, facing: 'user', song: null, len: 15, a: 0, b: 0,
  takes: [], pend: [], timer: 3, fmt: '9:16', look: 'none', words: false, fx: new Set(), fxId: 0, put: [], seed: 7, edit: null, plan2: null, held: null, at: 0, pace: 'normal', plan: [], pan: null, made: [], beta: 0, paused: false };
if (!T[S.lang]) S.lang = 'fr';
const t = (k, o) => { let s = T[S.lang][k]; if (s == null) s = k; if (o) for (const n in o) s = s.replace('{' + n + '}', o[n]); return s; };
const fmtS = s => t('left', { s: Math.max(0, Math.ceil(s - .05)) });

/* ================= painting ================= */
function words(){
  document.documentElement.lang = host.lang = S.lang; { const h = $('#ttl'); if ((h.dataset.l || CFG.lang) !== S.lang) h.innerHTML = title(); h.dataset.l = S.lang; }
  $$('[data-t]').forEach(e => { if (!PRICED[e.dataset.t]) e.textContent = t(e.dataset.t); });
  $('#tmr').textContent = S.timer + ' s';
  $('.win').setAttribute('aria-label', t('aWin')); $('#card').setAttribute('aria-label', t('aPlay')); $('#tapv').setAttribute('aria-label', t('aSound')); $('#tL').setAttribute('aria-label', t('aMenu')); $('.duo').setAttribute('aria-label', t('aDuo'));
  $$('.rb.x').forEach(b => b.setAttribute('aria-label', t('aClose'))); $$('.lh .rb').forEach(b => b.setAttribute('aria-label', t('aRet'))); $('.snv').setAttribute('aria-label', t('aPlay')); $$('[data-al]').forEach(e => e.setAttribute('aria-label', t(e.dataset.al)));
  buildLists(); me(); prices(); tape(); paint(true);
}
// the title of the first screen: its words come one after the other, the last one is underlined
function title(){ let i = 0; const [a, b] = T[S.lang].home.map(x => x.split(' ')), w = l => l.map((x, j) => `<s style="--i:${i++}">${x}${l === b && j === b.length - 1 ? '<i><svg viewBox="0 0 120 8" preserveAspectRatio="none"><path d="M2 5.500C24 2.200 52 1.600 78 3.200c14 .8 27 1.200 40-.6"/></svg></i>' : ''}</s>`).join(' '); return `<p>${w(a)}</p><p>${w(b)}</p>`; }
// the other language: nothing is lost, the page takes its address (the choice is the one of the V1, and is kept)
function speak(l){ if (l === S.lang) return; S.lang = l; try { localStorage.setItem('stalak:lang', JSON.stringify(l)); } catch(e){} if (D) D.lang(l); const q = new URLSearchParams(location.search); q.delete('lang'); history.replaceState(history.state, '', (l === 'fr' ? '/fr/' : '/') + (q.toString() ? '?' + q : '') + location.hash); sayK = ''; words(); }
function buildLists(){
  const fm = $('.fmts'); fm.innerHTML = '';
  for (const [id, w, h] of FMTS){ const b = document.createElement('button'); b.type = 'button'; b.dataset.fmt = id; b.className = id === S.fmt ? 'on' : ''; const i = document.createElement('i'); i.style.cssText = `width:${w}px;height:${h}px`; const s = document.createElement('small'); b.append(i, id, s); fm.append(b); }
  const pc = $('.paces'); pc.innerHTML = ''; for (const [id, sh] of [['pose', [4, 3, 4]], ['normal', [3, 1.5, 1.5, 3, 1.5]], ['nerveux', [1.5, 1, 1, 2, 1, .8, 1.5, 1, 1]]]){ const b = document.createElement('button'); b.type = 'button'; b.dataset.pace = id; b.className = id === S.pace ? 'on' : ''; const i = document.createElement('i'); sh.forEach((w, k) => { const u = document.createElement('u'); u.style.cssText = `flex:${w} 0 0;background:var(--t${k % 3 + 1})`; i.append(u); }); b.append(i, T[S.lang].pace[id]); pc.append(b); }
  $$('.eq').forEach(e => { if (!e.children.length) for (let i = 0; i < 19; i++){ const b = document.createElement('i'); b.style.animationDelay = -(i * 137 % 900) + 'ms'; b.style.animationDuration = 560 + (i * 211 % 520) + 'ms'; e.append(b); } });
}
let sayK = '';
function say(k, o){
  const box = $('#say'), id = k + JSON.stringify(o || 0) + S.lang; if (id === sayK) return; const first = !sayK; sayK = id;
  const put = () => { const v = T[S.lang][k] || ['', '', '']; ['a', 'b', 'c'].forEach((c, i) => { $('.' + c, box).textContent = (v[i] || '').replace('{n}', o && o.n).replace('{x}', o && o.x); }); box.dataset.k = k; box.classList.remove('off'); };
  if (first) return put(); box.classList.add('off'); setTimeout(() => { if (sayK === id) put(); }, 170);
}
function chip(txt){ const c = $('#chip'); if (!txt) return c.classList.add('off'); const s = $('span', c); if (s.textContent !== txt) s.textContent = txt; c.classList.remove('off'); }
function side(el, icon, color, txt, act, ok){ const i = $('.ic', el), u = $('use', el), h = '#i-' + icon; if (u.getAttribute('href') !== h) u.setAttribute('href', h); i.style.setProperty('--c', color); i.classList.toggle('ok', !!ok); const s = $('span', el); if (s.textContent !== txt) s.textContent = txt; el.dataset.a = act; }
function slots(cur){ const free = S.s === 'wrap' || S.s === 'between';
  $$('.slot').forEach((e, i) => { const k = S.takes[i]; e.style.setProperty('--th', k ? `url("${abs(k.thumb)}")` : 'none'); e.classList.toggle('on', !!k); e.classList.toggle('cur', i === cur); e.disabled = !free; e.setAttribute('aria-label', t(k ? 'aTake' : 'filmT', { n: i + 1 })); });
  app.classList.toggle('duo2', need() < 3 && S.takes.length < 3); $('#all').textContent = t('all', { x: need() });
  const r = $('.res'), n = S.takes.length; r.classList.toggle('on', S.s === 'between' && S.paused && n >= 2); $('b', r).textContent = t('resN', { n });
}
// 60 seconds, three times over, is three minutes of rap: on the recordings of 30 and 31/12, 6 of the 8 people who touched « 60 s » left without filming. Two takes are enough for the edit
function need(){ return S.len > 30 ? 2 : 3; }
// the three takes, along the top of the screen: yellow once filmed, red while it films
function bars(q){ const on = ['count', 'rec', 'between', 'wrap'].includes(S.s); $('#prog').classList.toggle('on', on && !(S.s === 'wrap' && !S.auto)); if (!on) return; $$('#prog i').forEach((e, i) => { const now = i === S.cur && S.s !== 'wrap', x = now ? (S.s === 'rec' ? q || 0 : 0) : S.takes[i] ? 1 : 0; e.classList.toggle('now', now); e.style.setProperty('--q', x.toFixed(4)); }); }
function paint(){
  const s = S.s, n = S.takes.length + 1;
  if (T[S.lang][s]) say(s === 'ready' && n > 1 && n < 4 ? 'ready2' : s, { n, x: need() });
  $('#foot span:last-child').textContent = t({ ready: n === 1 ? 'footReady' : n >= need() ? 'footR3' : 'footR2', live: 'footLive', ask: 'footLive', rec: 'footRec', between: S.paused ? 'footPause' : 'footBetween' }[s] || 'foot', { x: need() });
  // hld: it waits, and the red button of the start is back. re: what comes is a take filmed again
  app.classList.toggle('hld', s === 'between' && S.paused); app.classList.toggle('re', s === 'between' && !!S.re);
  if (s === 'between'){ side($('#bL'), 'redo', '#ffb9d6', t('redo'), 'redo'); side($('#bR'), 'pause', '#a9d3ff', t('pause'), 'pause'); }
  else { side($('#bL'), 'gallery', '#a9d3ff', t('gallery'), 'gallery'); if (s === 'home') side($('#bR'), 'help', '#fff', t('how'), 'how'); else side($('#bR'), 'note', '#d9c2ff', S.song ? S.song.name : t('song'), 'song', !!S.song); }
  { const k = { n: Math.min(3, S.cur + 1) }; $('#recL').textContent = s === 'between' && !S.paused ? t('now', k) : t('film');
    rec.setAttribute('aria-label', s === 'between' ? t('filmT', k) : t(s === 'rec' ? 'aStop' : s === 'count' ? 'aHold' : 'aRec')); }
  slots(s === 'between' ? S.cur : s === 'live' ? S.takes.length : -1); bars();
  if (!['rec', 'count'].includes(s)) chip('');
  const tl = $('#tL span'); tl.textContent = S.made.length ? t('lbT') : 'Stalak'; app.classList.toggle('has', !!S.made.length); { const q = /^(song|find|got)$/.test(S.pan), o = q || /^(ask|count|rec|between)$/.test(s); $('#tL').dataset.a = s === 'pv' ? (S.pan ? 'unpan' : 'back') : q ? 'unpan' : o ? 'out' : 'menu'; $('#tL').setAttribute('aria-label', t(s === 'pv' ? 'aBack' : o ? 'aRet' : 'aMenu')); } $('#nw').setAttribute('aria-label', t('aNw')); $('.bkk').setAttribute('aria-label', t('aEdit'));
}
function go(s){ const k = app.classList.contains('k7'); if (k && s === 'ready') stow(); S.s = s; app.dataset.s = s; closePan(true); if (k && !/^(ask|ready)$/.test(s)) app.classList.remove('k7', 'got'); paint(); if (s === 'home') startEx(); else homeEnd(); snowRun(); Retour.step(); }
function openPan(k){
  $$('.pan').forEach(p => p.classList.toggle('on', p.dataset.p === k)); const p = $(`.pan[data-p=${k}]`);
  S.pan = app.dataset.p = k; tape(k); rise(p); app.classList.add('open'); fitPv(); if (k === 'fx'){ fits(); styRow(); }
  $$('video', p).forEach(v => { if (v.src) return v.play().catch(() => {}); whole(v.dataset.src).then(u => { v.src = u; if (S.pan === k) v.play().catch(() => {}); }); }); $$('.eq', p).forEach(e => e.classList.add('auto')); paint(); snowRun(); Retour.step();
}
function closePan(quiet){ if (!S.pan) return; if (!quiet && app.classList.contains('k7')) S.s === 'ready' ? stow() : app.classList.remove('k7', 'got'); $$(`.pan[data-p=${S.pan}] video`).forEach(v => v.pause()); S.pan = null; delete app.dataset.p; app.classList.remove('open'); fitPv(); $$('.pan').forEach(p => p.classList.remove('on')); if (!quiet) paint(); }
const fitPan = () => { const p = S.pan && $(`.pan[data-p=${S.pan}]`); if (p) rise(p); };
/* the cassette (the question of the song). It is there while the song is asked for (song), explained (find), listened to (got), and while the camera is asked for just after; and under the videos of
   someone who has already filmed (wait), as long as the camera is not on. A song already in: its name is on it, and the reels turn */
const K7 = $('#k7'), cas = $('#cas'), short = (n, m) => n.length > m ? n.slice(0, m - 1).trim() + '…' : n;
// the snow comes up by the height of the panel: the cassette with it (a little higher: its icicles do not touch the words), smaller if the room is short
function rise(p){ const h = p.offsetHeight, q = $('.pan[data-p=song]').offsetHeight, up = /^(song|got)$/.test(p.dataset.p) ? 0 : h - q + q * .16, room = app.clientHeight - h - $('#top').offsetTop - 52, k = cas.offsetHeight; dock.style.setProperty('--ph', h + 'px'); K7.style.setProperty('--kl', -up + 'px'); K7.style.setProperty('--ks', up && k ? clamp(room / k, 0, 1).toFixed(3) : 1); K7.classList.toggle('no', !!up && room < k * .5); }
function tape(k){ if (k){ const on = /^(song|find|got)$/.test(k) || k === 'wait' && S.s === 'live' && !app.classList.contains('cam'); if (on && !app.classList.contains('k7')){ S.k7t = performance.now(); app.classList.remove('kf'); }
    app.classList.toggle('k7', on); app.classList.toggle('got', on && (k === 'got' || !!S.song)); if (on && k !== 'got') S.k7n = S.song ? S.song.name : ''; }
  const x = $('#tSong'), l = $('.lab', cas), h = t(S.pan === 'got' ? 'k7D' : S.song ? 'k7C' : 'k7T'), n = S.k7n ? short(S.k7n, 20) : t('k7L'); if (x.textContent !== h) x.textContent = h; if (l.textContent !== n) l.textContent = n;
  const g = $('#go'); if (S.pan === 'song') g.setAttribute('aria-label', t('k7G')); else g.removeAttribute('aria-label'); }
// the camera is there: the cassette goes and sits in the button of the song, under the thumb
function stow(){ const a = cas.getBoundingClientRect(), i = $('#bR .ic'), b = i.getBoundingClientRect(), z = app.getBoundingClientRect().width / app.clientWidth || 1, y = new DOMMatrix(getComputedStyle($('.row')).transform).m42;
  if (a.width){ const c = new DOMMatrix(getComputedStyle(cas).transform); K7.style.setProperty('--fx', ((b.left + b.width / 2 - a.left - a.width / 2) / z + c.m41).toFixed(1) + 'px'); K7.style.setProperty('--fy', ((b.top + b.height / 2 - a.top - a.height / 2) / z + c.m42 - y).toFixed(1) + 'px'); }
  app.classList.remove('k7', 'got'); app.classList.add('kf'); clearTimeout(stow.t); stow.t = setTimeout(() => app.classList.remove('kf'), 1100); }
let toastT; function toast(m, ms){ const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms || 2600); }
function page(id){ if (S.wall) unwall(true); dropOff(); setTimeout(dropSay, 900); if (id !== 'pOk') okStop(); $$('.page').forEach(p => { p.classList.toggle('on', p.id === id); p.classList.remove('pre'); }); app.classList.toggle('paged', !!id); if (S.s === 'home' && HF.vid) id ? ex.pause() : homePlay(); snowRun(); paint(); Retour.step(); }

/* ================= the example on arrival ================= */
let exRaf = 0; const scr = $('#scr'), sg = scr.getContext('2d', { alpha: false });
// The finished video fills the screen. Under it, the same video as a strip of film lying on a floe: the clip on the screen is in colour, in a yellow frame that jumps to the next one at each cut.
// N pictures, 30 a second: three bars of the song. cut: [first picture, the one after the last, take]; take 0: the short pictures of the effect, just before the drop. The last clip goes on after the loop
const HM = { g: $('#hv').getContext('2d'), N: 263, i: 0, p: 0, cut: [[-32, 33, 1], [33, 44, 2], [44, 56, 2], [56, 122, 2], [122, 144, 1], [144, 165, 2], [165, 198, 3], [198, 214, 2], [214, 231, 0], [231, 296, 1]], drop: 214 };
function homeShow(pic, i){ HM.g.drawImage(pic, 0, 0, 720, 1088); HM.i = i; }   // i: which picture it is

// the grain of the paper, on the video and on the sea
{ const c = document.createElement('canvas'), n = c.width = c.height = 220, g = c.getContext('2d'), D = g.createImageData(n, n), u = D.data; for (let i = 0; i < u.length; i += 4){ const v = Math.random() + Math.random() + Math.random() - 1.5; u[i] = u[i + 1] = u[i + 2] = v > 0 ? 255 : 0; u[i + 3] = Math.abs(v) * 30; } g.putImageData(D, 0, 0); host.style.setProperty('--grain', `url(${c.toDataURL()}) 0 0/147px`); }

/* the strip. It is measured in the units of the drawing (390 wide): 2.5 for a picture, 64 high, and it lies along a curve */
const SF = { c: $('#hf'), g: null, on: false, m: $('.m1 img'), Z: 2.5, q: 3, seg: [], d: Math.min(3, devicePixelRatio || 1), n: 0, ms: 0 };   // d: how finely it is drawn
// where the film is, `a` units after the middle of the screen (following the curve), `d` under its middle line
const node = (() => { const y = x => 369 - .045 * (x - 195) + 10 * Math.sin((x + 40) * .0169159), k = x => 1 + .06 * Math.sin((x - 60) * .0161107), T = [];
  for (const w of [1, -1]) for (let x = 195, s = 0, n = 0; n <= 132;){ const m = y(x + .5) - y(x - .5); if (s >= n * 2){ T[132 + w * n] = [x, y(x), Math.atan(m), k(x)]; n++; } x += w * .25; s += .25 * Math.hypot(1, m) / k(x); }
  return a => { const t = clamp(a / 2 + 132, 0, 263.99), i = t | 0, f = t - i, A = T[i], B = T[i + 1]; return A.map((v, j) => v + (B[j] - v) * f); }; })();
const onFilm = (a, d) => { const [x, y, r, k] = node(a); return [x - Math.sin(r) * d * k, y + Math.cos(r) * d * k]; };
const along = (P, a, b, d) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / 6)); for (let i = 0; i <= n; i++) P.lineTo(...onFilm(a + (b - a) * i / n, d)); };
function filmSet(){ for (let a0 = -250; a0 < 250; a0 += 10){ const [x, y, r, k] = node(a0 + 5), c = Math.cos(r) * k, n = Math.sin(r) * k; SF.seg.push([a0, c, n, -n, c, x, y]); }
  SF.edge = new Path2D(); along(SF.edge, -262, 262, -32); along(SF.edge, 262, -262, 32); SF.edge.closePath(); SF.g = SF.c.getContext('2d'); filmSize(); filmDraw(); }
async function filmLoad(){ const im = V2.bande || Object.assign(new Image(), { src: 'a/bande.webp' }); await im.decode(); const w = im.naturalWidth, h = im.naturalHeight, mk = () => { const c = document.createElement('canvas'); c.width = w + 60; c.height = h; return c; };
  const a = mk(), b = mk(), g = a.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); g.drawImage(im, w, 0); SF.q = w / (HM.N * SF.Z);
  // the takes that are not on the screen are printed in the blues of the ice
  const D = g.getImageData(0, 0, w + 60, h), u = D.data, P = [0, .1, .42, .74, 1], Q = [[6, 7, 10], [7, 20, 58], [26, 92, 205], [180, 226, 252], [250, 252, 255]], L = Array.from({ length: 256 }, (_, i) => { const l = clamp((i / 255 - .46) * 1.35 + .46, .03, .95); let j = 0; while (l > P[j + 1]) j++; const f = (l - P[j]) / (P[j + 1] - P[j]); return Q[j].map((v, c) => .15 * l * 255 + .85 * (v + (Q[j + 1][c] - v) * f)); });
  for (let i = 0; i < u.length; i += 4){ const l = L[(u[i] * 77 + u[i + 1] * 151 + u[i + 2] * 28) >> 8]; u[i] = l[0]; u[i + 1] = l[1]; u[i + 2] = l[2]; } b.getContext('2d').putImageData(D, 0, 0); SF.col = a; SF.blue = b; filmDraw(); }
function filmSize(){ if (!SF.g) return; const w = SF.c.clientWidth; SF.on = w > 0; if (!w) return; SF.c.width = Math.round(w * SF.d); SF.c.height = Math.round(w * SF.d * 112 / 470); SF.s = SF.c.width / 470;
  const h = SF.lum = SF.g.createLinearGradient(-40, 0, 430, 0); for (let i = 0; i <= 32; i++){ const x = -40 + 470 * i / 32, l = -.55 * Math.tan(node((x - 195) * 1.03)[2]) + .1 * Math.sin(x / 26); h.addColorStop(i / 32, l < 0 ? `rgba(0,0,0,${-l})` : `rgba(255,255,255,${l * .5})`); } }   // the light on the wave
// a slow phone draws it a little less finely
function filmPace(ms){ SF.ms += Math.min(ms, 200); if (++SF.n < 40) return; if (SF.ms > 40 * 25 && SF.d > 1){ SF.d = Math.max(1, SF.d - .75); filmSize(); } SF.n = SF.ms = 0; }
function filmDraw(){ if (!SF.on || app.classList.contains('open')) return; const { g, s, q, Z } = SF, { N, p, i } = HM, px = p * Z, L = N * Z, set = (a, b, c, d, x, y) => g.setTransform(a * s, b * s, c * s, d * s, (x + 40) * s, (y - 317) * s);
  const c = HM.cut.find(c => i >= c[0] && i < c[1]) || HM.cut[0]; let o = c[0] - p; if (o > N / 2) o -= N; else if (o < -N * .7) o += N; const a0 = o * Z, a1 = a0 + (c[1] - c[0]) * Z;
  g.globalCompositeOperation = 'source-over'; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SF.c.width, SF.c.height); if (!SF.col){ set(1, 0, 0, 1, 0, 0); g.fillStyle = '#06070a'; return g.fill(SF.edge); }
  const put = (im, k, u, v) => g.drawImage(im, ((px + u) % L + L) % L * q, 0, (v - u) * q, 192, u - k - 5, -32.4, v - u, 64.8);
  for (const [k, ...m] of SF.seg){ set(...m); const u = Math.max(k, a0), v = Math.min(k + 11.6, a1); if (u > k || v < k + 11.6) put(SF.blue, k, k, k + 11.6); if (v > u) put(SF.col, k, u, v); }
  // its frame, and the name of the take stuck on the edge of the film
  set(1, 0, 0, 1, 0, 0); const l = Math.max(a0, -258), r = Math.min(a1, 258); if (r > l){ g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 3; g.lineJoin = 'miter'; g.beginPath(); along(g, l, r, -22.6); along(g, r, l, 22.4); g.closePath(); g.stroke();
    if (c[2]){ const w = t('filmN', { n: c[2] }); g.font = '850 11.5px "DM Sans",sans-serif'; const tw = g.measureText(w).width; g.beginPath(); along(g, l - 1.5, l + tw + 8, -31.4); along(g, l + tw + 9.5, l - 1.5, -18.8); g.closePath(); g.fill();
      const [x, y, z, k] = node(l + 3.6 + tw / 2); set(Math.cos(z) * k, Math.sin(z) * k, -Math.sin(z) * k, Math.cos(z) * k, x, y); g.fillStyle = '#0a0d14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w, 0, -24.7); } }
  set(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.fill(SF.edge); g.globalCompositeOperation = 'source-atop'; g.fillStyle = SF.lum; g.fillRect(-40, 317, 470, 112);
  if (!RM){ const b = (p - 11.83) / 21.917; SF.m.style.transform = `translateY(${(1.35 + 1.35 * Math.cos(b * 2 * Math.PI)).toFixed(2)}%) rotate(${(1.3 * Math.cos(b * Math.PI)).toFixed(2)}deg)`; } }   // the head goes with the beat: the cuts do too

// The page decodes this film itself and paints it, the way the app's export reads the videos. A <video> has to be let play: an iPhone saving its battery
// refuses it until a tap, and an iPhone holding a film in memory does not say that it is ready before it plays (bugs.webkit.org 270772).
// Painting is never refused, and it starts with the first pictures received, long before the whole film is there.
// none: this browser cannot do it, a <video> is used. vid: the <video> is what is shown (none, or the sound is on)
const HF = { b: null, n: 0, x: null, ok: false, dec: null, q: [], fed: 0, t: 0, top: -1, last: 0, at: 0, bad: 0, seen: false, try: false, none: !(window.VideoDecoder && window.EncodedVideoChunk), vid: false, p: -1 }, num = f => Math.round(f.timestamp * 3e-5);
async function homeLoad(){ const r = await (V2.homeV || fetch('a/accueil.mp4')).finally(() => { V2.homeV = null; }); if (!r.ok) throw new Error('home ' + r.status); const rd = r.body && r.body.getReader && r.body.getReader(); HF.n = 0;
  if (!rd){ HF.b = new Uint8Array(await r.arrayBuffer()); HF.n = HF.b.length; }
  else { HF.b = new Uint8Array(+r.headers.get('content-length') || 3.4e6); for (;;){ const { done, value: v } = await rd.read(); if (done) break; if (HF.n + v.length > HF.b.length){ const o = HF.b; HF.b = new Uint8Array((HF.n + v.length) * 2); HF.b.set(o.subarray(0, HF.n)); } HF.b.set(v, HF.n); HF.n += v.length; } }
  ex.loop = !RM; ex.src = URL.createObjectURL(new Blob([HF.b.subarray(0, HF.n)], { type: 'video/mp4' })); if (HF.vid) homePlay(); }
// where every picture is in the film: this index is written first in the file
function homeIndex(){ const u = HF.b, n = HF.n; if (!u || n < 16) return null; const d = new DataView(u.buffer), w = p => d.getUint32(p);
  const box = (a, z, k) => { for (let e; a + 8 <= z; a = e){ e = a + w(a); if (String.fromCharCode(u[a + 4], u[a + 5], u[a + 6], u[a + 7]) === k) return e <= n ? [a + 8, e] : null; if (e <= a) return null; } return null; };
  let b = box(0, n, 'moov'); if (!b) return null; for (const k of ['trak', 'mdia', 'minf', 'stbl']) b = box(...b, k);
  const [sd, sz, sc, co, ss] = ['stsd', 'stsz', 'stsc', 'stco', 'stss'].map(k => box(...b, k)[0]), av = box(sd + 94, sd + 8 + w(sd + 8), 'avcC'), key = new Set(), s = []; for (let i = 0; i < w(ss + 4); i++) key.add(w(ss + 8 + 4 * i) - 1);
  for (let c = 0, r = 0; c < w(co + 4); c++){ while (r + 1 < w(sc + 4) && w(sc + 8 + 12 * (r + 1)) <= c + 1) r++; let p = w(co + 8 + 4 * c); for (let j = w(sc + 12 + 12 * r); j--;){ const z = w(sz + 12 + 4 * s.length); s.push({ p, z, k: key.has(s.length) }); p += z; } }
  return { s, cfg: { codec: 'avc1.' + [1, 2, 3].map(i => u[av[0] + i].toString(16).padStart(2, '0')).join(''), codedWidth: 720, codedHeight: 1088, description: u.slice(...av) } }; }
function homeShut(){ const d = HF.dec; HF.dec = null; if (d && d.state !== 'closed') try { d.close(); } catch(e){} HF.q.forEach(f => f.close()); HF.q = []; }
function homeOpen(now){ HF.fed = HF.t = 0; HF.top = -1; HF.at = now; const d = HF.dec = new VideoDecoder({ output(f){ if (HF.dec !== d) return f.close(); HF.q.push(f); HF.top = num(f); }, error(){ if (HF.dec === d) homeBad(); } }); d.configure(HF.x.cfg); }
// a decoder can be taken back by the phone: another one is opened. After three, the <video>
function homeBad(){ homeShut(); HF.at = performance.now(); if (++HF.bad > 2) HF.none = HF.vid = true; if (HF.vid || !HF.seen) homePlay(); }
function homeTick(now){ exRaf = requestAnimationFrame(homeTick); filmPace(now - HF.last); let st = clamp((now - HF.last) * .03, 0, 4); HF.last = now; if (app.classList.contains('paged')){ HF.at = now; return; }
  if (HF.vid){ if (ex.paused || ex.readyState < 2 || ex.seeking) return; const p = ex.pic == null ? ex.currentTime : ex.pic; if (p !== HF.p && Math.abs(p - ex.currentTime) < .3){ HF.p = p; homeShow(ex, Math.floor(p * 30 + .3) % HM.N); }
    const d = ((ex.currentTime * 30 - HM.p) % HM.N + HM.N * 1.5) % HM.N - HM.N / 2; HM.p = (HM.p + (Math.abs(d) > 5 ? d : st + (d - st) * .12) + HM.N) % HM.N; return filmDraw(); }
  if (!HF.x){ if (!(HF.x = homeIndex())) return; VideoDecoder.isConfigSupported(HF.x.cfg).then(r => r.supported, () => false).then(ok => { HF.ok = ok; if (!ok){ HF.none = HF.vid = true; homePlay(); } }); }
  if (!HF.ok) return; if (!HF.dec){ if (HF.bad && now - HF.at < 250 * HF.bad) return; homeOpen(now); } const { s } = HF.x, N = s.length; let f = null, dry = false;
  try { for (let n = 0; n < 12 && HF.dec.decodeQueueSize + HF.q.length < 8; n++){ const c = s[HF.fed % N]; if (c.p + c.z > HF.n){ dry = true; break; } HF.dec.decode(new EncodedVideoChunk({ type: c.k ? 'key' : 'delta', timestamp: Math.round(HF.fed / 3e-5), data: HF.b.subarray(c.p, c.p + c.z) })); HF.fed++; }
    // the clock counts pictures, in even steps, and waits for one that is late instead of jumping over it
    const r = st > .9 ? Math.round(st) : 1 / Math.round(1 / st); if (Math.abs(st - r) < r * .2) st = r; HF.t = Math.min(HF.t + st, HF.top + .99); while (HF.q.length && num(HF.q[0]) <= HF.t){ if (f) f.close(); f = HF.q.shift(); }
    HM.p = HF.t % N; if (f){ const i = num(f); HF.seen = true; HF.at = now; homeShow(f, i % N); f.close(); if (RM && i >= N){ HM.p = 0; homeEnd(); } } filmDraw(); if (f) return;   // less motion asked for: once round, then still
  } catch(e){ if (f) f.close(); return homeBad(); }
  if (dry) HF.at = now; else if (now - HF.at > 1500){   // a busy phone can be slow to give the first picture: the <video> is tried meanwhile, and whichever moves first is shown
    if (!HF.seen && !HF.try && ex.src){ HF.try = true; homePlay(); } if (HF.seen || now - HF.at > 6000) homeBad(); } }
// a <video> refused until a tap: its first picture (home.jpg) stays there meanwhile
function homePlay(){ if (S.s !== 'home' || !ex.src || document.hidden) return; ex.play().then(() => { if (HF.vid) return; if (S.s !== 'home' || HF.seen) return ex.pause(); HF.none = HF.vid = true; homeShut(); }, () => {}); }
function homeEnd(){ cancelAnimationFrame(exRaf); homeShut(); ex.pause(); }
function startEx(){ homeEnd(); ex.muted = true; HF.vid = HF.none; HF.last = HF.at = performance.now(); HM.g.clearRect(0, 0, 720, 1088); HM.i = HM.p = 0; filmDraw(); if (HF.vid) homePlay(); exRaf = requestAnimationFrame(homeTick); }

/* ================= snow ================= */
const beside = () => Math.random() < .86 ? (Math.random() * .29 + (Math.random() < .5 ? 0 : .71)) : Math.random();   // on the home, beside the face
const snows = [$('#snow'), $('#hsn'), ...$$('.snowc')].map(c => ({ c, f: Array.from({ length: 34 }, () => { const z = Math.random() ** 2.2; if (c.id === 'hsn'){ const r = [1.2, 1.2, 1.2, 1.7, 1.7, 1.7, 2.3, 2.3, 3][Math.random() * 9 | 0]; return [beside(), Math.random(), r, .012 + r * .024, Math.random() * 6]; } return [Math.random(), Math.random(), 1.2 + Math.random() * 2.4, .03 + Math.random() * .05, Math.random() * 6]; }) }));
let snowOn = 0;
function snowRun(){ const vis = s => S.wall ? false : s.c.id === 'snow' ? !app.classList.contains('paged') && (['build', 'pv', 'ask', 'wrap'].includes(S.s) || app.classList.contains('k7') || S.s === 'live' && !app.classList.contains('cam')) : s.c.id === 'hsn' ? S.s === 'home' && !app.classList.contains('paged') : s.c.parentElement.classList.contains('on'); if (snowOn || !snows.some(vis)) return; snowOn = 1; let l = performance.now();
  const f = n => { const dt = Math.min(.05, (n - l) / 1000); l = n; let any = 0; for (const s of snows){ if (!vis(s)) continue; any = 1; const c = s.c, d = Math.min(2, devicePixelRatio || 1), ask = !(n - s.t < 400), w = ask ? s.w = c.clientWidth : s.w, h = ask ? s.h = c.clientHeight : s.h; if (ask) s.t = n; if (c.width !== Math.round(w * d)){ c.width = Math.round(w * d); c.height = Math.round(h * d); } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); if (c.id === 'snow' && (app.classList.contains('k7') || S.s === 'live')) V2.night(g, w, h, n / 1000, dt, RM); g.fillStyle = 'rgba(255,255,255,.9)';
      for (const p of s.f){ if (!RM){ p[1] += p[3] * dt * 1.5; p[4] += dt; if (p[1] > 1.02){ p[1] = -.02; p[0] = c.id === 'hsn' ? beside() : Math.random(); } } g.globalAlpha = c.id === 'hsn' ? .95 : .35 + p[2] / 6; g.beginPath(); g.arc(p[0] * w + Math.sin(p[4]) * 9, p[1] * h, p[2], 0, 7); g.fill(); } }
    if (any && !RM) requestAnimationFrame(f); else snowOn = 0; }; requestAnimationFrame(f); }

/* ================= sound ================= */
let ac, master; const actx = () => { if (!ac){ ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination); } if (ac.state !== 'running') ac.resume().catch(() => {}); return ac; };
const awake = async () => { actx(); for (let i = 0; i < 12 && ac.state !== 'running'; i++){ ac.resume().catch(() => {}); await wait(100); } };
let cur = null;
function stopSong(fade){ const c = cur; cur = null; if (!c) return; const n = ac.currentTime; c.g.gain.cancelScheduledValues(n); c.g.gain.setValueAtTime(c.g.gain.value, n); c.g.gain.linearRampToValueAtTime(0, n + (fade || .08)); setTimeout(() => { try { c.src.stop(); c.g.disconnect(); } catch(e){} }, (fade || .08) * 1000 + 60); }
// plays the song from `from`; with loop, goes round [a,b]. pos() = where the song is right now
function playSong(from, o = {}){ stopSong(); const c = actx(), src = c.createBufferSource(), g = c.createGain(); src.buffer = S.song.buf; const at = c.currentTime + (o.delay || .06), d = Math.max(0, -from), st = Math.max(0, from);
  if (o.loop){ src.loop = true; src.loopStart = S.a; src.loopEnd = Math.min(S.b, S.song.dur); } g.gain.setValueAtTime(0, at + d); g.gain.linearRampToValueAtTime(o.gain == null ? 1 : o.gain, at + d + .04); src.connect(g); g.connect(master); src.start(at + d, st);
  if (c.state !== 'running') awake(); const h = { src, g, t0: at, from, loop: !!o.loop, a: S.a, b: Math.min(S.b, S.song.dur), pos(late){ const p = from + (c.currentTime - (late || 0) - at); return h.loop && p > h.a ? h.a + (p - h.a) % (h.b - h.a) : p; }, raw(){ const o = clamp(c.outputLatency || 0, 0, .4); h.lag = h.lag == null ? o : h.lag + (o - h.lag) * .05; return from - S.a + c.currentTime - h.lag - at; }, round(){ const p = from + (c.currentTime - at); return p < h.a ? 0 : Math.floor((p - h.a) / (h.b - h.a)); } }; cur = h; return h; }
const audioCam = on => { try { if (navigator.audioSession) navigator.audioSession.type = on ? 'auto' : 'playback'; } catch(e){} };

// the example song is 8 bars long: it goes round 6 times, to be as long as a real song
const LOOP = 32 * .38217, NEVA = { beat: .38217, bpm: 157, round: 6 };
function rounds(buf, n){ const sr = buf.sampleRate, one = Math.min(buf.length, Math.round(LOOP * sr)), end = Math.round(.004 * sr), out = actx().createBuffer(buf.numberOfChannels, Math.round(LOOP * n * sr), sr);
  for (let c = 0; c < buf.numberOfChannels; c++){ const d = buf.getChannelData(c).slice(0, one), o = out.getChannelData(c); for (let i = 1; i <= end; i++) d[one - i] *= i / end; for (let i = 0; i < n; i++) o.set(i < n - 1 ? d : d.subarray(0, Math.min(one, o.length - Math.round(i * LOOP * sr))), Math.round(i * LOOP * sr)); } return out; }
// stop: something else was asked while it was read (another song, the way back). It is not kept, and null is returned
async function loadSong(ab, name, known, stop){
  let buf = ab.getChannelData ? ab : await E.decode(ab); if (known) buf = rounds(buf, known.round); const mono = await E.soft(E.monoSteps(buf)), an = await E.soft(E.analyseSteps(mono, buf.sampleRate, true)); let bt, bpm, down, raw = null;
  if (known){ const n = Math.floor(buf.duration / known.beat) + 1; bt = Array.from({ length: n }, (_, i) => i * known.beat); down = 0; bpm = known.bpm; }
  else ({ beats: bt, down, bpm, raw = null } = await E.soft(E.beatSteps(an.on, buf.duration)));
  if (stop && stop()) return null;
  const beat = known ? known.beat : 60 / bpm, song = { buf, mono, sr: buf.sampleRate, an, dur: buf.duration, beats: bt, beat, bar: beat * 4, bpm, name, down, raw, demo: !!known, file: null, downs: bt.filter((_, i) => i >= down && (i - down) % 4 === 0) };
  if (!song.downs.length) song.downs = [0]; S.song = song; S.takes = []; S.len = 15; WV.used = false; bestPart(); drawWave(); beatVar(); return song;
}
const beatVar = () => { const b = S.song.beat; host.style.setProperty('--beat', (b > .45 ? b * 2 : b * 4).toFixed(3) + 's'); };
const nBars = len => clamp(Math.round(len / S.song.bar), 1, Math.max(1, Math.floor((S.song.dur - S.song.downs[0] + .06) / S.song.bar)));
// where a take starts in the song. free: nothing in its sound says so, it starts with the part
const offOf = (k, a = S.a) => k.free ? a : k.off;
// how many videos have a picture during each bar of a part, and which ones are seen in it
function seenIn(a, n){ const bar = S.song.bar, near = Math.max(.06, bar * .035), who = new Set(), bars = new Array(n).fill(0); S.takes.forEach((k, j) => { for (let i = 0; i < n; i++){ const x = a + i * bar - offOf(k, a); if (k.loop || x >= -near && x + bar <= k.dur + near){ bars[i]++; who.add(j); } } }); return { bars, who, whole: bars.every(Boolean) }; }
/* the part with the most energy, always starting on a bar. With videos already there, it is where they are: every bar has a picture, as many videos as possible are seen,
   two at least, and the part is shorter when they are */
function bestPart(){ const g = S.song, r = g.an.rms, nb = nBars(S.len), ps = new Float64Array(r.length + 1); for (let i = 0; i < r.length; i++) ps[i + 1] = ps[i] + r[i];
  const force = (d, L) => { const i0 = Math.round(d * E.FPS), i1 = Math.min(r.length, Math.round((d + L) * E.FPS)), p0 = Math.max(0, i0 - Math.round(g.bar * E.FPS)); let v = (ps[i1] - ps[i0]) / Math.max(1, i1 - i0); if (i0 > p0) v += .35 * Math.max(0, (ps[Math.min(r.length, i0 + i0 - p0)] - 2 * ps[i0] + ps[p0]) / (i0 - p0)); return v; };
  const best = (n, need) => { let bs = -1, ba = null; for (const d of g.downs){ if (d + n * g.bar > g.dur + .06) break; let v = force(d, n * g.bar); if (need){ const q = seenIn(d, n); if (!q.whole || q.who.size < need) continue; v += q.who.size * 10 + q.bars.reduce((a, b) => a + b, 0) / n * 3; } if (v > bs + 1e-4){ bs = v; ba = d; } } return ba; };
  let n = nb, a = null; for (let need = Math.min(2, S.takes.length); need > 0 && a == null; need--) for (n = nb; n > 0 && a == null; n--) if ((a = best(n, need)) != null) break;
  if (a == null){ n = nb; a = best(nb, 0); if (a == null) a = g.downs[0]; } S.a = a; S.b = Math.min(g.dur, a + n * g.bar); }

/* the part of the song: the yellow frame stays in the middle, the song slides under the finger.
   at: the moment of the song on the left edge of the frame; k: pixels for one second; amp: one bar of the drawing every 5 pixels */
const WV = { c: $('#wave'), el: $('.wave'), amp: [], k: 1, w: 0, h: 0, d: 1, fw: 0, at: 0, drag: null, ani: 0, raf: 0, used: false };
const mmss = s => Math.floor((s + .02) / 60) + ':' + String(Math.floor((s + .02) % 60)).padStart(2, '0');
const slack = () => Math.max(0, S.song.dur - (S.b - S.a));
// the nearest bar the part can start on
function onBar(a, L){ const g = S.song; let best = g.downs[0]; for (const d of g.downs){ if (d + L > g.dur + .06) break; if (Math.abs(d - a) < Math.abs(best - a)) best = d; } return best; }
function drawWave(){ const g = S.song; if (!g) return; const { c, el } = WV, w = WV.w = el.clientWidth || app.clientWidth - 32, h = WV.h = el.clientHeight || 46, d = WV.d = Math.min(3, devicePixelRatio || 1); c.width = Math.round(w * d); c.height = Math.round(h * d);
  WV.fw = Math.round(w * .62); WV.k = WV.fw / (S.b - S.a); WV.at = S.a; el.style.setProperty('--fw', WV.fw + 'px');
  const r = g.an.rms, dt = 5 / WV.k, n = Math.ceil(g.dur / dt); WV.amp = Array.from({ length: n }, (_, i) => { let m = 0; for (let k = Math.floor(i * dt * E.FPS), e = Math.max(k + 1, Math.floor((i + 1) * dt * E.FPS)); k < e && k < r.length; k++) m = Math.max(m, r[k]); return m; });
  $$('.lens button').forEach(b => { const l = +b.dataset.len; b.classList.toggle('on', l === S.len); b.setAttribute('aria-pressed', l === S.len); if (l) b.setAttribute('aria-disabled', l > 15 && g.dur < l * .8); }); label(); paintWave(); }
function label(a){ const e = $('.wl'), s = a == null ? S.a : a, move = slack() > S.song.bar * .5, hint = move && !WV.used, x = !move ? t('wAll', { s: Math.round(S.song.dur) }) : hint ? t('wHint') : mmss(s) + '  –  ' + mmss(s + S.b - S.a); if (e.textContent !== x) e.textContent = x; e.classList.toggle('hint', hint); WV.el.classList.toggle('hint', hint); WV.el.classList.toggle('all', !move);
  WV.el.setAttribute('aria-valuemin', 0); WV.el.setAttribute('aria-valuemax', Math.round(slack())); WV.el.setAttribute('aria-valuenow', Math.round(s)); WV.el.setAttribute('aria-valuetext', mmss(s) + ' – ' + mmss(s + S.b - S.a)); }
function paintWave(){ const { c, d, w, h, k, fw, amp } = WV, g = c.getContext('2d'), x0 = (w - fw) / 2, x1 = x0 + fw, o = x0 - WV.at * k, now = cur && cur.loop && !WV.drag ? cur.pos() : -1; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  for (let j = Math.max(0, Math.floor(-o / 5) - 1); j < amp.length; j++){ const X = o + j * 5 + 1; if (X > w) break; const s = WV.at + (X + 1.5 - x0) / k, bh = Math.max(3, amp[j] * (h - 16)); g.fillStyle = X + 2 < x0 || X + 1 > x1 ? '#b3c7e1' : s <= now ? '#0a0d14' : '#1f6fd6'; g.beginPath(); if (g.roundRect) g.roundRect(X, (h - bh) / 2, 3, bh, 1.5); else g.rect(X, (h - bh) / 2, 3, bh); g.fill(); }
  if (now >= WV.at){ g.fillStyle = '#ff3d46'; g.fillRect(clamp(x0 + (now - WV.at) * k, x0 + 3, x1 - 5), 3, 2.5, h - 6); } }
// the wave goes to its place, and the song starts from there at once
function slideTo(a){ const L = S.b - S.a, from = WV.at, t0 = performance.now(), ms = clamp(180 + Math.abs(a - from) * WV.k * .7, 180, 420); S.a = a; S.b = Math.min(S.song.dur, a + L); cancelAnimationFrame(WV.ani); label();
  if (RM){ WV.at = a; paintWave(); } else { const f = n => { const q = Math.min(1, (n - t0) / ms); WV.at = a + (from - a) * Math.pow(1 - q, 3); if (q < 1) WV.ani = requestAnimationFrame(f); if (!cur) paintWave(); }; WV.ani = requestAnimationFrame(f); } loopReady(); }
function setLen(l){ const g = S.song; if (l > 15 && g.dur < l * .8) return toast(t('tLen', { s: Math.round(g.dur) })); S.len = l; if (l > 15) count('len_' + l); paint(); const L = nBars(l) * g.bar; S.a = onBar(S.a, L); S.b = Math.min(g.dur, S.a + L); drawWave(); loopReady(); }
{ const el = WV.el; let v = 0, lx = 0, lt = 0;
  el.addEventListener('pointerdown', e => { if (!S.song || S.s !== 'ready') return; const r = el.getBoundingClientRect(); cancelAnimationFrame(WV.ani); WV.drag = { x: e.clientX, a: WV.at, z: el.clientWidth / r.width, l: r.left, moved: false }; v = 0; lx = e.clientX; lt = e.timeStamp; try { el.setPointerCapture(e.pointerId); } catch(x){} });
  el.addEventListener('pointermove', e => { const D = WV.drag; if (!D) return; const dx = (e.clientX - D.x) * D.z; if (!D.moved){ if (Math.abs(dx) < 4) return; D.moved = true; el.classList.add('held'); stopSong(.12); }
    const m = slack(), a = D.a - dx / WV.k; WV.at = a < 0 ? a * .3 : a > m ? m + (a - m) * .3 : a; const dt = Math.max(1, e.timeStamp - lt); v += ((lx - e.clientX) * D.z / WV.k / dt - v) * .4; lx = e.clientX; lt = e.timeStamp; if (m > S.song.bar * .5) WV.used = true; label(onBar(WV.at, S.b - S.a)); paintWave(); });
  const up = e => { const D = WV.drag; if (!D) return; WV.drag = null; el.classList.remove('held'); const L = S.b - S.a; if (D.moved){ if (e.timeStamp - lt > 90) v = 0; return slideTo(onBar(clamp(WV.at + v * 260, 0, slack()), L)); }
    const x = (e.clientX - D.l) * D.z - WV.w / 2; if (e.type === 'pointerup' && Math.abs(x) > WV.fw / 2 && slack() > S.song.bar * .5){ WV.used = true; slideTo(onBar(clamp(S.a + x / WV.k, 0, slack()), L)); } };   // a tap beside the frame: the song comes there
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: 8, PageUp: -8 }[e.key]; if (!k || !S.song || S.s !== 'ready') return; e.preventDefault(); WV.used = true; slideTo(onBar(clamp(S.a + k * S.song.bar, 0, slack()), S.b - S.a)); }); }
function loopReady(){ if (S.s !== 'ready' || document.hidden) return; const h = playSong(S.a, { loop: true, gain: .8 }); cancelAnimationFrame(WV.raf); const f = () => { if (cur !== h) return; if (!WV.drag) paintWave(); WV.raf = requestAnimationFrame(f); }; f(); }

/* ================= camera ================= */
const inApp = () => /Instagram|FBAN|FBAV|musical_ly|TikTok|Snapchat|Line\//i.test(navigator.userAgent);
async function openStream(){ const v = { facingMode: S.facing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, a = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
  let err; for (const c of [{ video: v, audio: a }, { video: { facingMode: S.facing }, audio: true }, { video: true, audio: true }]){ try { return await navigator.mediaDevices.getUserMedia(c); } catch(e){ err = e; if (/NotAllowed|Security/.test(e.name)) throw e; } } throw err; }
/* The microphone, listened to while a take is filmed: how late the song is heard is measured there (caler.js, late). One ear for each camera opened */
let ear = null; function deaf(){ if (ear) for (const x of [ear.n, ear.a, ear.z]) try { x.disconnect(); } catch(e){} ear = null; }
function listen(){ if (ear && ear.s === S.stream) return ear; deaf(); try { if (!S.stream.getAudioTracks().length) return null; const n = ac.createMediaStreamSource(S.stream), a = ac.createAnalyser(), z = ac.createGain(); a.fftSize = 32768; z.gain.value = 0; n.connect(a); a.connect(z); z.connect(ac.destination); ear = { s: S.stream, n, a, z, lag: null }; } catch(e){ console.warn('ear', e); } return ear; }
function closeStream(){ deaf(); if (S.stream) S.stream.getTracks().forEach(k => k.stop()); S.stream = null; }
/* The camera taken by a call or by another app, unplugged, or closed by the phone while the page was away: what it had begun is dropped, never kept with a black or frozen picture, and it is
   opened again. The takes already filmed stay */
const dead = () => !!S.stream && S.stream.getTracks().some(k => k.readyState === 'ended');
function lost(why){ const on = S.s === 'rec' || S.s === 'count'; if (dead()){ closeStream(); app.classList.remove('cam'); } if (on){ hold(); if (!document.hidden) toast(t(why || 'tCam'), 4500); }
  if (!document.hidden && !S.stream && ['ready', 'between', 'rec', 'count'].includes(S.s)) camOn().catch(() => {}); }
async function camOn(){ if (S.mode !== 'demo' && dead()) closeStream(); if (S.mode === 'demo'){ app.dataset.cam = 'back'; camDemo(S.takes.length); return; } audioCam(true); if (!S.stream){ const p = S.soon; S.stream = await (p ? p.catch(e => { if (/NotAllowed|Security/.test(e.name)) throw e; return openStream(); }).finally(() => { S.soon = null; }) : openStream()); const st = S.stream; st.getTracks().forEach(k => k.addEventListener('ended', () => { if (S.stream === st) lost(); })); } app.dataset.cam = S.facing === 'user' ? 'front' : 'back'; camK = 0; cam.removeAttribute('src'); cam.srcObject = S.stream; cam.loop = false; await cam.play().catch(() => {}); app.classList.add('cam'); }
const DEMO = [3, 2, 1]; let camK = 0;
function camDemo(i){ const k = DEMO[Math.min(2, i)]; cam.srcObject = null; cam.muted = true; cam.loop = true; app.classList.add('cam'); DEMO.forEach(j => whole(takeUrl(j)));
  if (camK === k){ cam.play().catch(() => {}); return; } camK = k; whole(takeUrl(k)).then(u => { if (camK !== k) return; cam.src = u; cam.play().catch(() => {}); }); }
function camOff(){ app.classList.remove('cam'); setTimeout(() => { if (!app.classList.contains('cam')){ cam.pause(); closeStream(); audioCam(false); } }, 420); }
/* the button of the home. The song first, then the camera: the order of the V1. The V2 opened the camera first, and the first night most people let it open, then left on the question of the
   song without touching anything (30/12: 49 % went from the button to a song, against 79 % in the V1) */
function begin(){ if (S.song) return askCam(); if (S.s !== 'live') go('live'); openPan('song'); }
/* The song is in: the phone is asked for its camera at once, while the page looks for the beat (S.soon). It has already said yes: no screen to say « Autoriser », the camera is there */
function early(){ if (S.stream || S.soon || S.pend.length || S.mode === 'demo' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return; audioCam(true); const p = S.soon = openStream(); p.catch(() => {}); }
function noCam(){ const p = S.soon; S.soon = null; if (p) p.then(s => { if (S.stream !== s) s.getTracks().forEach(k => k.stop()); if (!S.stream) audioCam(false); }, () => {}); }   // the song could not be read, or they left: it is given back
async function askCam(){ actx(); if (S.s === 'home' && S.song && S.takes.length >= need()) return wrap(); if (S.stream){ if (S.mode !== 'demo') app.classList.add('cam'); return camLive(); }
  if (S.mode === 'demo'){ go('ask'); await wait(320); if (S.s === 'ask'){ camOn(); camLive(); } return; }
  const run = ++S.run, here = S.soon && await Promise.race([S.soon.then(() => 1, () => 0), wait(60)]) === 1; if (run !== S.run) return noCam(); if (!here) go('ask');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return camNo();
  try { await camOn(); count('take_cam_open'); if (run !== S.run){ if (S.s === 'home') camOff(); return; } camLive(); } catch(e){ if (run === S.run) camNo(); } }
function camNo(){ count('take_cam_denied'); go('live'); openPan(inApp() ? 'insta' : 'denied'); }
function camLive(){ if (S.song){ go('ready'); loopReady(); } else { go('live'); openPan('song'); } }

/* ================= song ================= */
async function useSong(get, name, known, file){ S.k7n = name; openPan('got'); actx(); stopSong(.2); const t0 = performance.now(), me = useSong.on = {}, gone = () => useSong.on !== me || S.pan !== 'got', hold = ms => wait(Math.max(30, ms - (performance.now() - t0)));
  try { let ab = await get(); if (!ab.getChannelData) ab = await E.decode(ab); await hold(480); if (gone()) return;   // 480 ms: its name has written itself on the cassette
    early(); await wait(30); if (!await loadSong(ab, name, known, gone)) return noCam(); S.song.file = file || null; S.words = false; count('step_song'); }
  catch(e){ console.warn('song', e); noCam(); if (file) count('song_ko'); if (gone()) return; toast(t('tSong')); return openPan('song'); }
  await hold(1000); if (gone()) return noCam(); if (S.pend.length) return takeFiles(); afterSong(); }
function afterSong(){ if (S.mode === 'demo' || S.stream){ go('ready'); loopReady(); camOn().catch(() => {}); } else if (S.takes.length >= 2) build(); else askCam(); }
// « Tu ne trouves pas ton son ? »: on an iPhone the song has to go to Files first (one way per app); on an Android it only has to be in the phone. On a computer the link is not there
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1, DROID = /Android/.test(navigator.userAgent);
/* 30/12, seen on Clarity: most of those who opened Files had their song in BandLab, went there and never came back. BandLab gives a video of the song (« Download as Video »), and any app that
   plays it can be recorded on the screen: both land with the videos of the phone, no Files needed. So BandLab comes first, and its button opens the videos */
function finder(k){ const vid = k === 'bl' || k === 're', l = t(k === 'wa' && !IOS ? 'sfwa2' : 'sf' + k); $('#sfP').textContent = t(vid ? 'sfPv' : IOS ? 'sfP' : 'sfP2'); $('#sfGo').textContent = t(vid ? 'sfGv' : IOS ? 'sfGo' : 'sfGo2'); $('#sfGo').dataset.a = vid ? 'song-video' : 'song-file';
  $$('[data-find]').forEach(b => { const on = b.dataset.find === k; b.hidden = b.dataset.find === 'ad' && !IOS; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $$('[data-p=find] .stp li').forEach((e, i) => { e.hidden = !l[i]; $('span', e).textContent = l[i] || ''; }); }
/* « Pas maintenant ? »: the page opened inside Instagram is lost as soon as it is closed. The link goes where they want (their messages, their notes) */
async function keepLink(){ count('song_later'); const url = location.origin + (S.lang === 'fr' ? '/fr/' : '/') + '?ref=later'; if (navigator.share) try { return await navigator.share({ title: 'Stalak', url }); } catch(e){ if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast(t('ltOk'), 3500); } catch(e){ toast(url.split('//')[1], 9000); } }
/* The browser that an Android app opens inside itself (Instagram, Facebook, TikTok…) has no share sheet and lets no video made in a page be saved: whatever is made there stays there (30/12, the first
   night: someone paid there, touched « Save » and « Share » five times, and had to do it all again in Chrome). So the button of the home opens the phone's own browser, on the same visit, before
   anything is made. An app that keeps the link for itself, or TikTok: a panel shows the two taps to do. On an iPhone these browsers can save: nothing changes there */
const UA = navigator.userAgent, STUCK = DROID && (inApp() || /FB_IAB|Barcelona|Bytedance|trill_|Telegram/i.test(UA)) && !navigator.canShare;
const APP = [[/Barcelona/, 'Threads'], [/Instagram/i, 'Instagram'], [/musical_ly|TikTok|Bytedance|trill_/i, 'TikTok'], [/Snapchat/i, 'Snapchat'], [/MESSENGER|Orca/, 'Messenger'], [/FBA[NV]|FB_IAB/, 'Facebook'], [/Line\//, 'LINE'], [/Telegram/i, 'Telegram']].find(a => a[0].test(UA)), appN = () => APP ? APP[1] : t('ouA');
V2.leave = u => { location.href = u; };
function outLink(){ const q = new URLSearchParams(location.search); q.delete('fbclid'); if (!q.get('ref') && !q.get('utm_source')){ let r = null; try { r = sessionStorage.getItem('stalak:ref'); } catch(e){} q.set('ref', r && r !== 'other' ? r : APP ? APP[1].toLowerCase() : 'app'); }
  q.set('go', V2.vid); return 'intent://' + location.host + location.pathname + '?' + q + '#Intent;scheme=https;end'; }
function outside(){ const tk = !!APP && APP[1] === 'TikTok'; count('home_out'); $('#ouP').textContent = t('ouP', { n: appN() }); $('[data-a=out-go]').hidden = tk; if (tk) return openPan('out'); toast(t('tOut'), 1900); let left = false; const f = () => { left = left || document.hidden; }; document.addEventListener('visibilitychange', f);
  setTimeout(() => { document.removeEventListener('visibilitychange', f); if (!left && S.s === 'home' && !S.pan && !pageOn()) openPan('out'); }, 1700); V2.leave(outLink()); }
const enter = () => STUCK && !S.stay && !V2.on ? outside() : begin();
// the name shown for a song: its file's. The number a phone gives to a file (« inbound4829… », « AUD-2025… ») says nothing to anybody
const songName = f => { const n = f.name.replace(/\.[^.]+$/, '').trim(); return !n || /^(inbound|msf|document|primary|raw|audio)[\W_]*\d{4,}$/i.test(n) || /^(AUD|PTT)-\d{8}-WA\d+/i.test(n) || /^WhatsApp (Audio|Ptt|Video)/i.test(n) || /^[\d\s_.:()-]{8,}$/.test(n) || /^[0-9a-f-]{16,}$/i.test(n) ? t('song') : n.slice(0, 24); };
const demoSong = () => useSong(() => fetch(EX + 'song.mp3').then(r => r.arrayBuffer()), 'neva die', NEVA);

/* ================= filming ================= */
const MIME = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1,opus', 'video/mp4;codecs=vp9,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
const buzz = x => { try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(x); } catch(e){} };
const ring = p => rec.style.setProperty('--p', clamp(p * 100, 0, 100).toFixed(2));
function shot(v, mir){ const c = document.createElement('canvas'); c.width = 180; c.height = 240; const g = c.getContext('2d'), vw = v.videoWidth, vh = v.videoHeight; if (!vw) return 'a/t1.jpg'; const k = Math.max(180 / vw, 240 / vh), w = 180 / k, h = 240 / k; if (mir){ g.translate(180, 0); g.scale(-1, 1); } try { g.drawImage(v, (vw - w) / 2, (vh - h) * .22, w, h, 0, 0, 180, 240); return c.toDataURL('image/jpeg', .8); } catch(e){ return 'a/t1.jpg'; } }
/* one tap films the three takes, one after the other, and the edit starts by itself. A tap never loses anything:
   during a take it says « this one is done », between two takes it goes at once, at the end it goes to the edit.
   i: this take is filmed again, and the old one is only let go of once the new one is there. how: 'hold' = it waits for a tap, 'redo' = filmed again, 'short' = it was cut too early */
async function session(i, how){ const run = ++S.run; S.only = i == null ? null : i; if (S.only == null && S.takes.length >= need()) return wrap();
  for (;;){ const n = S.only == null ? S.takes.length : S.only; if (how != null && !await between(run, n, how)) return;
    const r = await oneTake(run, n); if (run !== S.run || !r) return;
    // cut as soon as it had begun: nothing starts again by itself, the red button is waited for (30/12: seen on Clarity, the 3, 2, 1 came back over and over, and the person left)
    if (r === 'again'){ if (!S.takes.length){ outTake(); toast(t('tShort'), 4000); return; } how = 'short'; continue; }
    if (S.takes.length >= need()) break; S.only = null; how = ''; }   // a take filmed again between two others: on with the missing ones
  wrap(run); }
// they are all there. After filming, the edit starts by itself; coming back from the edit, nothing starts alone
async function wrap(run){ S.auto = run != null; app.classList.toggle('auto', S.auto); $('#mas img').src = S.auto ? 'a/m-bravo.webp' : 'a/m-pointe.webp'; $('#mas .bub').textContent = t(S.auto ? 'tipW' : 'tipB'); go('wrap'); if (S.auto){ await wait(2100); if (run === S.run && S.s === 'wrap') build(); } }
// not ready yet: it waits, the takes already filmed are kept
function hold(){ $('#cd').innerHTML = ''; if (S.takes.length) return session(S.only, 'hold'); outTake(); }
// out of the filming, by the arrow or « back »: the takes stay, and the red button goes on with the missing ones
function outTake(){ S.run++; S.only = null; stopSong(.15); $('#cd').innerHTML = ''; if (S.takes.length >= need()) return wrap(); go('ready'); setTimeout(loopReady, 260); if (S.mode === 'demo') camDemo(S.takes.length); }
async function oneTake(run, n){ const demo = S.mode === 'demo', g = S.song; S.cur = n; S.cut = false; stopSong(); go('count'); ring(0); chip(t('take', { n: n + 1, x: Math.max(need(), n + 1) }));
  if (demo) camDemo(n); else if (!S.stream || dead()) try { await camOn(); } catch(e){ camNo(); return false; }
  const cd = $('#cd'), show = (x, ms, go_) => { cd.innerHTML = ''; const b = document.createElement('b'); b.textContent = x; if (go_) b.className = 'go'; b.style.setProperty('--cd', ms + 'ms'); cd.append(b); };
  for (let i = S.timer; i > 3; i--){ show(i, 1000); await wait(1000); if (run !== S.run) return false; }
  if (!demo) count('step_passage');
  // the 3-2-1 falls on the beat, and the song already plays under it
  let u = g.beat; while (u < .62) u *= 2; const lead = 3 * u, L = S.b - S.a; let mr = null, ch = [], recAt = 0, on = 0, bad = false; const hear = demo ? null : listen(), shots = [];
  if (!demo){ const mime = MIME.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)); mr = new MediaRecorder(S.stream, Object.assign({ videoBitsPerSecond: 8e6, audioBitsPerSecond: 192000, videoKeyFrameIntervalDuration: 1000 }, mime ? { mimeType: mime } : {})); mr.ondataavailable = e => e.data && e.data.size && ch.push(e.data); mr.onerror = () => { bad = true; }; const st = new Promise(r => { mr.onstart = () => { on = performance.now() - recAt; r(); }; setTimeout(r, 900); }); recAt = performance.now(); try { mr.start(1000); } catch(e){ console.warn('recorder', e); closeStream(); lost(); return false; } await st; }
  const drop = () => { cd.innerHTML = ''; if (mr && mr.state !== 'inactive') try { mr.stop(); } catch(e){} }; await awake(); if (run !== S.run){ drop(); return false; }
  const h = playSong(S.a - lead, { delay: .12 }), abort = () => { drop(); if (cur === h) stopSong(.15); return false; }; let last = 4, ask = lead - .9; const offs = [];
  // eight short pieces of what the microphone hears, over the whole take
  let lp = -9, lt = performance.now(); const broken = () => { if (demo) return false; const now = performance.now(), p = h.pos(); if (p !== lp){ lp = p; lt = now; } const why = mr.state === 'inactive' || bad ? 'tCam' : now - lt > 450 && !document.hidden ? 'tSnd' : ''; if (!why) return false; if (why === 'tSnd') awake(); drop(); lost(why); return true; };
  const step = Math.max(.72, (lead + L - .9) / 8), heed = () => { if (!hear || shots.length > 7 || !hear.a.getFloatTimeDomainData || h.pos() < S.a - ask) return; const x = new Float32Array(hear.a.fftSize); hear.a.getFloatTimeDomainData(x); shots.push({ x, sr: ac.sampleRate, p: h.pos() }); ask -= step; };
  while (true){ if (run !== S.run || broken()) return abort(); const p = h.pos() - S.a; offs.push(h.pos() - (performance.now() - recAt) / 1000); heed(); if (p >= -.02) break; const k = clamp(Math.ceil(-p / u), 1, 3); if (k !== last){ last = k; show(k, u * 1000); } await new Promise(r => requestAnimationFrame(r)); }
  cd.innerHTML = ''; go('rec'); buzz(18);
  if (demo){ cam.loop = false; cam.currentTime = DEMO[n] === 1 ? 0 : (S.a + LOOP) % LOOP; cam.play().catch(() => {}); }
  // example mode: takes are shortened, so nobody has to wait
  const real = demo ? Math.min(L, n < 2 ? 3.057 : 2.75) : Math.min(L, g.dur - S.a); let thumb = null, q = 0;
  while (true){ if (run !== S.run || broken()) return abort(); const p = h.pos() - S.a; q = clamp(p / real, 0, 1); ring(q); bars(q); chip(t('take', { n: n + 1, x: Math.max(need(), n + 1) }) + ' · ' + fmtS(L * (1 - q))); if (!thumb && q > .45) thumb = shot(cam, !demo && S.facing === 'user'); if (q >= 1 || S.cut) break; offs.push(h.pos() - (performance.now() - recAt) / 1000); heed(); await new Promise(r => requestAnimationFrame(r)); }
  // stopped by a tap: long enough, it is kept as it is; too short, the same take starts again
  const lat = (ac.outputLatency || ac.baseLatency || 0); if (S.cut && q < .4 && L * q < 5){ abort(); return 'again'; } stopSong(.35); thumb = thumb || shot(cam, !demo && S.facing === 'user');
  const k = demo ? demoTake(DEMO[n]) : { thumb, mir: S.facing === 'user', off: S.a, dur: L };
  if (!demo){ if (!S.cut) await wait(140); const end = new Promise(r => { mr.onstop = r; setTimeout(r, 2500); }); mr.stop(); k.dur = (performance.now() - recAt) / 1000; offs.sort((a, b) => a - b); const c = { at: offs[offs.length >> 1], lat, on: on / 1000, len: k.dur, shots, hear }; k.off = placed(c, null); k.ready = end.then(() => finish(k, new File(ch, 'take.' + (/mp4/.test(mr.mimeType) ? 'mp4' : 'webm'), { type: mr.mimeType.split(';')[0] }), c)); }
  S.takes[n] = k; k.own = !demo; count(n > 1 ? 'step_take3' : 'step_take1'); buzz([14, 50, 14]); fly(k.thumb, n); return true; }
/* Where a take starts in the song: what the rapper HEARD when the camera took its first picture. at: where the page was in the song when the recorder was started, len: until it was stopped.
   - its first picture is the first one to come after that. Safari only takes them from its « start » event on (on), and gives each its true time. The others say « start » once a first picture
     is through, .042 s after it came (the same on a Mac and on a slow computer), except the very first time, when their encoder has to wake up: then its length says more
   - that picture was seen by the camera a little before it got here (CAM), and the song was heard a little after the page played it: measured by the microphone (lag, less the time the
     microphone itself takes, MIC), or else what the browser says (lat) */
const CAM = .05, MIC = .03, WEBKIT = IOS || /Safari/.test(UA) && !/Chrom|Android/.test(UA);
function placed(c, r){ const p = 1 / clamp(r && r.fps || 30, 15, 60), end = r ? c.len - r.dur : 0; let first;
  if (WEBKIT){ const lo = Math.max(c.on, end), hi = r ? Math.min(c.on + p, end + p) : c.on + p; first = hi > lo ? (lo + hi) / 2 : c.on + p / 2; }
  else first = clamp(Math.min(c.on - .042, Math.max(p, r ? end - .012 : 0)), 0, .15);
  return c.at + first - CAM - (c.lag == null ? c.lat : c.lag - MIC); }
// what the app does after a take: right duration, then its place in the song
async function finish(k, file, c){ k.bad = file.size < 2000; let blob = file, r = null; try { r = await E.remuxTake(file); if (r){ blob = new Blob([r.buf], { type: 'video/mp4' }); k.dur = r.dur; } } catch(e){} k.url = URL.createObjectURL(blob); k.file = blob; k.name = 'take';
  const g = S.song; try { const q = c.shots.length > 3 ? await Caler.late(g.mono, g.sr, c.shots) : null; c.shots.length = 0; if (q && q.sure) c.lag = q.lag; k.ear = q; } catch(e){ console.warn('ear', e); }
  // the song was not heard this time: the way it is listened to does not change from one take to the next
  if (c.lag != null && c.hear) c.hear.lag = c.lag; else if (c.hear && c.hear.lag != null) c.lag = c.hear.lag; const est = k.off = placed(c, r); k.lag = c.lag;
  // the microphone could not be listened to here: the sound of the take itself says when the place is far from the right one (a recorder puts its sound within a tenth of a second of its pictures, no better)
  if (c.lag == null) try { const buf = await E.decode(await file.arrayBuffer()); await wait(20); const m = E.toMono(buf), i0 = Math.max(0, Math.floor((est - 1.2) * g.sr)), i1 = Math.min(g.mono.length, Math.ceil((est + k.dur + 1.2) * g.sr)), al = E.align(E.analyse(g.mono.slice(i0, i1), g.sr), E.analyse(m, buf.sampleRate)),
    o = (al.cands || [al.offset]).map(o => o + i0 / g.sr).sort((a, b) => Math.abs(a - est) - Math.abs(b - est))[0]; k.conf = al.conf; if (al.conf > 6 && Math.abs(o - est) > .12 && Math.abs(o - est) < .5) k.off = o; } catch(e){ console.warn('align', e); } }
function fly(url, i){ const r = app.getBoundingClientRect(), z = app.clientWidth / r.width, sl = $$('.slot')[i]; if (RM || !sl) return; const W = app.clientWidth, H = app.clientHeight, w = Math.min(W * .62, H * .42), h = w * 58 / 45, x = (W - w) / 2, y = H * .16; const f = document.createElement('div'); f.className = 'fly'; f.style.cssText = `width:${w}px;height:${h}px;background-image:url("${url}")`; app.append(f);
  requestAnimationFrame(() => { const q = sl.getBoundingClientRect(), dy = parseFloat(getComputedStyle(dock).getPropertyValue('--x') || 0); const X = (q.left - r.left) * z, Y = (q.top - r.top) * z + dy, k = q.width * z / w; const an = f.animate([{ transform: `translate(${x}px,${y}px) scale(.94)`, opacity: 0 }, { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1, offset: .2 }, { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1, offset: .42, easing: 'cubic-bezier(.645,.045,.355,1)' }, { transform: `translate(${X}px,${Y}px) scale(${k})`, opacity: 1 }], { duration: 860, easing: 'cubic-bezier(.165,.84,.44,1)', fill: 'forwards' }); const e = $$('.slot')[i]; e.style.visibility = 'hidden'; an.onfinish = () => { e.style.visibility = ''; f.remove(); }; }); }
// between two takes: one sentence, five seconds, and it goes again. how: 'hold' and 'short' wait for a tap. true: it is still this session's turn
async function between(run, n, how){ const short = how === 'short', redo = S.only != null; S.cur = n; S.paused = short || how === 'hold'; S.re = short || redo; $('#mas img').src = S.re || n < 2 ? 'a/m-pouce.webp' : 'a/m-bravo.webp'; $('#mas .bub').textContent = short ? t('tShort') : redo ? t('tipR', { n: n + 1 }) : t(n + 1 < need() ? 'tip2' : 'tip3'); go('between'); if (S.mode === 'demo') setTimeout(() => { if (run === S.run) camDemo(n); }, 700);
  S.now = false; let left = 5, l = performance.now(); const num = $('.num');
  while (left > 0 && !S.now){ if (run !== S.run) return false; const p = performance.now(); if (!S.paused) left -= (p - l) / 1000; l = p; ring(1 - left / 5); const x = String(Math.ceil(left) || 1); if (num.textContent !== x) num.textContent = x; await new Promise(r => requestAnimationFrame(r)); } return run === S.run; }

/* ================= videos already on the phone (importer.js reads them) ================= */
const nick = n => { const x = (n || '').replace(/\.[^.]+$/, ''); return x.length > 20 ? x.slice(0, 18) + '…' : x || t('aVid'); };
async function takeFiles(){ if (!S.song) return openPan('song'); const all = S.pend.splice(0), list = all.slice(0, Math.max(0, 5 - S.takes.length)), bad = [], say = x => { $('#tWait').textContent = x; }, news = []; say(t(all[0] === 'demo' ? 'wTakes' : 'wTake1')); openPan('wait'); await wait(60);
  if (all[0] === 'demo'){ await wait(1200); demoTakes(); }
  else for (let i = 0; i < list.length; i++){ if (list.length > 1) say(t('wTake', { i: i + 1, n: list.length })); try { const k = await Importer.take(list[i], S.song); k.file = list[i]; S.takes.push(k); } catch(e){ console.warn('video', e); bad.push([nick(list[i].name), e.why || 'pic']); } await wait(0); }
  const n = S.takes.length, real = all[0] !== 'demo'; if (n && real){ const mine = WV.used && [S.a, S.b]; Importer.agree(S.takes); bestPart();
    // the part he chose himself stays, as long as the videos show it
    if (mine){ const q = seenIn(mine[0], Math.max(1, Math.round((mine[1] - mine[0]) / S.song.bar))); if (q.whole && q.who.size >= Math.min(2, n)) [S.a, S.b] = mine; else if (Math.abs(S.a - mine[0]) > .1) news.push(t('tMoved')); } }
  else if (n) bestPart(); drawWave();
  if (real){ const odd = S.takes.filter(k => k.odd), who = n && seenIn(S.a, Math.max(1, Math.round((S.b - S.a) / S.song.bar))).who, far = S.takes.filter((k, i) => !k.free && !who.has(i));
    if (odd.length) news.unshift(odd.length > 1 ? t('tOdds', { x: odd.length }) : t(odd[0].odd === 'none' ? 'tMute' : 'tOdd', { n: nick(odd[0].name) })); if (far.length && n > 1) news.unshift(t('tFar', { n: nick(far[0].name) })); if (all.length > list.length) news.push(t('tMax'));
    if (bad.length && n) news.unshift(bad.length > 1 ? t('tBad', { x: bad.length }) : t('nv' + bad[0][1], { n: bad[0][0] })); }
  if (real && n) ['step_passage', 'take_import', 'step_take1'].forEach(x => count(x)); if (real && n > 2) count('step_take3'); tell(news); if (n >= 2) return build(); if (!n) return noVideo(t(bad.length > 1 ? 'nvTn' : 'nvT'), bad.slice(0, 3).map(([x, why]) => t('nv' + why, { n: x })).join(' ')); if (S.stream || S.mode === 'demo'){ go('ready'); loopReady(); } else noVideo(t('oneT'), t('oneP')); }
// nothing to show yet: what happened, and the two ways to go on
function noVideo(h, p){ $('#nvT').textContent = h; $('#nvP').textContent = p; if (S.s !== 'live') go('live'); openPan('novid'); }
// what there is to say about the videos, one thing at a time
async function tell(l){ for (const x of l.slice(0, 3)){ toast(x, 4400); await wait(4700); } }
function demoTake(i){ const k = { n: i, off: 0, dur: i === 1 ? 2.87 : 12.23, loop: LOOP, thumb: ['', 'a/t1.jpg', 'a/t2.jpg', 'a/t3.jpg'][i], mir: false }; k.ready = whole(takeUrl(i)).then(async u => { k.url = u; k.file = k.file || await (await fetch(u)).blob(); }); return k; }
const demoTakes = () => { S.takes = DEMO.map(demoTake); };

/* ================= the edit ================= */
// where a take is, in its own file, at a moment of the song
const inTake = (T_, s) => T_.loop ? ((s - T_.off) % T_.loop + T_.loop) % T_.loop : s - offOf(T_);
// the effects of the panel, and what they are made of in the edit. Blink and 1, 2, 3 are gone: the owner sorted them out on 30/12, 21:11 (montage.js still knows how to do them)
const KIND = { replay: ['replay'], slow: ['glisse', 'lent'] }, BASE = Object.keys(KIND), TL = $$('.tl'), isSt = k => Montage.STYLES.includes(k); for (const k of Montage.STYLES) KIND[k] = [k];
let OLD = false, faceRows = null;   // OLD: a take cannot be read picture by picture here, its <video> is used instead
const DONE = BASE.flatMap(k => KIND[k]), canDo = () => OLD ? [] : window.Ralenti && Ralenti.warm(Lecteur.W, Lecteur.H) ? DONE : DONE.filter(k => !Montage.SPEED[k]);
const styleDo = () => !OLD && !!window.Styles && Styles.warm(Lecteur.W, Lecteur.H) && Styles.ok();
const forFilm = T_ => ({ id: T_.url, sp: T_.sp, mir: T_.mir, at: p => clamp(inTake(T_, S.a + p), 0, Math.max(0, T_.dur - .02)) });
// a third of the frame, as a part of the height of a picture that fills a phone's screen: a repeated shot must hold the whole face in it
const third = () => { const [w, h] = S.fmt.split(':').map(Number); return h / w * 9 / 16 / 3; };
const rowsOf = T_ => (T_.n ? faceRows && faceRows[T_.n] : Lecteur.Faces.rows.get(T_.url)) || [];
/* The cuts are worked out once, with the place of every effect in them: turning an effect on or off never moves a cut, and the free snippet and the Pro one
   have the same cuts. S.edit: everything, S.plan: the shots, S.plan2: the shots with the effects chosen (all of them while none is: it is what the offers show) */
function makePlan(){ const g = S.song, r = E.rng(S.seed), P = E.PACES[S.pace], L = S.b - S.a, nb = Math.max(1, Math.round(L / g.bar)), shots = [], can = canDo();
  for (let i = 0; i < nb; i++){ const p = E.pickW(r, i % 4 === 3 ? P.last : P.bar); if (p.length === 1 && shots.length && shots[shots.length - 1] === 4 && g.bar < 1.7 && r() < P.hold) shots[shots.length - 1] = 8; else shots.push(...p); }
  const loops = S.takes.some(T_ => T_.loop), R = S.a % LOOP, marks = []; if (loops) for (let m = LOOP - R; m < L; m += LOOP) marks.push(m);
  const has = (k, a, b) => { const T_ = S.takes[k], x = inTake(T_, S.a + a + .06), y = inTake(T_, S.a + b - .06); return x >= 0 && y <= T_.dur && Math.abs(y - x - (b - a - .12)) < .01; };
  const face = (k, a, b) => { if (OLD) return null; const T_ = S.takes[k], x = inTake(T_, S.a + a + 1e-3); return Montage.faceIn(rowsOf(T_), x, x + b - a, third()); };
  // is a face seen all along a moment of a take? undefined: nobody has looked yet
  const seen = (k, a, b) => { const T_ = S.takes[k], x = inTake(T_, S.a + a + 1e-3), R = rowsOf(T_), l = []; for (let i = Math.floor(x / .2); i <= Math.ceil((x + b - a) / .2) && i * .2 <= T_.dur; i++) l.push(R[Math.max(0, i)]); return l.some(f => f === undefined) ? undefined : l.filter(f => f && f[4] >= .45).length >= l.length * .7 || null; };
  const see = what => (k, a, b) => { const T_ = S.takes[k], x = inTake(T_, S.a + a + 1e-3), R = Lecteur.Faces.saw[what].get(T_.url) || [], l = []; for (let i = Math.floor(x / .2); i <= Math.ceil((x + b - a) / .2) && i * .2 <= T_.dur; i++) l.push(R[Math.max(0, i)]); return l.includes(undefined) ? undefined : l.slice(1).includes(0) ? null : l.filter(Boolean).length >= l.length * (what === 'clean' ? 1 : .8) || null; };
  S.edit = Montage.plan({ beat: g.beat, L, one: loops ? -R : 0, shots, marks, seed: S.seed, want: new Set(can), n: S.takes.length, has, face, seen, hands: see('hands'), clean: see('clean') }); S.edit.can = can; S.edit.sty = styleDo(); S.fit = {}; S.plan = S.edit.cuts; dress(); }
function dress(){ if (!S.edit) return; S.plan2 = Montage.dress(S.edit, S.fx.size ? [...S.fx].flatMap(k => KIND[k]).filter(k => S.edit.can.includes(k) || S.edit.sty && isSt(k)) : S.edit.can, putNow()); strip(); }
/* S.put: the effects placed by hand, [{ type, a, b, mine, sig }]. As soon as one is moved, the others stay where they are too (mine: false), as long as the cuts are the same */
const sigOf = () => S.edit.cuts.map(c => c.k + ':' + c.a.toFixed(2)).join(), putNow = () => { if (!S.put.length) return S.put; const g = sigOf(); return S.put.filter(p => p.mine || p.sig === g); };
// a repeated shot is only kept once its face has been looked at, in the take itself: this takes one or two tenths of a second
const look = e => { const T_ = S.takes[e.k], x = inTake(T_, S.a + e.w0 + 1e-3); const z = [forFilm(T_), x, x + e.t - e.w0]; return e.need === 'hands' || e.need === 'clean' ? Lecteur.Faces.check(e.need, ...z) : Lecteur.Faces.find(...z); };
async function settle(run){ for (let i = 0; i < 40 && S.plan2 && S.plan2.wait; i++){ await look(S.plan2.fx.find(e => e.wait)); if (run !== S.run || !S.edit) return; dress(); } }
/* which effects have a place in these cuts: looked at when their panel opens, so that one that cannot be done is grey before anybody touches it.
   S.fit: the first place of each, null when it has none */
async function fits(){ const P = S.edit, F = S.fit; if (!P || OLD) return; for (const k of BASE){ if (k in F || !KIND[k].some(x => P.can.includes(x))) continue; let l = []; for (let i = 0; i < 12; i++){ l = Montage.dress(P, KIND[k].filter(x => P.can.includes(x))).fx.filter(e => KIND[k].includes(e.type)); const e = l.find(e => e.wait); if (!e) break; await look(e); if (P !== S.edit) return; } F[k] = l[0] || null; } fxBtns(); }
// how high the face is on the picture shown now, or in this take
const faceY = (k, p) => { const T_ = S.takes[k], R = T_ ? rowsOf(T_) : [], f = R[Math.round(inTake(T_, S.a + p) / .2)] || R.find(Boolean); return f ? f[1] + f[3] / 2 : .3; };
// the timeline: one colour for each take, and in yellow the places of the effects that are on
function strip(){ if (HD){ HD.old = true; return; } const L = S.edit.L; for (const tl of TL){ tl.innerHTML = ''; for (const c of S.plan){ const s = document.createElement('s'); s.className = 't' + c.k; s.style.flex = (c.b - c.a) + ' 0 0'; tl.append(s); }
    if (S.fx.size) for (const e of blocks()){ const b = document.createElement('b'), n = t('n_' + e.type); b.e = e; b.tabIndex = 0; b.setAttribute('role', 'button'); b.setAttribute('aria-label', t('fxMv', { n })); setB(b, e.a, e.b); if (isSt(e.type)) b.append(document.createElement('i')); const o = was1x.get(e.type); if (o && Math.abs(o - e.a) < .01) b.classList.add('still'); tl.append(b); }
    tl.append(tl.u = document.createElement('u')); tl.wide = Math.max(0, tl.clientWidth - 6); } was1x = new Map(S.fx.size ? blocks().map(e => [e.type, e.a]) : []); }
let HD = null, was1x = new Map(); const setB = (b, x, y) => { const L = S.edit.L; b.style.left = (x / L * 100).toFixed(2) + '%'; b.style.width = ((y - x) / L * 100).toFixed(2) + '%'; };
// the effects as they are on the strip: a look that goes over a cut is one block. fix: its line in S.put, when it has one
const blocks = () => { const m = new Map(); for (const e of S.plan2.fx){ if (e.wait && !e.fix) continue; const k = e.fix || e, o = m.get(k); if (e.fix && e.style) m.set(k, { type: e.type, a: e.fix.a, b: Math.min(e.fix.b, S.edit.L), fix: e.fix }); else if (!o) m.set(k, { type: e.type, a: e.w0, b: e.t, fix: e.fix }); } return [...m.values()]; };
/* an effect is slid along the strip, or its end is pulled: it jumps from beat to beat, only where it fits, and the others do not move. Nothing is worked out before the finger is lifted */
const near1 = (l, f, x) => l.reduce((p, q) => p === null || Math.abs(f(q) - x) < Math.abs(f(p) - x) ? q : p, null), howLong = e => { const n = Math.max(1, Math.round((e.b - e.a) / (2 * S.edit.u))); return t(n > 1 ? 'fxBn' : 'fxB1', { n }); };
function slideFx(tl){
  // what is under the finger: the end of an effect, even a very short one with another right after it, or the effect itself
  const under = e => { const at = e.target.closest('b'), x = e.clientX; if (!at) return [null]; const l = $$('b', tl).filter(b => b.e).map(b => { const r = b.getBoundingClientRect(); return { b, l: r.left, r: r.right, d: Math.abs(x - r.right), can: !!b.querySelector('i') }; }), on = l.find(o => x >= o.l && x <= o.r), k = l.filter(o => o.can && (x > o.r ? !on || o.d < 5 : o.d < Math.min(9, (o.r - o.l) * .32))).sort((p, q) => p.d - q.d)[0]; return k && k.d < 24 ? [k.b, true] : [on ? on.b : at, false]; };
  const end = ok => { const h = HD; if (!h || h.tl !== tl) return; HD = null; tl.done = performance.now(); h.tip.remove(); h.b.classList.remove('held'); if (!h.moved){ if (h.old) strip(); else if (ok){ h.tip.textContent = t('n_' + h.e.type); h.b.append(h.tip); setTimeout(() => h.tip.remove(), 1500); } return ok ? show1(h.e) : 0; } if (ok && (h.a !== h.e.a || h.z !== h.e.b)) return move1(h.e, h.a, h.z); if (ok && !h.can.some(q => h.pull ? Math.abs(q - h.e.b) > .05 : Math.abs(q.a - h.e.a) > .05)) toast(t(h.pull ? 'tFxNext' : 'tFxStay'), 2600); strip(); };
  tl.addEventListener('pointerdown', e => { const [b, pull] = under(e); if (!b || !b.e || HD || S.s !== 'pv') return; e.stopPropagation(); const all = blocks(), me = b.e, rest = all.filter(o => o !== me && !(o.type === me.type && o.a === me.a)).map(o => ({ type: o.type, style: isSt(o.type), w0: o.a, t: o.b }));
    const tip = document.createElement('em'); HD = { tl, b, e: me, x: e.clientX, id: e.pointerId, pull, a: me.a, z: me.b, moved: false, tip, sec: S.edit.L / tl.getBoundingClientRect().width, can: pull ? Montage.ends(S.edit, me, rest) : Montage.places(S.edit, me, rest) }; try { tl.setPointerCapture(e.pointerId); } catch(x){} });
  tl.addEventListener('pointermove', e => { const h = HD; if (!h || h.tl !== tl || e.pointerId !== h.id) return; const d = e.clientX - h.x; if (!h.moved){ if (Math.abs(d) < 5) return; h.moved = true; h.b.classList.add('held'); h.b.append(h.tip); } const s = d * h.sec;
    if (h.pull){ const z = near1([...h.can, h.e.b], q => q, h.e.b + s); h.z = z; } else { const p = near1([...h.can, h.e], q => q.a, h.e.a + s); h.a = p.a; h.z = p.b; } setB(h.b, h.a, h.z); h.tip.textContent = h.pull ? howLong({ a: h.a, b: h.z }) : t('n_' + h.e.type); });
  tl.addEventListener('pointerup', () => end(true)); for (const k of ['pointercancel', 'lostpointercapture']) tl.addEventListener(k, () => end(false)); tl.addEventListener('touchmove', e => { if (HD && e.cancelable) e.preventDefault(); }, { passive: false });
  tl.addEventListener('keydown', e => { const b = e.target.closest('b'), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!b || !b.e) return; if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); e.stopPropagation(); return show1(b.e); } if (!d) return; e.preventDefault(); e.stopPropagation(); const me = b.e, rest = blocks().filter(o => !(o.type === me.type && o.a === me.a)).map(o => ({ type: o.type, style: isSt(o.type), w0: o.a, t: o.b }));
    if (e.shiftKey){ const l = Montage.ends(S.edit, me, rest).filter(z => (z - me.b) * d > .05), z = near1(l, q => q, me.b); if (z) move1(me, me.a, z); } else { const p = near1(Montage.places(S.edit, me, rest).filter(q => (q.a - me.a) * d > .05), q => q.a, me.a); if (p) move1(me, p.a, p.b); } }); }
// every effect stays where it is now: one more, or one that is moved, does not send the others elsewhere (nor have them worked out again)
const held = f => { const sig = sigOf(); return blocks().map(o => f && f(o) || o.fix || { type: o.type, a: o.a, b: o.b, mine: false, sig }); };
const show1 = e => { const b = S.song.beat; playPv(Math.max(0, Math.floor((e.a - 1) / b + .02) * b)); };
// what the effect needs at its new place is found out, then it is played there. When it cannot be there (no hands to be seen, no face…), it goes back
async function move1(e, a, b){ const old = S.put, run = S.run, id = ++S.fxId, sig = sigOf(), me = { type: e.type, a, b, mine: true, sig }; S.fxUser = true; S.put = held(o => o.type === e.type && o.a === e.a ? me : null); dress();
  const slowOne = setTimeout(() => { if (run === S.run && id === S.fxId) toast(t('tFxLoad'), 15000); }, 900), late = () => run !== S.run || id !== S.fxId, back = m => { S.put = old; dress(); if (Lecteur.film) Lecteur.film.change(S.plan2); toast(t(m), 2600); };
  try { if (OLD) return show1(me); await settle(run); if (late()) return; if (!S.plan2.fx.some(x => x.fix === me)) return back(needs1(e.type));
    const far = ['relief', 'flash', 'cadre'].includes(e.type), ok = await Promise.race([Lecteur.slows(S.takes.map(forFilm), Object.assign({}, S.plan2, { fx: S.plan2.fx.filter(x => x.fix === me) }), () => !late()), wait(far ? 45000 : 5000)]); if (late()) return; if (far && !(ok && Lecteur.shown(S.takes.map(forFilm), S.plan2, e.type))) return back('tFxKo'); } finally { clearTimeout(slowOne); if (!late() && $('#toast').textContent === t('tFxLoad')) $('#toast').classList.remove('on'); }
  if (S.s === 'pv') show1(me); }
const needs1 = k => k === 'cadre' ? 'tFxHand' : k === 'entrees' || k === 'panneaux' ? 'tFxClean' : k === 'cale' || k === 'eclat' ? 'tFxFace' : 'tFxNo';
// opens the takes, works out the edit, and gets its first pictures ready
async function prepare(run){ await Promise.all(S.takes.map(k => k.ready)); if (run !== S.run) return;
  // a recorder that gave nothing: that take is filmed again, the others stay
  if (S.takes.some(k => k.bad)){ S.takes = S.takes.filter(k => !k.bad); S.run++; toast(t('tCam'), 4500); return askCam(); }
  if (S.takes.some(k => k.n) && !faceRows) faceRows = await fetch('a/visages.json').then(r => r.json()).catch(() => ({}));
  { const g = S.song, e = Math.max(...S.takes.map(k => k.loop ? S.b : Math.min(S.b, offOf(k) + k.dur))); if (e < S.b - .25) S.b = S.a + Math.max(1, Math.floor((e - S.a) / g.bar + .03)) * g.bar;
    // the part was moved to a moment nobody was filmed on: back to where the videos are
    if (!seenIn(S.a, Math.max(1, Math.round((S.b - S.a) / g.bar))).whole){ const a = S.a; bestPart(); if (Math.abs(S.a - a) > .1){ drawWave(); toast(t('tMoved'), 4000); } } }
  const sps = await Promise.all(S.takes.map(k => Lecteur.open(k.url))); if (run !== S.run) return; S.takes.forEach((k, i) => { k.sp = sps[i]; }); OLD = sps.some(x => !x); if (OLD) await loadVideos(); if (run !== S.run) return;
  makePlan(); if (S.sub && !S.fxUser) allFx(); fxBtns(); tune(); if (!OLD){ await settle(run); if (run === S.run) await cue(0); } }
const allFx = () => { S.fx = new Set(BASE.filter(k => KIND[k].some(x => S.edit.can.includes(x)))); dress(); };
async function build(same){ const run = ++S.run; stopSong(.2); go('build'); $$('#jug i').forEach((e, i) => { const k = S.takes[i % S.takes.length]; e.style.backgroundImage = `url("${k.thumb}")`; }); const bar = $('#bld .bar i'); bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)'; void bar.offsetWidth; bar.style.transition = 'transform 2100ms cubic-bezier(.3,.6,.4,1)'; bar.style.transform = 'scaleX(.92)';
  camOff(); if (same !== true) S.seed = 7; await Promise.all([wait(2100), prepare(run)]); if (run !== S.run) return; bar.style.transition = 'transform 220ms linear'; bar.style.transform = 'scaleX(1)'; await wait(240); if (run !== S.run) return; preview(); if (same === true && !dr) drS = drSig(); }

/* Playing the edit: one clock, the song. The pictures are ready before their turn (lecteur.js): here, one is only shown */
let pvRaf = 0, ph = null, ck = 0, ckT = 0, pvId = 0, asked = null, seen = null; const [endB, endA] = $$('.duo canvas').map(c => c.getContext('2d', { alpha: false })), onEnd = () => $('#pDone').classList.contains('on');
const pro = () => S.fx.size > 0;
// gets the pictures of a place of the part ready; the ones on screen go on meanwhile
// a subscriber's end screen plays the very video that was made: the edit is not made again picture by picture beside it (31/12: on an iPhone it missed pictures there)
const madeFilm = () => S.sub && made && made.film && (onEnd() || isOn('pOk')) ? made.film : null, right = f => !!f.pr.P.made === !!madeFilm();
function cue(at){ const w = madeFilm(), P = w ? w.P : S.plan2; if (asked && asked.at === at && asked.P === P) return asked.film; asked = { at, P, film: Lecteur.cue(w ? w.takes : S.takes.map(forFilm), P, at) }; return asked.film; }
function preview(){ go('pv'); count('step_preview'); app.classList.remove('paused'); setLook(); setFmt(); app.classList.toggle('words', S.words); trial(); playPv(0, undefined, true, S.quiet); }
// opening: the screen has just come. Its first drawing can take a moment: the first picture is shown, and the song starts once it is really on screen
const painted = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
async function playPv(at = 0, gain, opening, still){ const id = ++pvId; audioCam(false); actx(); let from = at;
  if (OLD) vids.forEach(v => { v.dr = null; v.play().catch(() => {}); });
  else { const f = Lecteur.film, held = !ph && f && f.alive && S.held === at && right(f); if (!held){ const n = await cue(at); asked = null; if (id !== pvId || !n) return; Lecteur.show(n); } S.held = null; if (opening){ const s = Lecteur.film.see(from); if (s){ Two.s = s; Two.p = from; showPv(true); offers(performance.now(), true); } await painted(); if (id !== pvId) return; } }
  if (still){ if (OLD){ Two.s = oldSee(from); Two.p = from; showPv(true); vids.forEach(v => v.pause()); } S.at = S.held = from; app.classList.add('paused'); return; }
  ph = playSong(S.a + from, { loop: true, gain }); ph.x0 = from; ck = from; ckT = 0; app.classList.remove('paused'); cancelAnimationFrame(pvRaf); pvRaf = requestAnimationFrame(tickPv); }
function pausePv(){ pvId++; if (!ph) return; const L = S.b - S.a; S.at = ((ck % L) + L) % L; if (!OLD && Lecteur.film){ Lecteur.film.hold(ck); S.held = S.at; } ph = null; stopSong(); if (OLD) vids.forEach(v => v.pause()); cancelAnimationFrame(pvRaf); app.classList.add('paused'); }
if (window.Lecteur) Lecteur.onfail = async (e, was) => { if (was){ if (made) made.film = null; asked = null; if (S.edit && !document.hidden) playPv(ph ? clamp(ck % (S.b - S.a), 0, S.b - S.a) : S.at || 0); return; } if (OLD || !S.edit) return; OLD = true; const run = S.run, on = !!ph; Lecteur.close(); await loadVideos(); if (run !== S.run) return; makePlan(); fxBtns(); if (on) playPv(clamp(ck % (S.b - S.a), 0, S.b - S.a)); };
/* the place in the part, the turns of the song included. The song's own clock goes forward by small steps on some phones: the pictures follow it smoothly */
function clock(ts){ const raw = Math.max(ph.x0, ph.raw()), dt = ckT ? Math.min(.25, (ts - ckT) / 1000) : 0; ckT = ts; const d = raw - ck - dt; ck = !dt || Math.abs(d) > .12 ? raw : Math.max(ck, ck + dt + d * .08); return ck; }
/* the movement before the detail: on a device that does not keep up (pictures missed, or a hole of more than 45 ms, several times in a second and a half), the video on the screen is
   made a little smaller, twice at most, and the lights of the end screen stand still. The video that is saved is not concerned. 33 ms between two pictures is normal: a phone saving its battery */
const PC = { w: 576, at: 0, n: 0, bad: 0, was: 0 };
function pace(ts){ const d = ts - PC.at, L = Lecteur.stat, m = L.late + L.skip, late = m > PC.was; PC.at = ts; PC.was = m; if (OLD || PC.w <= 360 || d > 400) return; if (d > 45 || late) PC.bad++;
  if (++PC.n < 60) return; if (PC.bad > 7){ PC.w = PC.w > 500 ? 432 : 360; app.classList.add('calm'); if (onEnd()) endSize(); else fitPv(); } PC.n = PC.bad = 0; }
function tickPv(ts){ if (!ph || S.s !== 'pv') return; pvRaf = requestAnimationFrame(tickPv); pace(ts); const L = S.b - S.a, x = clock(ts), p = x % L, s = OLD ? oldSee(p) : Lecteur.film.see(x); if (!s) return; Two.p = p; const fresh = OLD || Two.s !== s; Two.s = s; showPv(); offers(ts, fresh); if (onEnd()) return;
  for (const l of TL) if (l.u && (l.dataset.in !== 'fx' || S.pan === 'fx')) l.u.style.transform = `translateX(${p / L * l.wide}px)`; }
// the picture of the montage's screen: drawn when it changes, not at every refresh
function showPv(force){ const s = Two.s, q = pro(); if (!s || s.made || S.wall || onEnd() || !force && !OLD && seen && seen.s === s && seen.q === q) return; seen = { s, q }; Lecteur.draw(sg, scr.width, scr.height, s, q); if (D){ D.look(S.look); D.words.style(wsNow(true)); D.over(sg, S.a + Two.p, false); } mark(); }
// the watermark over the preview: the same, at the same place and at the same moments as in the video that is saved. Its cross goes with it
let mk0 = ''; function mark(){ const m = D && !madeFilm() ? D.markAt(S.a + Two.p) : null, k = m ? [m.src.slice(-40), m.x, m.y, m.w].join() : ''; if (k === mk0) return; mk0 = k; app.classList.toggle('mk', !!m); if (!m) return; const e = $('#wm'); if (e.src !== m.src) e.src = m.src; if (!S.sub) Offer.badge(m.src);
  for (const [k, v] of [['--mx', m.x], ['--my', m.y], ['--mw', m.w], ['--mh', m.h]]) app.style.setProperty(k, v.toFixed(5)); app.classList.toggle('mt', m.y < .5); }
function remix(){ S.seed += 13; makePlan(); toast(t('tRemixed'), 1200); replan(0); }
// the edit has changed: from the start, or from a place of the part
async function replan(at){ const run = S.run; if (!OLD) await settle(run); if (run === S.run && S.s === 'pv') playPv(at); }
/* an effect is turned on: its first place is played at once, one or two beats before it. Turned off, nothing stops: the next pictures simply come without it */
async function setFx(k){ S.fxUser = true; const on = !S.fx.has(k), run = S.run, id = ++S.fxId, no = () => toast(t(needs1(k)), 2600); if (on && window.Styles && Styles.tooBig(k)) return toast(t('tFxBig'), 4000); if (on && S.fit && S.fit[k] === null) return no(); if (S.fx.size && S.plan2 && !S.plan2.wait) S.put = held(); on ? S.fx.add(k) : S.fx.delete(k); S.put = S.put.filter(p => !KIND[k].includes(p.type)); fxBtns(); trial(); dress(); if (!on || OLD){ if (!OLD && Lecteur.film) Lecteur.film.change(S.plan2); if (!ph) showPv(true); if (on) playPv(0); return; }
  // the first time, some of them have something to fetch: said when it is long
  const slowOne = setTimeout(() => { if (run === S.run && id === S.fxId) toast(t('tFxLoad'), 15000); }, 900), quiet = () => clearTimeout(slowOne);
  await settle(run); if (run !== S.run || id !== S.fxId) return quiet(); let e = S.plan2.fx.find(e => KIND[k].includes(e.type)), gone = [];
  // no room among those that stay where they are: only the ones that were really moved by hand do
  if (!e && S.put.some(p => !p.mine)){ S.put = S.put.filter(p => p.mine); dress(); await settle(run); if (run !== S.run || id !== S.fxId) return quiet(); e = S.plan2.fx.find(e => KIND[k].includes(e.type)); }
  // only a few moments suit some styles (the person well cut out, two hands…): the one already there gives its place, or is put back when that does not help
  if (!e && Montage.NEEDS[k]){ gone = [...S.fx].filter(x => x !== k && Montage.NEEDS[x] && !S.put.some(p => p.type === x)); if (gone.length){ const all = [...S.fx]; for (const x of gone) S.fx.delete(x); dress(); await settle(run); if (run !== S.run || id !== S.fxId) return quiet(); e = S.plan2.fx.find(e => KIND[k].includes(e.type)); if (!e){ gone = []; S.fx = new Set(all); } } }
  if (!e){ S.fx.delete(k); if (S.put.length) return fxBtns(), trial(), dress(), Lecteur.film && Lecteur.film.change(S.plan2), quiet(), toast(t('tFxRoom'), 3200); S.fit[k] = null; fxBtns(); trial(); dress(); if (Lecteur.film) Lecteur.film.change(S.plan2); return (quiet(), no()); }
  // more styles than places: the one chosen first gives its own
  { const on = new Set(S.plan2.fx.map(e => e.type)), l = [...S.fx].filter(x => isSt(x) && !on.has(x)); for (const x of l) S.fx.delete(x); l.push(...gone); if (l.length) fxBtns(); const far = ['relief', 'flash', 'cadre'].includes(k); let ok = [];
    if (Montage.SPEED[e.type] || e.style) ok = await Promise.race([Lecteur.slows(S.takes.map(forFilm), Object.assign({}, S.plan2, { fx: [e] }), () => run === S.run && id === S.fxId), wait(far ? 45000 : 3000)]); quiet(); if (run !== S.run || id !== S.fxId) return;
    // what it needs could not be fetched: said, and turned off
    if (far && !(ok && Lecteur.shown(S.takes.map(forFilm), S.plan2, k))){ S.fx.delete(k); fxBtns(); trial(); dress(); if (Lecteur.film) Lecteur.film.change(S.plan2); return toast(t('tFxKo'), 2600); }
    toast(l.length ? t('tFxOut', { n: l.map(x => t('n_' + x)).join(', ') }) : t('tFxOn'), l.length ? 2600 : 1800); }
  if (run !== S.run || id !== S.fxId || S.s !== 'pv') return; const b = S.song.beat; playPv(Math.max(0, Math.floor((e.w0 - 1) / b + .02) * b)); }
/* the buttons of the styles: each look on the person's own video, one picture, drawn once the panel is up. The plain picture is there first. The paywall asks for a few (first): the others wait for the panel */
let sty0 = '', styAll = false, styGo = null; async function styRow(first){ const P = S.edit; if (!P || !P.sty) return; const c = P.cuts.find(c => c.b - c.a > .5) || P.cuts[0], T_ = S.takes[c.k], F = forFilm(T_), a = Math.max(0, F.at(c.a + .1)), k = [T_.url, a.toFixed(2), +!!T_.mir].join('|'); if (!first) styAll = true; if (k === sty0){ const f = !first && styGo; if (f){ styGo = null; f(); } return; } sty0 = k; styAll = !first; styGo = null; const on = () => sty0 === k && S.edit;
  const im = new Image(), put = (id, x, y, w, h) => { const g = fxT[id].getContext('2d'); g.drawImage(im.big || im, x, y, w, h, 0, 0, 156, 208); }; im.onload = () => { const w = im.naturalWidth, z = w * 4 / 3; if (on()) for (const id of Montage.STYLES) put(id, 0, Math.max(0, (im.naturalHeight - z) * .2), w, z); }; im.src = T_.thumb;
  await wait(380); if (!on()) return; const key = await Lecteur.look1(F, a, on); if (!key || !on()) return; const rd = new Lecteur.Reader(T_.sp), b = document.createElement('canvas'); b.width = 288; b.height = 512; let f = null; try { f = await rd.frameAt(Math.min(a + .3, T_.sp.end)); if (f) Lecteur.paint(b.getContext('2d', { alpha: false }), f, 288, 512, F.sp, F.mir); } catch(e){} rd.close(); if (!f) return;
  const y = clamp((faceY(c.k, c.a) - .42) * 512, 0, 512 - 384), todo = new Set(Montage.STYLES), big = new Set(loud()), run = async l => { for (const id of l){ if (!on()) return; if (!todo.delete(id)) continue; const s = Styles.at(key, id, b, .3, .4, 288, 512, true, 2.2); if (s){ fxT[id].getContext('2d').drawImage(s, 0, y, 288, 384, 0, 0, 156, 208); fxT[id].ok = k; /* the paywall shows it upright, whole */ if (big.has(id)){ const u = fxT[id].tall || (fxT[id].tall = Object.assign(document.createElement('canvas'), { width: 216, height: 384 })); u.fy = faceY(c.k, c.a); u.getContext('2d').drawImage(s, 0, 0, 216, 384); } } await new Promise(r => setTimeout(r, 24)); } }; if (!styAll){ styGo = () => run(Montage.STYLES); return run(first); } return run(Montage.STYLES); }
// a Pro thing is on: a strip above the button says so, and what it costs to keep it
let was1 = false; const trial = () => { const on = !S.sub && (S.fx.size > 0 || proLook(S.look) || wsPro()); if (on) $('#try [data-t]').textContent = t(S.fx.size ? 'tryT' : proLook(S.look) ? 'tryL' : 'tryW'); if (app.classList.toggle('trial', on) !== was1){ was1 = on; if (on) prices(); fitPv(); } };
function setLook(){ $$('.looks button').forEach(b => { const on = b.dataset.look === S.look; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); trial(); if (Two.s) showPv(true); }
/* the row of filters: the app's own, each one drawn on the person's video. A few at a time, so that the preview stays smooth */
let lk0 = ''; function lookRow(){ const box = $('.looks'), th = S.takes[1] || S.takes[0], k = [looks.length, S.lang, th && th.thumb.length, th && th.url].join(); if (k === lk0) return; lk0 = k; box.textContent = '';
  const im = new Image(), l = [...looks].sort((a, b) => b.free - a.free).map(f => { const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('span'); b.type = 'button'; b.dataset.look = f.id; c.width = 108; c.height = 144; n.textContent = f.name; b.append(c, n); if (!f.free) b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" class="crw"><use href="#i-crown"/></svg>'); box.append(b); return [f, c]; });
  im.onload = () => { const w = im.naturalWidth, h = im.naturalHeight, z = Math.max(108 / w, 144 / h); for (const [, c] of l) c.getContext('2d').drawImage(im, (108 - w * z) / 2, (144 - h * z) * .3, w * z, h * z);   // the picture first, everywhere: then one filter at a time, once the panel is up, or the snippet that plays above would stop
    let i = 0; const go_ = () => { if (k !== lk0) return; const e = performance.now() + 5; do { const [f, c] = l[i++]; D.thumb(c, f.id, S.a); } while (i < l.length && performance.now() < e); if (i < l.length) requestAnimationFrame(go_); }; setTimeout(go_, 340); }; im.src = abs(th ? th.thumb : 'a/t2.jpg'); setLook(); }
// the snippet is always shown whole: it takes the room left above the snow, and shrinks when a panel rises
function fitPv(){ if (S.s !== 'pv' && S.s !== 'build') return; const W = app.clientWidth, H = app.clientHeight, st = parseFloat(getComputedStyle(app).getPropertyValue('--stp')) || 0, [rw, rh] = S.fmt.split(':').map(Number), top = 12 + st, av = H - 137 - 34 - top - 5, w = Math.floor(Math.min(W - 14 - 86, av * rw / rh)), h = Math.floor(w * rh / rw); let x = 14, y = top + Math.max(0, Math.round((av - h) * .42)), k = 1; if (y < 62 && W - 86 - w >= 72) x = 72 + (W - 86 - w - 72) / 2; app.classList.toggle('over', y < 62 && x < 62);
  if (S.pan){ const a2 = H - $(`.pan[data-p=${S.pan}]`).offsetHeight - 36 - top - 6; k = clamp(Math.min(a2 / h, (W - 148) / w), .2, 1); x = Math.round((W - w * k) / 2); y = top + Math.max(0, Math.round((a2 - h * k) / 2)); }
  else if (app.classList.contains('trial')){ const a3 = av - 51; k = Math.min(1, a3 / h); x += (w - w * k) / 2; y = top + Math.max(0, Math.round((a3 - h * k) * .42)); }
  app.style.setProperty('--lab', Math.round(y + h * k) + 'px'); app.style.setProperty('--labx', Math.round(x + w * k / 2) + 'px'); app.style.setProperty('--labw', Math.round(2 * Math.min(x + w * k / 2, W - x - w * k / 2) - 20) + 'px');
  for (const { style: c } of [$('#card'), $('#nw')]){ c.setProperty('--cw', w + 'px'); c.setProperty('--ch', h + 'px'); c.setProperty('--cx', x + 'px'); c.setProperty('--cy', y + 'px'); c.setProperty('--ck', k.toFixed(4)); } const ch = Math.round(PC.w * rh / rw); if (scr.width !== PC.w || scr.height !== ch){ scr.width = PC.w; scr.height = ch; showPv(true); } }
function setFmt(){ if (D) D.size(FMT[S.fmt]); fitPv(); $$('.fmts button').forEach(b => b.classList.toggle('on', b.dataset.fmt === S.fmt)); if (S.edit){ dress(); if (!OLD && Lecteur.film) Lecteur.film.change(S.plan2); } }

/* The other way, for a take that cannot be read picture by picture (a file this phone does not decode, an old phone): one <video> for each take, under the page.
   What they show is copied. A take keeps to the song by itself; it is only helped when it has really drifted, by a small steady change of speed */
const mkv = () => { const v = document.createElement('video'); v.muted = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; pv.append(v); fresh(v); return v; }, pool = []; let vids = [], air = -1, airAt = 0;
async function loadVideos(){ air = -1; while (pool.length < S.takes.length) pool.push(mkv()); pool.forEach((v, i) => { v.pause(); v.pic = v.dr = null; v.playbackRate = 1; if (v.src && i >= S.takes.length){ v.removeAttribute('src'); v.load(); } }); vids = S.takes.map((k, i) => { pool[i].src = k.url; return pool[i]; });
  await Promise.all(vids.map((v, i) => new Promise(r => { const f = () => { v.onloadedmetadata = null; v.currentTime = start(i); v.onseeked = r; }; v.onloadedmetadata = f; v.onerror = r; setTimeout(r, 2500); }))); }
const start = i => clamp(inTake(S.takes[i], S.a), 0, Math.max(0, S.takes[i].dur - .1));
function fresh(v){ if (!v.requestVideoFrameCallback) return; const f = (n, m) => { v.pic = m.mediaTime; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); }
function follow(v, want){ const d = v.currentTime - want; if (Math.abs(d) > .3){ if (!v.seeking){ v.currentTime = want + .04; v.dr = null; if (v.playbackRate !== 1) v.playbackRate = 1; } return; }
  v.dr = v.dr == null ? d : v.dr + (d - v.dr) * .1; const r = v.playbackRate; if (r === 1){ if (Math.abs(v.dr) > .025) v.playbackRate = v.dr > 0 ? .95 : 1.05; } else if (Math.abs(v.dr) < .005 || (v.dr > 0) === (r > 1)) v.playbackRate = 1; }
const was = { a: null, b: null }, copy = (k, v, mir) => { const c = was[k] = was[k] || Lecteur.canvas(); if (v && v.readyState > 1 && v.videoWidth) Lecteur.paint(c.g, v, c.width, c.height, { w: v.videoWidth, h: v.videoHeight, rot: 0 }, mir); return c; };
function oldSee(p){ const L = S.b - S.a, P = S.plan2, o = Montage.at(P, p), last = o.i === P.cuts.length - 1, c = P.cuts[o.i];
  vids.forEach((v, k) => { const T_ = S.takes[k], at = inTake(T_, S.a + p);
    if (last && k !== c.k && p > c.a + .06){ if (L - p < .045){ if (v.paused) v.play().catch(() => {}); return; } if (!v.paused) v.pause(); if (Math.abs(v.currentTime - start(k)) > .02 && !v.seeking) v.currentTime = start(k); v.dr = null; return; }   // waiting at its start for the next round
    if (at < 0 || at >= T_.dur - .03){ if (!v.paused) v.pause(); const w = clamp(at, 0, Math.max(0, T_.dur - .05)); if (Math.abs(v.currentTime - w) > .08 && !v.seeking) v.currentTime = w; return; }
    if (v.paused) v.play().catch(() => {}); follow(v, at + .025); });
  let k = o.k; const now = performance.now(); if (k !== air){ const v = vids[k], x = inTake(S.takes[k], S.a + p), late = v && (v.seeking || v.readyState < 2 || (v.pic != null && Math.abs(v.pic - x) > .15 && x < S.takes[k].dur - .1)); if (late && vids[air] && now - airAt < 260) k = air; else { air = k; airAt = now; } } else airAt = now;
  const s = { m: -1, p, k, a: copy('a', vids[k], S.takes[k].mir), b: null, o: null, n: 0, fy: 0, w: 0 }; if (o.fx && o.fx.k != null) s.b = copy('b', vids[o.fx.k], S.takes[o.fx.k].mir); return s; }

/* ================= what is behind this page: the export, the account and the payment of the app (porte.js) ================= */
let D = null, looks = [], later = []; const door = () => D ? Promise.resolve(D) : V2.core().then(x => { if (!D){ D = x; wired(); } return D; });
const can = f => !!D && D.can(f), proLook = id => { const l = looks.find(l => l.id === id); return !!l && !l.free; }, FMT = { '9:16': '916', '4:5': '45', '1:1': '11', '16:9': '169' };
// the steps, counted with the names of the V1 (never for the example song)
const count = (n, x) => { if (S.quiet || S.song && S.song.demo || S.mode === 'demo') return; D ? D.step(n, x) : later.push([n, x]); };
function wired(){ looks = D.looks(); if (S.lang !== CFG.lang) D.lang(S.lang); D.hear({ unsaved: () => S.takes.some(k => k.own) && S.kept !== S.takes && !(dr && drS === drSig()), thanks: welcome, back, where, gallery: showLib, paying, badges: () => { badges(); return true; }, drop, lang: () => speak(D.lang()) }); D.change(sync); window.addEventListener('stalak:purchase', e => { if (S.bought || e.detail && e.detail.upgrade) return; S.bought = S.edit && !S.song.demo ? 1 : 2; if (S.bought === 1) D.ev('paid_proj'); }); later.splice(0).forEach(a => D.step(...a)); tune(); if (S.words) D.words.put(S.lyr); sync(); if (S.s === 'pv' && Two.s) showPv(true); if (S.pan === 'look'){ lookRow(); fitPan(); } for (const ms of [2500, 7000]) setTimeout(prices, ms); }
// what the help is told of this screen (never a name nor a word of the song)
const where = () => '- Écran sous l’aide : ' + ({ home: 'l’accueil', ask: 'la caméra est demandée', live: 'la caméra, sans son', ready: 'la caméra, avant une prise', count: 'le compte à rebours', rec: 'une prise en cours', between: 'entre deux prises', wrap: 'les prises sont faites', build: 'le montage se fait', pv: 'le montage' }[S.s] || S.s)
  + '\n- Son : ' + (S.song ? 'choisi' + (S.song.demo ? ' (exemple)' : '') : 'pas encore') + ' · prises : ' + S.takes.length + ' · vidéos dans Mes snippets : ' + S.made.length + ' · format : ' + S.fmt + ' · effets : ' + (S.fx.size || 'aucun') + '\n- Dernier message à l’écran : ' + ($('#toast').textContent || 'aucun') + '\n';
// signed in, paid, stopped: the page follows
function sync(){ if (!D) return; const was = S.sub; S.sub = D.can('nowm'); if (S.sub && !was) busy(''); app.classList.toggle('sub', S.sub); me(); prices(); cloudMe(); if (was === S.sub) return; if (S.sub && S.edit && S.s === 'pv') return paid(); if (S.sub && S.wall) unwall(true); trial(); mk0 = '-'; if (Two.s && S.s === 'pv') showPv(true); }
/* paid, or signed in with a plan, while a snippet is there: it loses its watermark and has the effects it was shown with. From the end screen, a video that has the watermark
   is made again by itself (23/12) */
function paid(){ const w = S.wall, b = S.bought, end = made && (onEnd() || isOn('pOk')); if (w) unwall(true); mk0 = '-'; if (!S.fx.size && (b || !S.fxUser)) allFx(); fxBtns(); if (isOn('pMake')) return trial();
  // what was asked for is done at once: the videos of the pack, the words written from the voice, the badge to choose
  if (w && w.n && can('pack' + w.n)){ toast(t('tPaidN'), 4000); return packIt(w.n); } if (end && !made.wm) return onEnd() && done();
  closePan(true); trial(); if (end || b && !D.toThank) toast(t(!end ? 'tPaid2' : b ? 'tPaid' : 'tSub'), 5000); if (end){ if (b === 1) D.ev('paid_proj_auto'); return exportIt(); } paint(); if (w && w.why === 'lyrics') put1(true); else replan(0); if (w && w.why === 'badge') badges(); D.thanks(); }
// the page « Bienvenue » (compte.js) asks if it can come: not over the payment, a take, nor a video that is being made. True: it asks again a little later. The song waits for it, and starts again after it (back)
function welcome(){ if (S.wall || buyOn || isOn('pMake') || /^(count|rec|between|build)$/.test(S.s)) return true; S.hi = !!ph; pausePv(); if (!S.hi) stopSong(.2); if (onEnd()) S.at = 0; if (okV.src) okV.pause(); return false; }
// the V1 is asked for its gallery (the account page): it is « Mes snippets »
function showLib(){ if (isOn('pLib') || isOn('pMake') || !/^(home|live|ready|pv)$/.test(S.s)) return; if (isOn('pAcc')){ S.accD = false; hang(); page('pLib'); cloudSay(); netList(); } else if (!pageOn()) ACT.menu(); }
// a page of the app has been closed: the music comes back
function back(){ if (buyOn === 'peGo') return; const hi = S.hi; S.hi = false; if (S.wall) return S.edit && S.s === 'pv' && !ph ? playPv(S.at || 0) : exRun(); if (onEnd() || hi && S.s === 'pv' && !ph && !pageOn()) playPv(S.at || 0); else if (hi && isOn('pOk') && okV.src) okV.play().catch(() => {}); else if (S.s === 'ready' && !app.classList.contains('paged')) loopReady(); }
const plans = async (why, from) => { pausePv(); stopSong(.2); try { (await door()).plans(why, from); } catch(e){ toast(t('tNet')); } };
/* the 1 euro week (30/12: no longer offered, OFFER1_OFFER in wrangler.toml; without it the buttons say « Passer Pro », with Pro's real prices under them, and open the plans). Its amount and its legal line come from the payment service, or nothing is written (24/11: never a guessed amount next to a payment button). */
const PRICED = { edGo: 1, tryG: 1, ofP: 1, svPl: 1 }, deal = () => D && D.offer(),
  proP = k => D ? t(k, { m: D.price('pro', 'month'), y: D.price('pro', 'year'), e: D.price('pro', 'ym') }) : '';
let ofS = ''; function offered(open){ if (open) ofS = ''; const w = !D || S.sub || S.quiet ? '' : S.wall ? 'ask' : onEnd() ? 'done' : ''; if (w && w !== ofS && D.offer()){ ofS = w; D.offerEv('shown', w); } }
function prices(){ offered(); const d = deal(); $$('[data-t]').forEach(e => { const k = e.dataset.t; if (!PRICED[k]) return; const x = k === 'svPl' ? (d ? d.fine : proP('svPl0')) : k === 'ofP' ? (d ? t(k) : proP('ofP0')) : d ? t(k, { p: d.today }) : t(k + '0'); if (e.textContent !== x) e.textContent = x; e.hidden = !x; }); pw(); }
/* ================= the paywall: the concert hall =================
   31/12, the owner: « garde celui qu'on avait avant, animé, avec la foule », made his own by what is touched, with the pluses of the plans to be seen. It is « Salle », of the previous version (src/mobile4.js): the
   hall, the mascot, the title on the crowd, two offers, one button. One only, for the whole app. A tap opens it, never the page by itself, and it comes over the screen: closed, that screen is as it was, song and all.
   why: what was touched. It gives the title, the first film and the plan (Creator Plus for the packs). The payment opens from here, at the price that is shown: before, the button opened the plans page, which showed
   another one (9 went there, 2 opened the payment). [the film, the word of the plans page for it, the V1's counter] */
const WHY = { pro: ['wm', '', 'menu'], mark: ['wm', 'nowm', 'wm'], done: ['wm', 'nowm', 'wm'], fx: ['fx', 'fx', 'fx'], look: ['lk', 'filters', 'filters'], lyrics: ['ly', 'lyrics', 'lyrics'], words: ['ly', 'lyrics', 'lyrics'], badge: ['bg', 'nowm', 'wm'], pack: ['pk', 'pack10', 'pack'] };
// the reviews of the site, word for word (site_src/avis.json): a sentence of each, and the films it goes with
const AVIS = [['Mavrik', 0, 4.5, 'wm lk', 'Les filtres premium et l’absence de watermark font toute la différence.', 'The premium filters and no watermark make all the difference.'], ['Tayz', 0, 4.4, 'fx', 'Les effets premium de Pro sont vraiment cool.', 'Pro’s premium effects are really cool.'], ['Yanis.wav', 0, 4.6, 'ly', 'J’ai pris Pro pour la transcription automatique des paroles.', 'I got Pro for the automatic lyrics transcription.'],
  ['Lil Senn', 0, 4.5, 'ly', 'Le mode mot par mot et le karaoké donnent beaucoup plus de dynamisme aux extraits.', 'Word-by-word and karaoke modes give the snippets way more energy.'], ['bloody', 1, 5, 'pk', 'J’ai pris Creator Plus et les packs de vidéos c’est une dinguerie.', 'I got Creator Plus and the video packs are insane.'], ['Zedoff', 1, 4.9, 'pk', 'Tu peux faire 5, 10 ou 30 vidéos avec des montages différents.', 'You can make 5, 10 or 30 videos with different edits.'],
  ['K-Melo', 1, 4.9, 'pk', 'Les packs de 5 à 30 vidéos permettent de préparer du contenu pour plusieurs jours.', 'The packs of 5 to 30 videos let me prep content for several days.'], ['Djo93', 1, 4.7, 'cl', 'Je peux retrouver mes projets sur mes différents appareils.', 'I can get my projects back on all my devices.']];
const pay = $('#pPay'), felt = () => { let u = S.song ? S.song.beat : .75; while (u < .6) u *= 2; return u; }, txt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
let buyOn = '', buyT = 0, rvT = 0, exR = 0; const busy = k => { buyOn = k; clearTimeout(buyT); if (k === 'peGo') buyT = setTimeout(() => busy(''), 30000); pw(); };
const pwPics = () => $$('[data-pw]', pay).forEach(i => { if (!i.src) i.src = i.dataset.pw; });
function wall(why, n){ if (D && D.paid) return plans(n ? 'pack' + n : WHY[why][1], 'menu'); if (S.wall || S.sub) return; const w = S.wall = { why, n, k: WHY[why][0], on: !!ph, f: RT.activeElement, t0: performance.now(), l: [], fx: ['again'], ys: {} };
  S.tier = why === 'pack' ? 'creator' : 'pro'; S.per = 'year'; dropOff(); $('#toast').classList.remove('on'); if (okV.src) okV.pause(); pwPics(); lights(); pay.classList.remove('two'); pay.classList.add('on'); app.classList.add('walled'); $('.sc', pay).scrollTop = 0; plan(); w.in = [...app.children].filter(e => e !== pay && e.id !== 'toast' && !e.inert); w.in.forEach(e => { e.inert = true; });
  count('pw_shown_' + why); offered(); pay.focus({ preventScroll: true }); snowRun(); Retour.step(); door().then(() => { if (S.wall === w) prices(); }, () => {});
  if (S.edit && S.s === 'pv'){ if (!ph) playPv(S.at || 0, undefined, true); /* the real effects, on this video (one picture of each), once it is there */ if (S.edit.sty && !app.classList.contains('calm')) setTimeout(() => { if (S.wall === w && !buyOn) styRow(loud().slice(0, 6)); }, 1000); } else exRun(); }
// quiet: something else comes instead (paid, another page)
function unwall(quiet){ const w = S.wall; if (!w) return; S.wall = null; clearInterval(rvT); cancelAnimationFrame(exR); pay.classList.remove('on'); app.classList.remove('walled'); w.in.forEach(e => { e.inert = false; }); if (buyOn === 'peGo') busy(''); DUO.of = [null, null]; seen = null; if (isOn('pOk') && okV.src) okV.play().catch(() => {}); if (quiet !== true){ if (ph && !w.on) pausePv(); if (S.s === 'home') ex.pause(); if (w.f && w.f.focus) w.f.focus({ preventScroll: true }); }
  if (Two.s && S.s === 'pv'){ if (onEnd()) sides(); else if (!pageOn()) showPv(true); } snowRun(); Retour.step(); }
// the effects that are striking in small, the ones of this edit first
const loud = () => [...new Set([...[...S.fx].filter(k => isSt(k)), 'clones', 'negatif', 'tele', 'billets', 'miroir', 'entrees', 'etoiles', 'nuit', 'panneaux', 'eclat'])].filter(k => fxT[k]);
/* the plan that is chosen: its four films, what was touched first. Another one: other films, and the reviews of those who have it */
function plan(){ const w = S.wall, cr = S.tier === 'creator', a = WHY[w.why][0], l = [...new Set([...(cr ? ['pk', 'cl'] : []), ...(a === 'pk' ? [] : [a]), 'wm', 'fx', 'ly', 'lk'])].slice(0, 4), u = $('.fs', pay), r = $('.rv', pay); w.k = w.k0 = l[0]; u.textContent = r.textContent = '';
  w.l = l.map((k, i) => { const e = document.createElement('li'); e.style.setProperty('--k', i); e.innerHTML = `<button type="button" data-film="${k}"><i><canvas></canvas></i><span></span></button>`; $('span', e).textContent = T[S.lang].pf[k]; u.append(e); return { k, c: $('canvas', e) }; }); pwSize();
  if (l.includes('bg') && D && !w.bd) w.bd = D.allBadges().all.map(b => ({ col: b.col, im: Object.assign(new Image(), { src: b.src }) }));
  w.lk = [...new Set([...(proLook(S.look) ? [S.look] : []), 'golden', 'mono', 'y2k', 'vhs'])].slice(0, 4);
  const m = x => (x[3].includes(w.k) ? 0 : 2) + (x[1] === +cr ? 0 : 1); for (const [n, c, s, , fr, en] of [...AVIS].sort((x, y) => m(x) - m(y)).slice(0, 6)){ const e = document.createElement('li'), p = document.createElement('p'), i = document.createElement('i'), q = document.createElement('q'); i.textContent = '★★★★★'; i.style.setProperty('--n', s * 20 + '%'); i.setAttribute('role', 'img'); i.setAttribute('aria-label', s + '/5'); p.append(i, n + ' · ' + (c ? 'Creator Plus' : 'Pro')); q.textContent = S.lang === 'fr' ? fr : en; e.append(p, q); r.append(e); }
  r.scrollLeft = 0; $('.dts', pay).innerHTML = '<i></i>'.repeat(r.children.length); dots(); clearInterval(rvT); if (!RM) rvT = setInterval(() => rvGo(1), 5200); pw(); }
const pwSize = () => { const z = Math.min(2, devicePixelRatio || 1); for (const f of S.wall.l){ const b = f.c.parentElement; f.c.width = Math.round(b.clientWidth * z); f.c.height = Math.round(b.clientHeight * z); } };
addEventListener('resize', () => { if (S.wall){ pwSize(); pwFit(); } });
// the title, the prices, what is chosen
function pwFit(){ const h = $('#pwT'), s = h.firstElementChild; h.style.fontSize = ''; const k = s.offsetWidth / h.clientWidth; if (k > 1) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) / k - .2).toFixed(1) + 'px'; }
function pw(){ const w = S.wall; if (!w) return; const y = S.per === 'year', x = T[S.lang].pw, cr = S.tier === 'creator', at = (l, k) => $$(l, pay).forEach(b => { const on = k(b); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }), h = $('#pwT>span'), s = w.k === w.k0 && !cr && (x[w.why === 'pro' ? 'pro' : 'o' + w.why]) || x[w.k];
  if (h.dataset.x !== s){ h.dataset.x = s; h.textContent = ''; s.split('*').forEach((q, i) => { if (!q) return; if (i % 2){ const b = document.createElement('b'); b.textContent = q; h.append(b); } else h.append(q); }); pwFit(); }
  $$('[data-film]', pay).forEach(b => b.setAttribute('aria-pressed', b.dataset.film === w.k)); at('[data-per]', b => b.dataset.per === S.per); at('[data-tier]', b => b.dataset.tier === S.tier); const off = D ? D.price(S.tier, 'off') : 0; txt($('.per em', pay), off > 0 ? '\u2212' + off + (S.lang === 'fr' ? '\u00a0%' : '%') : '');
  $$('[data-tier]', pay).forEach(b => { const p = b.dataset.tier, [m, l] = $('strong', b).children; txt(m, D ? t('pyPm', { p: D.price(p, y ? 'ym' : 'month') }) : ''); txt(l, !D ? '' : y ? t('py12', { p: D.price(p, 'year') }) : t('pyBm')); });
  txt($('.fine', pay), D ? t(y ? 'pyFy' : 'pyFm', { p: D.price(S.tier, S.per) }) : ''); const g = $('[data-a=pay]', pay); txt(g.firstElementChild, t(buyOn || (cr ? 'pyGoC' : 'pyGoP'))); g.classList.toggle('busy', !!buyOn); }
const pick = { film: k => { S.wall.k = k; }, per: k => { S.per = k; if (D) D.ev('pw_int_' + k); }, tier: k => { S.tier = k; pay.classList.add('two'); plan(); } }, now1 = { film: () => S.wall.k, per: () => S.per, tier: () => S.tier };
function pick1(k, v){ if (buyOn || !S.wall || now1[k]() === v) return; pick[k](v); pw(); }
for (const k of ['per', 'tier']) pay.addEventListener('keydown', e => { const b = e.target.closest('[data-' + k + ']'); if (!b || !/^Arrow/.test(e.key)) return; e.preventDefault(); const o = $$('[data-' + k + ']', pay).find(x => x !== b); pick1(k, o.dataset[k]); o.focus(); });
pay.addEventListener('keydown', e => { if (e.key === 'Escape' && S.wall) unwall(); });
// the reviews go by themselves until a finger takes them
const rvAt = () => { const r = $('.rv', pay), c = r.firstElementChild; return c ? Math.min(r.children.length - 1, Math.round(r.scrollLeft / (c.offsetWidth + 10))) : 0; }, dots = () => { const n = rvAt(); [...$('.dts', pay).children].forEach((d, i) => d.classList.toggle('on', i === n)); };
function rvGo(d){ const r = $('.rv', pay), c = r.children[(rvAt() + d) % r.children.length]; if (c && !document.hidden) r.scrollTo({ left: c.offsetLeft - 16, behavior: 'smooth' }); }
$('.rv', pay).addEventListener('scroll', dots, { passive: true }); $('.rv', pay).addEventListener('pointerdown', () => clearInterval(rvT), { passive: true });
// the phones that flash in the crowd, and one shower of confetti when it opens
function lights(){ const h = $('.ph', pay), R = Math.random, add = (c, o) => { const e = document.createElement('i'); e.className = c; for (const k in o) e.style.setProperty(k, o[k]); h.insertBefore(e, $('.fd', h)); }; $$('.fsh,.cf', h).forEach(e => e.remove()); if (RM) return;
  [[14, 72], [28, 84], [47, 78], [63, 88], [79, 74], [90, 86], [36, 92]].forEach(([x, y], i) => add('fsh', { left: x + '%', top: y + '%', '--e': (4.200 + R() * 3).toFixed(2) + 's', '--w': (.5 + i * .37 + R() * .3).toFixed(2) + 's' }));
  for (let i = 0; i < 26; i++) add('cf', { left: (R() * 100).toFixed(1) + '%', background: ['#ffd23f', '#fff', '#9cc6f5', '#ff5fa2', '#4a93ea'][i % 5], '--r': Math.round(R() * 360) + 'deg', '--x': Math.round((R() - .5) * 80) + 'px', '--e': (1.800 + R() * 1.200).toFixed(2) + 's', '--w': (.3 + R() * .8).toFixed(2) + 's' }); setTimeout(() => $$('.cf', h).forEach(e => e.remove()), 3600); }
/* its films, for each new picture. im: what is on screen, x: where the song is, in seconds, k: the take. The crowd and the mascot are put on the beat of the song when it starts */
function reel(im, now, x, k){ const w = S.wall, u = felt(), g = S.edit; if (!w || !w.l.length) return; if (w.ph !== ph){ w.ph = ph; pay.style.setProperty('--ph', (-(x % (4 * u))).toFixed(3) + 's'); }
  if (g && k != null && w.ys[k] === undefined){ const l = rowsOf(S.takes[k]).filter(Boolean).map(f => f[1] + f[3] / 2).sort((a, b) => a - b); w.ys[k] = l.length ? l[l.length >> 1] : 0; }
  if (g && w.fk !== sty0 + w.fxn){ const l = loud().filter(id => fxT[id].ok && fxT[id].ok === sty0).slice(0, 6); if (l.length !== w.fxn){ w.fxn = l.length; w.fx = [...(S.fx.has('replay') || !l.length ? ['again'] : []), ...l.map(id => fxT[id].tall || fxT[id])]; } if (l.length === 6) w.fk = sty0 + 6; }
  Offer.films(w.l, im, { t: now / 1000, u, b: x / u, fy: w.ys[k], words: S.words && D && D.words.some() || T[S.lang].words, looks: w.lk, look: (c, id, t) => { if (D) D.thumb(c, id, t); }, fx: w.fx, badges: w.bd || [] }); }
// opened with no video of their own (« Ton compte », from the home): the one of the home
function exRun(){ cancelAnimationFrame(exR); const w = S.wall; if (!w) return; ex.muted = true; if (ex.src) ex.play().catch(() => {}); const still = exRun.im || (exRun.im = Object.assign(new Image(), { src: 'a/home.jpg' })); let at = 0; const f = ts => { if (S.wall !== w || ph) return; exR = requestAnimationFrame(f); if (ts - at < 31) return; at = ts; const im = ex.readyState > 1 ? ex : still.naturalWidth ? still : null; if (im) reel(im, ts, (ts - w.t0) / 1000); }; exR = requestAnimationFrame(f); }
/* the payment, at once and over this page (porte.js, v2Pay): signed out, the sign-in comes first, and the payment opens after it. Closed without paying: the films and the song again */
async function buy(){ const w = S.wall; if (!w || buyOn) return; pausePv(); busy('peGo'); try { await door(); } catch(e){ busy(''); back(); return toast(t('tNet')); } if (S.wall !== w) return; count('pw_go_' + w.why); D.pay(S.tier, S.per, WHY[w.why][2]); }
function paying(k, m){ if (k === 'wait'){ pausePv(); return busy('peGo'); } busy(''); if (k === 'ko'){ toast(m, 6000); return back(); } if (k !== 'open') return;
  // the payment window is there: what comes next is said when it closes
  const run = S.run, i = setInterval(() => { if (D.checkout) return; clearInterval(i); if (S.sub || run !== S.run) return; if (S.bought){ busy('peOk'); soon(0); } back(); }, 400); }
// paid, and the plan is not there yet: the button does not come back (nobody pays twice), and the account is asked again for five minutes
function soon(n){ buyT = setTimeout(() => { if (S.sub || !buyOn) return; if (n === 3) toast(t('tPaidW'), 9000); D.me().catch(() => {}); if (n < 30) soon(n + 1); }, 10000); }

// « Mon compte »
function me(){ const u = D && D.user, p = !!D && D.paid; $('#pAcc [data-a=clip]').hidden = !(D && D.old); $('.who b').textContent = p ? D.t('pl.n.' + D.plan()) : t('ofA'); $('.who button').textContent = t(p ? 'acPm' : 'acP'); $('#acL').textContent = t(u ? 'acLm' : 'acL'); }

/* ================= the real video: the app's export, with the edit of this page (sortie.js) ================= */
const tune = () => { if (!D || !S.song) return; const g = S.song; D.song({ buf: g.buf, name: g.name, an: g.an, beats: g.beats, down: g.down, bpm: g.bpm, raw: g.raw, demo: g.demo }); D.part(S.a, S.b); D.size(FMT[S.fmt]); };
function feed(){ tune(); D.takes(S.takes.map(k => ({ id: k.url, file: k.file, url: k.url, name: k.name, dur: k.dur, off: k.loop ? S.a : offOf(k), mir: k.mir, back: k.sp && k.sp.back ? k.sp.back / 1e6 : 0 }))); D.look(S.sub || !proLook(S.look) ? S.look : 'none'); D.words.style(wsNow(S.sub)); }
const film1 = () => Sortie.film({ P: S.plan2, F: S.takes.map(forFilm), L: S.b - S.a, a: S.a, fx: S.sub && S.fx.size > 0, frame: [9, 16] });
/* « Cancel » on the page of the export: said at once, and kept until the export has really stopped. Before 30/12 a tap made while it was getting ready was lost, and nothing showed that it had been heard
   (Clarity, the first night: 10 taps) */
const off = () => !!S.off, stopping = on => { S.off = on; $('#pMake .lnk').style.visibility = on ? 'hidden' : ''; };
let made = null; const pct = q => { $('#pMake .bar i').style.transform = `scaleX(${q})`; $('#pMake .pct').textContent = Math.round(q * 100) + (S.lang === 'fr' ? '\u00a0%' : '%'); };
async function exportIt(again){ const run = ++S.run; pausePv(); app.classList.remove('paused'); $('#pDone').classList.add('pre'); stopping(false); making(t('mkT')); pct(0); page('pMake'); made = null; const xT = performance.now(); let r, f = null;
  try { await door(); if (run !== S.run) return; feed(); asked = null; S.held = null; f = film1(); await Lecteur.away(f.keys()); if (run !== S.run) return; const p0 = S.plan2.fx.some(e => e.style) && S.sub ? .12 : 0; if (p0){ const see = setInterval(() => { if (S.off || run !== S.run) f.stop(); }, 150); try { await f.prepare(q => { if (run === S.run && !S.off) pct(q * p0); }); } finally { clearInterval(see); } if (run !== S.run) return; } r = S.off ? { ok: false, cat: 'cancel' } : await D.run({ list: [f], on: q => { if (run === S.run && !S.off) pct(p0 + q * (1 - p0)); }, off }); }
  catch(e){ console.warn('export', e); r = { ok: false, cat: D ? 'other' : 'net' }; } finally { if (f) f.stop(); }
  if (run !== S.run) return; if (!r.ok){ page(''); preview(); if (r.cat !== 'cancel') toast(t({ memory: 'xMem', refused: 'xMem', hidden: 'xHid', net: 'tNet' }[r.cat] || 'xOff'), 7000); return; }
  pct(1); pace1 = (performance.now() - xT) / 1000 / (S.b - S.a); made = { blob: r.blob, name: r.name, wm: r.wm }; if (r.wm && S.sub && again !== true) return exportIt(true); if (S.bought === 1 && !r.wm){ S.bought = 2; D.ev('paid_proj_clean'); } await openMade(); if (run !== S.run) return; done(); draft(true); if (S.sub) D.thanks(); }
// the video that was made, ready to be played on the end screen. Not readable here: the edit is played, as in the montage
async function openMade(){ const m = made; if (!m || !S.sub || m.wm || OLD) return; const sp = await Promise.race([Lecteur.once(m.blob).catch(() => null), wait(4000)]); if (sp && Math.abs(sp.end - (S.b - S.a)) < .5) m.film = Lecteur.whole(sp, S.b - S.a, S.fmt.split(':').map(Number)); }
// the two versions of the snippet at this moment, as the player has them: a, the free one, b, the Pro one
const Two = { s: null, p: 0, x: 0, bar: null, free: 0 }, okG = $('.okt canvas').getContext('2d'), phG = $$('.crd canvas').map(c => c.getContext('2d')), fxT = {}; $$('[data-fx]').forEach(b => { fxT[b.dataset.fx] = $('canvas', b); });
const DUO = { e: $('#pDone'), d: $('.duo'), cv: $('.cv'), in: $('.cv canvas'), bn: $('.duo>.bn'), gl: $('.gl'), a: $('.wA'), b: $('.wB'), of: [null, null], lit: false, n: 0, now: -1 };
// the bar goes to x: layers that move and nothing else (no picture drawn, no style worked out again for the rest of the page)
function setX(x){ if (x === Two.x) return; Two.x = x; const v = x * 100, o = DUO, n = Math.round(v); o.cv.style.transform = `translateX(${(-v).toFixed(2)}%)`; o.in.style.transform = `translateX(${v.toFixed(2)}%)`; o.bn.style.transform = `translateX(${(100 - v).toFixed(2)}%)`;
  o.gl.style.opacity = x.toFixed(2); o.a.style.opacity = clamp(3.4 - 4 * x, 0, 1).toFixed(2); o.b.style.opacity = clamp(4 * x - .6, 0, 1).toFixed(2); if (o.lit !== x > .5) o.e.classList.toggle('lit', o.lit = x > .5); if (n !== o.now) o.d.setAttribute('aria-valuenow', o.now = n); }
// everything that shows an offer is drawn here, once for each new picture
function offers(now, fresh){ const { s, p } = Two; if (!s) return; if (S.wall){ if (fresh) reel(s.a, now, ck, s.k); return; } if (S.pan === 'fx' && fresh) Offer.fxs(fxT, now / 1000, S.song ? S.song.beat : .5, s);
  if (fresh) shelf();
  if (!onEnd()) return; const x = Two.x; if (Two.bar && now > Two.free){ const z = Two.bar(p); if (Two.free && Math.abs(z - x) > .02) setX(x + (z - x) * .16); else { Two.free = 0; setX(z); } } sides(); if (!fresh) return; if (++DUO.n % 3 === 1) phG.forEach(g => { const c = (Two.x > .5 ? endB : endA).canvas, w = g.canvas.width, h = g.canvas.height, iw = c.width, z = iw * h / w; g.drawImage(c, 0, c.height * .06, iw, z, 0, 0, w, h); });
  const e = S.plan2 && S.plan2.fx.find(e => !e.wait && p >= e.w0 - .02 && p < e.t + (e.type === 'clin' || e.type === 'replay' ? .55 : .3)), k = $('.stk'), on = !!e && Two.x > .9; if (on !== k.classList.contains('on')){ if (on){ k.textContent = t('n_' + e.type); k.classList.toggle('l', !!(Two.k = !Two.k)); } k.classList.toggle('on', on); } }
/* the snippet at this moment as it is saved for free (its cuts, its watermark, no Pro filter), or as a subscriber saves it (the effects, the filter that is on, no watermark) */
const lay = [0, 1].map(() => document.createElement('canvas'));
function face(g, w, h, s, p, p1){ if (s.made) return Lecteur.draw(g, w, h, s, false); Lecteur.draw(g, w, h, s, p1); if (D){ D.look(p1 || !proLook(S.look) ? S.look : 'none'); D.words.style(wsNow(p1)); D.over(g, S.a + p, !p1); } else if (!p1) Offer.mark(g, w, h); }
function version(p1, w, h, s, p){ const c = lay[+p1]; if (c.width !== w || c.height !== h){ c.width = w; c.height = h; } face(c.getContext('2d', { alpha: false }), w, h, s, p, p1); return c; }
// the end screen: each version on its own canvas, once for each picture, and only when it can be seen
function sides(){ const { s, p, x } = Two, one = (g, k) => { if (DUO.of[k] === s) return; DUO.of[k] = s; face(g, g.canvas.width, g.canvas.height, s, p, !!k); }; if (!s) return; if (x > 0) one(endB, 1); if (x < 1) one(endA, 0); }
// the video that has just been made plays on the end screen, with its song: free on one side of the bar, Pro on the other. A subscriber's is there alone
function endSize(){ const [w, h] = S.fmt.split(':').map(Number); for (const g of [endA, endB]){ g.canvas.width = PC.w; g.canvas.height = Math.round(PC.w * h / w); } DUO.of = [null, null]; sides(); }
function done(){ const [w, h] = S.fmt.split(':').map(Number), fx = !!(S.plan2 && S.plan2.fx.length), lk = proLook(S.look); endSize(); $('.duo').style.setProperty('--ar', (w / h).toFixed(4)); $('#pDone').style.setProperty('--ar', (w / h).toFixed(4)); $('#pDone [data-k=fx]').hidden = !fx; const s = $('#pDone [data-t^=ofSs]'); s.dataset.t = wsPro() ? fx || lk ? 'ofSsmx' : 'ofSswd' : fx && lk ? 'ofSsal' : fx ? 'ofSsfx' : lk ? 'ofSslk' : 'ofSs'; s.textContent = t(s.dataset.t); { const b = $('#pDone [data-a=keep]'); b.firstElementChild.textContent = t(S.sub ? 'saveO' : 'ofS'); b.classList.toggle('y', S.sub); } prices();
  Two.bar = S.plan2 && !S.sub ? Offer.path(S.plan2) : null; Two.x = -1; setX(+S.sub); Two.free = 0; page('pDone'); offered(true); playPv(0, undefined, true, S.quiet); }
const freeDraw = g => { const c = g.canvas; if (Two.s) g.drawImage(version(S.sub, c.width, c.height, Two.s, Two.p), 0, 0); };
const isOn = id => $('#' + id).classList.contains('on'), sized = (c, m) => { const [w, h] = m.fmt.split(':').map(Number); c.height = Math.round(c.width * h / w); return c; };
const fade = v => { const n = ac.currentTime, g = ph.g.gain; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(v, n + .3); }, hush = () => fade(0);
/* the video goes to the phone: its own share sheet (« Enregistrer la vidéo » is in it), or the downloads. The sheet closed without choosing: nothing has moved */
const HAND = matchMedia('(pointer:coarse)').matches, asFile = m => m.file || (m.file = new File([m.blob], m.name, { type: m.blob.type || 'video/mp4' })), shares = f => { try { return HAND && !!navigator.canShare && navigator.canShare({ files: [f] }); } catch(e){ return false; } };
function down(f){ const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
// true: it is gone somewhere, null: the sheet was closed, false: this phone has no sheet for it
async function sheet(f){ if (!shares(f)) return false; try { await navigator.share({ files: [f], title: 'Stalak' }); return true; } catch(e){ if (e && e.name === 'AbortError') return null; console.warn('share', e); return false; } }
async function saveIt(){ if (!made || saveIt.on) return; saveIt.on = true; try { const f = asFile(made), g = await sheet(f); if (g === null) return; if (!g) down(f); if (!g && STUCK) return toast(t('tStuck', { n: appN() }), 9000); saved(); $('#pOk .okp').textContent = t(g ? 'okP' : 'okPd'); } finally { saveIt.on = false; } }
// TikTok: straight from the page for the plans that have it (7/12). Everything else: the share sheet, or the file already in the downloads of a computer
async function post(e){ const m = isOn('pSn') ? S.see : S.made[0], tk = e.classList.contains('tk'); if (!m || !m.blob) return; if (tk && can('tiktok') && D.user && D.ttk){ D.use(m.blob, m.name, m.wm); pausePv(); if (D.tiktok()) return; }
  const f = asFile(m), g = await sheet(f); if (g === false && STUCK) return toast(t('tStuck', { n: appN() }), 9000); if (g === false){ if (isOn('pSn') || !m.fresh) down(f); toast(t('tPost', { n: tk ? 'TikTok' : e.classList.contains('ig') ? 'Instagram' : t('tPostS') }), 5000); } }
// saved: it joins the others. This page says where it is, how to post it, and what the next one can be
// the player stops there: under this page it went on making every picture of the edit for nothing, and a phone got hot (31/12). The video that has just been saved plays by itself instead
const okV = $('.okt video'); okV.onplaying = () => okV.classList.add('on');
function okStop(){ if (!okV.src) return; okV.classList.remove('on'); okV.pause(); okV.removeAttribute('src'); okV.load(); }
function okPlay(m){ if (!m.blob || RM) return; okV.muted = true; okV.src = m.at0 = m.at0 || URL.createObjectURL(m.blob); okV.play().catch(() => {}); }
function saved(){ if (isOn('pOk')) return; count('nx_shown'); told(); S.kept = S.takes; const m = S.mine = snap(), c = document.createElement('canvas'); c.width = 432; Object.assign(m, made || {}, { film: null, fresh: true, at: Date.now() }); m.g = sized(c, m).getContext('2d'); S.made.unshift(m); sized(okG.canvas, m); page('pOk'); freeDraw(okG); freeDraw(m.g); pausePv(); app.classList.remove('paused'); okPlay(m); hold1(m); }
/* it stays in this browser for the next visit, with what it is made of when there is room (garde.js) */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6), editOf = m => { const e = { fx: m.fx, lyr: m.lyr, used: m.used, fxUser: !!S.fxUser }; for (const q of KEEP) if (q !== 'song') e[q] = m[q]; return e; };
const srcOf = m => S.mode === 'demo' || !m.song.demo && !m.song.file ? null : { song: { name: m.song.name, demo: m.song.demo, blob: m.song.demo ? null : m.song.file }, takes: m.takes.map(k => ({ name: k.name, thumb: k.thumb, dur: k.dur, off: k.off, mir: k.mir, own: !!k.own, free: !!k.free, odd: k.odd || '', blob: k.file })) };
const card = (m, from) => { try { const c = document.createElement('canvas'), [w, h] = m.fmt.split(':').map(Number); c.width = 216; c.height = Math.round(216 * h / w); from ? c.getContext('2d').drawImage(from, 0, 0, c.width, c.height) : freeDraw(c.getContext('2d')); return c.toDataURL('image/jpeg', .8); } catch(e){ return m.takes[0].thumb; } };
const kept1 = (m, o) => Garde.keep(Object.assign({ id: m.id, at: m.at, name: m.song.name, file: m.name, dur: m.b - m.a, fmt: m.fmt, wm: !!m.wm, pack: m.pack, edit: editOf(m) }, o), m.blob, () => srcOf(m));
async function hold1(m){ if (!m.blob) return; m.id = dr || uid(); dr = null; tab(null); await kept1(m, { poster: card(m, m.g.canvas) }); Nuage.soon(); }
/* the edit under way is kept too, a few seconds after each change and when the page is left: a phone often drops a page that is behind another app. In the same tab, the end screen then comes back
   by itself with its video (23/12), an edit asks first (30/10). Later it hangs on the line, « À finir » */
const TAB = 'stalak:v2', tab = v => { try { if (v === undefined) return (sessionStorage.getItem(TAB) || '').split('|'); v ? sessionStorage.setItem(TAB, v) : sessionStorage.removeItem(TAB); } catch(e){} return ['']; };
let dr = null, drS = '', drW = '', drOn = false; const drSig = () => JSON.stringify([editOf(snap()), S.takes.map(k => [k.url, k.off]), onEnd() && made ? made.name : 0]);
async function draft(now){ if (drOn || S.mode === 'demo' || S.s !== 'pv' || !S.edit || !Two.s || S.mine || isOn('pMake') || isOn('pOk') || !S.takes.every(k => k.file)) return; const k = drSig(); if (k === drS) return; if (k !== drW && !now){ drW = k; return; }
  drOn = true; drS = k; const m = snap(), end = onEnd() && !!made, id = m.id = dr = dr || uid(); if (end) Object.assign(m, made, { film: null }); m.at = Date.now();
  try { const x = await kept1(m, { draft: true, end, poster: card(m) }); if (dr !== id) return; if (x){ tab(id + '|0' + (end ? '|e' : '')); S.made = S.made.filter(q => !q.draft); S.dr = x; } } finally { drOn = false; } }
setInterval(draft, 2500); for (const [w, k] of [[document, 'visibilitychange'], [window, 'pagehide']]) w.addEventListener(k, () => { if (k === 'pagehide' || document.hidden) draft(true); });
// left for another one: it is on the line at once
function park(){ if (dr && S.dr && S.dr.id === dr) S.made.unshift(past(S.dr)); dr = S.dr = null; drS = drW = ''; tab(null); }
// the ones of the past visits: their picture hangs on the line, the video itself is read when it is opened
const past = x => { const c = document.createElement('canvas'), m = { id: x.id, at: x.at, old: true, draft: !!x.draft, end: !!x.end, src: x.src, name: x.file, wm: x.wm, fmt: x.fmt, a: 0, b: x.dur, song: { name: x.name }, edit: x.edit, pack: x.pack }; c.width = 216; m.g = sized(c, m).getContext('2d'); const im = new Image(); im.onload = () => m.g.drawImage(im, 0, 0, c.width, c.height); im.src = x.poster; return m; };

/* the edit x comes back as it was, with its video when the end screen was there */
async function resume(x){ $('#pMake h2').textContent = t('bkT'); app.classList.add('bk'); page('pMake'); const n = +tab()[1] || 0, e = x.end ? '|e' : ''; tab(x.id + '|' + (n + 1) + e);
  // the plan first: a subscriber does not see the offer go by
  const plan = x.end && Promise.race([door().then(d => d.me()).catch(() => {}), wait(5000)]); if (!await undo(x)) return false; const run = S.run; go('pv'); setLook(); setFmt(); await prepare(run); await plan; if (run !== S.run) return true; dr = x.id; S.dr = x; const v = x.end && await Garde.video(x.id).catch(() => null);
  actx(); if (ac.state !== 'running') await wait(200); if (run !== S.run) return true; app.classList.remove('bk'); if (v) made = { blob: v, name: x.file, wm: x.wm }; if (v) await openMade(); if (run !== S.run) return true; if (v && S.sub && x.wm){ toast(t('tSub'), 5000); exportIt(); return true; }
  // no sound without a touch: the first picture waits for it
  S.quiet = true; if (v) done(); else { page(''); preview(); } S.quiet = false; if (ac.state === 'running') playPv(0); else addEventListener('click', () => { if (run === S.run && !ph && S.s === 'pv' && !S.pan && (onEnd() || !app.classList.contains('paged'))) playPv(0); }, { capture: true, once: true });
  drS = drSig(); setTimeout(() => { if (dr === x.id) tab(x.id + '|0' + (onEnd() ? '|e' : '')); }, 8000); return true; }
const back1 = x => resume(x).catch(e => { console.warn('resume', e); return false; }).then(k => { app.classList.remove('bk'); if (k) return; tab(null); page(''); go('home'); toast(t('tGone')); });

/* ================= « Mes snippets »: the videos hang on a line, and nothing else is there (corde.css) =================
   Everything a snippet is made of is kept with it, so that it can be played again, and its edit changed. S.mine: the one the player holds, S.see: the one shown big,
   S.came: the screen the page was opened from, as it was (none after a save: what comes next is the yellow button) */
const KEEP = ['song', 'len', 'a', 'b', 'seed', 'pace', 'fmt', 'look', 'words', 'lst', 'put'], snG = $('.snv canvas').getContext('2d');
const snap = () => { const m = { takes: [...S.takes], fx: [...S.fx], used: WV.used, lyr: D && S.words ? D.words.keep() : null }; for (const k of KEEP) m[k] = S[k]; return m; };
// the player is given what a snippet is made of, or what was there before one was opened
function put(m){ const run = ++S.run; pausePv(); app.classList.remove('paused'); Lecteur.close(); for (const k of KEEP) S[k] = m[k]; S.takes = [...m.takes]; S.put = S.put || []; S.fx = new Set([...m.fx].filter(k => KIND[k])); S.edit = S.plan2 = Two.s = S.mine = S.held = seen = null; S.at = 0; S.lyr = m.lyr; fxBtns(); if (S.song){ beatVar(); WV.used = m.used; drawWave(); if (D){ tune(); D.words.put(m.lyr); } } return run; }
async function load(m){ if (S.stream || app.classList.contains('cam')) camOff(); const run = put(m); if (S.s !== 'pv') go('pv'); setLook(); setFmt(); await prepare(run); if (run !== S.run) return false; S.mine = m; return true; }
// a new picture is there: it goes on the screen that shows the snippet
function shelf(){ if (isOn('pOk')) return freeDraw(okG); if (!S.mine) return; if (isOn('pLib')) freeDraw(S.mine.g); else if (isOn('pSn') && S.see === S.mine) freeDraw(snG); }
// where something is on the page. A video goes from one screen to the next by itself: one sees where it went
const spot = e => { const a = app.getBoundingClientRect(), r = e.getBoundingClientRect(), z = app.clientWidth / a.width; return { x: ((r.left + r.right) / 2 - a.left) * z, y: (r.top - a.top) * z, w: e.offsetWidth }; };
function travel(e, a, ms){ if (RM || app.classList.contains('still') || !e || !a || !a.w) return; const b = spot(e); if (b.w) e.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.w / b.w})` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.3,1.120,.4,1)' }); }

const PEG = k => `<svg class="pg ${k}" viewBox="0 0 18 42"><path d="M3.500 2.500h11l1.500 17-2.200 3 1.700 17h-4.500L9 29.500 7 39.500H2.500l1.700-17-2.200-3z" fill="#ffc36b" stroke="#0a0d14" stroke-width="2.800"/><path d="M4 18.500h10" stroke="#0a0d14" stroke-width="3.200"/></svg>`;
// the line. What is past its two ends is seen on a wide window only
const LINE = '<svg viewBox="-45 0 480 70" aria-hidden="true">' + ['#0a0d14" stroke-width="9.500', '#f6eedd" stroke-width="4.600', '#c2a67c" stroke-dasharray="2.500 9" stroke-width="4.600'].map(c => `<path d="M-525 -5.900Q-285 55.600 -45 -1.200Q195 55.600 435 -5.900Q675 55.600 915 -1.200" stroke="${c}"/>`).join('') + '</svg>';
function hung(m, i, solo){ const b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.className = 'ce' + (i % 2 ? ' r' : ''); b.style.setProperty('--i', i); s.className = 'hg' + (m && m.fmt !== '9:16' ? ' w' : ''); s.innerHTML = PEG('p1') + PEG('p2'); b.append(s);
  if (!m){ const n = document.createElement('span'); n.className = 'nx0'; n.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg>'; n.append(t(solo ? 'lbN1' : 'lbNx').trim()); s.prepend(n); b.dataset.a = 'lib-film'; return b; }
  const name = document.createElement('b'), when = document.createElement('small'); name.textContent = m.song.name; when.textContent = day(m.at) + ' · ' + (m.net && m.net.old ? t('clIn') : t('lbS', { s: Math.round(m.b - m.a) })); s.prepend(m.g.canvas); if (m.fresh || m.draft){ const e = document.createElement('em'); e.textContent = t(m.draft ? 'lbD' : 'lbN'); s.append(e); } b.append(name, when); b.m = m; b.dataset.a = 'snip'; b.setAttribute('aria-label', t('aSnip', { n: m.song.name })); return b; }
// two on each line, the last one first. The place of the next one closes the line when it is alone on it
function hang(){ const L = $('.cor'), p = $('#pLib'), y = L.scrollTop, l = [...S.made], n = l.length, solo = !n; if (n % 2 || solo) l.push(null); L.textContent = ''; p.classList.toggle('two', n === 2); p.classList.toggle('many', n > 2); p.classList.toggle('bk', !!S.came); p.classList.toggle('pk', !!S.pack); $('.gob span').textContent = S.pack ? S.pack.length > LOT && HAND ? t('pkSo', { a: (S.pack.at0 || 0) + 1, b: Math.min(S.pack.length, (S.pack.at0 || 0) + LOT) }) : t('pkA', { n: S.pack.length }) : t(solo ? 'lbGo1' : 'lbGo');
  for (let i = 0; i < l.length; i += 2){ const r = document.createElement('div'); r.className = 'ln' + (i % 4 ? ' b' : '') + (solo ? ' solo' : ''); r.innerHTML = LINE; l.slice(i, i + 2).forEach((m, j) => r.append(hung(m, i + j, solo))); L.append(r); } L.scrollTop = y; }
const day = at => { const d = new Date(at || Date.now()), k = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return k < 1 ? t('lbTod') : k < 2 ? t('lbYes') : d.toLocaleDateString(S.lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: S.lang === 'fr' ? 'long' : 'short' }); };
const told = () => { S.pack = null; S.made.forEach(m => { m.fresh = false; }); };   // « Nouveau » is for the last one, and until the page is left
const place = m => { const b = $$('.cor .ce').find(b => b.m === m); return b && $('.hg', b); };
function lib(came, from){ cloudSay(); netList(); S.came = came; S.accD = false; hang(); $('.cor').scrollTop = 0; page('pLib'); if (from) travel(place(S.mine), from, 620); if (S.mine){ freeDraw(S.mine.g); behind(); } }
// on the line, the snippet moves without its sound; on a phone it stays still: making its pictures there costs too much for what is seen of it
function behind(){ if (HAND){ pausePv(); app.classList.remove('paused'); } else ph ? hush() : playPv(S.at || 0, 0); }
// a tap on a video: it comes forward, with its song
async function snip(m, e){ if (m.draft) return reopen(m); delAsk(false); $('#pSn').classList.toggle('old', !!(m.net && m.net.old)); { const b = $('#pSn [data-a=sn-edit] span'); b.dataset.t = m.net && m.net.old ? 'clOld' : 'snE'; b.textContent = t(b.dataset.t); } const from = spot(e); S.see = m; m.fresh = false; sized(snG.canvas, m); snG.drawImage(m.g.canvas, 0, 0, snG.canvas.width, snG.canvas.height); const [w, h] = m.fmt.split(':'); $('.snv').style.setProperty('--ar', (w / h).toFixed(4)); $('#pSn h2').textContent = m.song.name; $('#pSn .lh p').textContent = day(m.at) + ' · ' + (m.net && m.net.old ? t('clIn') : t('lbS', { s: Math.round(m.b - m.a) })); actx(); page('pSn'); travel($('.snv>span'), from, 440);
  $('#pSn [data-a=sn-edit]').hidden = !!m.old && !m.src; if (m.old) return watch(m); if (S.mine === m) return ph ? fade(1) : playPv(S.at || 0); if (await load(m)) playPv(0, isOn('pLib') ? 0 : 1); }
// a video of a past visit: the file itself plays
const old1 = $('.snv video'); async function watch(m){ pausePv(); if (m.net && m.net.old) return; try { m.blob = m.blob || (m.net ? await Nuage.video(m.net, getting('clGet', m)).catch(noNet) : await Garde.video(m.id)); if (m.net){ if (!m.blob) return; if (S.see === m) $('#toast').classList.remove('on'); } } catch(e){} if (S.see !== m || !isOn('pSn')) return; if (!m.blob) return toast(t('tGone')); m.at0 = m.at0 || URL.createObjectURL(m.blob); old1.src = m.at0; $('.snv').classList.add('v'); old1.play().catch(() => {}); }
const unwatch = () => { if (!$('.snv').classList.contains('v')) return; $('.snv').classList.remove('v'); old1.pause(); old1.removeAttribute('src'); old1.load(); };
// its edit is opened again, with its song and its takes
// what a snippet is made of is read again, and given to the player. null: something else has been asked meanwhile
async function undo(m){ const w = m.net ? await Nuage.source(m.net, getting('clOpen', m)).catch(noNet) : await Garde.source(m.id).catch(e => console.warn('source', e)); if (!w) return m.net ? null : false; const run = ++S.run, e = m.edit;
  try { await loadSong(w.song.demo ? await fetch(EX + 'song.mp3').then(r => r.arrayBuffer()) : await Importer.song(new File([w.song.blob], w.song.name, { type: w.song.type })), w.song.name, w.song.demo ? NEVA : null, () => run !== S.run); } catch(x){ console.warn('reopen', x); return false; } if (run !== S.run) return null;
  S.song.file = w.song.demo ? null : w.song.blob; put(Object.assign({}, e, { song: S.song, takes: w.takes.map(k => { const c = Object.assign({ url: URL.createObjectURL(k.blob), file: k.blob, ready: Promise.resolve() }, k); delete c.blob; return c; }), fx: e.fx || [] })); S.words = !!e.words; S.fxUser = !!e.fxUser; return true; }
async function reopen(m){ if (m.net && m.net.old) return netOld(m); unwatch(); toast(t('tOpen'), 6000); const k = await undo(m); if (k === false) return toast(t('tGone')); if (!k) return; park(); if (m.draft){ dr = m.id; S.made = S.made.filter(q => q !== m); } page(''); $('#toast').classList.remove('on'); build(true); }
function unsee(){ delAsk(false); if (S.see && S.see.net) $('#toast').classList.remove('on'); const m = S.see, from = spot($('.snv>span')); unwatch(); app.classList.remove('paused'); if (S.mine === m) freeDraw(m.g); hang(); page('pLib'); travel(place(m), from, 480); if (S.mine) behind(); }
// out of the page, by its arrow: the screen it was opened from is still there, or comes back as it was if a snippet has been played
async function leave(){ const c = S.came; if (!S.accD) told(); page(''); if (!c || S.s === c.s) return loopReady(); put(c.st); if (c.s === 'wrap') return wrap(); if (c.s === 'home' || !S.song || S.mode !== 'demo' && !c.live) return go('home'); go('ready'); await camOn().catch(() => {}); loopReady(); }
function clean(){ park(); pausePv(); app.classList.remove('paused', 'trial'); Lecteur.close(); S.mine = null; $('#toast').classList.remove('on'); S.takes = []; S.edit = S.plan2 = Two.s = null; S.put = []; S.fx.clear(); S.look = 'none'; words1(false); S.fxUser = false; made = null; $('#wdA').value = ''; fxBtns(); page(''); }
async function again(){ clean(); if (S.song){ if (S.mode === 'demo' || S.stream){ go('ready'); await camOn().catch(() => {}); loopReady(); } else askCam(); } else go('home'); }
// « Filmer un nouveau snippet »: from the very start, the cassette with no song in it (30/12, the owner: the song of the snippet before was still there). « Un autre passage » keeps the song (again)
function anew(){ clean(); stopSong(.2); S.song = S.came = null; S.pend = []; if (S.stream || app.classList.contains('cam')) camOff(); go('home'); enter(); }
const fxBtns = () => $$('[data-fx]').forEach(b => { b.setAttribute('aria-pressed', S.fx.has(b.dataset.fx)); b.setAttribute('aria-disabled', !!S.fit && S.fit[b.dataset.fx] === null); b.hidden = !!S.edit && !(isSt(b.dataset.fx) ? S.edit.sty : KIND[b.dataset.fx].some(k => S.edit.can.includes(k))); });

/* ================= the mock-up's own controls ================= */
function reset(){ S.run++; pvId++; stopSong(); ph = null; cancelAnimationFrame(pvRaf); Lecteur.close(); S.edit = S.plan2 = Two.s = S.mine = null; $('#cd').innerHTML = ''; page(''); closeStream(); app.classList.remove('cam', 'paused', 'trial'); S.takes = []; S.song = null; S.pend = []; S.look = 'none'; S.fmt = '9:16'; S.words = false; S.put = []; S.fx.clear(); S.timer = 3; fxBtns(); $('#tmr').textContent = '3 s'; }
async function jump(k){ reset(); S.mode = 'demo'; if (k === 'home') return go('home'); if (k === 'ask') return askCam(); if (k === 'denied' || k === 'insta'){ go('live'); return openPan(k); } if (k === 'song'){ camDemo(0); go('live'); return openPan('song'); } if (k === 'lib' && S.made.length){ go('home'); return ACT.menu(); }
  const run = S.run; await loadSong(await fetch(EX + 'song.mp3').then(r => r.arrayBuffer()), 'neva die', NEVA, () => run !== S.run); if (run !== S.run) return; actx();
  if (k === 'ready'){ camDemo(0); go('ready'); return loopReady(); } if (k === 'rec'){ camDemo(0); return session(); } if (k === 'between'){ demoTakes(); S.takes.length = 1; return session(null, ''); }
  demoTakes(); if (k === 'build') return build(); S.seed = 7; if (k === 'fx') S.fx = new Set(['replay', 'slow']); await prepare(run); if (run !== S.run) return; if (k === 'pv') return preview(); if (k === 'fx'){ fxBtns(); preview(); return openPan('fx'); } if (k === 'mark'){ preview(); return wall('mark'); } go('pv'); setLook(); setFmt(); if (k === 'done') return done(); await playPv(0, 0, true); saved(); if (k === 'lib') lib(null); }

/* ================= Stalak on the phone's home screen (30/12, « un truc ultra simple ») =================
   offered once, after the first video is saved, then from « Mon compte ». Android's Chrome does it by itself, from one button (V2.bip, kept by entree.js). An iPhone leaves it to the person:
   the small phone shows each tap in turn, and the arrow points at Safari's own button. APW: which browser this is */
const ALONE = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, APPABLE = !ALONE && (IOS || DROID);
const appSeen = v => { try { if (!v) return localStorage.getItem('stalak:app'); localStorage.setItem('stalak:app', v); } catch(e){} return 'x'; };
const appWay = () => APP || inApp() ? 'in' : DROID ? (V2.bip ? 'go' : 'and') : !/iP(hone|od)/.test(UA) ? 'pad' : /CriOS|FxiOS|EdgiOS|OPT\//.test(UA) ? 'cr' : (v => v > 26 ? 'i27' : v > 25 ? 'i26' : 'i18')(+(UA.match(/Version\/(\d+)/) || [])[1] || 0);
let apI = 0, apT = 0;
function appDraw(done){ const P = $('#pApp'), w = done ? 'ok' : appWay(), L = t('ap')[w] || [], tel = $('.tel', P), K = { i27: 'bar mnu sht adc hom', i26: 'bar mnu sht adc hom', i18: 'bar sht adc hom', pad: 'top sht adc hom', cr: 'top sht adc hom', and: 'top sht adc hom', in: 'top sht' }[w];
  P.dataset.w = w; $('h2', P).textContent = t(done ? 'apD' : w === 'in' ? 'apI' : 'apT'); $('.okp', P).textContent = t(done ? 'apDp' : w === 'in' ? 'apIp' : 'apP'); $('.btn', P).hidden = !(w === 'go' || done); $('.btn', P).textContent = done && S.apF === 'acc' ? 'OK' : t(done ? 'okE' : 'apGo'); $('.fine', P).hidden = !/^(i|cr|pad)/.test(w) || w === 'in';
  $('.rb', P).hidden = S.apF !== 'acc' || done; $('.lnk', P).hidden = S.apF === 'acc' || done; $('.top use', P).setAttribute('href', w === 'and' ? '#i-more' : w === 'in' ? '#i-dots' : '#i-share');
  $('.mnu span', P).textContent = t('apS'); $('.sht span', P).textContent = t(w === 'in' ? 'apO' : w === 'and' ? 'apHa' : 'apH'); $('.sht use', P).setAttribute('href', w === 'in' ? '#i-go' : '#i-add'); $('.adc b', P).textContent = t('apA');
  $('.ist', P).hidden = !L.length; $('.ist', P).innerHTML = L.map(([i, a, b]) => '<li><i class="ic">' + (i ? '<svg viewBox="0 0 24 24"' + (/dots|more/.test(i) ? ' class="d"' : '') + '><use href="#i-' + i + '"/></svg>' : '<img src="a/logo.webp" alt="">') + '</i><span>' + a + (b ? '<small>' + b + '</small>' : '') + '</span></li>').join('');
  clearInterval(apT); const k = (K || 'hom').split(' '), li = $$('.ist li', P); let n = -1; const turn = () => { if (!isOn('pApp')) return clearInterval(apT); n = (n + 1) % k.length; tel.dataset.k = k[n]; li.forEach((e, q) => e.classList.toggle('on', q === n)); P.classList.toggle('one', !n && k.length > 1); };
  if (k.length < 2 || RM){ tel.dataset.k = 'hom'; P.classList.toggle('one', RM && k.length > 1); if (!RM) apT = setInterval(() => { tel.dataset.k = ''; void tel.offsetWidth; tel.dataset.k = 'hom'; }, 3600); return; } setTimeout(turn, 60); apT = setInterval(turn, 2100); }
function appShow(from){ S.apF = from; appSeen() || appSeen('vu'); count('app_shown'); page('pApp'); appDraw(); }
function appOut(){ clearInterval(apT); if (S.apF === 'acc'){ me(); page('pAcc'); } else lib(null); }
const appOffer = () => { if (!APPABLE || S.mode === 'demo' || appSeen() || appWay() === 'in') return false; appShow('ok'); return true; };
function appIn(){ if (appSeen() === 'ok') return; appSeen('ok'); count('app_ok'); if (isOn('pApp')) appDraw(true); }
$('[data-a=acc-app]').hidden = !APPABLE; V2.onapp = appIn; if (V2.inst) appIn(); if (ALONE) count('app_in');

const ACT = {
  'bk-yes'(){ const x = S.dr; actx(); closePan(true); S.made = S.made.filter(m => !m.draft); back1(x); }, 'bk-no'(){ S.dr = null; tab(null); closePan(); },
  menu(){ $('#toast').classList.remove('on'); if (S.s === 'ready') stopSong(.25); lib({ s: S.s, st: snap(), live: !!S.stream }); }, back(){ pausePv(); app.classList.remove('paused'); if (S.takes.length >= need()) return wrap(); if (S.mode === 'demo' || S.stream){ go('ready'); camOn().then(loopReady).catch(() => {}); } else askCam(); }, all(){ S.takes = []; if (S.mode === 'demo' || S.stream) session(); else askCam(); }, out(){ if (S.s === 'ask') return goHome(); count('take_back'); outTake(); }, async take(e){ const i = $$('.slot').indexOf(e);
    // between two takes: a filmed one is filmed again, an empty one is filmed now
    if (S.s === 'between'){ if (S.takes[i] && i !== S.cur) return session(i, 'redo'); if (S.only == null || i === S.cur){ S.now = true; S.paused = false; return; } return session(); }
    if (S.mode !== 'demo' && !S.stream) try { await camOn(); } catch(x){ return camNo(); } session(i, 'redo'); },
  pro(){ wall('pro'); }, plans(){ plans('', 'menu'); }, unwall, pay: buy,
  song(){ if (S.s === 'home'){ actx(); go('live'); } openPan('song'); }, 'song-file'(){ actx(); count('home_src_files'); if (S.mode === 'demo') demoSong(); else $('#fSong').click(); }, 'song-video'(){ actx(); count('home_src_gallery'); if (S.mode === 'demo') demoSong(); else $('#fSongV').click(); }, 
  later: keepLink, how(){ openPan('how'); }, start(){ if (S.pan === 'song') return performance.now() - S.k7t > 420 && ACT['song-file'](); actx(); count('home_song'); closePan(true); enter(); }, 'out-go'(){ closePan(true); outside(); }, 'out-no'(){ S.stay = true; closePan(true); begin(); },
  gallery(){ actx(); if (S.mode === 'demo'){ S.pend = ['demo']; if (S.song) takeFiles(); else { if (S.s === 'home') go('live'); openPan('song'); } } else { count('take_gallery'); $('#fTakes').click(); } }, retry(){ closePan(true); askCam(); },
  redo(){ session(S.only == null ? S.takes.length - 1 : S.only, 'redo'); }, pause(){ S.paused = true; paint(); }, build(){ if (S.takes.length >= 2) build(); },
  async flip(){ if (S.mode === 'demo') return toast(t('tDemo')); S.facing = S.facing === 'user' ? 'environment' : 'user'; app.classList.remove('cam'); await wait(200); closeStream(); try { await camOn(); } catch(e){ S.facing = 'user'; camOn().catch(() => {}); } }, timer(e){ S.timer = S.timer === 3 ? 10 : 3; $('#tmr').textContent = S.timer + ' s'; e.classList.toggle('act', S.timer === 10); },
  remix, unpan: outPan, 'pan-cuts'(){ buildLists(); openPan('cuts'); }, 'pan-words'(){ count('step_lyrics'); if (S.words){ wsDraw(); openPan('wstyle'); } else openPan('words'); }, 'pan-look'(){ lookRow(); openPan('look'); door().catch(() => toast(t('tNet'))); }, 'pan-fx'(){ openPan('fx'); }, 'pan-format'(){ openPan('format'); }, 'pan-badge'(){ badges(); }, 'badge-pro'(){ wall('badge'); },
  'ws-text'(){ lines(); openPan('lines'); }, 'ws-style'(){ wsDraw(); openPan('wstyle'); },
  'words-auto'(){ put1(true); }, 'words-type'(){ openPan('paste'); if (!HAND) $('#wdA').focus({ preventScroll: true }); }, 'words-put'(){ put1(false); }, 'words-off'(){ words1(false); trial(); closePan(); },
  save(){ exportIt(); }, stop(){ if (S.off) return; stopping(true); making(t('mkS'), '\u00a0'); if (D) D.cancel(); }, 'pan-mark'(b){ wall(b && b.id === 'try' ? S.fx.size ? 'fx' : proLook(S.look) ? 'look' : 'words' : 'mark'); }, buy(){ wall('done'); }, keep: saveIt, 'done-back'(){ page(''); playPv(0); }, again, pack: packPan, 'sn-del': delIt,
  clip(){ location.href = CFG.old; },
  post, 'nx-cuts'(){ count('nx_cut'); S.mine = null; page(''); remix(); }, 'nx-part'(){ count('nx_part'); again(); }, 'ok-end'(){ appOffer() || lib(null, spot(okG.canvas)); },
  'acc-app'(){ appShow('acc'); }, 'app-back': appOut, async 'app-go'(){ const e = V2.bip; if ($('#pApp').dataset.w === 'ok' || !e) return appOut(); count('app_go'); V2.bip = null; try { e.prompt(); const c = await e.userChoice; if (c && c.outcome === 'accepted') return appIn(); } catch(x){} if (isOn('pApp')) appDraw(appSeen() === 'ok'); },
  'lib-back': leave, 'lib-film'(e){ if (S.pack && e.classList.contains('gob')) return savePack(); const c = S.came; told(); if (!c || c.s === 'pv' || c.s === 'home' || !c.st.takes.length) return anew(); leave(); }, snip(e){ snip(e.m, $('.hg', e)); }, 'sn-back': unsee, 'sn-play'(){ if (S.see.old) return old1.paused ? (app.classList.remove('paused'), old1.play().catch(() => {})) : (old1.pause(), app.classList.add('paused')); if (S.mine === S.see) ph ? pausePv() : playPv(S.at || 0); },
  'sn-edit'(){ if (S.see.old) return reopen(S.see); page(''); const go_ = S.mine === S.see; S.mine = null; drS = drSig(); if (go_){ showPv(true); ph && right(Lecteur.film || { pr: { P: {} } }) ? fade(1) : playPv(S.at || 0); } },
  // accD: the account opened by its own button, from the home or the camera. Its arrow goes back there, and not to « Mes snippets »
  acc0(){ $('#toast').classList.remove('on'); if (S.s === 'ready') stopSong(.25); S.came = { s: S.s, st: snap(), live: !!S.stream }; S.accD = true; me(); page('pAcc'); }, acc(){ S.accD = false; me(); page('pAcc'); }, 'acc-log'(){ door().then(() => D.account(), () => toast(t('tNet'))); }, 'acc-help'(){ door().then(() => D.help(), () => toast(t('tNet'))); }, 'acc-about'(){ V2.about(); Retour.step(); }, 'acc-back'(){ if (S.accD) return leave(); hang(); page('pLib'); }, 'acc-how'(e){ e.setAttribute('aria-expanded', e.getAttribute('aria-expanded') !== 'true'); },
  lang(){ speak(S.lang === 'fr' ? 'en' : 'fr'); }
};
/* ================= « back » (retour.js) =================
   how many screens there are under this one, and what « back » does on it: what its arrow or its cross does, and nothing is ever lost on the way */
const LEVEL = { home: 0, live: 1, ask: 1, ready: 1, build: 3, pv: 3 }, level = s => s in LEVEL ? LEVEL[s] : 2;   // the others are the takes: 2
const pageOn = () => { const p = app.classList.contains('paged') && $('.page.on'); return p ? p.id : ''; };
const deep = () => { const id = pageOn(), n = { pLib: 1, pAcc: 2, pSn: 2, pApp: S.apF === 'acc' ? 3 : 0 }[id]; return (n ? (S.came ? level(S.came.s) : 0) + n - (S.accD && id !== 'pLib' && id !== 'pSn' ? 1 : 0) : level(S.s) + (id ? 1 : 0)) + (S.pan ? 1 : 0) + (S.wall ? 1 : 0) + (V2.about.on() ? 1 : 0); };
// the home again. The edit under way hangs on the line, « À finir »; the takes that have no edit yet wait for the button
function goHome(){ S.run++; stopSong(.2); $('#cd').innerHTML = ''; const e = !!dr; if (e || S.mine || pageOn()){ clean(); S.song = null; } if (S.stream || app.classList.contains('cam')) camOff(); go('home'); if (e || S.takes.length) toast(t(e ? 'tKeepE' : S.takes.length > 1 ? 'tKeepN' : 'tKeep1'), 4000); }
const outLib = () => { S.came ? leave() : goHome(); };
function upOne(e){
  // an iPhone has already slid the screen away under the finger: it is not moved a second time
  if (e.hasUAVisualTransition === undefined ? /iP(hone|ad|od)/.test(navigator.userAgent) : e.hasUAVisualTransition){ app.classList.add('still'); requestAnimationFrame(() => requestAnimationFrame(() => app.classList.remove('still'))); }
  const q = s => { const x = document.querySelector(s); return x && !x.hidden ? x : null; }, tk = q('.ttk-layer'), id = pageOn(), s = S.s;
  if (D && D.checkout || q('#proThx') || q('#acctPage')) return;   // a payment, its thanks: they have their own way out
  if (tk) return tk._busy ? null : $('.ttk-x', tk).click(); if (q('#helpPanel')) return $('#helpClose', document).click(); if (V2.about.on()) return V2.about.off(); if (S.wall) return unwall();
  if (S.pan && id && id !== 'pMake') return outPan();
  if (id) return id === 'pMake' ? null : id === 'pLib' ? outLib() : ACT[{ pDone: 'done-back', pOk: 'ok-end', pSn: 'sn-back', pAcc: 'acc-back', pApp: 'app-back' }[id]]();
  if (S.pan) return /denied|novid|insta/.test(S.pan) ? goHome() : outPan();
  if (s === 'build') return; if (s === 'pv') return S.takes.length >= need() || S.stream || S.mode === 'demo' ? ACT.back() : goHome();
  if (/^(count|rec|between)$/.test(s)) return outTake();   // as the arrow of the filming does
  goHome();
}
Retour.set({ deep, up: upOne, under: () => host.inert && !V2.about.on() });   // under: a page of the V1 is over this one
V2.home = () => { if (pageOn()) outLib(); };
// what is dragged sideways is not a « back » for an iPhone
for (const e of [WV.el, $('.duo')]) e.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });

/* ================= the words: the app's own (they are laid on the voice by listening to it, or written from it), corrected here ================= */
/* how the words look: { anim: line, word or kara, color, font }. It goes with the snippet (S.lst). The size and the place are always the same ones, which never cover the face.
   Word by word and karaoke are Pro: anybody tries them on their own video, and the free side shows the whole line, as its export does */
const WS0 = { anim: 'line', color: '#ffffff', font: 'tiktok' }, WSC = ['#ffffff', '#ffe14d', '#ff4d8d', '#4dd2ff', '#7cff6b'], WSF = [['tiktok', '800 19px "TikTok Sans","DM Sans",sans-serif'], ['impact', '400 20px Anton,Impact,sans-serif'], ['serif', '700 19px "Playfair Display",serif'], ['type', '700 18px "Courier Prime",monospace'], ['script', '400 18px Pacifico,cursive']];
const wsNow = p1 => { const w = Object.assign({}, WS0, S.lst); if (!p1) w.anim = 'line'; return w; }, wsPro = () => !!S.words && !!S.lst && S.lst.anim !== 'line' && S.lst.anim !== undefined;
function wsDraw(){ const w = wsNow(true), box = $('[data-p=wstyle]'); $$('.wsa i', box).forEach(i => t('wsX').split(' ').forEach((x, k) => { const u = i.querySelectorAll('u')[k]; u.textContent = u.dataset.w = x; })); $$('[data-anim]', box).forEach(b => { const on = b.dataset.anim === w.anim; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const c = $('.wsc', box), f = $('.wsf', box); if (!c.children.length){ for (const x of WSC){ const b = document.createElement('button'); b.type = 'button'; b.dataset.wc = x; b.style.setProperty('--c', x); b.setAttribute('aria-label', t('wsC') + ' ' + (c.children.length + 1)); c.append(b); } for (const [k, css] of WSF){ const b = document.createElement('button'); b.type = 'button'; b.dataset.wf = k; b.style.font = css; f.append(b); } }
  $$('button', c).forEach(b => { b.setAttribute('aria-pressed', b.dataset.wc === w.color); }); $$('button', f).forEach(b => { b.textContent = t('wsS'); b.setAttribute('aria-pressed', b.dataset.wf === w.font); }); }
async function wsSet(o){ S.lst = Object.assign({}, WS0, S.lst, o); wsDraw(); trial(); if (o.font && document.fonts) await document.fonts.load(WSF.find(f => f[0] === o.font)[1], 'Aé').catch(() => {}); if (Two.s) showPv(true); if (!ph) playPv(S.at || 0); }
function words1(on){ S.words = on; if (!on && D) D.words.none(); if (Two.s) showPv(true); }
let wdOn = false; async function put1(auto){ const text = $('#wdA').value.trim(); if (wdOn || !auto && !text) return; if (auto && D && !can('lyrics')) return wall('lyrics'); wdOn = true; const at = S.at, run = S.run; pausePv(); $('#tWait').textContent = t('wdBusy'); openPan('wait'); let k = 'fail';
  try { await door(); if (auto && !can('lyrics')){ wdOn = false; openPan('words'); return wall('lyrics'); } feed(); await wait(60); k = auto ? await D.words.ed().lyAuto() : await D.words.ed().lyPaste(text); } catch(e){ console.warn('words', e); k = D ? 'fail' : 'net'; }
  wdOn = false; if (run !== S.run || S.s !== 'pv') return; app.classList.remove('paused');
  if (k === 'net' || k === 'busy'){ toast(t('tNet')); openPan('words'); } else if (k !== 'ok' && auto){ D.words.none(); toast(t('tWdNo'), 5000); openPan('paste'); }
  else { if (k !== 'ok') D.words.even(text); toast(t(k === 'ok' ? 'tWdOk' : 'tWdEven'), k === 'ok' ? 2000 : 6000); words1(true); trial(); wsDraw(); openPan('wstyle'); } playPv(at || 0); }
function lines(){ const ol = $('.lys'); ol.textContent = ''; if (!D) return; D.words.lines.forEach((l, i) => { if (l.t == null || l.t >= S.b || l.t < S.a - .5) return; const li = document.createElement('li'), q = document.createElement('input'), mv = (k, d) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', t(k)); b.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-' + (d < 0 ? 'back' : 'next') + '"/></svg>'; b.addEventListener('click', () => { D.words.shift(i, d); if (Two.s && !ph) showPv(true); }); return b; };
  q.value = l.text; q.setAttribute('aria-label', l.text); q.autocomplete = 'off'; q.enterKeyHint = 'done'; q.addEventListener('input', () => { D.words.set(i, q.value); if (Two.s && !ph) showPv(true); }); q.addEventListener('focus', () => { pausePv(); playPv(clamp(l.t - S.a + .3, 0, S.b - S.a - .1), 0, true); }); q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); }); li.append(mv('aEarly', -.15), q, mv('aLate', .15)); ol.append(li); }); }

/* ================= 5, 10 or 30 videos at once: the same part, cut as many ways. They hang on the line of « Mes snippets » ================= */
// the page shown while videos are made: its title, its line
const making = (h, l) => { $('#pMake h2').textContent = h; $('#pMake .pp').textContent = l || t('mkP'); };
// how long an export takes here, for each second of video: known once one has been made
let pace1 = 0; const mins = (n, x) => Math.max(1, Math.round(n * x / 60));
async function packPan(){ try { await door(); } catch(e){ return toast(t('tNet')); } if (S.takes.length < 2) return toast(t('pkMin'), 6000); const f = $('.fan'); f.textContent = ''; for (let i = 0; i < 5; i++){ const e = document.createElement('i'); e.style.setProperty('--k', i - 2); e.style.backgroundImage = `url("${abs(S.takes[i % S.takes.length].thumb)}")`; f.append(e); }
  $$('[data-pk]').forEach(b => { const n = +b.dataset.pk, m = $('em', b); m.textContent = pace1 ? t('paM', { m: mins(n, pace1 * (S.b - S.a)) }) : ''; m.hidden = !pace1; }); $('[data-p=pack] .cr').hidden = can('pack5'); openPan('pack'); count('pack_shown'); }
// n edits that do not look alike (the owner, 7/12): at least 3 beats out of 10 show another take than in each of the others and in the one already made, and the pace changes. By small pieces: thirty of them would hold the page still
async function variety(n, go_ = () => true){ const s0 = S.seed, p0 = S.pace, all = [p0, ...Object.keys(E.PACES).filter(p => p !== p0)], beat = S.song.beat, L = S.b - S.a, sig = () => Array.from({ length: Math.max(1, Math.round(L / beat)) }, (_, i) => (S.edit.cuts.find(c => (i + .5) * beat < c.b) || {}).k), far = (a, b) => a.filter((k, i) => k !== b[i]).length / a.length;
  const seen = [], out = []; if (S.edit) seen.push(sig()); let seed = s0, t0 = performance.now(); for (let i = 0; i < n; i++){ let best = null; for (let q = 0; q < 25; q++){ if (performance.now() - t0 > 12){ await wait(0); if (!go_()) return null; t0 = performance.now(); } S.pace = all[(i + 1) % all.length]; S.seed = seed += 13; makePlan(); const g = sig(), d = seen.length ? Math.min(...seen.map(o => far(g, o))) : 1; if (!best || d > best.d) best = { d, g, seed: S.seed, pace: S.pace }; if (d >= .3) break; }
    if (best.d > 0){ seen.push(best.g); out.push(best); } } S.seed = s0; S.pace = p0; return out; }   // (never twice the same one: a very short part may give fewer)
async function packIt(n = 10){ try { await door(); } catch(e){ return toast(t('tNet')); } if (!can('pack' + n)) return wall('pack', n); if (S.takes.length < 2) return toast(t('pkMin'), 6000);
  const run = ++S.run, s0 = S.seed, p0 = S.pace, id = uid(); closePan(true); pausePv(); S.mine = null; app.classList.remove('paused'); stopping(false); making(t('pkT', { n })); pct(0); page('pMake'); const l = [], plan = await variety(n, () => run === S.run); if (run !== S.run || !plan) return; n = plan.length; let r = null; const T0 = performance.now();
  for (let i = 0; i < n; i++){ if (S.off){ r = { ok: false, cat: 'cancel' }; break; } S.seed = plan[i].seed; S.pace = plan[i].pace; makePlan(); if (!S.fxUser) allFx(); await settle(run); if (run !== S.run) return; feed(); const f = film1(); await Lecteur.away(f.keys()); if (run !== S.run) return; if (!S.off) making(t('pkT', { n }), i ? t('pkL', { i: i + 1, n, m: mins(n - i, (performance.now() - T0) / 1000 / i) }) : t('pkP', { i: 1, n }));
    const m = snap(), c = document.createElement('canvas'), draw = f.draw, cu = f.cuts[(i * 5 + 2) % f.cuts.length], pic = Math.max(1, Math.round(((cu.a + cu.b) / 2 - S.a) * 30)); c.width = 216; m.g = sized(c, m).getContext('2d'); m.pack = id;
    f.draw = async (q, o) => { await draw(q, o); if (q === pic){ m.g.drawImage(o.g.canvas, 0, 0, c.width, c.height); D.over(m.g, S.a + q / 30, false); } };   // its picture on the line: the middle of one of its shots, never the same one
    try { if (S.plan2.fx.some(e => e.style)){ const see = setInterval(() => { if (S.off || run !== S.run) f.stop(); }, 150); try { await f.prepare(() => {}); } finally { clearInterval(see); } if (run !== S.run) return; } r = S.off ? { ok: false, cat: 'cancel' } : await D.run({ list: [f], quiet: i > 0, on: q => { if (run === S.run && !S.off) pct((i + q) / n); }, off }); } catch(e){ r = { ok: false, cat: 'other' }; } finally { f.stop(); } if (run !== S.run) return; if (!r.ok) break;
    Object.assign(m, { blob: r.blob, name: r.name.replace(/(\.\w+)$/, '-' + (i + 1) + '$1'), wm: r.wm, fresh: true, at: Date.now() + i }); l.push(m); S.made.unshift(m); await hold1(m); if (HAND) m.blob = await Garde.video(m.id).catch(() => null) || m.blob; }   // on a phone: read from its storage, not kept in memory
  if (l.length) pace1 = (performance.now() - T0) / 1000 / l.length / (S.b - S.a); S.seed = s0; S.pace = p0; S.kept = S.takes; makePlan(); fxBtns(); if (!l.length){ page(''); preview(); if (r.cat !== 'cancel') toast(t('xOff'), 7000); return; } S.pack = l.length > 1 ? l : null; lib(null); toast(S.pack ? t('pkD', { n: l.length }) + '. ' + t('pkS') + '.' : t('doT'), 5000); }
/* all of them at once: the share sheet of a phone (« Enregistrer 10 vidéos »), ten by ten (thirty in one go is more than some phones take), one compressed folder on a computer */
const LOT = 10; async function savePack(){ const l = S.pack; if (!l || savePack.on) return; savePack.on = true; const at = l.at0 || 0, n = l.length; try { const all = l.map((m, i) => new File([m.blob], 'stalak-' + String(i + 1).padStart(2, '0') + '.mp4', { type: m.blob.type || 'video/mp4' })), F = all.slice(at, at + LOT); let g = false; if (HAND && navigator.canShare && navigator.canShare({ files: F })) try { await navigator.share({ files: F }); g = true; } catch(e){ if (e && e.name === 'AbortError') return; console.warn('share', e); }
    if (g && at + LOT < n){ l.at0 = at + LOT; hang(); return toast(t('pkSn', { b: l.at0, n }), 5000); }
    if (!g){ toast(t('pkZ'), 20000); down(new File([await D.zip(all.slice(at).map(f => ({ name: f.name, blob: f })))], 'stalak-' + (n - at) + '-videos.zip', { type: 'application/zip' })); } S.pack = null; hang(); toast(t(g ? 'pkOk' : 'pkOkd', { n: g ? n : n - at }), 4000); } catch(e){ console.warn('pack', e); toast(t('xOff'), 6000); } finally { savePack.on = false; } }

/* ================= the badges =================
   the whole collection, the ones not won yet in shadow. A subscriber puts one on the videos, or none; the choice is the account's app's (stalak:badge), kept on this device.
   Everyone can look; without a subscription a tap says what Pro brings. An export that wins one says it in a card at the top, once the video is there */
let bgSee = null;
async function badges(){ try { await door(); } catch(e){ return toast(t('tNet')); } bgSee = null; bgDraw(); openPan('badge'); }
function bgDraw(){ const box = $('.bgs'), l = D.badge.all(), mine = D.badge.mine(), sub = S.sub, see = bgSee || mine; if (box.children.length !== l.length + 1){ box.textContent = ''; for (const x of [{ id: 'none' }, ...l]){ const b = document.createElement('button'); b.type = 'button'; b.dataset.bg = x.id; if (x.src){ const i = new Image(); i.alt = ''; i.src = x.src; b.append(i); } else b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><path d="M6.200 6.200l11.600 11.600"/></svg>'; box.append(b); } }
  [...box.children].forEach((b, i) => { const x = l[i - 1]; b.setAttribute('aria-pressed', sub && b.dataset.bg === mine); b.classList.toggle('see', b.dataset.bg === bgSee); b.classList.toggle('no', !!x && !x.own); b.classList.toggle('new', !!x && x.id === S.drop); if (x) b.style.setProperty('--c', x.col); b.setAttribute('aria-label', x ? t('bgA', { n: x.name, r: x.rar }) + (x.own ? '' : ', ' + t('bgAl')) : t('bg0')); });
  $('.bgn').textContent = t('bgC', { n: l.filter(x => x.own).length, t: l.length }); $('.bgn').hidden = !sub; const x = l.find(x => x.id === see); $('.bgw').textContent = !sub ? t('bgFr') : !x ? t('bgN') : x.own ? t('bgOn', { n: x.name }) : t('bgLk', { n: x.name, r: x.rar.toLowerCase() }) + ' ' + t('bgHow'); $('.bgy').hidden = sub; $('.bgr').href = S.lang === 'fr' ? '/fr/taux-de-drop' : '/drop-rates'; if (S.pan === 'badge') fitPan(); }
async function bgSet(id){ if (!S.sub) return wall('badge'); const x = D.badge.all().find(x => x.id === id); if (x && !x.own){ bgSee = id; return bgDraw(); } bgSee = null; D.badge.set(id); S.drop = null; bgDraw(); if (x && !await D.badge.ready(id)) return toast(t('bgNo'), 4000); mk0 = '-'; mark(); }
// won: { id, name, rar, col, src, kept, free }. It waits for the video to be saved (or the pack to hang on its line): the video first
let dropped = null; function drop(d){ dropped = d && (d.kept ? d.isNew : d.free) ? d : null; if (dropped && dropped.kept) S.drop = d.id; dropSay(); }
function dropSay(){ const e = $('#drp'), d = dropped; if (!d || !isOn('pOk') && !(isOn('pLib') && S.pack)) return; dropped = null; $('img', e).src = d.src; e.style.setProperty('--c', d.col); $('b', e).textContent = t(d.kept ? 'drK' : 'drF'); $('span', e).textContent = t(d.kept ? 'drS' : 'drFs', { n: d.name, r: d.rar.toLowerCase() }); e.classList.add('on'); clearTimeout(dropSay.t); dropSay.t = setTimeout(dropOff, 9000); }
function dropOff(){ clearTimeout(dropSay.t); $('#drp').classList.remove('on'); }
$('#drp').addEventListener('click', () => { dropOff(); badges(); });

/* ================= online (nuage.js) =================
   the ones of the account that are not in this browser hang on the line with the others (m.net), and what is made here goes up by itself. Nothing of it without Creator Plus */
let cloudS = { k: 'off', q: 0 }; const pcs = q => Math.floor(q * 100) + (S.lang === 'fr' ? '\u00a0%' : '%'), quiet = () => /^(count|rec|between|build)$/.test(S.s) || isOn('pMake') || app.classList.contains('bk');
setInterval(() => Nuage.hold(quiet()), 400);
function cloudSay(){ const e = $('#cld'), k = { ok: 'clOk', up: 'clUp', wait: 'clWait', late: 'clWait', net: 'clNet', full: 'clFull' }[cloudS.k]; e.classList.toggle('on', !!k); e.dataset.k = cloudS.k; if (k) $('span', e).textContent = t(k, { p: pcs(cloudS.q) }); }
Nuage.tell(s => { cloudS = s; cloudSay(); });
function cloudMe(){ const w = D && S.mode === 'real' ? D.cloud() : null, was = Nuage.on; Nuage.me(w); if (was && !Nuage.on){ S.made = S.made.filter(m => !m.net); if (isOn('pLib')) hang(); paint(); } netList(); }
async function netList(force){ if (!Nuage.on) return; let l; try { l = await Nuage.list(force); } catch(e){ return console.warn('online', e && (e.code || e.message)); } if (!Nuage.on) return; const here = new Map(S.made.filter(m => m.net).map(m => [m.id, m])), mine = new Set([...S.made.filter(m => !m.net).map(m => m.id), dr].filter(Boolean)), was = here.size;
  const n = l.filter(x => !mine.has(x.id)).map(x => { const h = here.get(x.id); if (h){ h.net = x; return h; } const m = past({ id: x.id, at: x.at, name: x.name || 'Stalak', file: x.file, wm: x.wm, dur: x.dur || 0, fmt: x.fmt || '9:16', edit: x.edit, src: x.old || x.src, draft: x.draft, poster: x.old ? x.cover || 'a/home.jpg' : x.poster }); m.net = x; m.pack = x.pack; return m; });
  if (!n.length && !was) return; S.made = [...S.made.filter(m => !m.net), ...n].sort((a, b) => !!b.fresh - !!a.fresh || b.at - a.at); if (isOn('pLib')) hang(); paint(); }
// its progress is on the page itself, over the picture
const getting = (k, m) => { let n = -1; return q => { const v = Math.floor(q * 100); if (v === n || S.see !== m && !m.draft) return; n = v; toast(t(k, { p: pcs(Math.min(1, q)) }), 20000); }; };
const noNet = e => { console.warn('online', e && (e.code || e.message)); toast(t('clNo'), 5000); return null; };
async function netOld(m){ if (netOld.on) return; netOld.on = true; try { const w = await Nuage.old(m.net.p, getting('clOpen', m)); if (S.see !== m) return; unwatch(); clean(); stopSong(.2); S.song = S.came = null; S.takes = []; S.pend = w.takes; if (S.stream || app.classList.contains('cam')) camOff(); $('#toast').classList.remove('on'); go('live');
    if (w.demo) await useSong(() => fetch(EX + 'song.mp3').then(r => r.arrayBuffer()), w.name, NEVA, null); else if (w.song) await useSong(() => Importer.song(w.song), w.name, null, w.song); else return openPan('song'); for (let i = 0; i < 600 && S.s !== 'pv'; i++){ await wait(200); if (!/^(live|build|pv)$/.test(S.s)) return; }
    if (S.s !== 'pv') return; toast(t('clOldT'), 5000); if (w.lyrics && D){ tune(); D.words.put({ mode: 'paste', lines: w.lyrics.lines }); const s = w.lyrics.style || {}; S.lst = { anim: /^(word|kara)$/.test(s.anim) ? s.anim : 'line', color: WSC.includes(s.color) ? s.color : '#ffffff', font: WSF.some(f => f[0] === s.font) ? s.font : 'tiktok' }; words1(true); trial(); } } catch(e){ noNet(e); } finally { netOld.on = false; } }
// two taps, and it is gone from here and from the account
let delT = 0; function delAsk(on){ const b = $('#pSn [data-a=sn-del]'); clearTimeout(delT); b.classList.toggle('ask', on); $('span', b).textContent = on ? t('dlQ') : ''; b.setAttribute('aria-label', t(on ? 'dlQ' : 'dlB')); if (on) delT = setTimeout(() => delAsk(false), 4000); }
async function delIt(){ const b = $('#pSn [data-a=sn-del]'), m = S.see; if (!b.classList.contains('ask')) return delAsk(true); delAsk(false); if (Nuage.on || m.net) try { await Nuage.drop(m.id, m.net && m.net.p, !!(m.net && m.net.old)); } catch(e){ console.warn('online', e && e.code); return toast(t('dlNo'), 5000); } if (!m.net) await Garde.drop(m.id); if (S.see !== m) return; if (S.mine === m){ pausePv(); S.mine = null; }
  S.made = S.made.filter(q => q !== m); if (S.pack){ S.pack = S.pack.filter(q => q !== m); if (S.pack.length < 2) S.pack = null; } unwatch(); hang(); page('pLib'); paint(); toast(t('dlOk'), 2200); }
rec.addEventListener('click', () => { actx(); const s = S.s; if (s === 'rec'){ S.cut = true; return; } if (s === 'count') return hold(); if (s === 'between'){ S.now = true; S.paused = false; return; } if (s === 'wrap') return build(); if (s === 'home') return enter(); if (s === 'ask') return askCam(); if (!S.song) return openPan('song'); if (s === 'live' && !S.stream && S.mode !== 'demo') return askCam(); session(); });
$('#phone').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b === rec) return; const d = b.dataset;
  if (d.len) return setLen(+d.len);
  if (d.look){ S.look = d.look; setLook(); if (!S.sub && proLook(d.look)) toast(t('tProLook')); return; } if (d.fmt){ S.fmt = d.fmt; setFmt(); return; }
  if (d.fx) return setFx(d.fx);
  if (d.bg) return bgSet(d.bg); if (d.anim) return wsSet({ anim: d.anim }); if (d.wc) return wsSet({ color: d.wc }); if (d.wf) return wsSet({ font: d.wf }); if (d.pk) return packIt(+d.pk); if (d.film) return pick1('film', d.film); if (d.per) return pick1('per', d.per); if (d.tier) return pick1('tier', d.tier);
  if (d.pace){ S.pace = d.pace; $$('.paces button').forEach(x => x.classList.toggle('on', x === b)); makePlan(); replan(0); return; }
  if (d.a && ACT[d.a]) ACT[d.a](b); });
// no sound button: a tap on the example turns its song on, another turns it off
function homeSound(){ if (!ex.src) return; if (HF.vid && !ex.paused && !ex.muted){ ex.muted = true; return; } ex.muted = false; HF.p = -1; ex.currentTime = HM.drop / 30 + .001; ex.play().then(() => { if (S.s !== 'home') return ex.pause(); HF.vid = true; homeShut(); cancelAnimationFrame(exRaf); homeTick(performance.now()); }, () => { ex.muted = true; }); }
// out of a panel: a tap beside it, the arrow, « back ». The question of the song is a whole screen: a tap beside the cassette does nothing (30/12: it went back to the home, and many tapped there)
function outPan(){ const p = S.pan; if (!p || p === 'wait') return; if (p === 'find') return openPan('song'); if (p === 'got'){ useSong.on = null; noCam(); return openPan('song'); }
  const need = p === 'song' && !S.song; if (need) count('song_back'); closePan(); if (need && S.s === 'live' && !S.stream && S.mode !== 'demo') go('home'); }
$('#tapv').addEventListener('click', () => { if (S.pan) return /^(song|got)$/.test(S.pan) ? null : outPan(); if (S.s === 'home') homeSound(); });
$('#card').addEventListener('click', () => { if (S.pan) return outPan(); ph && ac && ac.state === 'running' ? pausePv() : playPv(S.at || 0); });   // the sound held by the phone (a call, a page that came back by itself): the tap starts it, it does not pause
$('#uTime .tl').addEventListener('click', e => { if (!e.target.closest('b') && !(performance.now() - e.currentTarget.done < 400)) ACT['pan-cuts'](); }); for (const l of TL) slideFx(l);
{ const d = $('.duo'); let on = false, r; const at = e => { Two.free = Infinity; setX(clamp(1 - (e.clientX - r.left) / r.width, 0, 1)); sides(); }, off = () => { if (on){ on = false; Two.free = performance.now() + 2200; } };
  // a subscriber has one video there and no bar: a finger on it used to bring the free one back over it, out of step (31/12). It only starts a sound that the phone had stopped
  d.addEventListener('pointerdown', e => { if (S.sub) return; on = true; r = d.getBoundingClientRect(); try { d.setPointerCapture(e.pointerId); } catch(x){} at(e); }); d.addEventListener('pointermove', e => { if (on) at(e); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) d.addEventListener(k, off);
  d.addEventListener('pointerup', () => { if (S.sub && !(ph && ac && ac.state === 'running')) playPv(S.at || 0); });
  d.addEventListener('keydown', e => { if (S.sub) return; const s = { ArrowLeft: .1, ArrowRight: -.1 }[e.key]; if (!s) return; e.preventDefault(); Two.free = performance.now() + 4000; setX(clamp(Math.round((Two.x + s) * 10) / 10, 0, 1)); sides(); }); }
// « Mon fichier »: on an iPhone or an iPad the page's own list opens Files at once (never "audio/mp4" in it either, its kind is a video one there). The other devices take any sound
if (!IOS) $('#fSong').accept = 'audio/*,.mp3,.wav,.m4a,.aac,.flac,.ogg';
// back from his videos without one: what they are for, and the other way to go on (31/12: people opened them up to three times, then left)
$('#fTakes').addEventListener('cancel', () => { count('take_pick_none'); if (S.s === 'ready') toast(t('tPick'), 6000); });
for (const i of ['#fSong', '#fSongV']) $(i).addEventListener('cancel', () => { count('home_pick_none'); if ((IOS || DROID) && !S.song && S.pan === 'song'){ finder('bl'); openPan('find'); } });   // back from the files or the videos without a song: where it hides
$$('[data-find]').forEach(b => b.addEventListener('click', () => { count('home_src_msg'); finder(b.dataset.find); fitPan(); }));
$('#fSong').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) useSong(() => Importer.song(f), songName(f), null, f); });
$('#fSongV').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) useSong(() => Importer.song(f), t('song'), null, f); });
$('#fTakes').addEventListener('change', e => { const f = [...e.target.files]; e.target.value = ''; if (!f.length) return; S.pend = f; if (S.s === 'home') go('live'); takeFiles(); });
document.addEventListener('visibilitychange', () => { if (document.hidden){ if (S.s === 'pv' && ph) pausePv(); if (S.s === 'rec' || S.s === 'count') hold(); else if (S.s === 'between' && !S.paused) ACT.pause(); if (cur) stopSong(); if (S.s === 'home') homeEnd(); } else { if (S.s === 'home') startEx(); if (S.s === 'ready' && !app.classList.contains('paged')) loopReady(); if (onEnd()) playPv(0, 0); else if (isOn('pOk') || isOn('pLib') && S.mine) playPv(S.at || 0, 0); if (S.stream) dead() ? lost() : cam.play().catch(() => {}); } });
const zoom = () => host.style.setProperty('--z', Math.min(1, (innerHeight - 40) / 836).toFixed(4)); zoom();
addEventListener('resize', () => { zoom(); filmSize(); filmDraw(); if (S.song) drawWave(); fitPan(); if (S.s === 'pv') setFmt(); });
if (TEST) window.MQ = { wall, unwall, variety, packIt, savePack, netList, get D(){ return D; }, get made(){ return made; }, exportIt, film1, ACT, S, HF, jump, go, page, done, saved, T, Two, PC, offers, setX, setFx, setFmt, openPan, pausePv, playPv, pos: () => ck, old: () => OLD };
addEventListener('pageshow', e => { if (e.persisted && S.s === 'home') startEx(); });
// an iPhone saving its battery lets a <video> play only once a tap has touched that very player: the first tap does it for all of them, the montage's too
addEventListener('click', () => { $$('video').forEach(v => { if (!v.src && !v.srcObject) v.load(); }); if ((HF.vid || !HF.seen) && ex.paused) homePlay(); }, { capture: true, once: true });
// the app is there: its filters, its prices and the plan of the person join this page
V2.ready = () => { door().catch(e => console.warn('door', e)); };
// a French phone on the English home: nobody is sent anywhere on a guess (01/11), a small link says that the other language exists
if (S.lang === 'en' && /^fr\b/i.test((navigator.languages || [])[0] || navigator.language || '')){ let k = null; try { k = localStorage.getItem('stalak:lang'); } catch(e){} $('#frl').hidden = !!k; }
words(); fresh(ex); const home0 = () => { homeLoad().catch(() => wait(1500).then(homeLoad)).catch(() => {}); };
{ const [id, n, e] = tab(), by = V2.back === 1 && S.mode === 'real'; if (!by){ app.classList.remove('bk'); page(''); go('home'); count('home_view'); home0(); }
  Garde.list().then(l => { const x = id && S.mode === 'real' && l.find(m => m.id === id && m.draft && m.src && Date.now() - m.at < 6 * 36e5); S.made.push(...l.filter(m => m !== x).map(past)); if (!x) tab(null);
    if (by && x && +n < 2) return back1(x).then(home0); if (by){ app.classList.remove('bk'); page(''); go('home'); count('home_view'); home0(); } if (!x) return l.length && paint(); S.made.unshift(past(x)); paint(); if (+n > 1 || S.s !== 'home' || S.pan || app.classList.contains('paged')) return;
    S.dr = x; $('#bkP').textContent = t('bkP', { n: x.name, x: x.from.takes.length }); openPan('back'); }); }
filmSet(); const pel = filmLoad().catch(() => {}), up = () => requestAnimationFrame(() => requestAnimationFrame(() => app.classList.remove('cold')));
Promise.all($$('#raft img').map(i => i.decode().catch(() => {}))).then(() => Promise.race([pel, wait(250)])).then(up); pel.then(() => $$('img[data-src]').forEach(i => { i.src = i.dataset.src; }));
if (document.fonts) document.fonts.load('850 11.5px "DM Sans"').then(filmDraw, () => {});
if (V2.got) V2.ready();
if (/^#(galerie|gallery)$/i.test(location.hash) && V2.back !== 1){ history.replaceState(history.state, '', location.pathname + location.search); setTimeout(() => { if (S.s === 'home' && !S.pan) ACT.menu(); }, 600); }
// gone before the app was there to count: the visit is counted all the same, as the app does it
addEventListener('pagehide', () => { if (D || TEST || !later.length) return; for (const [name] of later.splice(0)) try { fetch('/api/event', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, vid: V2.vid, av: CFG.v }) }); } catch(e){} });
$('#go').removeEventListener('click', V2.early);
if (TEST && QS.get('s')) jump(QS.get('s'));
else if ((V2.tapped || V2.on) && V2.back !== 1){ if (V2.on) count('home_in'); ACT.start(); }   // touched before the script was there, or in the browser of an app (« outside »)
else if (V2.tapAcc && V2.back !== 1) ACT.acc0();
// a camera already allowed on a past visit: straight to it, no question asked
else if (S.mode === 'real' && navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'camera' }).then(p => { if (p.state === 'granted' && S.s === 'home') S.granted = true; }).catch(() => {});
})();
