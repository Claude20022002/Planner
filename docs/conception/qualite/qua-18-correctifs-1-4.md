<!-- Rôle : plan court de la version 1.4.1 du cahier des charges, qui corrige les 31 erreurs relevées dans le PDF publié de la 1.4. -->

# QUA-18 : version 1.4.1 du cahier des charges (plan court)

| Champ | Valeur |
|---|---|
| Fonction | QUA-18, cahier des charges |
| Branche | `doc/qua-18-correctifs-1-4`, depuis `main` à `9af441bb` |
| Dossier | `..\travaux-planner\qua-18-correctifs-1-4` |
| Source | la liste `docs/cahier-des-charges/relecture-1.4.md` (`cc7d3910`) : 31 erreurs, dont 1 bloquante, 12 majeures et 18 mineures |
| Visa | décision du chef du 25 déc., vers 11 h 10, transmise par la coordination Cursor : tout corriger dans une version 1.4.1 |

## Décisions du chef (25 déc., vers 11 h 10)

1. Les 31 points sont corrigés : la bloquante, les 12 majeures et les 18 mineures.
2. Le tableau 11.1 dit « un service voisin ». Le nom du logiciel est remplacé par « un service voisin » partout dans `docs/cahier-des-charges/`, et nulle part ailleurs (consigne corrigée par la coordination, 25 déc.). Les autres fichiers qui le portent, dont la configuration de production, et le nom de domaine de `DEPLOIEMENT.md` relèvent d'une fonction à part, soumise au chef.
3. Les faits se corrigent d'après `main` à `9af441bb` : migrations, application mobile de l'enseignant, § 9.6.
4. Le PDF ne se génère qu'au feu vert de la coordination, car le poste manque de mémoire. Ensuite, le nouveau PDF est relu page par page contre la liste, et la version 1.4.1 est publiée après la fusion.
5. Aucun `git push` de la session.

## Fichiers écrits

- Les parties du cahier (`00` à `14`, `A-annexes.md`) et le gabarit `gabarit/cdc.latex`.
- `etat-modules.mjs` et `routes-api.mjs` : légende des deux tableaux produits et préfixe lu dans `backend/app.js` (R13, F5). Les tableaux `etat-modules.md` et `routes-api.md` sont produits à nouveau.
- `relecture-1.4.md` : chaque point est coché, avec le commit qui le corrige.
- Ce plan et la fiche de session.

## Contrôles

`verifier.mjs` et `verifier-neutre.mjs` passent après chaque commit. Le nouveau PDF est relu page par page. Chaque point de la liste est coché seulement s'il est vu corrigé dans le PDF.
