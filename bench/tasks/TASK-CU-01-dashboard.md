# TASK-CU-01 — Tableau de bord statique

| | |
|---|---|
| Objectif | Montrer les résultats du banc dans une page autonome, hors ligne, déposable telle quelle sur le site |
| Agent | agent de Cursor (dans l'éditeur) |
| Branche, dossier | `etude/mot-14-tableau`, `..\travaux-planner\mot-14-tableau` (déjà créés depuis R0) |
| Contrat | [BENCHMARK_CONTRACT.md](../BENCHMARK_CONTRACT.md) v1.0, § 4 à § 8 ; [summary.v1](../schemas/summary.v1.json) |
| Dépend de | R0 seulement : données factices conformes au schéma |
| Fichiers permis | `dashboard/**`, `docs/sessions/<fiche>` |
| Fichiers interdits | tout le reste. **Ne pas copier dans `vitrine/`** : la mise en ligne est une décision du chef, plus tard |

## Ce qu'il faut construire

1. `dashboard/index.html`, `app.js` (en modules courts), `style.css` : HTML et JS autonomes, chemins relatifs, **aucun appel réseau vers un
   tiers** (pas de CDN, pas de police distante : EP-13), sans étape de construction. Graphiques en SVG ou canvas écrits à la main.
2. La page doit s'ouvrir par double clic (`file://`, où `fetch` est bloqué) **et** par un serveur : les données arrivent par
   `dashboard/data/summary.js` (`window.__SUMMARY__ = ...`), produit depuis `results/summary.json` par `dashboard/outils/empaqueter.mjs`.
3. `dashboard/outils/donnees-factices.mjs` : 10 000 runs fictifs conformes au schéma, `synthetic: true`, graine fixe. Le bandeau
   **« Données fictives »** s'affiche tant que `synthetic` est vrai.
4. Six vues : (1) temps vs taille, log-log, avec l'ajustement `t = a·n^b` et l'IC de b ; (2) qualité vs temps (courbes *anytime*) ;
   (3) évolution du gap, avec les bandes d'interprétation ; (4) mémoire ; (5) comparaison des solveurs : profils de performance et tableau ;
   (6) taux de réussite. Filtres scénario, tension, solveur, fils, profil. Une valeur `null` s'affiche « — », jamais 0.
5. Carte de score /100 avec ses critères, leur IC et le nombre d'exécutions, et l'indicateur de **porte** : `NON FIABLE` prend le pas sur la
   note, de façon visible (texte et icône, pas la couleur seule).
6. Charte : [DESIGN.md](../../DESIGN.md) et `shared/charte/` (jetons recopiés dans `style.css`, avec leur source en commentaire). Clair et
   sombre (`prefers-color-scheme` et bouton), clavier, contraste AA, tableau de secours accessible sous chaque graphique, français puis
   anglais si le temps le permet (les textes dans un seul fichier).

## Acceptation

- Ouverture hors ligne par double clic, sans erreur de console ; moins de 2 s avec 10 000 runs (mesure dans le rapport, machine indiquée).
- `node --test dashboard/tests/` vert : empaquetage, `null`, filtres, aucun `http://` ni `https://` chargé, aucun chiffre de résultat en dur.
- Captures clair et sombre, 1 440 et 390 px, dans `..\boites\ressources\mot-14\` (hors du dépôt).
- Chaque fichier sous 300 lignes (300 par module JS).

## Rapport

Boîte `sortie\` : commits, chiffres, captures, écarts, questions. Ensuite, [CU-02](TASK-CU-02-methodology.md).
