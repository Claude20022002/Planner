# Session du 18 décembre 2026 · VSC-15b · `feat/vsc-15b-livrables-equipes`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VSC, pilote du supérieur |
| Dossier de travail | `..\travaux-planner\vsc-15b-code` |
| Dernier commit | `a0f8fbc7` |

## Objectif et plan

Reprendre D-1, D-2, D-3 et D-5 de la recette du 18 décembre et traiter la question 2 de la fiche précédente. Le [plan VSC-15b](../conception/vie-scolaire/vsc-15b-livrables-equipes.md) a été visé par le chef le 14 décembre. Le chef a validé le message d’attente de publication et accepté le verrou d’un dépôt lourd par processus pour le pilote le 18 décembre. Le passage à l’écriture en flux relève d’une fonction suivante. La correction globale des champs tactiles suit son propre chantier.

## Fait

- Le parcours crée ses comptes avec des mots de passe de test générés, fait choisir le nouveau mot de passe sur le site et vérifie le retour `desactive` de l’API au nettoyage.
- La démo fait changer le mot de passe provisoire aux trois comptes de l’équipe via l’API, forme l’équipe et dépose un PDF fictif. Une relance conserve l’équipe et le rendu. La console affiche le lien direct de la fiche et les comptes fictifs de l’équipe.
- L’aide du champ de remise conserve la couleur principale du texte quand le champ est figé. Lorsqu’un dépôt reçoit un 503, l’étudiant peut réessayer avec le fichier sélectionné.
- Le serveur fournit `motif_attestation_papier` à l’encadrant d’un projet en brouillon. Le site affiche l’explication en français, anglais et arabe. Le test d’intégration vérifie également le refus d’attester sur le brouillon.

## Vérifié

- Chromium avec réponses API simulées sur le site Planner. Axe `color-contrast` à **0 violation** dans la fenêtre de configuration à 1 280, 640 et 390 px en français. L’aide de l’encadrant disparaît à la publication. Le 503 donne une alerte et « Réessayer » renvoie les mêmes octets, puis le site affiche le rendu confirmé.
- Démo avec API et SQL simulés. Deux passages produisent trois changements de mot de passe, une équipe et un dépôt PDF. Les mots de passe respectent la politique locale du serveur.
- Site, **13/13** tests unitaires des projets. Suite complète, **347/348**. Le test de navigation Bibliothèque échoue lorsque esbuild tente de lire un répertoire parent avec accès refusé. La relance avec accès élargi a été rejetée par le mécanisme d’approbation. ESLint ciblé, syntaxe JavaScript, collecte du parcours et `git diff --check` réussis.
- Les deux suites d’intégration (**5 tests**) échouent à la préparation de MySQL sur `127.0.0.1:3307`. Le parcours Chromium (**1 test collecté**) échoue au lancement du serveur pour la même raison. La démo complète échoue à la connexion MySQL sur `127.0.0.1:3311`. L’accès au moteur Docker est refusé au bac à sable et le mécanisme d’approbation a rejeté la relance.

## État laissé

- VSC-15b, étape 3, reprise prête à relire dans le dossier de travail. `git add` ne peut pas créer `index.lock` dans le dépôt principal. La consigne du coordinateur du 18 décembre à 23 h 37 lui réserve le commit dans ce cas. Les changements et la fiche restent non indexés.
- Aucune décision de produit en attente pour la reprise. Le coordinateur doit encore confirmer la recette sur base neuve et compléter la grille RI § 9 avant publication. Le chef vérifiera aussi les limites de taille et de délai du proxy de production avant la mise en service.

## Commandes pour rejouer la recette

Avec un MySQL 8.4 jetable local sur 3371, créer une base vide `vsc15b_reprise_integration_test`. Les lanceurs du parcours et de la démo créent leurs propres bases. Les commandes suivantes partent du dossier `vsc-15b-code`.

```powershell
$env:DB_HOST = '127.0.0.1'
$env:DB_PORT = '3371'
$env:DB_NAME = 'vsc15b_reprise_integration_test'
npm.cmd --prefix backend run test:integration -- --runInBand --runTestsByPath tests/integration/livrablesProjetsFiliere.test.js tests/integration/livrablesProjetsSuivi.test.js

$env:PARCOURS_DB = 'vsc15b_reprise_parcours_test'
$env:PARCOURS_PORT_API = '5072'
$env:PARCOURS_PORT_SITE = '5177'
$env:PARCOURS_SOLVEUR_URL = 'http://127.0.0.1:9'
npm.cmd --prefix frontend run test:parcours -- --project=chromium tests/parcours/livrablesProjets.spec.cjs

$env:DEMO_DB_PORT = '3371'
$env:DEMO_DB = 'vsc15b_reprise_demo'
npm.cmd --prefix frontend run demo
```

La démo complète utilise l’image locale `hestim-solver:parcours`. Après le lancement, ouvrir le lien « Projet d’équipe », vérifier l’équipe et `Carte-sonore.pdf` avec le compte responsable, puis vérifier la même fiche après relance sur la même base.

## Commande pour le chef de projet

Après le commit et la recette du coordinateur, publier la branche depuis `vsc-15b-code` et ouvrir sa PR vers `main` sur GitHub.

```powershell
git push -u origin feat/vsc-15b-livrables-equipes
```

## Prompt de reprise

```text
Reprends la recette VSC-15b sur feat/vsc-15b-livrables-equipes dans
..\travaux-planner\vsc-15b-code. Lis AGENTS.md, la conception VSC-15b et
docs/sessions/2026-12-18-feat-vsc-15b-livrables-equipes-4.md.
Relis le diff local et exécute les commandes de la fiche sur MySQL 8.4 jetable.
Vérifie le brouillon côté encadrant, l’aide du champ figé, la reprise du dépôt
après un 503, et la démo d’équipe sur base neuve puis à la relance.
Complète la grille RI § 9. Si la recette tient, commite la reprise et la fiche
avec les chemins des fichiers. Le chef publie la branche et ouvre la PR.
```
