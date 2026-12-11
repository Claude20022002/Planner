# Session du 2026-12-11 · VSC-03a · `feat/vsc-03a-mobile`

| | |
|---|---|
| Fait par | Claude (**Sonnet 5.5**, Claude Code). La consigne demandait Opus 5.5 ou Fable 5.2 : la session ne pouvait pas changer de modèle. Le lot était attribué à Cursor dans la fiche de mission ; **le chef l'a confié à cette session le 11 déc.** (socle et écran de référence sur `main`, Cursor habille ensuite dans la version C). |
| Chantier | VSC (lot 2 de VSC-03a, lot 1b de MOB-13) |
| Dossier de travail | `..\travaux-planner\vsc-03a-mobile` (branche créée depuis `doc/vsc-03a-lots-2-3`, qui est `main` plus les deux plans de lot) |
| Dernier commit | voir `git log -1` de la branche (le sha s'écrit après le commit de cette fiche) |

## Objectif de la session

Coder le **lot 2 de VSC-03a : le téléphone** (plan [vsc-03a-lot2-telephone.md](../conception/vie-scolaire/vsc-03a-lot2-telephone.md), **validé par le chef le 11 déc. 2026**, toutes les propositions) : l'étudiant voit ses absences, en choisit jusqu'à 30, joint une photo ou un PDF, suit ses dépôts et peut retirer un dépôt en attente. Aucun fichier du site ni du serveur touché.

## Fait

- **Étape A** (`23c6719e`) : `mobile/src/justificatifs/regles.js` (états avec icône et texte, sélection, erreurs lues par code puis par statut, poids lisible), `api.js` (`mesAbsences`, `mesDepots`, `retirerDepot`, `deposer` : fichier lu en blob, envoi brut **sans nom de fichier**, 60 s, une relance après renouvellement de la session sur 401), interrupteur `JUSTIFICATIFS_ACTIFS = false` dans `shared/fonctions.js` (même texte que sur la branche du site, pour une fusion sans conflit).
- **Étape B** (`64a24608`) : `justificatifs/depot.js` (photo prise ou choisie, PDF, 5 Mo au plus, photo ramenée sous la limite par `stage/photo.js` inchangé, **effacement de la copie du cache** après usage, jamais d'un fichier hors du cache) ; dépendance `expo-document-picker ~58.0.5` (lockfile mis à jour) ; textes d'autorisation de la caméra et de la photothèque élargis dans `app.json`.
- **Étape C** (`aee99ce5`) : écrans `app/absences/index.jsx` (liste, cases, mes dépôts, retrait avec confirmation à verbes) et `app/absences/deposer.jsx` (3 boutons, vignette, poids, envoi) ; textes `justificatifs/textes.js` (fr, en) ; entrée « Mes absences » dans Compte, **derrière l'interrupteur** ; `'/absences'` ajouté aux écrans autorisés d'une notification (`alertes/liens.js`). Éteint : aucune entrée, l'écran renvoie à l'accueil, aucun appel au serveur.

## Écarts au plan validé (à connaître)

1. **Textes** : un seul fichier `textes.js` (exports `fr` et `en`) au lieu de `textes.fr.js` et `textes.en.js`, branché par `...justificatifsFr/En` sous `app.*` dans `i18n.js`. Même effet, moins de fichiers.
2. **`app.json`** : le texte de la permission **caméra** (plugin expo-camera) a été élargi en plus de celui de la photothèque, parce que la prise de photo d'un justificatif passe par la caméra.
3. **Interdits respectés** : `mobile/src/appel/**`, `auth/regles.js` et `cache.js` non touchés.
4. **`shared/fonctions.js`** est partagé avec le lot 3 : la première PR fusionnée ajoute la ligne, l'autre la reprend par un merge (texte identique, donc sans conflit).
5. **Arabe** : non proposé au téléphone (comme le reste de l'app, fr et en seulement).

## Vérifié

- `npm test` (jest-expo) : **36 suites, 210 tests, tous passés**, dont les 4 fichiers du lot (règles, API, choix de fichier, lien de notification : 32 tests). Le choix de fichier est testé avec des modules simulés : PDF de plus de 5 Mo ou vide refusé et copie effacée, appareil refusé, annulation, **jamais d'effacement hors du cache**, photo trop lourde → original effacé quand même.
- `npm run lint` (`expo lint`) : **0 erreur**, 3 avertissements anciens de `i18n.js`.
- **Pas vérifié** : aucun essai sur un téléphone ni sur émulateur (poste trop juste en mémoire). Donc ni caméra réelle, ni sélecteur de PDF réel, ni boîte d'autorisation, ni lecture d'écran (TalkBack), ni aspect des écrans.

## À faire avant l'activation

- **Nouveau build natif obligatoire** : `expo-document-picker` est un nouveau paquet natif et les textes d'autorisation d'`app.json` changent ; une mise à jour à distance ne suffit pas.
- Mesurer le **poids de l'APK** avant et après (non mesuré).
- Essai du chef sur un vrai téléphone (compte fictif, serveur de test avec `JUSTIFICATIFS_ACTIFS=true`) : photo prise, photo de la galerie, PDF, refus de l'autorisation caméra, retrait d'un dépôt, notification de décision qui ouvre `/absences`.
- La liste de contrôle d'activation est dans la fiche du lot 3 ([2026-12-11-feat-vsc-03a-site.md](2026-12-11-feat-vsc-03a-site.md)) : les **deux** interrupteurs (serveur et `shared/fonctions.js`) s'ouvrent ensemble.
- Version C de Cursor : habillage (visuel) des deux écrans, sans changer la logique de `justificatifs/`.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Poids de l'APK acceptable avec `expo-document-picker` ? (mesure à faire) | | à décider par le chef |
| 2 | Le hook global de Cursor ajoute `Co-authored-by` à chaque commit local, contre la règle du chef : refaire les commits sans, ou squasher à la fusion ? | | à décider par le chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : **VSC-03a → lot 2 (téléphone) codé sur `feat/vsc-03a-mobile`, éteint, à relire ; essai sur téléphone et build natif à faire avant activation.**
- **Rien n'est poussé.**

## Reste à faire, dans l'ordre

1. Le coordinateur relit `feat/vsc-03a-mobile` (surtout `api.js` : envoi sans nom de fichier et relance sur 401 ; `depot.js` : effacement des copies).
2. CI de la PR (Test Mobile).
3. Build natif, essai sur téléphone, puis liste de contrôle d'activation.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vsc-03a-mobile" push -u origin feat/vsc-03a-mobile
gh pr create --base main --head feat/vsc-03a-mobile --title "VSC-03a · lot 2 : justificatifs d'absence sur le téléphone" --fill
```

La branche part de `doc/vsc-03a-lots-2-3` (#483) : fusionner #483 d'abord, ou accepter que cette PR porte aussi les deux plans.

## Prompt de reprise

```text
Tu reprends VSC-03a (justificatifs d'absence), lot 2 (téléphone), sur la branche feat/vsc-03a-mobile,
dossier ..\travaux-planner\vsc-03a-mobile. Le code est écrit et testé (jest : 210 tests, lint : 0 erreur),
éteint par JUSTIFICATIFS_ACTIFS = false dans shared/fonctions.js. Lis docs/plan/README.md, docs/plan/suivi.md,
le plan docs/conception/vie-scolaire/vsc-03a-lot2-telephone.md et cette fiche. Reste : la relecture
du coordinateur, la CI, le build natif et l'essai sur un vrai téléphone. Ne modifie ni suivi.md ni decisions.md,
ne pousse pas, git add fichier par fichier, aucune ligne de co-auteur dans les commits.
```
