# Session du 18 décembre 2026 · DOC-03 avenant 1 · lot B

| | |
|---|---|
| Fait par | Codex |
| Module | DOC |
| Dossier | `..\travaux-planner\doc-03-lot-b` |
| Branche | `feat/doc-03-avenant-1-site` |
| Dernier commit | `23a61b30` |

## Objectif et plan

Appliquer les corrections D-1, D-3, D-4 et D-5 demandées par le coordinateur le 18 décembre à 18 h 09, après la recette `abd74f21` de `test/recettes-18-dec`. Le plan de l’avenant 1 reste la référence pour le contrat HTTP.

## Fait

- D-1. Le dépôt PDF affiche après une seconde la progression des octets transmis, une attente annoncée et le bouton « Arrêter ». L’arrêt coupe la requête côté navigateur, garde le fichier sélectionné et redonne le focus à « Délivrer ». Le dépôt conserve le corps PDF brut, le jeton CSRF et le renouvellement de session en cas d’expiration.
- D-3. La zone défilante du détail est nommée par le titre de la demande et reçoit le focus par Tab.
- D-4. Échap ferme le détail, les formulaires et la confirmation quand aucune soumission n’est en cours.
- D-5. Un retrait confirmé ramène à « Mes demandes », où le titre de liste reçoit le focus et une région `role="status"` annonce le retrait.

## Vérifié

- Build Vite réussi en 1 min 43 s. Poids gzip hors bibliothèques partagées et PDF, en octets. Portail Documents 1 209, file de la scolarité 3 358, Mes demandes 3 784.
- ESLint du site. 0 erreur et 16 avertissements existants.
- Tests unitaires. 350 réussites sur 351, dont les 4 tests du transport PDF. L’échec de `navigationBibliotheque.test.js` reproduit le refus de lecture d’esbuild dans ce bac à sable. La demande d’exécution hors bac à sable a échoué. En retirant le relevé de progression dans une copie de test, le test correspondant échoue et les trois autres passent.
- Playwright Chromium sur le build et l’API simulée. Les dix scénarios passent, dont l’arrêt et le nouvel essai d’un dépôt avec réponse retardée, Échap dans chaque fenêtre du lot avant soumission, le défilement au clavier à 640 × 400 et l’annonce avec focus après retrait.
- Les trois scénarios ajoutés échouent sur le build de départ `23a61b30`. Le dépôt reste sans barre et les deux formulaires de création restent ouverts après Échap.
- Vérification des fichiers suivis par `node scripts/verifier-sensible.mjs`. 4 746 fichiers contrôlés. Le contrôle de l’index des nouveaux fichiers reste à exécuter avant le commit.

## État laissé et suite

Les quatre corrections et cette fiche sont présentes dans le dossier du lot. Git refuse de créer `index.lock` et la demande d’exécution hors bac à sable a échoué. Le rapport de boîte donne les commandes de commit au coordinateur. D-2 (RI-18) relève du correctif global décidé par le chef. La recette du serveur du 18 décembre reste la référence pour les parcours avec l’API réelle. Le fichier d’état du module est hors du périmètre d’écriture de cette reprise.

## Publication par le chef

Après les commits locaux et la relecture, depuis le dossier du lot.

```powershell
git push -u origin feat/doc-03-avenant-1-site
```

Ouvrir ensuite la PR vers `main` sur GitHub avec la grille d’interface de la recette et les résultats de la reprise.

## Prompt de reprise

```text
Reprends DOC-03 avenant 1, lot B, dans ..\travaux-planner\doc-03-lot-b, sur
feat/doc-03-avenant-1-site. Lis AGENTS.md, cette fiche, la recette abd74f21
et le rapport de la boîte de sortie Codex. D-1, D-3, D-4 et D-5 sont corrigés
et vérifiés avec l’API simulée. Vérifie les commits locaux, rejoue la suite
unitaire hors du bac à sable qui bloque esbuild, puis transmets la grille
RI et les résultats au chef. D-2 est suivi dans le correctif global RI-18.
La publication appartient au chef.
```
