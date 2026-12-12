# Session du 2026-12-12 · MOB-15, lot 10 · `feat/mob-ab-c-absences`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, version C côté étudiant |
| Dossier de travail | `..\travaux-planner\mob-ab-c-absences` |
| Dernier commit de code | `2d241cc6` |

## Objectif

Vérifier la livraison sur Android et préparer son intégration dans la version C.

## Plan

[Audit MOB-15](../conception/application/mob-15-audit-ecrans.md), § 10 (G6-a et G6-b) et § 13 (lot 10). La mission `mob-15-lot-10-absences` sur `doc/coordination-2026-12-12` limite G6-9 à l’indicateur. La mission `mob-12-finir-version-c` du même document de coordination confie l’intégration à la session Claude qui reprend Cursor.

## Fait

- `2d241cc6` garantit une hauteur minimale de 44 dp pour « Retirer le justificatif », « Joindre un justificatif » et « Enlever le fichier ». NativeWind interprétait `min-h-11` avec une unité rem de 14, ce qui ramenait le minimum à 38,5 dp.
- Première coordination déposée dans la boîte Codex. La fusion du lot 10 est à l’étape 4 de MOB-12, après la reprise des correctifs VSC-03a et au signal du coordinateur.

## Vérifié

- Android 15, Expo Go, émulateur Pixel et API locale fictive. L’instruction précède les absences. Le nombre choisi et le bouton restent visibles pendant le défilement. Le dépôt affiche sa date et le nombre d’absences couvertes. Le dialogue explique la suppression. « Garder » conserve le dépôt et la confirmation envoie une seule requête DELETE.
- L’écran de dépôt affiche le nombre et les dates des absences choisies. Le sélecteur natif accepte le PDF fictif. L’action pour enlever le fichier désactive l’envoi. Deux appuis rapides ont produit un seul POST avec les trois identifiants attendus et les 413 octets du PDF. Le bouton affiche « Envoi en cours… », puis la liste confirme l’envoi.
- Nouveau bundle Android après le correctif. « Retirer le justificatif » et « Enlever le fichier » mesurent 116 px à 420 dpi. « Joindre un justificatif » mesure 115 px en raison de l’arrondi du rendu. Ces mesures correspondent à 44 dp. Aucun appareil physique n’était connecté. L’envoi d’une photo avec D-1 reste à vérifier au pilote, sur le build natif.
- Les trois assertions de hauteur échouent sur le code précédent, puis les 95 suites et les 656 tests mobiles passent. ESLint ciblé passe, avec les globals Jest et l’exception de nommage des doubles dans les tests. Neutralité et `git diff --check` passent.
- [PR #500](https://github.com/Claude20022002/Planner/pull/500) ouverte vers `feat/mob-ab-c`, tête distante `12aabb7f`, fusion annoncée sans conflit. Simulation locale sans conflit sur `b65ee9f0`, correctif inclus. La CI de ces workflows se lance sur les PR vers `main`.
- [PR #499](https://github.com/Claude20022002/Planner/pull/499) ouverte au contrôle, avec les tests serveur et les parcours encore en cours. Aucun visa pour poursuivre G6-9 dans la boîte Codex.

## Question au coordinateur

1. Après la fusion de D-1, confirmer l’ordre et le périmètre de G6-9, y compris le droit d’écriture dans `mobile/src/justificatifs/api.js` et les textes si nécessaire. Proposition. Une étape dédiée rend la progression visible après 1 s et « Arrêter » après 10 s, et vérifie l’arrêt de la requête.

## État laissé

Première livraison du lot 10 vérifiée sur émulateur et correction de hauteur commitée en local. L’intégration attend le signal du coordinateur pour l’étape 4 de MOB-12. La progression et « Arrêter » attendent la fusion de D-1 et l’accord du coordinateur.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c-absences" push origin feat/mob-ab-c-absences
gh pr view 500
```

## Prompt de reprise

```text
Reprends MOB-15, lot 10, sur feat/mob-ab-c-absences. Lis la boîte Codex, les missions mob-15-lot-10-absences et mob-12-finir-version-c sur doc/coordination-2026-12-12, l’audit MOB-15 (§ 10 et § 13) et cette fiche (docs/sessions/2026-12-12-feat-mob-ab-c-absences-2.md). La recette Android avec un PDF fictif et les 656 tests passent. Vérifie que la PR #500 contient le correctif 2d241cc6, puis suis son intégration à l’étape 4 de MOB-12. Après fusion de D-1 (#499) et visa du coordinateur sur le périmètre, reprends la progression et « Arrêter » de G6-9.
```
