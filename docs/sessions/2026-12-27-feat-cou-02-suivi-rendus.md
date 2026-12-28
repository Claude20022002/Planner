# Fiche de session · COU-02, suivi des rendus · 27 déc.

| | |
|---|---|
| Fait par | Claude Code (Opus 5.6), coordination Cursor |
| Branche | `feat/cou-02-suivi-rendus`, empilée sur `feat/mob-25-sans-doublon` |
| Plan | § 12 de `docs/conception/espace-de-cours/cou-02-devoirs.md` : lot 1 codé ; lot 2 (règle de retard) **non validé**, questions 20 à 24 |
| État | lot 1 codé ; attend la CI et le retour du chef sur iPhone |

## Fait

- Enseignant : « 3 copies rendues sur 22, dont 1 en retard » dans la liste et la fiche ; par étudiant, le moment de la remise et la durée du retard.
- Étudiant : à rendre, en retard, rendu à temps ou en retard et de combien ; effet d'un remplacement tardif ; « Remplacer ma copie » ; commentaire de l'enseignant, qui ne s'affichait pas au téléphone alors que l'écran du prof l'annonçait.
- Serveur : `retards` dans la liste de l'enseignant.

## Vérifié

- 79 tests du téléphone sur les écrans touchés ; ESLint sur `src` sans erreur ; neutralité.
- Essai, vraie base : liste, fiche et vue de l'étudiant répondent (1 rendu, 0 retard, 30 étudiants visés).
- Test d'intégration du retard complété, joué par la CI seulement. Écrans non vus sur un téléphone. Site inchangé.

## Reste à faire, dans l'ordre

1. Réponses du chef aux questions 20 à 24, puis numéro de migration auprès de la coordination.
2. Lot 2 sur une branche à part.

## Prompt de reprise

```text
Tu reprends COU-02, suivi des rendus, branche feat/cou-02-suivi-rendus, dossier ..\travaux-planner\cou-02-suivi-rendus.
Lis AGENTS.md, le § 12 de docs/conception/espace-de-cours/cou-02-devoirs.md et cette fiche.
Fait : lot 1. Reste : CI, puis le lot 2 (règle de retard) une fois les questions 20 à 24 tranchées par le chef.
```
