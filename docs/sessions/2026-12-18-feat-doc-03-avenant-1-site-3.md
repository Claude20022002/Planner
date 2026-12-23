# Session du 18 décembre 2026 · DOC-03 avenant 1 · lot B

| | |
|---|---|
| Fait par | Codex |
| Module | DOC |
| Dossier | `..\travaux-planner\doc-03-lot-b` |
| Branche | `feat/doc-03-avenant-1-site` |
| Dernier commit | `d48ce7cd` |

## Objectif et plan

Raccorder le choix du semestre sur le POST de délivrance existant. Le contrat a été visé par le chef et consigné dans `0a24311b`. Le coordinateur a ajouté le fichier de route au périmètre le 18 décembre à 9 h 41. Le site et sa fiche précédente sont commités dans `2f271468` et `d48ce7cd`.

## Fait

- Le POST `/:id/delivrer` ajoute `semestres` au corps du 409 `BULLETIN_CONTEXTE_REQUIS`. Chaque entrée contient `id_contexte` et `libelle`. Les autres erreurs suivent le gestionnaire commun.
- La route exige toujours le droit `documents.demandes.delivrer`. Le service du bulletin exige aussi `notes.releve.delivrer`. Sa requête utilise l’étudiant de la demande et les résultats de la publication active.
- Le test d’intégration exige le corps exact du 409, avec les trois contextes publiés de l’étudiant. Les données de test comportent aussi le contexte d’un autre étudiant et une publication désactivée. Le 409 `BULLETIN_INDISPONIBLE` est vérifié sans champ `semestres`.

## Vérifié

- 87 tests unitaires réussis dans 5 suites DOC et PDF.
- Vérification HTTP locale avec Express, la requête du service exécutée sur SQLite en mémoire et les services périphériques simulés. L’assertion échoue avec l’ancienne route, qui omet la liste. Les cinq réponses attendues passent après le raccord.
- L’intégration MySQL a exécuté 0 test. Le chargement de `@aws-sdk/client-s3` échoue, et le port 3307 refuse la connexion. La suite de rendu des relevés s’arrête au chargement du même module. Le moteur Docker est indisponible dans cette session.
- Le bac à sable refuse la création de `index.lock`. Les fichiers du complément et cette fiche sont à commiter par le coordinateur.

## État laissé et suite

Le raccord du lot B est écrit. Le coordinateur dispose des commandes de commit dans la boîte de sortie et rejoue `npm run test:integration -- --runTestsByPath tests/integration/demandesDelivrance.test.js` depuis `backend/`, sur la base MySQL jetable. Il rejoue ensuite le parcours Playwright confronté au vrai serveur. La publication attend sa relecture.

## Publication par le chef

Depuis le dossier du lot, après la recette et la relecture :

```powershell
git push -u origin feat/doc-03-avenant-1-site
```

Ouvrir la PR vers `main` sur GitHub avec les résultats de recette et la grille d’interface.

## Prompt de reprise

```text
Reprends DOC-03 avenant 1 lot B sur feat/doc-03-avenant-1-site,
dans ..\travaux-planner\doc-03-lot-b. Lis AGENTS.md, le plan visé,
la décision 0a24311b, cette fiche et la boîte Codex.
Le site est commité et le raccord HTTP est écrit. Vérifie que le coordinateur
a pu commiter le complément et cette fiche, rejoue demandesDelivrance.test.js
sur MySQL jetable et le parcours Playwright contre le vrai serveur.
Consigne la recette avant publication par le chef. Ne lance ni git push ni gh.
```
