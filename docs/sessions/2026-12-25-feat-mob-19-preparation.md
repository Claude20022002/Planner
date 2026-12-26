# Session du 2026-12-25 · MOB-19 · `feat/mob-19-preparation`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, bloc D « L’application mobile » |
| Dossier de travail | `..\travaux-planner\mob-19-preparation` |
| Dernier commit de travail | `788f66b45`, suivi de cette fiche |

## Objectif de la session

Reprendre le lot de préparation MOB-19 après l’arrêt de la session précédente avant le commit. Relire le diff, lancer le seul test demandé et livrer les fichiers et commandes pour les constructions.

## Plan

[Plan #677](https://github.com/Claude20022002/plan_B_projet_PACTE/pull/677), visé par le chef le 25 décembre (`a70380d52` sur `origin/doc/mob-19-plan-google-play`). Le coordinateur demande en plus un profil iOS `development` pour l’iPhone du chef. Le lot de publication Apple et TestFlight suit le pilote Android.

## Fait

- L’avancement rapide de `origin/main` est déjà inscrit au reflog de la branche. La base `81e82eb7f` contient #686, #616 et #692.
- `788f66b45` — profil Android `production` pour l’AAB du test interne, profil iOS `development` pour appareil physique, garde du push et configuration Expo, test ciblé, registre des envois, README, état du module et [recette](../conception/application/mob-19-recette.md).
- Les seuls fichiers modifiés dans `mobile/src/` sont `push.js`, `app/(onglets)/_layout.jsx` et `compte/GroupeAlertes.jsx`, tous cités au § 2 du plan.

## Vérifié

- Dans `mobile/`, `npm.cmd test -- --runInBand --runTestsByPath __tests__/mob-19-push.test.js` a exécuté 6 tests, tous réussis, en 14,942 s. Les tests couvrent la configuration Expo, la coupure de l’inscription, la suppression d’un ancien jeton à la déconnexion et la conservation de l’inscription volontaire pour les autres profils.
- `git diff --cached --check` sans écart et `node scripts/verifier-sensible.mjs --indexe` sans signalement sur les 10 fichiers du lot, avec 8 exceptions déclarées.
- Le test ciblé est le seul essai lancé. Le lint, le contrôle des types et les parcours restent à vérifier. Le manifeste fusionné de l’AAB, les flux éventuels du SDK Expo après mise à jour, les droits et les parcours sur appareils physiques restent à contrôler dans la recette.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Quels relevés MOB-01 et MOB-03 joindre et quel commit couvre l’appel hors ligne MOB-08 ? | Rassembler la recette MOB-01, la mesure à froid sur l’Android de référence et la révision qui embarque MOB-08. | Coordinateur |
| 2 | Quelle installation de recette et quel projet EAS utiliser ? | Confirmer l’installation HTTPS isolée, les comptes fictifs, les accès EAS, la signature et le compteur Play avant construction. | Chef |
| 3 | Le chef valide-t-il l’ajout de `expo-dev-client` pour l’essai iPhone et l’inscription de l’appareil ? | Installer la version choisie par Expo SDK via `npx expo install expo-dev-client` après accord, puis enregistrer l’appareil et vérifier les accès Apple. | Chef |

## État laissé

- MOB-19 → préparation commitée localement. Constructions et recette sur téléphones en attente.
- Bloc D → le coordinateur rassemble les preuves MOB-01, MOB-03 et MOB-08 et reporte l’état dans le suivi.

## Reste à faire, dans l’ordre

1. Réunir les preuves préalables et relire le lot contre #677.
2. Le chef confirme les accès, l’adresse de recette, le compteur et la signature, puis lance les constructions autorisées. Les commandes figurent dans la [recette MOB-19](../conception/application/mob-19-recette.md).
3. Contrôler l’AAB et les flux. Le chef vise la politique et la fiche « Sécurité des données » avant de déposer en test interne. Consigner ensuite les parcours des deux rôles.

## Commandes pour le chef de projet

```powershell
Set-Location -LiteralPath 'C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-19-preparation'
git push -u origin feat/mob-19-preparation
gh pr create --base main --head feat/mob-19-preparation --title 'MOB-19 : préparer le test interne Android et le client iPhone' --fill
```

## Prompt de reprise

```text
Tu reprends MOB-19, bloc D, dans ..\travaux-planner\mob-19-preparation,
branche feat/mob-19-preparation. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, la boîte Codex, le plan #677 (visa a70380d52 sur
origin/doc/mob-19-plan-google-play), cette fiche et
docs/conception/application/mob-19-recette.md.
Le lot de préparation est dans 788f66b45. Le test ciblé passe (6 sur 6).
Le coordinateur doit joindre MOB-01, MOB-03 et le commit qui embarque MOB-08.
Le chef confirme l’installation fictive, les comptes et accès, le compteur,
la signature et l’ajout de expo-dev-client avant toute construction iPhone.
Le chef construit, vise les déclarations et dépose sur le canal interne.
Relève le manifeste final, les flux push et les parcours sur appareil.
Commite ton travail localement, écris la fiche et laisse suivi.md au coordinateur.
```
