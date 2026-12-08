# Session du 2026-12-08 · MOB-08 · `feat/mob-08-ecrans`

| | |
|---|---|
| Fait par | Claude Code (Qoder), agent |
| Chantier | MOB (bloc D du pilote, ouvert le 8 déc.) |
| Dossier de travail | `.travaux/mob-08-ecrans` |
| Branche | `feat/mob-08-ecrans`, empilée sur `feat/mob-08-socle` (`c91d1213`) |
| Dernier commit | voir `git log -1` (commit de cette fiche) |

## Objectif de la session

L'ordre du chef (D1) est MOB-02, puis **MOB-08 natif**, puis MOB-01. Le socle du natif est écrit,
testé et poussé (`feat/mob-08-socle`, coffre chiffré, horloge monotone, cycle du lot, routes d'API).
Il manquait **les écrans** : sans eux, l'enseignant n'a aucun chemin pour préparer une séance,
cocher sans réseau et envoyer son lot.

Cette session livre la seconde moitié de MOB-08 natif, dans la même taille M que le socle : les deux
écrans, les deux entrées depuis l'existant, et les traductions.

## Plan

Conception MOB-08 § 4 (« Ce que voit l'enseignant », tableau des quatre états) et § 4 « Contrôler et
synchroniser » (envoi au retour réseau et à la reprise de l'application) ; § 7 (accessibilité et
libellés traduits) ; § 5 (fichiers envisagés : `mobile/src/app/` et traduction).

## Fait — les écrans

- **`mobile/src/app/appel/horsLigne/index.jsx`** (créé) : la liste des préparations de l'appareil.
  - `synchroniser` d'abord, `preparations` ensuite : le **retour du réseau est le signal**, et
    `useRafraichissement` refait ce cycle au retour au premier plan et chaque minute.
  - Chaque ligne porte l'état visible du § 4 (« Brouillon », « En attente d'envoi », « Envoyé »,
    « Refusé »), l'heure du dernier choix, l'heure de réception du reçu ou le motif du refus, et
    l'échéance d'envoi d'un lot en attente.
  - Un bouton d'envoi direct sur les lignes en attente ; l'annonce `accessibilityRole="alert"` quand
    un lot vient de partir.
  - Coffre absent (version sans SQLCipher) ou illisible : l'écran le dit, il ne montre pas une liste
    vide trompeuse.
- **`mobile/src/app/appel/horsLigne/[id].jsx`** (créé) : l'appel d'une séance.
  - Sans préparation locale : une carte explicite (« Préparer cette séance ? », ce qui est gardé et
    pourquoi) et un bouton qui appelle `preparer`. Rien n'est annoncé « prêt » avant l'écriture
    complète dans le coffre (R10, N3).
  - Avec préparation : bandeau d'état, compteur « Renseignés : x sur y », la liste des attendus sur
    `LigneEtudiant` avec un statut explicite, puis « Terminer l'appel ».
  - « Terminer » avec des lignes sans choix : une alerte dit combien, **aucune absence n'est posée
    d'office** (§ 4, réponse 8). Un lot scellé part aussitôt ; s'il reste en attente, le bouton
    « Envoyer maintenant » relance le même lot.
  - Envoyé ou refusé : les noms ont été effacés du coffre, l'écran ne montre que l'état, le reçu ou
    le motif, et propose « Reprendre en ligne » ou la suppression.
  - Au chargement, `rafraichir` redonne le verrou d'horloge **et fait relire les droits** par le
    serveur ; hors réseau, l'horloge enregistrée reprend.
- **`mobile/src/appel/statuts.js`** (+28 l.) : `peutPreparerHorsLigne` et `FENETRE_PREPARATION_JOURS`
  (7). Le droit vient du serveur (`peut_appeler`) ; la règle locale ne fait qu'ajouter la fenêtre
  validée (séance du jour à J+7, jamais passée) et lit la date d'un `start` de tableau comme d'une
  `date` de fiche.
- **`mobile/src/appel/LigneEtudiant.jsx`** : un prop `statut` explicite, où `null` veut dire « À
  renseigner ». C'est la distinction que la conception impose entre une case non cochée et une
  absence. L'appel en ligne ne passe rien et garde son comportement d'avant.
- **`mobile/src/semaine/FicheSeance.jsx`** : bouton secondaire « Préparer hors ligne » quand la
  séance est dans la fenêtre, à côté de « Faire l'appel » (donc jamais pour une séance annulée).
- **`mobile/src/app/(onglets)/index.jsx`** : entrée « Appels hors ligne » du tableau, réservée au rôle
  enseignant, puisqu'un étudiant n'a pas d'appel à préparer.
- **`mobile/src/i18n.js`** (+114 l.) : `app.enseignant.appel.aRenseigner` et tout le groupe
  `app.enseignant.horsLigne` en français et en anglais — états, bandeaux, refus de préparation,
  codes de refus d'envoi, actions.

### Les tests

**`mobile/__tests__/appel.test.js`** (+21 l., 4 cas) : `peutPreparerHorsLigne` — la séance du jour et
J+7 se préparent, une fiche en texte aussi ; J+8 et un jour passé non ; sans droit du serveur,
annulée, sans date ou absente non plus.

## Vérifié

- Application : **`npm test` 208 sur 209**, 31 suites vertes sur 32.
  - Un échec dans `simulations.test.js` : dépassement du délai de 15 s sur un cas, sous charge. Le
    fichier **repasse seul** (15/15) et c'est exactement l'instabilité de poste déjà constatée sur le
    socle et les lots précédents. Aucun rapport avec ce lot.
- Ciblé : `appel.test.js` et `appelHorsLigne.test.js` — **39 sur 39**.
- ESLint : **0** sur `mobile/src/appel`, `mobile/src/semaine/FicheSeance.jsx`,
  `mobile/src/app/(onglets)/index.jsx` et `mobile/src/app/appel/horsLigne`.
- `node scripts/verifier-neutre.mjs` : conforme. `node scripts/verifier-ton.mjs` : rien à signaler.
- Aucun fichier du serveur, du web ni de `shared/` n'est touché : le lot est purement mobile.

## Ce qui n'est pas fait

- **Recette sur appareil** : le vrai critère de la conception (couper le réseau avant la première
  coche, redémarrer, réponse perdue puis rejouée, conflit, retrait de droit, puis les mesures du
  § 7 bis N1). Elle demande un build natif (`useSQLCipher` impose un prebuild) et un déploiement :
  hors de cette session, case D8 de la conception.
- **Retour réseau par événement** : le signal est le rafraîchissement (retour au premier plan,
  minute, tirer pour rafraîchir) et non un abonnement `expo-network`. La conséquence est un envoi
  différé de quelques secondes à une minute après le retour du réseau, jamais un envoi manqué ;
  un abonnement pourra s'ajouter sans changer les écrans.
- **Comparaison côte à côte d'un conflit** : le refus est expliqué et la reprise en ligne proposée,
  mais l'écran ne présente pas encore les écarts ligne par ligne avec l'état officiel (§ 4). Il
  faudra l'état officiel côté serveur pour le faire sans mentir.
- **PR non ouverte** : la branche est empilée sur `feat/mob-08-socle`, elle-même sur
  `feat/mob-02-appel`. #450 n'est toujours pas visée ; ouvrir la PR de MOB-08 avant MOB-02 n'aurait
  pas de sens.

## Écarts au plan, assumés

1. **Une entrée par le tableau et par la fiche de séance**, alors que la conception ne nomme que la
   fiche. Le tableau est le premier écran d'un enseignant : sans cette entrée, une préparation faite
   la veille ne se retrouve pas au moment où le réseau tombe.
2. **`null` plutôt qu'une quatrième valeur de statut** dans `LigneEtudiant` : les trois statuts du
   serveur ne bougent pas, et « À renseigner » n'existe que côté écran hors ligne.
3. **Le statut local `lecture`** (`attente` / `fait`) au lieu d'un booléen de chargement, pour ne pas
   poser d'état dans le corps d'un effet (`react-hooks/set-state-in-effect`, la règle du dépôt).

## Questions restées ouvertes

1. Faut-il un abonnement `expo-network` dès maintenant, ou le rafraîchissement suffit-il en recette ?
   Le coût est une dépendance native de plus pour un envoi plus rapide de quelques secondes.
2. Sur un refus pour conflit, la conception demande de comparer sa saisie à l'état officiel. Cela
   suppose une route de lecture nominative bornée ; elle n'existe pas encore (hors périmètre de la
   migration 0089). À arbitrer avant la recette.
3. Le bouton « Reprendre en ligne » n'apparaît que sur refus ou échéance. Faut-il aussi l'offrir sur
   un brouillon encore valide, pour sortir volontairement du hors-ligne ?
