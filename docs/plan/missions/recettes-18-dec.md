> Fiche de mission, tenue par le coordinateur. Agent : une session Claude d'appoint, ouverte par le chef le 18 déc. 2026. Dossier : `..\travaux-planner\recettes-18-dec`. Inscrite le 18 déc. (10 h 22).

# Recettes du 18 déc. · DOC-03 lot B (site) et VSC-15b (livrables d'équipes)

Deux branches sont codées et commitées, mais aucune n'a encore été jouée contre un vrai serveur. Leur recette revient au coordinateur, qui la délègue ici. **Tu relis et tu éprouves : tu ne corriges pas le code des autres.** Un défaut trouvé va dans le rapport, avec ses étapes de reproduction ; c'est le coordinateur qui le renvoie à l'agent propriétaire.

## Ce que tu peux écrire

- Ta branche `test/recettes-18-dec`, partie de `origin/main`, dans le dossier `..\travaux-planner\recettes-18-dec` (à créer : `git worktree add -b test/recettes-18-dec ..\travaux-planner\recettes-18-dec origin/main`, lancé depuis le dépôt principal) ;
- dans ce dossier, seulement `docs/recette/2026-12-18-doc-03-lot-b.md`, `docs/recette/2026-12-18-vsc-15b.md`, leurs captures sous `docs/recette/2026-12-18/` (données fictives uniquement) et ta fiche `docs/sessions/2026-12-18-test-recettes-18-dec.md`.
- **Exception (VSC-15b seulement)** : la fiche `-3` de VSC-15b demande au coordinateur de commiter **ses trois fichiers de test et la fiche** dans `..\travaux-planner\vsc-15b-code`. Tu peux le faire, **après** avoir vu les deux suites passer, avec `git add` fichier par fichier, sans rien modifier.

Rien d'autre : pas de `git push`, pas de co-auteur dans les commits, pas de modification de `docs/plan/suivi.md` ni de `decisions.md`, aucun fichier dans les dossiers de Codex ou de Cursor (sauf l'exception ci-dessus).

## Recette 1 · DOC-03 avenant 1, lot B (site), par Codex

- Branche `feat/doc-03-avenant-1-site`, dossier `..\travaux-planner\doc-03-lot-b` (lecture seule). Commits : `2f271468` (site), `d48ce7cd`, `2e24f272` (serveur : les semestres publiés dans le 409 `BULLETIN_CONTEXTE_REQUIS`), `23a61b30`.
- À lire : le plan (`docs/conception/` de DOC-03, avenant 1, § 5 et § 9), les fiches `docs/sessions/2026-12-18-feat-doc-03-avenant-1-site*.md`, et les rapports de Codex dans `..\travaux-planner\boites\codex\sortie\2026-12-18-0940-…` et `…-0948-…`. Les décisions du chef sont dans `decisions.md` (commits `0a24311b`, `27765403`) : `/documents` ouvert à admin, etudiant et au droit `documents.demandes.delivrer` ; `/demandes/:id` pour l'étudiant, avec un retour après connexion permis seulement vers un identifiant numérique ; les semestres dans le 409.
- À jouer :
  1. L'intégration DOC du serveur sur une base MySQL jetable. La mémoire du poste dit MySQL rapide sur le port **3311** ; Codex n'avait pas de base (port 3307 refusé) ni `@aws-sdk/client-s3`, installe-le si c'est la cause. Il faut que `demandesDelivrance.test.js` vérifie le 409 **sur la réponse HTTP** : trois semestres de l'étudiant, rien d'un autre étudiant, aucune publication désactivée.
  2. Le parcours Playwright `frontend/tests/parcours/demandes-documents.spec.cjs` **contre le vrai serveur** (Codex ne l'a joué qu'avec une API simulée).
  3. La grille d'interface RI § 9 : clavier, tactile, arabe (de droite à gauche), lecteur d'écran sur la file de la scolarité et sur « Mes demandes ».
  4. Le refus : un enseignant sans le droit n'atteint pas `/documents` ; `/demandes/abc` et `//exemple.org` sont refusés au retour de connexion.
- Écart connu : `navigationBibliotheque.test.js` échouait déjà avant le lot (esbuild ne lit pas `../../..`). Ne le compte pas comme une régression, mais signale-le.

## Recette 2 · VSC-15b, livrables d'équipes (migration 0118)

- Branche `feat/vsc-15b-livrables-equipes`, dossier `..\travaux-planner\vsc-15b-code`, tête `a0f8fbc7` (déjà poussée, sans PR). Plan : branche `doc/vsc-15b-livrables-equipes`. Fiches : `docs/sessions/2026-12-16-feat-vsc-15b-livrables-equipes*.md` (lire la `-3` en premier : elle dit ce qui reste).
- À jouer : les deux suites d'intégration de la fiche `-3` (`npm.cmd run test:integration -- --runInBand livrablesProjetsFiliere.test.js livrablesProjetsSuivi.test.js`, depuis `backend`) ; les parcours Playwright ; la grille RI § 9 ; un dépôt de **fichier de 20 Mio** en **profil de réseau lent** (Slow 3G des outils du navigateur), avec coupure puis reprise ; et la démo (`npm run seed` sur la base jetable seulement, **jamais** sur un serveur en ligne).
- La fiche de session parle d'une **question 2** ouverte : relève-la telle quelle et donne ta proposition, sans trancher.

## Règles

- Avant d'écrire une heure, lire l'horloge du poste (`date +%H:%M`).
- Aucune donnée réelle : noms fictifs, aucun fichier de l'école (ils restent hors du dépôt), aucun secret.
- **Ne jamais toucher au serveur en ligne** (`iplanner.fr`, `debian@51.81.84.192`), ni à n8n. Les recettes tournent sur le poste.
- Ne filme pas et ne capture pas la frappe d'un mot de passe.

## Rendre

Pour chaque recette, un rapport : ce qui a été joué (commande et résultat chiffré), les défauts trouvés (gravité, étapes, fichier et ligne), la grille RI § 9 remplie, et un verdict : **prête pour la PR**, **prête avec réserves** ou **à reprendre**. Commits sur `test/recettes-18-dec`. À la fin, donner au chef dans la conversation le résumé des deux verdicts et la fiche de session avec son prompt de reprise (AGENTS.md, points 9 à 12).

## Verdicts du coordinateur (18 déc., 18 h 10)

- **Rapports rendus** : `abd74f21` sur `test/recettes-18-dec`. Mission terminée.
- **DOC-03 lot B** : à corriger avant la PR (D-1, D-3, D-4, D-5), renvoyé à Codex à 18 h 09 ; D-2 passe au correctif global RI-18 (décision du chef).
- **VSC-15b** : à reprendre (parcours et démo sur base neuve, D-5, question 2 tranchée par le chef, écran du 503) ; consigne en attente chez Codex. D-3 accepté pour le pilote (chef).

## Suite (18 déc., 22 h 52)

- **DOC-03 lot B** : corrections de Codex relues, **prête pour la PR** (`c6f90c87`, `882f6cff`).
- **RI-18 global** : `fix/uix-champs-44-tactile` (agent de Cursor), **prête pour la PR** ; mesurer `/documents` et une fiche de projet en recette.
- **VSC-15b** : consigne de reprise toujours en attente chez Codex (`boites\codex\entree\en-attente\2026-12-18-1809-vsc-15b-reprise.md`).
