# Fiche de session : coordination du 23 décembre (après-midi, 4e fiche)

| | |
|---|---|
| Date | 2026-12-23, de 11 h 50 à 15 h 20 |
| Rôle | coordinateur (skills coordination, relecture-branche, equipe) |
| Branche | `doc/coordination-2026-12-14-soir` (PR #557), dossier `travaux-planner\coordination-2026-12-14-soir` |
| Fiche précédente | [2026-12-23-doc-coordination-2026-12-14-soir-3.md](2026-12-23-doc-coordination-2026-12-14-soir-3.md) |

## Fait

- **Plans validés** : QUA-20 (Codex, `3ff04471`, V1 à V5) ; écran d'E9 (Cursor, `02ff5605`, V1 à V3) ; parcours de la publication (Cursor, `0aa23ad6`, V1 à V3) ; budget SQL de la route de l'enseignant (Codex, `b5827eba` et `83e0f63e`, V1 à V3). Plans visés par le chef : correctif mobile de QUA-19 (13 h 52, propositions 6 à 12) et correctifs du serveur de QUA-19 (13 h 57, décisions 1 à 6, précisions V1 à V5 au § 6, `10babfb2`).
- **MOT-14 P3** : CX-36 relu et prêt, précision 10 visée ; ma poussée du visa sur la branche de P3 (`04133f1d`), hors de mon périmètre, a été annulée par `aae2d7eb`.
- **CodeQL** : l'alerte de #608 a été rejetée comme faux positif sur décision du chef (le limiteur global est monté avant la route). L'alerte de #606 a été corrigée par Cursor (`6cf2077b`).
- **QUA-19, lots B et C** : relevés reçus (Codex, Cursor) et gardés dans les boîtes. **Failles n° 1 et 2, gravité haute, avis privé** créé. Les décisions du chef de 13 h 43 sont inscrites dans `decisions.md`.
- **Correctif mobile** (Cursor) : relu, 5 tests de régression rouges puis verts, 29 tests liés relancés. Avant la première poussée, l'historique de la branche a été refait depuis `1bdc83d6`, un fichier par commit, avec le même contenu final ; la copie locale `sauvegarde/qua-19-garde-mobile-brut` n'est pas poussée. **PR #635**.
- **Correctifs du serveur** (Codex) : lots 1a, 1b, 2 et 4 relus. Correction R1 (diagnostic des erreurs 500 dans le journal) faite par Codex, puis 33 commits en local sur `fix/qua-19-durcissement-serveur`, **non poussés**.
- **CI rouge de main** : trois causes trouvées (la troisième signalée par la session MOB-21, réponse déposée dans `boites\claude-2\`).
  - **QUA-20** : les 23 fichiers de Codex commités (`7b8ac1c2` à `2a083bce`), main fusionnée (`7793ad1e`), fiche et module (`bb6c875d`, `c33c7ea0`), **PR #639**.
  - **Parcours** : code de Cursor relu, **PR #638**.
  - **Banc des requêtes** : relevé SQL fait sur MySQL (V1), code confié à Codex.
- **#612 fermée** avec l'accord du chef. **#634** (écran d'E9) ouverte. #624 et #601 mises à jour depuis main.

## Vérifié

- **QUA-20** (MySQL 8.4.13 jetable, port 3313, un fichier à la fois) :
  - garde 6 sur 6 ; preuve rouge qui mord ;
  - médiane d'une remise à zéro : 40,5 s avant, 11,3 s après ;
  - 22 lancements d'intégration verts avant la fusion de main ;
  - après la fusion : `preparation` 9 sur 9, `lecturesEnseignantPublication` 3 sur 3, garde 6 sur 6 en 443 s.
  - Une relance de la garde faite pendant une autre suite Jest a échoué sur un cas, après 1 294 s. Son message n'a pas été gardé ; relancée seule, la garde passe.
- **Banc** : sur la base de banc (18 000 séances), la route `/api/emplois-du-temps/enseignant/15` fait 6 requêtes en 31 ms de SQL, avec 43 séances candidates.
- **Non lancé** : les parcours Playwright de #638 (la CI les lance), l'essai Android de #635, les recettes MySQL des lots du serveur (`habilitations/imports`, `generation`).

## Écarts

- Le visa de P3 avait été poussé sur la branche de P3 : il a été annulé, et le verdict est consigné dans `decisions.md`.
- Des heures fausses écrites dans `decisions.md` et dans un plan ont été corrigées par de nouveaux commits.

## Questions en attente

- **Chef** : les seuils des lots 3 (quota de lecture ; mesures de Codex : 2 444 requêtes par minute en moyenne pour un quiz de 40 élèves derrière une adresse, 6,2 pour une séance ordinaire) et 5 (plafonds du solveur ; le plus grand problème fictif pèse 1 371 204 octets, les réponses des moteurs restent à mesurer). Le SMTP de chaque installation est à régler avant le paquet qui contiendra le lot 1b.
- **Chef** : l'essai Android de #635 ; le calibrage de P3 sur le serveur ; le lancement de M0 (CX-34, #607).
- **Chef, réglages de GitHub** : activer les motifs génériques du scan de secrets ; plus tard, rendre « Secrets (gitleaks) » et « CodeQL » requis.

## Reste à faire, dans l'ordre

1. **Banc** (Codex, en cours depuis 15 h 20) : relire, commiter fichier par fichier, relancer le banc `--verifier` et les tests de l'emploi du temps sur MySQL (base jetable 3313, un fichier à la fois), pousser `fix/edt-09-banc-enseignant`, ouvrir la PR.
2. Suivre la CI de #639 et #638 ; proposer au chef l'ordre de fusion #639, #638, puis le banc ; ensuite relancer la CI des autres PR.
3. QUA-19 : faire faire l'essai Android de #635 ; donner au chef les chiffres des lots 3 et 5 ; recettes MySQL des lots du serveur ; pousser `fix/qua-19-durcissement-serveur` avec le code relu (règle V1) ; lot A (moi) et lot D (CI, GitHub, commandes du serveur en lecture seule pour le chef).
4. Après la fusion de #624 : mettre #625 à jour depuis main et la pointer sur main ; de même pour #616 après #615.
5. Ménage, une fois les recettes finies : le dossier `qua20-avant` (retirer d'abord la jonction de `node_modules`), les jonctions de `edt-09-banc-enseignant` et `qua-19-garde-mobile`, et les conteneurs jetables (`planner_jetable_7a` sur 3313, `planner_jetable_mob22c` sur 3307, `planner_jetable_edt09e2` sur 3382 : vérifier avant).

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, equipe ; fin-de-session à la clôture).
Branche doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (État au 23 décembre, 15 h 20),
la fin de docs/plan/decisions.md (23 déc.) et la fiche
docs/sessions/2026-12-23-doc-coordination-2026-12-14-soir-4.md, puis relève les boîtes
(travaux-planner\boites\codex et cursor, sortie\ et entree\).
Écris au chef en français. Lis l'heure (date +%H:%M) avant de l'écrire.
Lance envoyer.ps1 avec pwsh, -Etat avant chaque envoi, un envoi par appel, en arrière-plan.
Codex n'a ni git, ni réseau, ni MySQL : tu commites pour lui, fichier par fichier, et tu fais ses mesures.
Tests d'intégration : un fichier à la fois, --testTimeout=400000, base jetable (DB_PORT=3313,
conteneur planner_jetable_7a), jamais en même temps qu'une autre suite lourde, ni pendant qu'un agent
lance Jest.
Tu peux pousser tes branches et les branches relues des agents ; jamais de push sur main, jamais
de --force, aucune fusion (elles restent au chef) ; pas de co-auteur ni de ligne d'attribution.
QUA-19 : aucun détail d'une faille ouverte dans un commit, un titre de PR, une issue, decisions.md
ou une fiche (« faille n° k, gravité haute, avis privé » suffit) ; relevés seulement dans les boîtes.
Aucun code avant un plan validé.
D'abord : la livraison de Codex sur fix/edt-09-banc-enseignant (relire, commiter, relancer le banc
avec --verifier sur la base de banc, pousser, PR), puis la CI de #639 (QUA-20) et #638 (parcours),
et l'ordre de fusion au chef : #639, #638, banc.
```
