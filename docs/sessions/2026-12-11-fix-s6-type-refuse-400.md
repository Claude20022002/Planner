# Session du 2026-12-11 · S6 · `fix/s6-type-refuse-400`

| | |
|---|---|
| Fait par | Codex |
| Chantier | S6 · contrôle des dépôts |
| Dossier de travail | `..\travaux-planner\s6-type-refuse-400` |
| Base | `5331dd22` (`origin/main`) |

## Plan court

Le coordinateur donne le feu vert le 11 décembre à 12 h 05, selon la décision du chef dans le visa de VSC-03a (lots 2 et 3, question 1). `statutTypeRefuse` distingue actuellement les types présents dans `SIGNATURES` des types inconnus. Supprimer cette distinction dans les trois appels et répondre 400 pour tout type de fichier refusé. Garder les plafonds 413, les listes de formats et les contrôles de contenu. La liste de statuts du gestionnaire JSON de COU-04 ne concerne aucun dépôt de fichier.

Vérifier la réponse 400 et le message des formats admis pour `text/plain` sur le dépôt d’un justificatif et d’une pièce jointe d’annonce. Aligner les autres attentes de dépôts et le contrat Bibliothèque. Exécuter les suites unitaires et d’intégration backend et le contrôle de neutralité.
