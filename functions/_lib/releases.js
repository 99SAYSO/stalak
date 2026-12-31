// Comptes (3/12, tableau de bord v2): the versions of Stalak. (8/12, the owner: the release of 8/12 is the official « v1 »; the
// ones before are v0.1 to v0.7. `v` stays the code stored with each measure, `name` is what people read.) The Chef de projet adds a line here at each big release, and
// writes the same name in the VERSION file at the root (the site puts it in <meta name="stalak-version">; the page sends it
// with each measure as `av`). Dates are the day of the release (UTC). A day before the measure by version (or a measure
// without `av`) belongs to the version that was live that day.
export const RELEASES = [
  { v: 'v1', name: 'v0.1', d: '2026-10-31', title: 'Lancement', notes: 'Offre gratuite + Pro, premiers exports' },
  { v: 'v2', name: 'v0.2', d: '2026-11-01', title: 'Anglais d’abord, Paddle', notes: 'Site en anglais à l’adresse principale, paiements Paddle' },
  { v: 'v3', name: 'v0.3', d: '2026-11-24', title: 'Refonte mobile, offre 1 €', notes: 'Refonte mobile (lot 1) et offre à 1 €' },
  { v: 'v4', name: 'v0.4', d: '2026-11-26', title: 'Essai Pro 7 jours', notes: 'Essai gratuit de Pro, carte demandée au début' },
  { v: 'v5', name: 'v0.5', d: '2026-11-29', title: 'Activation rapide', notes: 'Le « wow » plus tôt dans l’éditeur' },
  { v: 'v6', name: 'v0.6', d: '2026-12-02', title: 'Exports corrigés', notes: 'Exports iPhone et Android, test A/B de l’accueil, e-mails d’essai' },
  { v: 'v7', name: 'v0.7', d: '2026-12-03', title: 'Badges à collectionner', notes: 'Badges du filigrane, drops à l’export, formules et pages légales' },
  { v: 'v8', name: 'v1', d: '2026-12-08', title: 'Stalak v1 officielle (Sprint conversion)', notes: 'Accueil unique, parcours en 3 étapes, synchro et aperçu automatiques, écran Free / Pro, récapitulatif avant paiement, secours 720p, pack de 30, correctif des exports ratés' },
  { v: 'v9', name: 'v2', d: '2026-12-29', title: 'La V2 : la caméra est l’accueil', notes: 'On filme dès l’arrivée, montage refait avec effets, écran de fin et « Mes snippets » ; l’ancienne version reste à /v1/' },
  { v: 'v10', name: 'v2.1', d: '2026-12-30', title: 'La V2 corrigée après la première nuit', notes: 'Le son demandé avant la caméra, une flèche et une vraie pause pendant le tournage, « Annuler » qui répond, Android : sortie du navigateur d’Instagram, bouton TikTok et changement de formule corrigés' },
  { v: 'v11', name: 'v2.2', d: '2026-12-30', title: 'La cassette : la page du son refaite', notes: 'Une cassette et un seul bouton pour mettre son son, puis la caméra s’ouvre toute seule ; les cookies demandés dans le ciel au-dessus de la cassette (téléphone), sans rien cacher ; la nuit qui danse autour de la cassette ; les pages du compte, des formules et de l’aide au nouveau look ; « Filmer un nouveau snippet » repart sans son ; la barre avant / après fluide ; une page pour mettre Stalak sur l’écran du téléphone ; les prises filmées calées sur le son à moins d’une image (avant : 50 ms de retard, 230 en Bluetooth), tout plus fluide, nouvelle mascotte du compte' },
  { v: 'v12', name: 'v2.3', d: '2026-12-30', title: 'Le mode Clip retiré', notes: 'Plus de « Clip » ni de 16:9, dans l’appli, les formules, les pages et les mails ; les personnes déjà abonnées le gardent dans l’ancienne version jusqu’au 31 janvier et reçoivent un mail' },
  { v: 'v13', name: 'v2.4', d: '2026-12-30', title: 'L’offre à 1 $ retirée', notes: 'Plus de première semaine à 1 $ : avant l’export et sur l’écran de fin, le bouton mène aux formules (7,99 $ par mois ou 49,99 $ par an) ; les semaines déjà commencées vont au bout' },
  { v: 'v14', name: 'v2.5', d: '2026-12-31', title: 'Le son depuis une vidéo', notes: 'Page du son : « Mon son est dans une vidéo » devient un vrai bouton, l’aide commence par BandLab et n’a plus besoin de Fichiers, « Garde le lien » pour plus tard' },
  { v: 'v15', name: 'v2.6', d: '2026-12-31', title: 'Un bouton « Compte » bien visible', notes: 'En haut à droite de l’accueil et de la caméra : le compte en un appui, au lieu de passer par le logo puis « Mes snippets »' },
  { v: 'v16', name: 'v2.7', d: '2026-12-31', title: 'L’écran de fin sans bug', notes: 'Abonnés : la page « Ta vidéo est prête » lit la vidéo exportée elle-même et ne réagit plus au doigt en montrant la version gratuite ; l’export demande moins de mémoire au téléphone' },
  { v: 'v17', name: 'v2.8', d: '2026-12-31', title: '28 effets', notes: 'Abonnés : 26 nouveaux effets calés sur le beat (Depth map, Panneaux, Miroir, Saccade, Coule…) en plus de Rejoue et Ralenti, à glisser et à étirer sur la frise ; Clignote et 1, 2, 3 retirés ; export et écrans d’après plus légers pour le téléphone' },
  { v: 'v18', name: 'v2.9', d: '2026-12-31', title: 'Juste avant de filmer', notes: 'Caméra : 2 prises au lieu de 3 quand on choisit 60 s, une aide quand on referme sa galerie sans vidéo, « Compte » absent de la caméra tant qu’on n’a pas de snippet' },
  { v: 'v19', name: 'v3.0', d: '2026-12-31', title: 'Le grand paywall, les packs et les badges', notes: 'Gratuits : un seul paywall (la salle de concert, 4 films de sa vidéo), ouvert là où l’abonnement sert ; abonnés : packs de 5, 10 et 30 vidéos, paroles mot par mot et karaoké, sauvegarde en ligne, badges au choix, page de bienvenue et « Ton compte » refaites ; ancienne version réservée aux abonnés' },
];

// the version live on a day ('YYYY-MM-DD')
export function versionOf(day) {
  let r = RELEASES[0].v;
  for (const x of RELEASES) if (x.d && day >= x.d) r = x.v;
  return r;
}

// what a page sent: a known version name only (else null: the server uses the date)
export function cleanAv(v) {
  return typeof v === 'string' && /^v[0-9]{1,3}$/.test(v) && RELEASES.some((x) => x.v === v) ? v : null;
}
