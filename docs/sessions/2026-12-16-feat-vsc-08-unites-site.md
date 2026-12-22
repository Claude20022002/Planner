# Session du 2026-12-16 · VSC-08 · `feat/vsc-08-unites-site`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VSC · Vie scolaire |
| Dossier de travail | `..\travaux-planner\vsc-08-unites-site` |
| Dernier commit de code | `629b53c1` |

## Objectif et plan

Livrer le site et le relevé privé de l’[avenant 2 validé par le chef](../conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md), § 4.1, 4.3, 4.4 et étape 3 du § 9. Le lot part du serveur relu `fe5a6348`.

## Fait

- `61a7a8be` ajoute le relevé privé version 2 avec modules, matières, moyennes et crédits des modules, dans l’impression et dans l’archive scellée. Le test vérifie le sceau, le refus d’un contenu modifié et la liste blanche publique.
- `629b53c1` ajoute les paramètres des types avec les cinq propositions, la composition par modules au clavier, les dates d’épreuve, les alertes du jury et les deux vues de Mes notes. Les filtres Année et Semestre s’appliquent aux deux vues et restent sélectionnés au retour du détail.
- Le commit qui contient cette fiche adapte la recette Playwright et actualise le [module VSC](../plan/modules/VSC-vie-scolaire.md). Le scénario couvre le catalogue, le passage d’une ancienne maquette au format par modules, la publication, le rattrapage sans date, le relevé, la vérification anonyme et la lecture pendant une correction.
- Les sélecteurs natifs et la validation HTML suivent les guides locaux Modern Web Guidance. Le choix du filtre courant suit l’avenant 1. Les codes proposés sont `controle_continu`, `examen_ecrit`, `tp`, `oral` et `projet`.

## Vérifié

| Vérification | Résultat |
|---|---|
| Unitaires serveur | 104 suites, 1 322 tests réussis. Dernière version du relevé vérifiée aussi avec les 12 tests ciblés du rendu, de l’archive et du sceau. |
| Unitaires site | 12/12 sur les évaluations. Sur toute la suite, 345/346. Le test de navigation Bibliothèque échoue au chargement esbuild avec « Cannot read directory » et « Access is denied ». La demande d’exécution hors bac à sable a été rejetée. |
| Build et contrôles statiques | Build Vite réussi en 1 min 43 s, ESLint ciblé réussi, charte à jour et `git diff --check` propre. |
| Poids gzip du build | Fichiers de route seuls en octets, paramètres 1 776, maquette 5 731, jury 2 318, Mes notes 1 791. Entrée principale 193 561 octets. Le chargement complet et les temps navigateur restent à mesurer. |
| Playwright | Un parcours Chromium chargé par `--list`. Syntaxe du scénario et des données vérifiée. Exécution MySQL confiée au coordinateur. |

## Grille interface § 9

| Point | État pour la relecture de la PR |
|---|---|
| 1 · Action principale | Une action d’enregistrement par formulaire ajouté. |
| 2 · Clavier et focus | Champs et boutons natifs. Réordonnancement et enregistrement au clavier dans le parcours écrit. Focus visible à vérifier en situation. |
| 3 · axe-core | Appels ajoutés au parcours pour le catalogue, la maquette, le jury et les deux vues de notes. Résultats à relever. |
| 4 · Noms et couleur | Noms visibles ou accessibles sur les actions. États des types et seuils écrits. |
| 5 · Taille des cibles | Les nouvelles actions principales visent 44 px. Contrôle tactile à faire dans le navigateur. |
| 6 · Glisser | Réordonnancement par boutons utilisables au clavier. |
| 7 · Annulation | Annulation en cours d’édition du catalogue et de la maquette enregistrée. Confirmation de publication reprise du flux existant. |
| 8 · États | Lecture annulable et relançable, texte selon le filtre, proposition éditable pour le catalogue vide. |
| 9 · Refus | Saisie conservée après un refus. Le parcours simule une interruption de la saisie des notes. |
| 10 · Textes | Français, anglais et nouvelles traductions arabes. Relecture arabophone à faire. |
| 11 · Attente | Indicateur et commande d’arrêt des lectures lentes via la lecture existante. Essai réseau lent à faire. |
| 12 · Zoom et mobile | Contrôle Playwright à 200 % écrit. Recette à faire à 320 px et en émulation tactile. |
| 13 · RTL | Propriétés logiques pour la mise en page ajoutée. Rendu RTL à vérifier. |
| 14 · Poids et temps | Tailles du build ci-dessus. Temps et transfert complet à relever dans la PR. |

## Questions et reprise

Aucune question de produit en attente pour ce lot. VSC-08 avenant 2, étape site implémentée et commitée, recette à faire. Le mobile suit après fusion du serveur et du site.

1. Dans `frontend`, le coordinateur lance `npm run test:parcours -- --project=chromium evaluations.spec.cjs` avec le banc MySQL et le solveur du projet. Il complète la grille et transmet les résultats au chef.
2. Le chef publie la branche après la recette. Tant que le lot serveur est en relecture séparée, utiliser sa branche comme base. Après sa fusion, utiliser `main`.

```powershell
git push -u origin feat/vsc-08-unites-site
gh pr create --base feat/vsc-08-unites-serveur --head feat/vsc-08-unites-site --title "VSC-08 · Modules, épreuves et relevé privé sur le site" --fill
```

## Prompt de reprise

```text
Tu reprends la recette de VSC-08, avenant 2, étape site, sur feat/vsc-08-unites-site dans ..\travaux-planner\vsc-08-unites-site.
Lis AGENTS.md, le plan docs/conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md et cette fiche.
Le site et le relevé sont commités. Lance le parcours evaluations.spec.cjs avec MySQL, relève axe-core, clavier, zoom, RTL et les mesures de chargement.
Le test de navigation Bibliothèque a rencontré un refus d’accès esbuild dans le bac à sable. Relance les unitaires site depuis l’environnement de recette.
Transmets au chef le verdict et les commandes de PR. Le coordinateur reporte l’état dans suivi.md.
```
