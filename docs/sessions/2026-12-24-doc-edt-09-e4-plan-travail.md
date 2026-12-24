# Session du 2026-12-24 · EDT-09 E3b (correctifs) et E4 (plan) · `feat/edt-09-e3b-suite`, `doc/edt-09-e4-plan-travail`

| | |
|---|---|
| Fait par | équipe du studio, session Claude Code de VS Code (Opus 5.5), sur mission du coordinateur de VS Code (24 déc., 10 h 25) |
| Chantier | EDT |
| Dossiers de travail | `..\travaux-planner\edt-09-e3b-suite` (correctifs d'E3b) ; `..\travaux-planner\edt-09-e4-plan` (plan d'E4, extraction partielle : `docs`, `scripts`, `AGENTS.md`) |
| Derniers commits | `5b15d80e` (`feat/edt-09-e3b-suite`) ; la fiche, sur `doc/edt-09-e4-plan-travail` |

## Objectif de la session

1. Corriger deux défauts d'E3b vus sur les captures du jour, avec un test qui échoue sans le correctif : la carte du volet Changements disait « Avant : 2027-01-18 · créneau 41 » ; la tuile des heures placées disait « 3 h sur 0 h ».
2. Écrire le plan de travail d'E4, avec la mesure du geste sur le build (décision du chef du 24 déc.).
3. S-2 et S-3 (côté serveur) : confiés à Codex, hors de cette session. Aucune route du serveur touchée.

## Plan

- Correctifs : plan court envoyé au coordinateur à 11 h 05, **visé tel quel vers 11 h 06**, avec deux écarts acceptés : « de {{debut}} à {{fin}} » au lieu de « 09:00 – 10:30 » (RI-60 interdit le tiret à la place d'un mot) ; « 3 h, aucune heure prévue » au lieu de « 3 h placées… » (la tuile s'appelle déjà « Heures placées »).
- E4 : [edt-09-e4-plan-travail.md](../conception/emploi-du-temps/edt-09-e4-plan-travail.md), **validé par le coordinateur le 24 déc. à 12 h 18** (heure du poste ; son message disait 12 h 30), conditions a et b écrites dans le plan.

## Fait

Sur `feat/edt-09-e3b-suite`, au-dessus d'`origin/feat/edt-09-e3b-ecrans` (`3857aaee`, fusionnée par `75a80c53` à la demande du coordinateur), un fichier par commit :

- Heures placées : `4ea11cd6` (test), `5f76302e` (`resumeIndicateurs.js` : `heures_prevues === 0` donne `indicateurs.placeesAucunPrevu`), `b172488b`, `8c58c3e9`, `d9a4c52f` (textes fr, en, ar).
- Carte du lot : `31b1406d` (`ligneLot.test.js`), `5d73be5d` (`horaireDe` exporté de `messagesAppliquer.js`), `bef214d3` (`ligneLot.js`, pur : jour, heures, salle seulement si elle change, jamais l'identifiant), `461d6ae7` (`VoletLot.jsx`), `a8d70ba7` (`StudioPlanification.jsx` passe `jeu`), `3c2cb420`, `b4fa3e51`, `8c3bb22e` (`lot.sansSalle` ajoutée, `lot.creneau` retirée, fr, en, ar), `5b15d80e` (assertion du texte de la carte dans `studio-e3.spec.cjs`).

Sur `doc/edt-09-e4-plan-travail`, depuis `origin/main` (`48cc5213`) : `7b817b4d` (plan), `cd1e8182` (visa), `61f92738` (point de relecture « Séance {{id}} »), puis cette fiche.

## Vérifié

- `npm run test:unit` (site) : **537 sur 537** après la fusion d'E3b.
- Les tests échouent sur le code d'avant : `resumeIndicateurs.test.js` donnait `actual: '3 h sur 0 h'` ; `ligneLot.test.js` échouait faute de module. Avec les correctifs : 8 sur 8 (`ligneLot`, `resumeIndicateurs`, parité des clés de `studioPlanification.test.js`).
- eslint sans erreur (dossier du studio, page, i18n, parcours). `verifier-neutre` propre sur `edt-09-e3b-suite`. Aucune adresse IP dans le diff. Le plan d'E4 ne contient pas le motif du contrôle (vérifié à la main, le script ne lit que les dossiers de code).
- Parcours simulé, base `planner_jetable_7a` (port 3313), sous verrou de 11 h 20 à 12 h 15 :
  - le test changé (« choisir puis cliquer un créneau libre… ») **passe seul, 1 sur 1** (6,2 min) ;
  - **la suite des 11 tests n'est pas allée au bout** : ma limite de 20 min l'a arrêtée sans rapport. Poste très chargé (émulateur du coordinateur, arrêté à 12 h 07) : le serveur du parcours démarrait en 90 à 110 s, et le premier test a dépassé ses 180 s au chargement d'axe-core, après les nouvelles assertions ;
  - **pas fait** : l'essai du parcours sur le code d'avant (montrer que l'assertion échoue sans le correctif).
- Conditions du passage : `PARCOURS_PORT_API=5091` et `PARCOURS_PORT_SITE=5194` (le port 5001 était pris par un autre programme) ; délai des `webServer` porté à 240 s par un changement local de `playwright.parcours.config.cjs`, remis aussitôt (`git diff --quiet`) ; deux conteneurs `hestim-solveur-parcours` laissés par mes propres essais retirés. Verrou retiré, ports libres, aucun conteneur restant.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| E4 Q1 | Test de cinq planificateurs avant le code d'E4 (question 21 du plan) ? Proposition : coder selon le § 3.15 de la vision, tester pendant l'essai (N-f) | au chef, posée par le coordinateur ; en attendant, coder selon le § 3.15 (réversible) | en attente |
| E4 Q2 | Clic sur une case occupée, une séance étant choisie : déposer plutôt que choisir l'autre ? | au chef ; en attendant, comportement actuel gardé | en attente |
| E4 Q3 à Q7 | Échanger, Entrée, salles, semaine, base des PR | tranchées par le coordinateur comme proposé (plan, § 7) | réglées |

## État laissé

- EDT-09 E3b (#654) : deux correctifs relus et jugés bons par le coordinateur ; il les pousse sur #654 une fois E3a (#653, S-2 et S-3 de Codex) poussée et fusionnée dans `feat/edt-09-e3b-suite`.
- EDT-09 E4 : plan validé (coordinateur, conditions a et b), aucun code.

## Reste à faire, dans l'ordre

1. Quand le coordinateur le dit (après ses tests d'E3a), sous verrou : la suite des 11 tests de `studio-e3.spec.cjs` en entier, puis le test « choisir puis cliquer… » sur le code d'avant (`VoletLot.jsx`, `StudioPlanification.jsx` et les textes tels qu'en `75a80c53`, remis ensuite) pour montrer qu'il échoue.
2. E4, pas 0, sur sa propre branche (partie de la tête d'E3b) : projet Playwright de mesure sur un build servi par `vite preview` avec `VITE_PROXY_TARGET` ; condition a (nom du cookie par défaut inchangé, relecture de l'équipe 6 pour tout changement d'`api.js`) ; mesure de 20 gestes au profil lent.
3. E4a, depuis `main` après la fusion d'E3b, selon le plan, sans toucher au clic sur une case occupée (condition b).

## Commandes pour le chef de projet

Aucune : le coordinateur pousse `feat/edt-09-e3b-suite` (dans #654) et `doc/edt-09-e4-plan-travail`.

## Prompt de reprise

```text
Tu es l'équipe du studio (EDT-09) dans VS Code. Le coordinateur de VS Code (« Coordination Planner, PR #557 »)
reçoit tes questions ; jamais de push ni de fusion, aucun co-auteur, un commit par fichier, git add <fichier>.
Lis AGENTS.md, puis docs/conception/emploi-du-temps/edt-09-e4-plan-travail.md (branche doc/edt-09-e4-plan-travail,
dossier ..\travaux-planner\edt-09-e4-plan, extraction partielle) et cette fiche
(docs/sessions/2026-12-24-doc-edt-09-e4-plan-travail.md).
Fait : correctifs d'E3b (carte du lot lisible, « aucune heure prévue ») sur feat/edt-09-e3b-suite (5b15d80e,
dossier ..\travaux-planner\edt-09-e3b-suite), relus bons ; plan d'E4 validé par le coordinateur, conditions a et b.
Reste : (1) quand le coordinateur le dit, sous verrou (travaux-planner\verrou-tests.txt, heure lue par date +%H:%M),
la suite des 11 tests de studio-e3.spec.cjs, puis l'essai du test « choisir puis cliquer… » sur le code d'avant ;
(2) E4 pas 0 (mesure sur le build), puis E4a.
Parcours : DB_HOST=127.0.0.1 DB_PORT=3313 DB_USER=root DB_PASSWORD=test_root PARCOURS_DB=planner_e3_parcours_test
PARCOURS_PORT_SOLVEUR=18090 ; ports API et site libres (5091 et 5194 le 24 déc.) ; retirer d'abord tout conteneur
hestim-solveur-parcours orphelin ; sur un poste chargé, le serveur démarre en 90 à 110 s (délai local à 240 s, remis après).
Questions en attente : E4 Q1 et Q2, au chef. Pas de code hors du plan validé ; suivi.md non modifié.
```
