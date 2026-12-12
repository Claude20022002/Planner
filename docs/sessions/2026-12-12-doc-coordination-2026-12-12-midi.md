# Session du 2026-12-12 · coordination (midi) · `doc/coordination-2026-12-12-midi`

| | |
|---|---|
| Fait par | le coordinateur |
| Chantier | coordination (mobile d'abord, MOB-13) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-12-midi` |
| Dernier commit | voir `git log -1` sur la branche |

## Objectif de la session

Fusionner #501 et #502, relire le lot 10 et l'état de la version C, relever les boîtes, donner une tâche à l'ami du chef.

## Fait

- **Fusionnées à CI verte**, en un commit chacune : #501 (`ffa70578`), #502 (`4be59141`).
- **#500 (lot 10) relue : prête**, à intégrer en local dans C.
- **Fusion de C essayée** dans un dossier jetable, retiré depuis : `main`, puis le lot 10. Les étapes de la [mission MOB-12](../plan/missions/mob-12-finir-version-c.md) sont réécrites d'après cet essai.
- **#437 relue : un point reste** (imports d'enseignants et d'étudiants), commentaire posé sur la PR.
- **#391 relue de nouveau** : points du 6 déc. corrigés.
- **Missions** : [EDT-02a puis EDT-03](../plan/missions/edt-02a-edt-03-ami-du-chef.md) (ami du chef), [délai de lecture des dépôts](../plan/missions/bib-07a-delai-lecture.md) (Codex).
- **Boîtes** : deux rapports de Codex rangés, deux messages déposés. Rien de neuf chez Cursor, Alexis ni Whissy.

## Vérifié

- Lot 10 seul : 95 suites, 656/656 ; neutralité propre.
- Essai de fusion : mobile 97 suites, 672/672 (un premier passage, cache vide, avait dépassé des délais) ; serveur, espace de cours et justificatifs : 152 verts, 2 sautés (MinIO) ; `fichierSupport` 8/8.
- ESLint du mobile, sur l'essai : 9 erreurs, dont 6 clés doublées ; elles sont dans la mission.
- **Non vérifié** : aucun dépôt réel de justificatif sur un appareil ; #437 et #391 relues à la lecture, leurs tests sont ceux de la CI.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Tâche de l'ami du chef | #391, puis EDT-03 | tranché, chef, 12 déc. |
| 2 | Document de l'école non publié, ouvert depuis son propre cours | non, 404 | tranché, chef, 12 déc. |
| 3 | Délai de lecture avant d'activer le stockage interne | oui, d'abord | tranché, chef, 12 déc. |
| 4 | Visas d'IAG-02, de l'écran d'EDT-09 et de MOT-13c | après le mobile | au chef |

## État laissé

- MOB-12 → en cours, sans session. VSC-03a → fait, éteint. EDT-02a → PR ouverte. EDT-03 → à faire, attribuée.
- Le lot 2 de la version C est toujours non commité dans `..\travaux-planner\mob-ab-c` : ne rien y nettoyer.

## Reste à faire, dans l'ordre

1. Fusionner la PR de cette branche à CI verte.
2. Version C : relire le commit du lot 2, puis l'intégration (étape 3 de la mission). Ensuite, signal de G6-9 à Codex.
3. Plan du délai de lecture (Codex) : relire, porter au chef.
4. #391, puis EDT-03 : relire.
5. #437 après sa correction : relire, porter au chef (droits).
6. Lots 3 à 9 et 12 de la version C ; recette sur l'émulateur. Le lot 11 (arabe) attend une personne qui parle arabe.
7. Plan d'ADM-03b, au chef. PR de RLufwa (IAG-02, EDT-09) : relire, porter au chef.
8. Dette : le petit composant React de `frontend/src/services/telechargementSupport.js` ; VIT-09e et VIT-32 (Fahd).

## Commandes pour le chef de projet

Aucune : le coordinateur pousse sa branche et ouvre sa PR.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc. : tout le projet). Dépôt : plan_B_projet_PACTE. Réponds en français.

Lis d'abord AGENTS.md, CLAUDE.md, docs/plan/README.md, le haut de docs/plan/suivi.md, la fin de docs/plan/decisions.md et docs/sessions/2026-12-12-doc-coordination-2026-12-12-midi.md. Si ces fichiers ne sont pas encore sur main : git show origin/doc/coordination-2026-12-12-midi:<chemin>. Applique les skills coordination et relecture-branche ; fin-de-session à la clôture. Travaille dans un dossier neuf, branche doc/coordination-<date>, depuis origin/main.

Cap du chef : finir la version C de l'application mobile (étudiant, feat/mob-ab-c, #457), puis la planification avec l'IA (EDT-09, IAG-02). Version B en pause. Whissy continue la version A (#471) : ne rien lui demander.

Qui fait quoi : une session Claude, à ouvrir par le chef, tient la version C (mob-12-finir-version-c) ; Codex écrit le plan du délai de lecture (bib-07a-delai-lecture) et attend le signal de G6-9 ; l'ami du chef finit #391 puis code EDT-03 (edt-02a-edt-03-ami-du-chef) ; RLufwa tient IAG-02 puis EDT-09, conception seule ; Alexis a un point à corriger dans #437 ; ADM-03b attend une session, plan seul ; l'agent de Cursor revient vers le 14 déc.

Commence par l'état des PR, de feat/mob-ab-c et des boîtes, puis suis la liste « Reste à faire » de la fiche, dans l'ordre.

Règles : fusion d'une PR relue et à CI verte, en un seul commit au message propre ; migration, droits, dépendance, serveur ou produit sans visa : au chef. Pas de code hors d'un plan validé ; jamais de --force ; aucune mention de Claude ou d'IA dans les commits et les PR ; tu ne pousses que tes branches doc/coordination-*, jamais main ni les branches des agents. Vérifie les jonctions node_modules avant de retirer un dossier. Lis l'heure réelle juste avant d'écrire une heure.
```
