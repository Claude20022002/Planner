# Fiche de session : coordination de jour du 24 décembre (VS Code, avec Codex)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `travaux-planner\coordination-2026-12-14-soir` |
| Agent | Claude (Opus 5.5), coordinateur de VS Code |
| Début et fin | 24 déc., 9 h 26 ; 13 h 40 (fiche écrite à 12 h 25 après un résumé, complétée à 13 h 40) |

## Fait

**Questions et décisions**
- Les 20 questions posées au chef à 9 h 35 : les 12 du bilan de la nuit, la délégation de `--admin` et le cahier des charges. Il a suivi toutes les propositions ; la ligne « Chef, 24 déc., 9 h 35 » de `decisions.md` les reprend.
- Deux coordinateurs, un par IDE, depuis 10 h 15. La boîte `boites\co-coordination\` a été créée, avec `repartition.md`, `fusions.md`, le verrou de fusion et `questions-chef.md`. Les décisions transmises par la coordination Cursor de 10 h 04 à 10 h 20 sont reportées dans `decisions.md`.

**Fusions et mises à jour des PR**
- Fusions avec `--admin`, dans la limite de la délégation : #601 (10 h 09), #608 (11 h 09), #637 (12 h 09). Chacune est notée dans `fusions.md`.
- Après le squash de #608, la marche de la pile du studio : E3a (#653) à `1b490200`, E3b (#654) à `3857aaee`.
- Correctifs de CI :
  - #637 : heure figée dans un test qui dépendait de l'heure (87e028e3) ;
  - #625 : découpage pour react-refresh (ff33596b).
- Mises à jour depuis main, en gardant les deux côtés de chaque conflit : #611 (`ec8fb39c`), #625 (`68ff31ee`), #637.

**Relectures et visas**
- Relectures :
  - MOB-16 1a (#650) : à corriger, puis corrigée par l'équipe de nuit, relue bonne et poussée à `b10b123b` ;
  - correctifs d'E3b : bons ;
  - S-2 et S-3 de Codex : bons, et bons aussi côté sécurité (équipe 6) ;
  - correctif de la faille n° 1 : **à corriger**, avec le détail dans `boites\securite\` seulement.
- Plan d'E4 visé à 12 h 18, avec les conditions a et b (#656).

**Codex**
- S-2 et S-3 d'E3a codés par Codex, et commités par moi sur `feat/edt-09-e3a-lots` : `c2d3c24f`, `4302a8da`, `ab6b32ea`. **Pas encore poussés** : j'attends les tests d'intégration.

**Sécurité**
- Les 15 alertes CodeQL de #615 sont fermées comme faux positifs, avec leur raison (point 5 de la décision du chef).
- Brouillon de l'avis privé de la faille n° 1 ouvert (identifiant dans les boîtes).

**Cahier des charges, version 1.3**
- PR #655, en brouillon.
- 8 captures : 3 du site et 5 du studio.
- Parties 4, 6, 7, 8, 9, 11, 12 et 13, annexe E, glossaire et révisions.
- **Écart** : les captures du téléphone ne sont pas prises. Le disque était plein, puis l'émulateur ralentissait tout le poste.

## Vérifié

- `verifier.mjs` (cahier) : 18 fichiers contrôlés, aucun écart.
- `verifier-neutre` avant chaque poussée, et recherche à la main des adresses IP et des noms d'hôte. Sur le plan d'E4, l'outil a planté à cause de l'extraction partielle : la recherche à la main est propre.
- Site : 483 tests unitaires sur 483 après la fusion de main dans #625. Mobile, #650 : 178 suites et 1 362 tests, verts (équipe de nuit).
- Aucun co-auteur dans les commits propres des branches poussées.

## Questions en attente (chef)

Dans `boites\co-coordination\questions-chef.md` :
- Q1 et Q2 d'E4 ;
- #615 et #616, qui portent la migration 0128 ;
- les correctifs de sécurité, dont la fusion revient au chef.

## Reste à faire, dans l'ordre

Fait depuis la première version de cette fiche :
- fusions de #625 (12 h 30), #650 (13 h 01), #611 (13 h 33) et #653 (13 h 34) ;
- E3b poussée à `4f970080`, après la marche ;
- #657 (CodeQL) et #658 (nettoyage des textes) ouvertes : leur fusion revient au chef.

1. **#654 (E3b)** : deux tests de `studio-e2.spec.cjs` sont rouges. À 1 280 px, la semaine s'affiche en liste au lieu de la grille. Le correctif est chez l'équipe du studio ; il faut le relire, le pousser, puis fusionner #654 quand elle est verte.
2. **#658** : suivre la CI. Si une suite du studio, du quiz, de l'IA, des devoirs ou de l'identité échoue, l'équipe 6 la relance seule. La fusion revient au chef ; la suite est dans la boîte de la sécurité.
3. **#656** (plan d'E4) : fusionnable dès qu'elle est verte, c'est un document visé. Le pas 0 d'E4 démarre dans une nouvelle session, avec le prompt de la fiche `2026-12-24-doc-edt-09-e4-plan-travail.md`.
4. **#615, #616 (migration 0128), #657, #658, #642 et #621** : au chef.
5. Captures du téléphone pour la version 1.3.1 du cahier, quand le poste est calme : `app-debug.apk` est dans `C:\pb\mobile\android\app\build\outputs\apk\debug\`, et Metro tourne sur un port libre, avec `adb reverse` vers 8081.
6. Ménage proposé au chef : `C:\cz` et les intermédiaires de `C:\pb\mobile\android\app\build` (environ 2,3 Go). Il faut aussi retirer les dossiers jetables `pile-e3b` et `captures-cdc`, en retirant d'abord leurs jonctions.

## Prompt de reprise

```text
Tu es le coordinateur de VS Code de Planner (skills coordination, relecture-branche ; fin-de-session à la clôture).
Il y a deux coordinateurs : toi (VS Code, avec Codex) et celui de Cursor ; vous échangez par
travaux-planner\boites\co-coordination\ (README, repartition.md, fusions.md, verrou-fusion.txt, questions-chef.md).
Branche doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, la fin de docs/plan/decisions.md (depuis « Chef, 24 déc., 9 h 35 »), docs/plan/suivi.md
et docs/sessions/2026-12-24-doc-coordination-2026-12-14-soir-3.md (§ « Reste à faire »).
Écris au chef en français ; lis l'heure (date +%H:%M) avant chaque heure écrite, messages compris.
Relève les boîtes à chaque tour : co-coordination\cursor-vers-vscode, codex\sortie, coordinateur\entree, claude-2\sortie, securite.
--admin délégué, borné : PR relue et verte, une à la fois, notée dans fusions.md et decisions.md ;
jamais pour la sécurité (faille n° 1, #642), une migration (#615, #616) ni #621.
Après chaque squash S d'une pile : merge S^, vérifier l'arbre, merge -s ours S, merge origin/main, comparer le diff avant de pousser.
Tests lourds sous travaux-planner\verrou-tests.txt ; intégration un fichier à la fois, DB_PORT=3313 ; cache Jest à soi.
Jamais de push sur main ni de --force ; pas de co-auteur ; ne pousse jamais sauvegarde/qua-19-serveur-avant-neutralisation.
QUA-19 : aucun détail d'une faille ouverte hors de boites\securite\. Serveur : seulement ce que le chef autorise.
```
