# Fiche de session : coordination du 23 décembre (matin, 3e fiche)

| | |
|---|---|
| Date | 2026-12-23, de 8 h à 11 h 50 |
| Rôle | coordinateur (skills coordination, relecture-branche, equipe) |
| Branche | `doc/coordination-2026-12-14-soir` (PR #557), dossier `travaux-planner\coordination-2026-12-14-soir` |
| Fiche précédente | [2026-12-23-doc-coordination-2026-12-14-soir-2.md](2026-12-23-doc-coordination-2026-12-14-soir-2.md) |

## Fait

- **CI rouge de toutes les PR** : la cause était l'audit du site, corrigé par #614. Le chef a d'abord vu la fusion refusée (règle de la branche), puis a fusionné par `--admin` (`be7ba245`). Neuf PR ont été fermées puis rouvertes ; #601 et #608 une seconde fois, parce que leur commit de fusion était encore calculé sur l'ancien `main`.
- **#607** : faux positif de `verifier-sensible` (numéro de Java pris pour une adresse IP), corrigé sur la branche (`f71cc176`).
- **QUA-19, audit de sécurité**. Le plan a été validé par le chef (`170163fb`), avec l'avenant « bloque_par ». Le **lot 0** est fusionné (#620, `4a27f5cc`) :
  - actions de la CI épinglées par empreinte ;
  - `dependabot.yml` ;
  - CodeQL sur trois langages ;
  - tâche « Secrets (gitleaks) » ;
  - audit du mobile par `audit.mjs`, avec trois exceptions datées, bloquées par la chaîne amont.

  gitleaks a lu tout l'historique (4 793 commits) : 15 constats, tous fictifs.
- **MOB-23 7a, serveur** (Codex) : relu, commité pour lui en neuf commits (`55eaef2c` à `9c7c3cfc`), poussé ; **PR #624**, empilée sur #613.
- **MOB-23 7a, écrans** (Cursor) : posés au-dessus du serveur ; **PR #625**. Corrections relues et prêtes (`878fef55`) : titulaire seul, file sans admin, codes du catalogue partagé.
- **MOB-23 lot 1** (Cursor, #610) : corrections du pilotage relues et prêtes (`96e3e846`), branche poussée.
- **E9** (Codex) : corrections relues et commitées pour lui (`d881491d`, `194275e3`). Les lectures sans date sont bornées à l'année en cours, et la création renvoie `publication`. La branche est mise à jour depuis `main` (`43c0c821`) et poussée ; **PR #626**.
- **Test Backend de main** : il a échoué après #620, quand `resetDatabase` a dépassé 30 s dans `socle` et `importClassQuiz`. Relancé, il est vert.
- **Réponses du chef**, inscrites dans `decisions.md` :
  - R-11 ira dans un lot DOC à part, avant toute donnée réelle ;
  - #621 passe au lot D de QUA-19 ;
  - la lenteur de `resetDatabase` aura un correctif de test, QUA-20, chez Codex.
- **Missions envoyées**, chaque fois le plan court d'abord :
  - QUA-20 à Codex (`test/qua-20-reset-base`, dossier `test-qua-20-reset-base`) ;
  - l'écran de l'issue de la publication à Cursor (`feat/edt-09-e9-publication-ecran`, dossier `edt-09-e9-ecrans`, partie de #626).
- `decisions.md` et `suivi.md` sont mis à jour sur la branche de coordination, et poussés.

## Vérifié

- **Serveur de 7a**, sur MySQL (base jetable, un fichier à la fois, `--testTimeout=400000`) :
  - `documentsDeuxEcoles` 30/30 deux fois. Le premier passage avait tout fait échouer en 212 s, sans cause trouvée, et ne s'est pas reproduit.
  - `documentsEnseignantsMigration` 3/3, `documentsEnseignants` 7/7, `documentsDemandes` 15/15, `demandesCatalogue` 3/3, `desactivation` 12/12.
  - ESLint : 0 erreur, 3 avertissements (des fichiers en dehors du dossier de base).
- **Écrans de 7a** : `reglesEnseignant` 9/9 sur le site, `demandes-enseignant` 8/8 sur le téléphone.
- **Lot 1** : `direct-pilotage` 5/5. Fichiers de 48, 41 et 62 lignes.
- **E9** :
  - suite serveur 1 587/1 587 ;
  - sur MySQL : `lecturesEnseignantPublication` 3/3, `lienVisio` 11/11, `edtEnseignant` 8/8, `accessControl` 25/25 ;
  - `verifier-neutre` et `verifier-sensible` verts.
- **Cru sur parole**, sans rejouer :
  - la suite complète du téléphone (Cursor : 1 237 et 1 260 tests) ;
  - le site, avec `test:unit` complet (405 tests) ;
  - les mutations des tests d'E9 (7 assertions qui échouent sur l'ancien code).
- **Pas fait** : l'essai réel dans un navigateur ou sur un téléphone.

## Écarts

- La pile de 7a compte trois étages (#613, puis #624, puis #625) : le serveur repose sur les plans de #613. La CI ne tourne que pour les PR vers `main`. #624 et #625 n'auront donc leur CI que lorsque la PR du dessous sera fusionnée et que leur base passera à `main`.

## Questions en attente

- Aucune question au chef. Les plans courts de QUA-20 (Codex) et de l'écran d'E9 (Cursor) sont à valider par le coordinateur : ce sont des fonctions S ou M, sans migration.

## Reste à faire, dans l'ordre

1. **Plans courts** : lire les rapports de Codex (QUA-20) et de Cursor (écran d'E9) dans `boites\…\sortie\`. Valider ou corriger chaque plan, le commiter seul pour l'agent, puis lui envoyer « validé ».
   - QUA-20 : les mesures sur MySQL sont pour le coordinateur, car Codex n'a pas MySQL. Le conteneur `planner_jetable_7a` (port 3313) reste en marche pour cela.
2. **Ordre de fusion proposé au chef**, chaque PR seulement si ses contrôles sont verts :
   1. #623, puis #610 ;
   2. #613, puis #624 : la mettre à jour depuis `main` et passer sa base à `main` ;
   3. #625, de la même façon ;
   4. #626 ;
   5. puis la liste de la fiche précédente : #599 et #608, #602, #605, #606, #615 et #616, #611, #612, #604, #617, #557.
3. **Réglages de GitHub, pour le chef** :
   - activer les alertes Dependabot et ses mises à jour de sécurité (désactivées, d'après l'API) ;
   - activer les motifs génériques de la détection des secrets ;
   - ensuite, rendre requis « Secrets (gitleaks) » et les trois « CodeQL (…) ».
4. **QUA-19, audit** :
   - lot A (moi) : authentification, droits, isolation ;
   - lot D : CI et GitHub, dont #621 (lire les notes de version, passer les actions une par une, ne plus proposer de version majeure pour les actions), puis le serveur Debian, avec des commandes en lecture seule soumises au chef ;
   - lots B (Codex : serveur) et C (Cursor : site et mobile).
5. **Suite** : le lot DOC de la purge R-11, à inscrire ; le plan de MOB-19 ; #609 quand elle sort du brouillon ; l'essai Android de #579 ; les travaux d'Alexis.
6. **Conteneurs à retirer** après les recettes : `planner_jetable_7a` (3313), `planner_jetable_mob22c` (3307), `planner_jetable_edt09e2` (3382, à vérifier avant).

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, puis docs/sessions/2026-12-23-doc-coordination-2026-12-14-soir-3.md (« Reste à faire ») et la fin de docs/plan/decisions.md (23 déc., jusqu'à 11 h 47). Écris au chef en français. Lance envoyer.ps1 avec pwsh, -Etat avant chaque envoi, un envoi par appel, en arrière-plan ; Codex n'a ni git, ni réseau, ni MySQL : tu commites pour lui, fichier par fichier, et tu fais ses mesures. Tu peux pousser tes branches et les branches relues des agents ; jamais de push sur main, jamais de --force, aucune fusion (elles restent au chef) ; pas de co-auteur ni de ligne d'attribution. Commandes au chef avec des chemins complets. Lis l'heure (date +%H:%M) avant de l'écrire. Tests d'intégration : un fichier à la fois, --testTimeout=400000, base jetable (DB_PORT=3313, conteneur planner_jetable_7a), jamais en même temps qu'une autre suite lourde. Aucun code avant un plan validé. Commence par les rapports de Codex (plan court de QUA-20, test/qua-20-reset-base) et de Cursor (plan court de l'écran d'E9, feat/edt-09-e9-publication-ecran, empilée sur #626) dans boites\codex\sortie et boites\cursor\sortie : valide ou corrige, commite le plan seul, puis envoie « validé ». Ensuite propose au chef l'ordre de fusion et les réglages de GitHub de la fiche, puis lance l'audit QUA-19 (lot A par toi, lot D avec #621).
```
