# Fiche de session : coordination du 23 décembre (fin d'après-midi, 5e fiche)

| | |
|---|---|
| Date | 2026-12-23, de 15 h 20 à 21 h 08 |
| Rôle | coordinateur (skills coordination, relecture-branche, equipe) |
| Branche | `doc/coordination-2026-12-14-soir` (PR #557), dossier `travaux-planner\coordination-2026-12-14-soir` |
| Fiche précédente | [2026-12-23-doc-coordination-2026-12-14-soir-4.md](2026-12-23-doc-coordination-2026-12-14-soir-4.md) |

## Fait

- **Banc de l'enseignant** (Codex, `fix/edt-09-banc-enseignant`) : relevé SQL fait sur MySQL avant le code (V1). Code relu, 5 fichiers commités, recette ajoutée à la fiche. **PR #640**.
- **CI des trois correctifs surveillée** : chaque rouge restant était annoncé, et une autre des trois PR le corrigeait. Le chef a fusionné **#639** (QUA-20, `f8fcf2cb`), **#638** (parcours de la publication, `373c8c5a`) et **#640** (banc, `c152aa18`).
- **Ménage** : les dossiers `qua20-avant`, `test-qua-20-reset-base`, `edt-09-parcours-publication` et `edt-09-banc-enseignant` sont retirés, après avoir enlevé leurs jonctions `node_modules`. La cible de la jonction, `mob-presentation\backend\node_modules`, est intacte.

## Vérifié

- **#640 sur MySQL** (base du banc, 18 000 séances) : 6 requêtes avant, 5 après, même réponse (29 412 octets). Les 48 routes passent `--verifier`. Le SQL des plages ouvertes est valide. Intégration : 4 sur 4 ; unitaires du studio : 24 sur 24.
- **CI des PR, avant la fusion** :
  - #639 : les 3 lots d'intégration verts ; rouges restants, le banc et `publication.spec.cjs:31` ;
  - #638 : « Parcours de démonstration » vert ; rouge restant, le banc ;
  - #640 : « Test Backend » vert ; rouge restant, `publication.spec.cjs:31`.
- **CI de `main` après les trois fusions** (`c152aa18`, run 51430329993) : **tout est vert**, à 21 h 07. Les 12 tâches de « CI HESTIM Planner » passent, dont Test Backend, Parcours de démonstration et la publication des images. CodeQL est vert aussi. `main` n'était plus verte depuis les fusions de 11 h 53.

## Questions en attente (chef)

- Seuils des lots 3 et 5 de QUA-19 (chiffres dans la fiche précédente) ; SMTP de chaque installation avant le paquet du lot 1b.
- Calibrage de P3 : **lancé par le chef le 23 déc. vers 21 h 12** ; en lire le rapport. Lancement de M0 (CX-34, #607).
- #635 : **essai Android fait** (chef, 21 h 12) ; mise à jour depuis main (`5a69bbb0`), à proposer à la fusion quand la CI est verte, puis publier l'avis privé.
- Réglages de GitHub : motifs génériques du scan de secrets ; plus tard, « Secrets (gitleaks) » et « CodeQL » requis.

## Reste à faire, dans l'ordre

1. `main` est verte : mettre à jour depuis `main` les PR ouvertes, une à la fois, et relancer leur CI. D'abord celles qui sont prêtes : #634 (écran d'E9), #635 (après l'essai Android), #601, #605, #606, #602 (B1 à B3 de MOB-21), #624. Ensuite, proposer au chef l'ordre de fusion, avec les conflits attendus.
2. Après la fusion de #624 : mettre #625 à jour depuis `main` et la pointer sur `main`. De même pour #616 après #615.
3. QUA-19 :
   - recettes MySQL des lots du serveur (`habilitations/imports.test.js`, `generation.test.js`) ;
   - pousser `fix/qua-19-durcissement-serveur` (33 commits en local) et ouvrir sa PR, au titre neutre ;
   - soumettre au chef les seuils des lots 3 et 5 ;
   - lot A (moi) et lot D (CI, GitHub, commandes du serveur en lecture seule pour le chef) ;
   - échéance de l'avis privé : 30 décembre.
4. Conteneurs jetables : `planner_jetable_7a` (3313) est gardé pour les recettes de QUA-19. Vérifier puis retirer `planner_jetable_mob22c` (3307) et `planner_jetable_edt09e2` (3382).

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, equipe ; fin-de-session à la clôture).
Branche doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (dernier « État au 23 décembre »),
la fin de docs/plan/decisions.md (23 déc.) et la fiche
docs/sessions/2026-12-23-doc-coordination-2026-12-14-soir-5.md, puis relève les boîtes
(travaux-planner\boites\codex, cursor et claude-2 : sortie\ et entree\).
Écris au chef en français. Lis l'heure (date +%H:%M) avant de l'écrire.
Lance envoyer.ps1 avec pwsh, -Etat avant chaque envoi, un envoi par appel, en arrière-plan.
Codex n'a ni git, ni réseau, ni MySQL : tu commites pour lui, fichier par fichier, et tu fais ses mesures.
Tests d'intégration : un fichier à la fois, --testTimeout=400000, base jetable (DB_PORT=3313,
conteneur planner_jetable_7a), jamais en même temps qu'une autre suite lourde, ni pendant qu'un agent
lance Jest.
Avant de retirer un dossier de travail, retire ses jonctions node_modules (cmd /c rmdir).
Tu peux pousser tes branches et les branches relues des agents ; jamais de push sur main, jamais
de --force, aucune fusion (elles restent au chef) ; pas de co-auteur ni de ligne d'attribution.
QUA-19 : aucun détail d'une faille ouverte dans un commit, un titre de PR, une issue, decisions.md
ou une fiche (« faille n° k, gravité haute, avis privé » suffit) ; relevés seulement dans les boîtes.
Aucun code avant un plan validé.
D'abord : main est verte depuis c152aa18 (QUA-20, parcours et banc fusionnés, 23 déc., 21 h 07).
Mets à jour depuis main les PR ouvertes une à une et relance leur CI (#634, #601, #605, #606, #602,
#624, puis les autres), puis propose au chef l'ordre de fusion. Ensuite QUA-19 : recettes MySQL et
PR des lots du serveur, seuils des lots 3 et 5, #635 à fusionner (essai Android fait) puis avis privé à publier,
lecture du calibrage de P3, lots A et D.
```
