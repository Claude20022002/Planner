# Session du 24 décembre 2026 · EDT-09 E3b · `feat/edt-09-e3b-ecrans`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | EDT, bloc C |
| Dossier de travail | `..\travaux-planner\edt-09-e3b` |
| Dernier commit | `eb75725e` |

## Objectif de la session

Après R-E3b-1, construire les écrans E3b (pas 2 à 6) : glisser, bandeau, barre de suivi, volet, indicateurs, « Appliquer », textes, parcours. Appliquer les précisions du contrat (`cc87bb79`, `7b6d9cdb`). Puis remplir le premier indicateur en heures (chef, 00 h 06) et les précisions de 00 h 14 (403, 404, forçage, vue salle).

## Plan

[docs/conception/emploi-du-temps/edt-09-e3-plan-travail.md](../conception/emploi-du-temps/edt-09-e3-plan-travail.md), visé par le chef le 23 décembre 2026 à 23 h 30, contrat du § 4 bis et précisions du 23 déc. 23 h 58. Unité du premier indicateur : chef, 24 déc. 00 h 06. Précisions de contrat, suite : coordinateur, 24 déc. 00 h 14.

## Fait

- `b81c671c` : `lotStudio.js`, justification et plafond
- `2bc9f9b3` : tests du lot
- `a904bdb5` : `glisser.js`
- `f2feb3e3` : tests du glisser
- `7c9faee7` : `indicateurs.js` (`seancesPlacees` seul point d’entrée)
- `e2900c17` : tests des indicateurs
- `f5bf20a2` : `useGlisser.js`
- `9caab156` : `BarreSuivi.jsx`
- `eadf7e38` : `VoletLot.jsx`
- `d5e8df49` : `RangeeIndicateurs.jsx`
- `6529cd4e` : `ForcageStudio.jsx`
- `acd757c4` : verdicts sur le jeu plus le lot
- `258a818d` : saisie au pointeur
- `dd73fdfc` : dépôt sur une case
- `e48045f0` : glisser dans `VueSemaine.jsx`
- `58fcdc1c` : Annuler et Refaire
- `89bc7630` : `api.js`, deux appels
- `4ad27255`, `72ae2bfc`, `f83fc0ee` : textes français, anglais, arabe
- `791fe1c2` : page du studio
- `a51f0290` : parcours `studio-e3.spec.cjs`
- `4aa0dd81`, `b687aefa` : fiche de session
- `8e6a2f86` : heures placées sans bloquant, sur `heures_prevues`
- `901e840a` : tests des heures placées
- `befb85c3` : rangée, libellé « Heures placées »
- `58b3947e` : repli de `GET /indicateurs` sur `heures_prevues`
- `505c73e5`, `cdf8a529`, `b3c74ca7` : textes français, anglais, arabe des heures placées
- `77dbb936` : simulé du parcours, `heures_prevues`
- `b4bccabf` : fiche, heures placées
- `041f079e` : vue salle, heures prévues sans objet
- `6c9ca130` : test de la vue salle
- `0e8c3907` : rangée, « Sans objet pour une salle »
- `82059f4d` : la rangée reçoit la vue
- `27c5dec8` : refus 403 et 404 à l’application du lot
- `49af8216` : forçage selon l’évaluateur partagé
- `f3151425`, `69377aed`, `7da05ac3` : textes 403, 404 et vue salle
- `a71af5d0` : parcours du refus 403
- `eb75725e` : fiche de session, précisions de 0 h 14

`docs/plan/suivi.md` non modifié. Rien dans `backend/` ni `shared/`. Pas de push. Le plan de travail du § 4 bis écrit encore `volume_prevu` : le coordinateur le met à jour.

## Vérifié

- Tests unitaires `studio-planification` et `studioPlanification.test.js` : 80 réussis, 0 échec
- ESLint frontend : 0 erreur, 16 avertissements déjà présents (longueur de fichiers hors de ce lot)
- `verifier-neutre.mjs` : aucun nom d’école en dur
- `verifier-sensible.mjs` : aucun secret ni donnée réelle
- Parcours Playwright `studio-e3.spec.cjs` : non lancé. Docker n’a pas pu ouvrir le port 8090 du solveur (`bind: access permissions`)
- Mesures du profil lent : non lancées (même cause)

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Affichage des heures décimales | `Intl.NumberFormat`, au plus deux décimales, selon la langue | appliquée, à confirmer |

## Écarts avec le plan

- `ForcageStudio.jsx` : fichier en plus de la liste du § 5, pour garder `VueSemaine.jsx` sous le plafond.
- Clavier pour déplacer (RI-50) : le plan de travail le place en E4. En E3b, le clic puis le clic d’une case sert de voie sans glisser.
- Page `StudioPlanification.jsx` : 116 lignes, au-dessus du repère de 80 des pages d’équipe.
- `lotStudio.js` : 192 lignes.
- Le § 4 bis du plan de travail nomme encore `volume_prevu`. Le code lit `heures_prevues`, comme le message de 00 h 06.

Guides du web moderne : guides lus (`drag`, `drag-and-drop`, `forms`, `accessible-error-announcement`, `position-aware-tooltips`) ; appliqués : Pointer Events, seuil de 4 px, `touch-action` sur la carte, champ avec libellé, pas de `window.confirm`, explication des indicateurs visible et liée au focus ; écart : le guide `drag-and-drop` vise une liste, le studio dépose sur une grille ; l’infobulle ancrée n’est pas employée, l’explication reste sous le chiffre (RI-38).

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-09 E3b → écrans livrés en local, heures placées, 403, 404 et vue salle, parcours à relancer, relecture R-E3b-2
- Branche `feat/edt-09-e3b-ecrans`, tête `eb75725e`

## Reste à faire, dans l’ordre

1. Relancer le parcours et les mesures quand le port 8090 est libre.
2. Relecture du coordinateur (R-E3b-2).
3. Mettre à jour le § 4 bis (`heures_prevues`, 403, 404, vue salle) : coordinateur.
4. Parcours de bout en bout sur le vrai serveur, quand E3a sera commitée.

## Commandes pour le chef de projet

Pas encore de push : le coordinateur poussera après la relecture de E3b.

## Prompt de reprise

```text
Tu reprends EDT-09 E3b (écrans du glisser, du lot et d’« Appliquer »), branche
feat/edt-09-e3b-ecrans, dossier ..\travaux-planner\edt-09-e3b.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/emploi-du-temps/edt-09-e3-plan-travail.md (§ 4 et § 4 bis),
la mission et cette fiche.
Fait : écrans E3b commités, tête eb75725e. Premier indicateur en heures.
Vue salle : « Sans objet pour une salle ». 403 DROIT_REQUIS et 404 hors_portee.
Tests unitaires 80/80.
Reste : parcours studio-e3 (Docker 8090 indisponible ici), mesures, relecture
R-E3b-2. Le plan de travail écrit encore volume_prevu.
Ne touche pas suivi.md, backend/ ni shared/. Jamais de git push.
```
