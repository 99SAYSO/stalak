Statut : PRÊT
Branche : app/ligne-essai-courte

# App & montage → Chef de projet : ligne courte sous « Start my free week » (05/12/2026)

Demande du Chef, d'après Juridique (`docs/handoff/legal-ligne-essai.md`). On garde la ligne, raccourcie.

- `src/mobile4.js` (`legalY`, `legalM`, paywall téléphone et feuille « Voir toutes les formules ») :
  EN « Then {a}/year from {d} unless you cancel. Cancel anytime. » / « Then {a}/month from {d} unless you cancel. Cancel anytime. »
  FR « Puis {a}/an dès le {d}, sauf si tu annules. Annulable à tout moment. » / « Puis {a}/mois dès le {d}, sauf si tu annules. Annulable à tout moment. »
  La date est calculée comme avant (aujourd'hui + jours d'essai, « Dec 12 » / « 12 déc. »).
- `src/app.js`, offre à 1 € (`of1.terms`, sous « Retirer pour 1 € ») : « Then {m}/month from {d} unless you cancel. Cancel anytime. » /
  « Puis {m}/mois dès le {d}, sauf si tu annules. Annulable à tout moment. » ({d} = dans 7 jours ; le 1 € reste dans le bouton).
- `src/app.js`, fenêtre Creator Plus du parcours guidé (`gd.pp.legal`, même ligne d'essai) : même texte, avec la date.
- Nouvelle fonction `trialDay(n)` (même format de date que le paywall).
- Retirés partout : « Card required », « plus tax » / « TTC », « One trial per person ».
- Pas trouvé de ligne séparée sur la création de compte : le compte passe par le paywall ou la fenêtre guidée, déjà couverts.

Tests mis à jour et passés : `paywall_duo_ui` 93/93, `parcours_guide_ui` 71/71, `mesure_ui` 132/132.
Pas de migration. Skill utilisé : aucun (texte imposé par Juridique).
