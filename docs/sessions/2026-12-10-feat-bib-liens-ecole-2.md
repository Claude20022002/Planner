# Session du 2026-12-10 · S3 · `feat/bib-liens-ecole`

| | |
|---|---|
| Fait par | Codex |
| Dossier | `..\travaux-planner\bib-liens-ecole` |
| Visa du chef | `ef2aac97` |
| Contrat | `ff14d43c` |
| Fonction | `c28791bf` |

## Livré

Le [plan validé](../conception/bibliotheque/bib-liens-ecole.md) est appliqué sur le serveur et le site. La migration 0114 ajoute les liens de Bibliothèque. Les routes vérifient leur école, l'activation et le droit `bibliotheque.liens.ecrire` pour la gestion. La consultation filtre le public avant pagination. L'administration peut publier, modifier, retirer et réactiver un lien. Le site ajoute les pages de consultation et de gestion, avec affichage du domaine, textes FR/EN/AR et adresses visibles à l'impression.

Le contrat mobile est dans [l'API de la Bibliothèque](../api/bibliotheque.md#liens-de-lécole-s3). L'affichage dans l'application et la recette sur le téléphone suivent dans M3.

## Vérifié

- `npm test -- --maxWorkers=2` donne 83 suites et 1 130 tests verts. Le lint serveur et web donne 0 erreur.
- La compilation web réussit. Les six ressources directement référencées à l'ouverture (HTML compris) pèsent 387 523 octets gzip. Le module des liens se charge à l'ouverture de la page et pèse 2,66 ko gzip.
- Les tests web donnent 285 réussites sur 286. Le test du sélecteur arabe échoue avec la valeur d'`origin/main` antérieure à S3.
- Sur MySQL 8.4.13 avec volume de test en mémoire, les 2 suites d'intégration réussissent (8 tests), dont les droits ADM-01, le filtrage, le refus inter-écoles, l'interrupteur et la migration 0114. Le premier conteneur dépassait le délai de préparation des bases.
- `git diff --cached --check` est vert. `origin/main` a été fusionnée avant le code, puis mise à jour avant le commit de la fonction.

## État et reprise

Serveur et administration web codés localement. M3 peut consommer la route de lecture après revue et fusion du lot.

~~~powershell
git -C "..\travaux-planner\bib-liens-ecole" push -u origin feat/bib-liens-ecole
gh pr create --base main --head feat/bib-liens-ecole --title "S3 : liens de l’école dans la Bibliothèque" --fill
~~~

~~~text
Reprends S3 sur feat/bib-liens-ecole dans ..\travaux-planner\bib-liens-ecole.
Lis AGENTS.md, le plan visé, le contrat API et cette fiche. Relis la migration
0114, le droit ADM-01, le cas à deux écoles et la navigation web. Après fusion,
transmets GET /api/bibliotheque/liens au lot M3 pour le parcours sur téléphone.
Complète la fiche et commite en local. Le chef pousse.
~~~
