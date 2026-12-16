# Session du 16 décembre 2026 · VSC-15b · `feat/vsc-15b-livrables-equipes`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VSC, pilote du supérieur |
| Dossier de travail | `..\travaux-planner\vsc-15b-code` |
| Dernier commit | `716f8def`, livraison initiale de l’étape 3 par le coordinateur |

## Objectif et plan

Appliquer les trois retours de relecture de l’étape 3 du [plan VSC-15b visé par le chef](../conception/vie-scolaire/vsc-15b-livrables-equipes.md). Reprendre l’envoi XHR des devoirs, afficher les noms dans le périmètre du suivi privé prévu par la question 5 et rendre la capacité d’attestation dépendante de la publication.

## Fait

- L’envoi XHR transporte les octets du fichier ou le lien JSON. Il conserve le jeton CSRF, la précondition et la lecture de l’`ETag`, suit la progression en pour cent et s’arrête sur le signal. Seul un `401` renouvelable déclenche une relance. `api.js` passe de 967 à 961 lignes physiques.
- Le suivi privé vérifie le droit de l’encadrant actif assigné ou du responsable de filière habilité avant de lire les noms. Une requête par page sélectionne prénom et nom pour les auteurs des rendus individuels et les attestants des remises papier. Les comptes anonymisés renvoient `null`. L’administration reçoit les totaux du suivi agrégé.
- La fiche fournit `attester_papier: false` pour un brouillon, y compris à l’encadrant qui ne reçoit pas l’état du projet. Le suivi affiche les noms dans les trois langues et utilise cette capacité pour la commande papier. Le contrat API et le test d’intégration couvrent ces changements.

## Vérifié

- Site, `npm.cmd run test:unit -- --test-concurrency=2` depuis `frontend` donne 347 réussites sur 348. Esbuild ne peut pas lire le répertoire parent dans `navigationBibliotheque.test.js` (`Access is denied`). L’exécution hors bac à sable a été rejetée par le mécanisme d’approbation.
- Cinq essais XHR avec réseau simulé réussis. Ils couvrent le corps JSON, les en-têtes, le reçu et la progression, le fichier brut, la relance unique sur un `401` renouvelable, le `401` définitif, l’arrêt et les réponses incertaines.
- ESLint donne 0 erreur et 16 avertissements historiques sur le site, 0 erreur et 16 avertissements historiques sur le serveur. `node --check` sur le test d’intégration et `git diff --check` réussissent.
- Le coordinateur joue MySQL et Playwright. Le test étendu vérifie la capacité sur brouillon et après publication, les noms dans le suivi de l’encadrant et du responsable, et le refus du détail pour le compte de gestion qui reçoit les totaux.

## État laissé

Les corrections sont présentes dans le dossier de travail sur `716f8def`. Le bac à sable refuse la création de `.git/worktrees/vsc-15b-code/index.lock` dans le dépôt principal. Le mécanisme d’approbation a rejeté la relance de `git add` hors bac à sable. Les corrections et cette fiche restent à commiter localement. Aucune question de produit en attente.

## Reste à faire

1. Le coordinateur relance les unitaires hors bac à sable, joue l’intégration MySQL, les parcours Playwright et la grille RI § 9, puis commite les corrections et cette fiche. La recette inclut le débit lent, le fichier de 20 Mio, le clavier, le contraste et le RTL.
2. Le chef publie la branche après la recette. La version C reprend le contrat après fusion.

## Commande pour le chef de projet

Depuis le dépôt principal, après le commit local et la recette, pousser la branche puis ouvrir ou mettre à jour sa PR vers `main` sur GitHub.

```powershell
git -C "..\travaux-planner\vsc-15b-code" push -u origin feat/vsc-15b-livrables-equipes
```

## Prompt de reprise

```text
Reprends VSC-15b étape 3 dans ..\travaux-planner\vsc-15b-code, branche
feat/vsc-15b-livrables-equipes. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, docs/conception/vie-scolaire/vsc-15b-livrables-equipes.md
et docs/sessions/2026-12-16-feat-vsc-15b-livrables-equipes-2.md.
Les corrections sont dans le dossier de travail sur 716f8def. Relance les unitaires
hors bac à sable, joue l’intégration livrablesProjetsFiliere et le parcours
livrablesProjets.spec.cjs. Vérifie les noms du suivi privé, les totaux de l’administration,
le brouillon et le dépôt interrompu. Complète la recette et la grille RI § 9.
Commite les fichiers explicites et la fiche. Le chef publie la branche.
```
