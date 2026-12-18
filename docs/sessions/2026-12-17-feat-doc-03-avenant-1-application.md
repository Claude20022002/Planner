# Session du 2026-12-17 · DOC-03 avenant 1, lot C · `feat/doc-03-avenant-1-application`

| | |
|---|---|
| Fait par | Codex |
| Chantier | DOC · avenant hors chantier sur consigne du chef |
| Dossier de travail | `..\travaux-planner\doc-03-lot-c` |
| Dernier commit | `ee867d8d` · base de la mission, fusion de `main` et de la version C à `262dd3a4` |

## Objectif et plan

Adapter les trois écrans étudiants de la version C au catalogue, à la délivrance et au suivi du lot A (#530). Le plan visé par le chef se lit avec `git show doc/doc-03-avenant-1:docs/conception/documents/doc-03-avenant-1-catalogue-delivrance.md` (§ 3, § 5, § 7 ter et § 8). Le [contrat livré](../api/documents.md) définit les champs et les routes.

## Fait dans le dossier

- **Mes documents** affiche les titres du catalogue et les libellés libres. Les demandes liées à un modèle gardent leur titre. La dernière liste reste lisible en cas de coupure.
- **Nouvelle demande** propose les six entrées du catalogue partagé et « Autre document ». Pour « Autre », la saisie non vide est limitée à 200 caractères, gardée après un refus et envoyée comme `libelle`. Chaque entrée envoie son `code_catalogue`, y compris le bulletin. L'usage demeure facultatif.
- **Suivi** garde la frise en cache. Un PDF déposé affiche son nom, son poids et la phrase visée avant le bouton. Le guichet affiche la phrase visée et la date de mise à disposition. Le motif `frais` donne le texte prévu dans le bloc d'action, puis dans la frise une fois la demande débloquée.
- **Télécharger** utilise `GET /demandes-documents/:id/fichier` avec la session, `Range` et `If-Range`, via le moteur commun de `fichiers.js` et `reprise.js`. La copie est rangée dans le cache d'aperçu du compte et de l'école, puis ouverte par la route `/apercu`. Les boutons de demande, d'envoi et de téléchargement sont désactivés hors ligne avec leur raison.
- Le composant commun `PiedAction` accepte la raison du blocage pour le bouton fixé en bas de la liste. La frise et les alertes reposent sur le contrat du lot A. Les deux phrases de reprise du § 3 sont déjà produites par le serveur pour le fil d'alertes. La phrase de vérification publique appartient au lot B.

## Vérifié

- `npx --no-install jest --runInBand` · 151 suites sur 151, 1 156 tests sur 1 156 en 132,7 s. Base `ee867d8d` · 150 suites et 1 147 tests réussis. Les dix nouveaux tests échouent avec les six fichiers source remis à leur version de départ, et les 17 autres tests de ces deux suites réussissent. Le test de la lecture des modèles a été retiré avec ce parcours.
- ESLint sur `mobile/src`, périmètre de la CI · 326 fichiers, zéro erreur, trois avertissements avec `caseSensitive: false` pour `import/no-unresolved`. Le passage standard s'arrête sur `EPERM` quand le résolveur liste le parent du dépôt sous Windows. La demande d'exécution hors bac à sable a échoué (`approval request failed`). Un contrôle séparé confirme la casse exacte des 41 imports relatifs des fichiers source modifiés.
- Les six fichiers source modifiés ont zéro erreur et zéro avertissement avec la même option ESLint. `tsc --noEmit` affiche l'aide du compilateur, car l'application JavaScript ne fournit pas de `tsconfig.json`. `git diff --check` est passé. Le contrôle des données sensibles a vérifié 4 783 fichiers suivis et cinq exceptions historiques, puis ses règles ont été appliquées aux deux nouveaux fichiers. Le contrôle de l'index revient à la personne qui commitera les nouveaux fichiers.
- La grille d'interface § 9 est partiellement vérifiée par relecture et tests de rendu. Restent la recette avec lecteur d'écran et clavier, l'affichage à 320 px avec texte à 200 %, l'essai en droite à gauche, la progression sur réseau lent et les mesures EP-3 sur appareil.

## État et relais

- DOC-03 avenant 1, lot C → implémentation locale à commiter et à relire, en attente de la recette sur appareil. Questions de produit en attente · aucune.
- `git add` a échoué avec `Permission denied` sur `index.lock` du worktree, situé dans le `.git` du dépôt principal. La demande d'escalade a échoué (`approval request failed`). Aucun nouveau commit. Le coordinateur a la main pour commiter, selon sa mission du 17 déc. à 23 h 39.
- À la racine du dossier `doc-03-lot-c`, le coordinateur peut reprendre l'indexation par fichiers explicites, puis appliquer les contrôles du dépôt.

```powershell
git add -- 'mobile/__tests__/demandes-catalogue.test.js' 'mobile/__tests__/demandes.test.js' 'mobile/__tests__/formulaires-erreurs.test.js' 'mobile/__tests__/lecture-reessayer.test.js' 'mobile/__tests__/repriseTelechargement.test.js' 'mobile/aides-test/ecrans.js' 'mobile/src/app/demandes/[id].jsx' 'mobile/src/app/documents/demander.jsx' 'mobile/src/app/documents/index.jsx' 'mobile/src/documents/demandes.js' 'mobile/src/documents/demandesApi.js' 'mobile/src/ui/PiedAction.jsx'
node scripts/verifier-sensible.mjs --indexe
git diff --cached --check
git commit -m "DOC-03 : catalogue et délivrance dans l’application"
git add -- 'docs/sessions/2026-12-17-feat-doc-03-avenant-1-application.md'
node scripts/verifier-sensible.mjs --indexe
git commit -m "DOC-03 : fiche de session du lot C"
```

## Commandes pour le chef de projet

Après le commit et la relecture du coordinateur, la PR cible la branche de la version C dont part le lot. Renseigner la grille d'interface dans la description.

```powershell
git -C '..\travaux-planner\doc-03-lot-c' push -u origin feat/doc-03-avenant-1-application
gh pr create --base feat/mob-ab-c --head feat/doc-03-avenant-1-application --title 'DOC-03 · Catalogue et délivrance dans l’application' --fill
```

## Prompt de reprise

```text
Tu reprends DOC-03 avenant 1, lot C, sur feat/doc-03-avenant-1-application
dans ..\travaux-planner\doc-03-lot-c. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, docs/api/documents.md et cette fiche. Le plan visé est
docs/conception/documents/doc-03-avenant-1-catalogue-delivrance.md sur doc/doc-03-avenant-1.
Le catalogue, Autre, la remise PDF ou guichet et le hors-ligne sont implémentés.
Retrouve les commandes du coordinateur dans cette fiche pour commiter le travail.
Relis les écrans et complète la recette sur appareil et la grille RI § 9 pour la PR.
Périmètre de la mission : mobile/ et cette fiche. Préserve la jonction node_modules.
Respecte le contrat du lot A et le plan visé. Le coordinateur tient suivi.md.
Le chef est seul habilité à publier la branche et à ouvrir la PR.
```
