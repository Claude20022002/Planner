# Session du 2026-12-18 · VSC-08 avenant 2 · `feat/vsc-08-avenant-2-mobile`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | VSC · lecture des notes dans l'application |
| Dossier de travail | `..\travaux-planner\vsc-08-av2-mobile` |
| Dernier commit | `65eb3737` |

## Objectif de la session

Livrer la part mobile de l'avenant 2 de VSC-08 : dans « Mes notes », les vues « Par semestre » et « Par date », et le détail Module → Matière → Épreuves. Pas de rang, pas de droit nouveau, pas de migration.

## Plan

`docs/conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md`, visé par le chef le 16 décembre (§ 3, réponses 6, 7 et 8, et le paragraphe du mobile). L'étape 4 et son avenant 1 restent la base : `docs/conception/application/mob-ab-c-vsc-08-mes-resultats.md`. Contrat : `docs/api/evaluations.md`.

## Fait

- `65eb3737` — Mes notes par semestre et par date, détail des épreuves publiées, liste plate pour un semestre historique. Rien n'est écrit sur le téléphone.

Fichiers : `mobile/src/app/etudes/resultats.jsx`, `resultat.jsx`, `mobile/src/etudes/resultatsApi.js`, `phrasesResultat.js`, `textes.js`, `VuesNotes.jsx`, `notesPubliees.jsx`, `mobile/__tests__/resultats.test.js`.

## Vérifié

- `mobile/` : `node --require ./jest.esm-fix.js node_modules/jest/bin/jest.js --ci --no-coverage` — **155 suites, 1193 tests, tous passés** (environ 25 s). `resultats.test.js` : **9 tests, tous passés**.
- Morsure, avant ce code : les quatre tests nouveaux échouaient. « Par date » introuvable (0 bouton). Le détail unités montrait encore la liste plate (« Algorithmique », « Module validé »), pas « Module · Méthodes ». La mention historique était absente. Après un rafraîchissement hors réseau, l'écran montrait « Pas de connexion… » et plus le « 10,00 / 20 ».
- ESLint sur les fichiers source touchés : **0 erreur, 0 avertissement**.
- `node scripts/verifier-neutre.mjs` : passé (7 exceptions déjà justifiées).
- Le crochet de commit a passé `verifier-sensible` (8 fichiers, 5 exceptions déjà justifiées).
- `alertes-ecran.test.js` : l'échec d'ordre « Nouvelles » / « Aujourd'hui » **ne s'est pas reproduit**. Le fichier passe avec le reste de la suite. Il n'a pas été modifié.
- Émulateur non lancé. Mesures de temps et de poids non prises.

Grille du § 9, pour la description de la PR :

1. Oui. Lire ses notes, deux présentations, une liste puis un détail.
2. Non vérifié au clavier physique. Les commandes sont des boutons nommés.
3. Non. axe-core vise le site ; cet écran est dans l'application.
4. Oui. Chaque bouton a un nom accessible. L'état et la note sont écrits, pas seulement colorés.
5. Oui dans le code (`min-h-12`, 48 px). Non mesuré sur un appareil.
6. Oui. Le rafraîchissement au tirer a le bouton « Réessayer ».
7. Sans objet. Rien n'est irréversible.
8. Oui. Squelette, échec, vide, hors ligne.
9. Oui. L'échec propose « Réessayer ». La copie déjà lue de la même sélection reste affichée ; un changement de filtre ou de compte l'efface.
10. Oui en français et en anglais. L'arabe reste à fournir, comme le plan le dit.
11. Oui pour l'attente courte (squelette). Pas de bouton « Arrêter » si la lecture dépasse 10 s : les autres écrans Études n'en ont pas.
12. Non vérifié à 320 px et à 200 % sur un appareil. Les libellés des deux vues passent sur deux lignes.
13. Le diff de ces écrans n'ajoute pas de propriété gauche ou droite. Pas de capture en droite à gauche.
14. Non mesurées.

## Écarts avec le plan

- Hors réseau, la copie déjà affichée de la **même** sélection reste à l'écran, et la phrase de connexion ne la remplace pas. Rien n'est écrit sur le téléphone (`planner.cache`, AsyncStorage, `useEcranEtudes` absents de ces fichiers). Sans copie préalable, la phrase « Pas de connexion. Vos notes s’afficheront dès votre retour en ligne. » s'affiche, sans chiffre. Le § 7 ter B2 de l'avenant dit « aucun chiffre affiché ni stocké après perte du réseau ». La consigne du 18 déc. dit « hors réseau, la copie gardée ». Question 1.
- L'émulateur (compte, filtre, coupure, reprise) n'a pas été fait. Le plan le place après les essais au faux service.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | La copie en mémoire de la sélection en cours, sans écriture sur le téléphone, est-elle celle demandée, malgré la phrase du § 7 ter B2 ? | Proposition : oui, la garder. Si le coordinateur retient B2 à la lettre, le prochain passage efface les chiffres dès que le réseau manque. | en attente du coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : VSC-08, part mobile de l'avenant 2 → code écrit sur `feat/vsc-08-avenant-2-mobile`, en attente de relecture. `suivi.md` non modifié.
- Chantier VSC : le coordinateur tient le reste.

## Reste à faire, dans l'ordre

1. Réponse à la question 1.
2. Relecture du coordinateur.
3. Push et PR par le chef.
4. Essai à l'émulateur : changement de compte, filtre, coupure, reprise.
5. Arabe, quand le chef le fournit.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vsc-08-av2-mobile" push -u origin feat/vsc-08-avenant-2-mobile
gh pr create --base main --head feat/vsc-08-avenant-2-mobile --title "VSC-08 avenant 2 : notes par unité dans l'application" --fill
```

La branche part de `feat/mob-ab-c` et contient la fusion de `main` (`0f9a78bf`). Le coordinateur confirme la base de la PR si elle ne doit pas être `main`.

## Prompt de reprise

```text
Tu reprends VSC-08 avenant 2 (vsc-08-av2-mobile) du chantier VSC, sur la branche feat/vsc-08-avenant-2-mobile,
dans le dossier ..\travaux-planner\vsc-08-av2-mobile.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md,
docs/conception/application/mob-ab-c-vsc-08-mes-resultats.md, docs/api/evaluations.md
et cette fiche (docs/sessions/2026-12-18-feat-vsc-08-avenant-2-mobile.md).
Fait : commit 65eb3737, vues Par semestre et Par date, détail Module → Matière → Épreuves,
liste plate et mention pour un semestre historique. Suite mobile 155 suites, 1193 tests, tous passés.
Rien n'est écrit sur le téléphone. Pas de push.
Reste : réponse à la question 1 (copie en mémoire hors réseau, face au § 7 ter B2), relecture,
puis essai à l'émulateur. Arabe quand le chef le fournit.
Questions en attente : question 1, coordinateur.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
