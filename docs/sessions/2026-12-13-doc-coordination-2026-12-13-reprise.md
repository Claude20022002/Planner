# Session du 12 et du 13 décembre 2026 · coordination · `doc/coordination-2026-12-13-reprise`

| | |
|---|---|
| Fait par | session de coordination (mandat élargi du chef du 10 déc.) |
| Chantiers | A (héberger), B (école seule), D (application mobile) ; C en pause, sauf EDT-02a et EDT-03 |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-13-reprise` |
| Dernier commit | voir `git log -1` (commit de cette fiche) |

## Objectif de la session

Suivre la fin de l'après-midi du 12 déc. : relire la version C et les livraisons de Codex, fusionner ce qui est prêt, donner le départ à Alexis, puis passer la main.

## Fait

**Fusionnées à CI verte, en un commit chacune** :

| PR | Contenu | Commit sur `main` |
|---|---|---|
| #509 | missions de l'équipe mobile (Alexis, Whissy, Cursor), plans visés | `f83dd6e2` |
| #510 | BIB-07a : un document de classe refusé répond 404, sans lien signé | `6aff26f3` |
| #391 | EDT-02a : horaires saisonniers, avis en lot avec leur push | `99ca6fec` |
| #512 | MOB-12 : 29 codes pour les refus du serveur lus par le mobile | `c10bb7f4` |
| #511 | BIB-07a : délai de lecture des dépôts natifs (408 après 120 s sans progrès, ou 600 s) | `7479c7c5` |

**Commits faits à la place de Codex** (son bac à sable n'écrit pas dans Git) : plan, code et fiche des codes de refus (`21c34848`, `b69a5299`, `33ede74d`) ; fusions de `main` dans `feat/bib-07a-delai-lecture` pour lever le conflit né de #510 (`2858cbab`, `f559d2fc`, code inchangé).

**Relu et accepté** : version C, lots 7 et 8 (`0fcf74c5`, `48c9d89c`, `834ade86`), reprises (`b4f2495c`), lot 9 (`a455a6ff`), retouches (`d4541d04`), codes branchés (`83bbbc1a`), bouton du téléphone (`05734110`). #391 : les deux points de la relecture du 6 déc. sont corrigés, aucune migration, routes réservées à l'administration.

**Envoyé** : mission des codes de refus à Codex (boîte, puis rapport rangé) ; signal de départ à Alexis (commentaire sur #508) ; consignes et relectures à la session de la version C.

**Fichiers d'état** : `suivi.md` (état du 13 déc., mission EDT mise à jour, ligne BIB-07a retirée, EDT-02 à jour), trois décisions du coordinateur dans `decisions.md`, fiches de mission BIB-07a (close) et MOB-12.

## Vérifié

- Codes de refus : suites d'intégration rejouées sur une base MySQL jetable (port 3311) : **12 suites, 124 tests réussis**, 1 suite et 2 tests sautés faute de MinIO. Un premier passage a échoué en bloc par **ma faute** : nom de base inexistant dans ma commande ; relancé sur la bonne base. Suite unitaire de Codex : 6 sur 6. Aucun des 29 codes n'existait déjà dans le dépôt. Neutralité : rien.
- Version C : les chiffres de tests (845 à `05734110`) sont ceux de la session mobile, **non relancés par moi** ; la CI de #457 est verte à `dd7cf94b`. **Aucun essai sur téléphone.**
- #511 : le conflit portait sur un commentaire de test ; l'arbre de code est identique à `2d8cdeeb`.
- Chaque fusion : CI verte lue avec `gh pr checks`, tête vérifiée (`--match-head-commit`), aucune ligne de co-auteur dans les messages.

## Écarts

- Un dossier de travail créé par erreur dans `mob-ab-c` (chemin relatif) : retiré aussitôt, vide.
- Les tests sautés (MinIO) ne sont pas couverts en local ; la CI les couvre.

## Questions

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Activer la protection de `main` (PR obligatoire, sept contrôles requis, approbation du propriétaire par `CODEOWNERS`, pas de réécriture ni de suppression, passage d'urgence pour le compte du chef) ? | oui | chef |
| 2 | Corriger le proxy (Nginx garde le corps entier et coupe à 60 s) pour les deux POST de dépôt de supports, avant d'activer le chemin natif ? | oui, par Codex, plan court d'abord | chef |
| 3 | Essai de la version C sur un téléphone : envoi lent d'une copie et son arrêt, feuilles fermées au glissé, calendrier avec TalkBack, scan refusé | à faire par le chef | chef |

## État laissé

- **Version C** (#457) : poussée, CI verte, brouillon. Lot 12 après l'essai du chef. La session MOB-12 est arrêtée.
- **Alexis** : départ donné (#508), part de `5e817877` ; ses premières étapes : #437, puis MOB-02 serveur vers `main`.
- **Whissy** : mission sur #507 (MOB-03, MOB-01, retour sur une séance).
- **Ami du chef** : EDT-03 à lancer par le chef.
- **Codex** : libre. **Agent de Cursor** : recette de la version C à son retour.
- **RLufwa** : #504 et #505 à corriger, puis contribution continue.
- Dossiers locaux à garder : `codes-refus` et `bib-07a-*` (branches fusionnées, jonctions `backend\node_modules` vers `mob-ab-c` : vérifier avant de retirer).

## Reste à faire, dans l'ordre

1. Fusionner cette branche de coordination à CI verte.
2. Après la réponse du chef : protection de `main` ; mission du proxy à Codex.
3. Relire ce qu'Alexis, Whissy et l'ami du chef poussent ; relire #504 et #505 corrigées.
4. Après l'essai du chef : lot 12 de la version C, puis sortir #457 du brouillon.
5. Ménage : retirer les dossiers des branches fusionnées (`codes-refus`, `bib-07a-delai-lecture`, `bib-07a-document-refuse`, `edt-02-horaires-saisonniers`) après avoir vérifié leurs jonctions.

## Commandes pour le chef de projet

Aucune : la branche de coordination est poussée par le coordinateur.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc. : tout le projet).
Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, le haut de docs/plan/suivi.md (état du 13 déc.),
les dernières lignes de docs/plan/decisions.md et la fiche docs/sessions/2026-12-13-doc-coordination-2026-12-13-reprise.md.
Applique les skills coordination et relecture-branche ; clôture avec fin-de-session.

Où on en est : le 12 déc. au soir, #509, #510, #391, #512 et #511 sont fusionnées. La version C (#457, dd7cf94b) est poussée,
CI verte, en brouillon : lots 3 à 9 relus et acceptés, codes de refus branchés ; aucun essai sur téléphone ; la session
de la version C est arrêtée, le lot 12 attend l'essai du chef. Alexis a le signal (#508) ; Whissy a sa mission (#507) ;
l'ami du chef passe à EDT-03 ; Codex est libre ; l'agent de Cursor fera la recette de C à son retour ; RLufwa corrige #504 et #505.

Questions au chef, encore sans réponse : (1) activer la protection de main sur Claude20022002/Planner ;
(2) corriger le proxy Nginx pour les deux dépôts de supports avant d'activer le chemin natif ; (3) l'essai de C sur téléphone.

Commence par un tour d'état (gh pr list, boîtes de Codex et de Cursor, sessions ouvertes), puis relis ce qui a été poussé.
Règles : fusion d'une PR relue et à CI verte, en un seul commit au message propre ; migration, droits, dépendance, serveur
ou produit sans visa : au chef. Pas de code hors d'un plan validé ; jamais de --force ; aucune mention de Claude ou d'IA
dans les commits et les PR ; tu ne pousses que tes branches doc/coordination-*, jamais main ni les branches des agents.
Codex n'écrit pas dans Git : tu relis, testes et commites à sa place, sans contourner son bac à sable.
Vérifie les jonctions node_modules avant de retirer un dossier. Lis l'heure réelle (date +%H:%M) avant d'écrire une heure.
CI : gh pr checks <numéro> --json name,bucket --jq '.[] | .bucket+"|"+.name' ; ne rien conclure si l'appel échoue.
Le dépôt est public : rien de réel dedans.
```
