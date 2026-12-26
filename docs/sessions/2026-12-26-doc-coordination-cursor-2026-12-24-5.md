# Fiche de session · Coordination de Cursor · 25 et 26 déc. (5)

| | |
|---|---|
| Branche | `doc/coordination-cursor-2026-12-24` |
| Rôle | coordination des sessions de Cursor (second coordinateur, décision du chef du 24 déc.) |
| Cap | finir toute l'application mobile ([mob-cap-finir-application.md](../plan/missions/mob-cap-finir-application.md)), puis l'essai sur iPhone (Expo), puis un vrai Android |
| Sessions de Cursor | **toutes fermées** le 26 déc. à 14 h |

## Fait

**Fusions** (squash, `--admin`, tête fixée, sans co-auteur, à la demande du chef ; lignes dans `boites\co-coordination\fusions.md`) :

| PR | Objet | Commit sur main |
|---|---|---|
| #671 | ADM-01 lot d, navigation par application | `4f47032c` |
| #692 | MOB-16 lot 6 et MOB-23 lot 5 (L5), quiz et formulaires | `81e82eb7` |
| #693 | MOB-16 lots 3 et 4 (L2), supports et questions | `22f323c5` |
| #691 | MOB-16 lot 5a (L4), devoirs de l'enseignant | `a613c75a` (26 déc.) |

**Conflits résolus par la coordination** (tous sur `mobile/src/i18n.js`, plus `app/classes/[classe].jsx` pour #691) : union des deux côtés. #693 `c66a6c8d` ; #691 `6b423406` puis `a4f8737f` (main renommait `partie` en `vue` et ajoutait Questions : Devoirs reste derrière `DEVOIRS_FICHIER_ACTIFS`, après le Fil, avant Questions).

**Poussé et relu** :
- #691 : correctif `70771a11` (l'échéance passe par `jourEtHeure` de `quand.js` ; `quand.test.js` était rouge).
- #694 (L1, MOB-23 lot 2, Mon service), en brouillon : `24d92186`, puis la fusion de main `187832d4`. Écart accepté : `i18n.js` et `rubriquesEnseignant.js` en plus de ce que le plan autorisait (la tuile seule).
- `fix/mob-20-n1-nom-du-champ` : plan court visé à 13 h 10 (`3c926137`, visa `6c972b20`, fiche `50090226`), sans code.
- #697 (QUA-18, cahier des charges 1.4.1) : `beadd325`. Les lignes « Co-Authored-By » de 11 commits ont été retirées avant le push (même arbre) ; les SHA cités dans la relecture sont remis à jour.
- Mission L3 confiée à une session Claude de Cursor (`f10127a1`), retirée de la boîte de l'agent de Cursor.

**PDF 1.4.1** : généré deux fois (13 h 14, puis 15 h 23 depuis `bef2dd4a`, devenu `4f24eb58`) ; `verifier.mjs` sans écart ; relu en entier par la session de relecture : bon pour la PR.

**Relu et accepté, en local chez L4** (`..\travaux-planner\mob-16-5-devoirs-projets`, branche `feat/mob-16-5-devoirs-projets`, non poussés) : `219b7744` (5b), `4a5486ff` (correctif de la copie), `619276ee` (projets), `bc8cf917` (source « projet-rendu » de l'aperçu), `5e4596ab` (test des noms effacés), `0ee8c6af` (fiche).

**Poste** : six conteneurs Docker arrêtés avec l'accord du chef (jetables et `planner_essai_iphone`) ; `planner_mobabc_mysql` et son MinIO gardés (base de démo des recettes, 4 migrations appliquées par L1 : 0125, 0126, 0128, 0129).

## Vérifié

- Tests ciblés après chaque résolution (`--runInBand`) : #693, 11 suites, 98 tests ; #691 (1re), 10 suites, 67 tests ; #691 (2e), 21 suites, 164 tests dont 1 échec de `classes-fil` sous charge, vert seul (13 sur 13).
- CI vertes avant chaque fusion (15 vérifications, dont 2 sautées normalement).
- `verifier-neutre` avant chaque push.
- **Non fait** : aucune recette à l'émulateur (mémoire : 0,02 à 0,6 Go libres le 25 ; Metro s'arrête faute de mémoire).

## Écarts

- Fusions hors des fenêtres de 13 h et 20 h : demandes expresses du chef.
- N1 placé en tête de la file du verrou : choix de la coordination (Jest seul, recettes bloquées), pas sur la foi de l'accord rapporté par la session.

## Questions en attente

1. **Le chef** : le fichier `verrou-tests.txt` est figé depuis le 25 à 15 h 43 (« coordination-vscode TIENT ») avec 11 lignes d'attente, alors qu'aucune session ne tourne. Le vider ?
2. **Le chef** (de la fiche de L4) : commenter un livrable de projet depuis le téléphone ; aucune route du serveur ne le permet. Proposition : non dans ce lot ; à ouvrir côté serveur plus tard.
3. **Le chef** : `planner_mobabc` à arrêter aussi après les recettes ?

## Reste à faire, dans l'ordre

1. **L4** : branche neuve `feat/mob-16-5b-copies-projets` depuis main (`a613c75a`), reprise des 6 commits par cherry-pick (conflits attendus : `i18n.js`, garder les deux ; `PartieDevoirs.jsx`, garder main), sept suites de règles, PR.
2. **L3** : session Claude à ouvrir (Opus), plan court au visa de la coordination de Cursor, puis code. Mission : `docs/plan/missions/mob-23-l3-stages-encadres.md` (`f10127a1`).
3. **N1** : session à ouvrir, code selon le plan visé ; puis PR.
4. **Recettes à l'émulateur**, une à la fois, avec le verrou et ~1,5 Go libres : L1 (#694, puis sortie du brouillon et fusion), L2 (`doc/mob-16-3-4-fiche`, `94f98715`, local, une seule PR après la recette), L5 (`doc/mob-16-6-recette`), L4, MOB-20 (C1 à C4, N1).
5. **#579** : preuve du chiffrement sur l'émulateur, puis fusion (avec VS Code).
6. **T8** : code après le lot T6 du site (#689 est le plan).
7. **#697** : fusion par la coordination (documents seuls), puis publication de la 1.4.1 par le chef.
8. **MOB-19** : profil iOS de développement (Codex) ; nouvelles à demander.
9. `MOB-application.md` remis à jour en un seul commit à la fin.

Pièges du poste relevés le 25 : port 8095 dans une plage réservée par Windows (prendre 8195) ; `node_modules` complets dans `mob-03-image-lancement-court` ; enlever la jonction avant `git worktree remove` ; `gh` hors du PATH.

## Prompt de reprise

```text
Tu es la session « Coordination Cursor pour Planner » : tu coordonnes les sessions Claude ouvertes dans Cursor. Le chef est le compte GitHub Claude20022002.
Lis d'abord AGENTS.md, CLAUDE.md, docs/plan/README.md, docs/plan/suivi.md,
puis, sur la branche origin/doc/coordination-cursor-2026-12-24 (dossier ..\travaux-planner\coordination-cursor-2026-12-24) :
docs/sessions/2026-12-26-doc-coordination-cursor-2026-12-24-5.md (cette fiche : état, reste à faire, questions),
docs/plan/missions/mob-cap-finir-application.md (feuille de route du mobile) et les missions mob-*.md.
Lis aussi ..\travaux-planner\boites\co-coordination\ (README, fusions.md, cursor-vers-vscode, questions-chef.md) et ..\travaux-planner\verrou-tests.txt.
Ton cap : finir toute l'application mobile, puis l'essai sur iPhone (Expo), puis un vrai Android.
Ta première tâche : donner au chef, prêts à coller, les prompts des sessions qui restent, une par chantier :
L4 (reprise de 5b et des projets sur une branche neuve), L3 (stages encadrés, plan court puis code), N1 (MOB-20, code du plan visé),
la recette de chaque lot (L1, L2, L5, L4, MOB-20) et la preuve de #579. Puis suivre ces sessions (ListAgents, SendMessage), relire, pousser, fusionner.
Droits délégués par le chef : pousser et fusionner les PR de Cursor avec --admin, si la PR est relue et verte ; jamais une PR de sécurité, une migration ni #621.
Fenêtres de fusion à 13 h et 20 h, sauf demande expresse du chef ; une mise en production par jour au plus.
suivi.md et decisions.md restent à la coordination de VS Code : lui envoyer les lignes par un fichier dans boites\co-coordination\cursor-vers-vscode\ (AAAA-MM-JJ-HHMM-sujet.md, heure lue juste avant).
gh est hors du PATH : & "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe".
CI : lire status, pas conclusion ; une lecture vide vaut « inconnu ». Mémoire du poste basse : une tâche lourde à la fois ; n'arrête jamais un processus que tu n'as pas lancé.
Règles : pas de code hors d'un plan validé ; relire avant de pousser ; verifier-neutre avant chaque push ; pas de co-auteur ; ni nom d'école ni adresse de serveur dans le dépôt ;
verrou de tests : celui qui rend supprime sa seule ligne ; écrire en français ; git add <fichiers>, jamais git add . ; jamais de --force ni de push sur main.
Questions en attente au chef : le verrou de tests figé depuis le 25 à 15 h 43 ; commenter un livrable de projet (pas de route) ; arrêter planner_mobabc après les recettes.
```
