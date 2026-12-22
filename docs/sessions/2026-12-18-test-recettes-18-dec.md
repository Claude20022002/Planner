# Session du 2026-12-18 · Recettes DOC-03 lot B et VSC-15b · `test/recettes-18-dec`

| | |
|---|---|
| Fait par | session Claude d'appoint (Sonnet 5.5), sous le coordinateur |
| Chantier | DOC et VSC (recette seulement, aucun code produit) |
| Dossier de travail | `..\travaux-planner\recettes-18-dec` |
| Dernier commit | voir `git log -1` (commit de cette fiche) |

## Objectif de la session

Recetter sur ce poste, sans rien corriger, `feat/doc-03-avenant-1-site` (tête `23a61b30`) puis `feat/vsc-15b-livrables-equipes` (tête `a0f8fbc7`) : MySQL et MinIO jetables, Playwright contre le vrai serveur local, grille RI § 9, 20 Mio en réseau lent pour VSC-15b. Fiche de mission : `docs/plan/missions/recettes-18-dec.md`.

## Plan

Fiche de mission ci-dessus. Écriture limitée à cette branche : les deux rapports, leurs captures, cette fiche.

## Fait

- Deux rapports : `docs/recette/2026-12-18-doc-03-lot-b.md` et `docs/recette/2026-12-18-vsc-15b.md`, captures dans `docs/recette/2026-12-18/` (données fictives, aucune frappe de mot de passe).
- Exception de la mission (commit des tests et de la fiche `-3` de VSC-15b) : sans objet, le commit `bd7210ef` les contient déjà. Rien commité sur les branches recettées.

## Vérifié

- **DOC-03 lot B : prête avec réserves.** Intégration 4/4 (+ 2 suites, 7 tests), unitaires 347/347, spec de Codex 7/7, parcours réel de 31 étapes (2 courses de mon script, rejouées et passées). Défauts D-1 à D-5, tous d'interface (dont RI-18 [B], champs de 39 px).
- **VSC-15b : à reprendre (reprise courte).** Intégration 5/5 puis 15/15 ; `projetsFiliere.spec.cjs` passe ; `livrablesProjets.spec.cjs` **échoue** (mot de passe de 11 caractères refusé, `must_change_password`, nettoyage en 409) ; la démo fictive s'arrête au projet d'équipe (403 « Changement de mot de passe requis »). 20 Mio à 512 kbit/s : 401 s, empreinte identique, reprise 206, coupure propre. Verrou global de dépôt : 503 pour tout autre étudiant pendant un envoi lent. Fusion avec `origin/main` sans conflit.
- Non joué : vrai lecteur d'écran, poids de page, chaîne de production, seuil de 280 kbit/s (calculé), `npm run demo` tel quel (pas d'image solveur).
- Artefact de poste : le serveur de dev de Vite coupe à 300 s ; l'horloge du poste a sauté pendant la session.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Le parcours et la démo de VSC-15b cassés bloquent-ils la PR, ou partent-ils dans une PR suivante ? Ma proposition : les corriger avant la PR (changements de test et de démo seulement). | | au coordinateur |
| 2 | Verrou global de dépôt (un seul corps lourd par processus, 503 pour les autres jusqu'à 600 s) : acceptable pour la prod ? Proposition : borner à 2 ou 3 corps simultanés, ou écrire en flux. | | au coordinateur, puis au chef |
| 3 | Question 2 du 16 déc. (publication exposée à l'encadrant sans droit de gestion) : proposition de dire pourquoi l'attestation papier manque. | | au chef |
| 4 | Les champs de 39 px (RI-18 [B]) : correctif général du site ou par lot ? | | au coordinateur |
| 5 | La chaîne de production tient-elle un dépôt de 20 Mio lent (délais du proxy inverse) ? | | au chef (je n'y touche pas) |

## État laissé

- DOC-03 lot B → recette faite, « prête avec réserves », en attente du verdict du coordinateur.
- VSC-15b → recette faite, « à reprendre » (parcours et démo), migration 0118 à situer entre 0119 et 0122 de `main`.

## Reste à faire, dans l'ordre

1. Le coordinateur relit les deux rapports et tranche les questions ci-dessus.
2. Agents propriétaires : corriger parcours et démo de VSC-15b ; traiter les défauts retenus de DOC-03.
3. Une passe au lecteur d'écran réel et la relecture de l'arabe, par des personnes.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\recettes-18-dec" push -u origin test/recettes-18-dec
gh pr create --base main --head test/recettes-18-dec --title "Recettes du 18 décembre : DOC-03 lot B et VSC-15b" --fill
```

Nettoyage fait : conteneurs MySQL et MinIO, serveurs 5072/5175/5177 et jonction `node_modules` de `doc-03-lot-b` retirés ; les deux dossiers recettés sont propres. Docker Desktop, que j'ai lancé, tourne encore.

## Prompt de reprise

```text
Tu reprends les recettes du 18 décembre (DOC-03 lot B, VSC-15b) sur la branche test/recettes-18-dec,
dans le dossier ..\travaux-planner\recettes-18-dec.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/recette/2026-12-18-doc-03-lot-b.md, docs/recette/2026-12-18-vsc-15b.md et cette fiche.
Fait : les deux recettes et leurs rapports. Reste : selon les réponses du coordinateur,
rejouer les parcours corrigés (VSC-15b) après reprise par l'agent propriétaire.
Questions en attente : voir le tableau ci-dessus.
Règles : tester sans corriger ; jamais toucher au serveur en ligne ni à n8n ; pas de git push ;
suivi.md et decisions.md non modifiés ; fiche de session à jour en fin de session.
```
