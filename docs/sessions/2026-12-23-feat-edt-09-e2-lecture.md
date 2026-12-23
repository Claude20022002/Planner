# Session du 2026-12-23 · EDT-09 E2 · `feat/edt-09-e2-lecture`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5) |
| Chantier | EDT |
| Dossier de travail | `..\travaux-planner\edt-09-e2-lecture` |
| Dernier commit | `6b79c750` (avant cette fiche) |

## Objectif de la session

Relire les deux études de la branche `etude/edt-09-options-nos`, puis coder le studio « bloc par bloc, en petits composants ».
Le chef a confié à cette session le lot D2 (E2, les écrans en lecture) au lieu de la session « studio ».

## Plan

- [edt-09-e2-plan-travail.md](../conception/emploi-du-temps/edt-09-e2-plan-travail.md), avec l'avenant § 11 « le jeu complet ».
  Cet avenant découle de la décision du chef du 23 déc. et est commité dans `f03f6524`.
- Décisions du chef du 23 déc., prises par l'outil de questions :
  - (a) cette session prend D2 ;
  - (b) la branche part de D1 (`origin/feat/edt-09-e1b-refonte-validation`, a2bffb97), sans modifier D1, et la PR d'E2 ne s'ouvre qu'après la fusion de D1 ;
  - (c) le navigateur rend le verdict complet, avec les mêmes règles que `validerAffectation` ;
  - (d) un compte limité à une filière voit les groupes de sa portée, les enseignants qui y ont une séance cette semaine et toutes les salles ; tout le reste répond 404.

## Fait

Sur `etude/edt-09-options-nos` :

- `a1fe68f7` corrige les deux études après la relecture interne :
  - 33 options ont un écran ou un service (et non 20) ;
  - « ignorer » devient une troisième nature des notes ;
  - le trajet de S14 passe à 45 min ;
  - la ligne « Semaines » est ajoutée ;
  - le tableau du § 9 est classé par dernière étape.

Sur `feat/edt-09-e2-lecture` :

- `3685fe79` : fusion de `origin/main`, qui apporte le plan de travail E2 (#593).
- `f03f6524` : avenant § 11 du plan de travail (le jeu complet, ses champs, aucun nom ni texte libre).
- `df3d8355` : bloc 1.
  - La capacité et les plages déclarées passent dans `shared/planning/verdict/` (`capacite.js`, `plages.js`).
  - Le serveur réutilise ces modules.
- `ccbf5838` : bloc 2.
  - `referentiel.js` et `contexte.js` ajoutent `evaluerPose(index, pose)` côté navigateur.
  - Le test de parité navigateur/serveur couvre 46 scénarios ; codes, ordre et caractère bloquant sont identiques.
- `6e60e4ed` : bloc 3. `jeuComplet.js`, `semaineRegles.js` et `semainePersonnes.js` lisent le jeu complet de la semaine.
- `87b43ead` et `2d37e3c3` : mise en forme des blocs 2 et 3 (lignes de 160 caractères au plus).
- `6b79c750` : pas 1, la route `GET /api/studio-planification/semaine`.
  - Elle exige le droit `planning.lire`, une vue groupe, enseignant ou salle, et la portée de la décision (d).
  - Elle renvoie le jeu et des libellés réduits aux noms.

Fichiers hors du lot E2 touchés, à signaler au coordinateur :

- `backend/services/planning/capaciteSalle.js` (réexport) ;
- `backend/services/moteur/contraintes/place.js` (réexport de `concerne`) ;
- `backend/services/planning/plagesDeLaSeance.js` (utilise les fonctions partagées) ;
- `backend/tests/utils/explicationsPlanification.test.js` (fichier d'EDT-03 : « plages » ajouté aux fichiers qu'il lit).

## Vérifié

- Bloc 1 : 9 suites, 312 tests ; tests voisins du moteur : 8 suites, 291 tests.
- Bloc 2 : test de parité, 48 tests sur 48. Contre-épreuve : la règle des vacataires retirée fait échouer un test.
- Suites du studio (`tests/studio-planification`) : 7 suites, 279 tests, tous verts après le pas 1.
- Intégration `studioSemaine.test.js` : 10 tests sur 10. Lancé sur une base MySQL jetable (port 3381), avec `--testTimeout 900000 --forceExit`.
  - Une base neuve met plus de 30 s à jouer toutes ses migrations sous Docker, donc le délai par défaut fait échouer le `beforeAll`.
  - Le dossier `node_modules` du dépôt principal n'a pas `@aws-sdk/client-s3`. Ajouter `--modulePaths` vers un dossier de travail qui l'a installé contourne le manque.
  - La CI ne connaît pas ces deux problèmes.
- `verifier-sensible` : propre à chaque commit.
- Reste à la CI : la suite complète, unitaire et d'intégration.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Quelle session prend le lot D2 ? | Cette session | Tranché par le chef, 23 déc. |
| 2 | La branche part-elle de D1 ou de main ? | De D1 ; PR après la fusion de D1 | Tranché par le chef, 23 déc. |
| 3 | Le navigateur a-t-il le jeu partiel ou complet ? | Complet | Tranché par le chef, 23 déc. |
| 4 | Que voit un compte limité à une filière ? | Groupe de sa portée, enseignant lié par une séance de la semaine, toute salle | Tranché par le chef, 23 déc. |
| 5 | La fiche d'équipe (§ 9, lot F) appelle I2 « indisponibilité », mais le plan IAG-02 (§ 9) dit I2 = cache et I6 = disponibilités. Lequel corriger ? | Proposition : corriger la fiche d'équipe | Pour le coordinateur |
| Q1–Q15, B1–B11 | Questions des deux études (options, banc) | — | Relecture du coordinateur puis visa du chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-09 E2 → en cours. Le socle serveur et le pas 1 sont faits ; les écrans ne sont pas commencés.
- Chantier EDT : E2 attend la fusion de D1 pour ouvrir sa PR.

## Reste à faire, dans l'ordre

1. Lire le skill `modern-web-guidance` avant tout code d'écran (fiche d'équipe, § 8).
2. Essai de FullCalendar avec un seul arrêt de tabulation (q8).
   S'il échoue, le signaler au coordinateur ; la question remonte au chef.
3. Pas 2 et suivants du plan de travail (§ 4). Plafonds : 150 lignes par composant, 200 par hook, 80 pour la page.
   - Page `StudioPlanification.jsx`, `ZonesStudio`, `useSemaineStudio`.
   - Traductions `studioPlanification.{fr,en,ar}.js` et `planification/explications.{fr,en,ar}.js`, avec un test qui confronte leurs codes au `CATALOGUE_MOTIFS`.
   - Grille et ce qui l'entoure : `GrilleSemaine`, `CarteSeance`, `navigationGrille.js`, `verdictsGrille.js` (`evaluerGrille` avec `evaluerPose`), `CreneauVerdict`, `BulleRaison`, `BarreEtat`.
   - Fin du lot :
     - états, sens de droite à gauche et largeur étroite ;
     - test Playwright et mesures (profil lent, à 1 280 px et à 390 px) ;
     - entrée de menu pour le planificateur, la direction et l'observateur.
4. Test d'isolement entre deux écoles pour la route (plan, § 8).
   Mesurer le poids du jeu complet, avec un seuil de 100 Kio.
5. Corriger la ligne 10 du plan EDT-09 dans la PR d'E2.

## Commandes pour le chef de projet

La PR d'E2 s'ouvre **après la fusion de D1** (`feat/edt-09-e1b-refonte-validation`). Pousser plus tôt sert seulement de sauvegarde.

```powershell
git -C "..\travaux-planner\edt-09-options-nos" push -u origin etude/edt-09-options-nos
git -C "..\travaux-planner\edt-09-e2-lecture" push -u origin feat/edt-09-e2-lecture
# Après la fusion de D1, seulement :
gh pr create --base main --head feat/edt-09-e2-lecture --title "EDT-09 E2 : écrans du studio en lecture" --fill
```

## Prompt de reprise

```text
Tu reprends EDT-09 E2 (écrans du studio en lecture) du chantier EDT, sur la branche feat/edt-09-e2-lecture,
dans le dossier ..\travaux-planner\edt-09-e2-lecture (jonctions node_modules vers le dépôt principal).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/emploi-du-temps/edt-09-e2-plan-travail.md (avenant § 11 compris) et cette fiche
(docs/sessions/2026-12-23-feat-edt-09-e2-lecture.md).
Fait : verdict complet dans shared/planning/verdict (capacite, plages, referentiel, contexte, evaluerPose ; parité de 46 scénarios),
jeu complet de la semaine (jeuComplet.js), route GET /api/studio-planification/semaine (pas 1, 10 tests d'intégration).
Reste : lire le skill modern-web-guidance, faire l'essai d'un seul arrêt de tabulation dans FullCalendar (q8),
puis les pas 2 à 7 en petits composants. Ajouter ensuite le test d'isolement entre deux écoles et la mesure du poids du jeu.
Ne pas ouvrir la PR avant la fusion de D1.
Questions en attente : le nom de I2 (fiche d'équipe ou plan IAG-02) pour le coordinateur ; Q1–Q15 et B1–B11 des études.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; aucune donnée réelle ;
fichiers courts découpés en composants ; git add fichier par fichier ; aucune ligne de co-auteur ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
