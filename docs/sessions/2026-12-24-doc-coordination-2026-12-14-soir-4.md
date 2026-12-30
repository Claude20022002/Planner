# Fiche de session : coordination de l'après-midi du 24 décembre (VS Code, avec Codex)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `travaux-planner\coordination-2026-12-14-soir` |
| Agent | Claude (Opus 5.5), coordinateur de VS Code |
| Début et fin | 24 déc., 14 h 26 ; 18 h 35 |
| Session précédente | [2026-12-24-doc-coordination-2026-12-14-soir-3.md](2026-12-24-doc-coordination-2026-12-14-soir-3.md) |

## Fait

**Fusions par squash avec `--admin`**, chaque PR relue et verte, une à la fois, sous le verrou de fusion, notées dans `fusions.md` et `decisions.md` :
- #649, étude des modèles d'IA ouverts (15 h 41, `5765021c`) ;
- #660, réponses du chef sur E4 (15 h 42, `c0f73a7b`) ;
- #654, E3b (15 h 43, `90e991eb`) : diff de 50 fichiers propres, sans conflit avec main. E3 est entièrement dans main ;
- #661, avenant de l'étape 2 d'IAG-02 (15 h 54, `660bb6a5`).

**Branches relues et poussées, PR ouvertes**
- #660 : `doc/edt-09-e4-reponses-chef` (majuscule corrigée `d1823567`, mise en page à 1 280 px, fiche du studio).
- #654 : le correctif de `studio-e2` (`ad239eb4`, tests à 1 440 px, seuil de la vision gardé ; visé).
- #642 : avance rapide des lots 3 et 5 (`a7417542`).
- Fiche EXP-08 rendue neutre (`69bb847f`).
- #663 (en-tête d'hôte), #664 (portées réservées à l'école), #665 (lecture des cookies) : les trois plans courts visés par le chef à 14 h 36, codés par l'équipe 6. Le plan de l'en-tête d'hôte a été gardé en local jusqu'à son correctif.
- #661 puis #666 : avenant puis code de l'étape 2 d'IAG-02. Le serveur de #666 a été vérifié identique à ce que l'équipe 6 a relu (`574a6ae1`, verdict « prête »).

**Coordination**
- Visas et choix inscrits dans `decisions.md` :
  - réponses du chef sur l'étude IA (14 h 27 à 14 h 32) ;
  - IAG-02, option B (vers 14 h 33), puis l'avenant (vers 15 h 07) ;
  - EXP-08 et en-tête d'hôte (14 h 36) ;
  - `studio-e2` à 1 440 px (visé par le coordinateur) ;
  - second PC (18 h 29).
- U6 et U7 inscrites comme pistes dans `IAG-ia.md`.
- Lignes du dépôt qui reliaient un correctif de sécurité à sa PR rendues neutres (`626ea4cb`), sans réécrire l'historique.
- Partage des deux sessions de l'équipe 6 tranché : un dossier, une session.
- Questions n° 5 à 10 ajoutées à `questions-chef.md`.
- Prompts de reprise des sessions de VS Code rangés dans `boites\co-coordination\prompts-reprise-vscode-2026-12-24.md`.
- Point au coordinateur de Cursor (14 h 40 et 18 h 29).

**Ménage du poste** (demande du chef)
- Dossiers jetables retirés, jonctions d'abord : `pile-e3b`, `captures-cdc`.
- Docker :
  - cache de build ;
  - 22 images inutiles ;
  - 76 volumes anonymes orphelins ;
  - volumes d'employermanage et de l'association.
- Cache npm, navigateurs de Playwright plus anciens que ceux du dépôt, temporaires inactifs depuis 3 jours.
- Le chef a compacté le disque de Docker (67,7 à 18,4 Go). C: est passé de 7,8 à 64,6 Go libres.
- Les six conteneurs de test sont relancés, et les bases 3313 et 3317 répondent.

**Commits de la session** sur cette branche : `626ea4cb`, `85ffa8c9`, `5752934d`, `9dc336e5`, `3351f8a8`, `4c8075ef`, `9e51eb6d`, `32188a9c`, puis le commit de cette fiche.

## Vérifié

- Avant chaque poussée :
  - `verifier-neutre` et une recherche à la main d'adresses IP, de clés et d'adresses électroniques ;
  - aucun co-auteur dans les commits poussés.
  - Sur `doc/edt-09-e4-reponses-chef`, l'outil plante à cause de l'extraction partielle ; la recherche à la main est propre.
- Avant chaque fusion :
  - CI verte, contrôlée par `gh pr checks` ;
  - contenu contrôlé (documents seuls pour #649, #660, #661 ; 50 fichiers propres pour #654) ;
  - `merge-tree` sans conflit pour #654 et #666.
- Dans les branches relues, les tests passent, avec un échec prouvé sur le code d'avant chaque fois. Chiffres des sessions :
  - `studio-e2` : 6 sur 6 ;
  - site : 547 sur 547 ;
  - #663 : unitaire 1 612, `oidc.test.js` 8 sur 8, `nginx -t`, essai avec un en-tête forgé ;
  - #664 : habilitations 71 sur 71, unitaire 1 876, `controle.test.js` 8 sur 8 ;
  - #665 : unitaire 1 879, `auth.test.js` 20 sur 20 ;
  - #666 : 130 unitaires et 6 d'intégration.
- Je n'ai lancé aucun test moi-même : la session ne portait pas de code.

**Rouges trouvés en CI à 18 h 33, non diagnostiqués**
- #642 : un test de la vitrine (`# fail 1`, assertion), et le parcours `generation.spec.cjs:38` (« le solveur respecte toutes les règles », élément introuvable). Il faut vérifier si le lot 5 (contrat du solveur) en est la cause.
- #664 : `tests/integration/habilitations/migration.test.js`, « descente refusée après une attribution hors migration ». Le lien avec `porteesDuDroit` est à vérifier, contre une instabilité.
- #665 : CodeQL signale `js/remote-property-injection` sur `cookieMiddleware.js:20`, la ligne que le correctif protège. C'est probablement un faux positif, à trier par l'équipe 6.
- #666 : CodeQL signale `js/missing-rate-limiting` sur `assistantPlanificationRoutes.js:13`, la règle que #657 exclut. L'alerte disparaît après #657, ou se ferme avec sa raison.

## Écarts

- 14 h 44 : j'ai mal lu le choix du chef entre les deux sessions de l'équipe 6, et j'ai d'abord arrêté la mauvaise. Je l'ai corrigé à 14 h 52 ; le chef a confirmé dans la session « Reprise ».
- Le mode automatique a bloqué ma consigne de code de l'en-tête d'hôte à l'autre session (motif : « contourne le contrôle »). Je ne l'ai pas fait passer par une autre voie.
- Une heure écrite « 15:54 » a été corrigée en « 15 h 54 » (`4c8075ef`). Le message du commit `3351f8a8` la garde.

## Questions en attente (chef)

Dans `boites\co-coordination\questions-chef.md`, n° 5 à 10 :
- fusion de #658 en premier, puis mise en production rapide ;
- #657 ;
- #615 puis #616 ;
- #642 ;
- `C:\cz`.

S'y ajoutent :
- #663, #664, #665 et #666 ;
- #621 ;
- la fermeture du chantier C ;
- le plafond de Strix ;
- le plan de la limite de taille des requêtes JSON.

## Reste à faire, dans l'ordre

1. **Rouges** :
   - #642 : la vitrine et le parcours de génération, à lire par l'intégration, puis l'équipe 6 si le lot 5 est en cause ;
   - #664 : `migration.test.js`, à relancer seul, puis à lire ;
   - #665 et #666 : CodeQL, à trier par l'équipe 6.
2. **Fusions du chef**, dans l'ordre proposé :
   - #658, puis sa mise en production ;
   - #657 ;
   - #615, puis la marche de #616 par l'intégration (résolution prête) ;
   - #642, #663, #664 et #665 ;
   - #666 ;
   - #621.
3. **E4** : le pas 0, dans une nouvelle session, avec le prompt de la fiche `2026-12-24-doc-edt-09-e4-reponses-chef.md`.
4. **IAG-02 étape 3** (cache), après la fusion de #666, dans une nouvelle session.
5. **Second PC** (solveur, tâches lourdes) : nouvelle session, questions au chef d'abord. Son adresse reste hors du dépôt.
6. **QUA-18** : captures du téléphone pour la 1.3.1, quand personne ne teste. #655 reste en brouillon.
7. Une fois leur PR fusionnée, retirer les dossiers de travail (jonctions d'abord) : `qua-19-en-tete-hote`, `qua-19-portees-ecole`, `qua-19-lecture-cookies`, `iag-02-etape-2`, `iag-02-i2-propositions-lot`, `edt-09-e4-plan`, `edt-09-e3b-suite`, `iag-modeles-ouverts`.

## Prompt de reprise

```text
Tu es le coordinateur de VS Code de Planner (skills coordination, relecture-branche ; fin-de-session à la clôture).
Deux coordinateurs : toi (VS Code, avec Codex) et celui de Cursor ; échanges par
C:\Users\clusa\Desktop\Github Project\travaux-planner\boites\co-coordination\ (README, repartition.md, fusions.md,
verrou-fusion.txt, questions-chef.md, prompts-reprise-vscode-2026-12-24.md ; tu écris dans vscode-vers-cursor\, tu lis cursor-vers-vscode\).
Tu tiens seul docs/plan/suivi.md et docs/plan/decisions.md.
Branche doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, la fin de docs/plan/decisions.md (depuis « Chef, 24 déc., 14 h 18 »), l'état « 18 h 35 » de docs/plan/suivi.md
et docs/sessions/2026-12-24-doc-coordination-2026-12-14-soir-4.md (§ « Reste à faire »).
Écris au chef en français ; lis l'heure (date +%H:%M) avant chaque heure écrite, au format « 15 h 54 ».
Relève les boîtes à chaque tour : co-coordination\cursor-vers-vscode, codex\sortie, coordinateur\entree, claude-2\sortie, securite.
État au 24 déc., 18 h 35 : main à 660bb6a5 ; E3 entière dans main ; au chef : #658 (d'abord), #657, #615 puis #616,
#642, #663, #664, #665, #666, #621. Rouges à faire lire : #642 (vitrine, parcours de génération), #664 (migration.test.js),
#665 et #666 (CodeQL). Codex n'a aucune mission. Second PC pour le solveur : nouvelle session, questions au chef d'abord.
--admin délégué, borné : PR relue et verte, une à la fois, verrou-fusion.txt, ligne dans fusions.md et decisions.md ;
jamais pour la sécurité, une migration, IAG-02 (#666) ni #621. Après chaque squash S d'une pile : merge S^, vérifier l'arbre
(merge-tree), merge -s ours S, merge origin/main, comparer le diff aux changements propres avant de pousser.
Tests lourds sous travaux-planner\verrou-tests.txt ; intégration un fichier à la fois, DB_PORT=3313 ; cache Jest à soi.
Jamais de push sur main ni de --force ; pas de co-auteur ; node scripts/verifier-neutre.mjs et une recherche d'IP à la main
avant chaque push ; ne pousse jamais sauvegarde/qua-19-serveur-avant-neutralisation.
QUA-19 : aucun détail d'une faille ouverte hors de boites\securite\ ; un plan qui décrit un défaut ouvert part avec son correctif.
Serveur et second PC : seulement ce que le chef autorise. Rien en ligne (artefacts claude.ai) sans demande du chef.
Pas de code hors d'un plan validé.
```
