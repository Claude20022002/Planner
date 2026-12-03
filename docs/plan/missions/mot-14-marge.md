# Mission · MOT-14 marge · étape 3 : fonction, migration et contrôles

| | |
|---|---|
| État | **suspendue** par Codex avant tout code, 3 déc., 23 h 50 (questions 2 et 3) ; 200 cas de concordance livrés |
| Agent | Codex (VS Code) |
| Modèle recommandé | le plus capable, effort élevé : migration et six contrôles de capacité dans le produit |
| Attribuée le | 2026-12-03, par le coordinateur ; accord du chef : oui, le 2026-12-03 (« Marge d'abord ») |
| Module et chantier | [MOT](../modules/MOT-moteur.md) et EDT · programme MOT-14 |
| Fonction | Marge de capacité : une seule fonction décide si une salle convient · taille M |
| Branche | `feat/mot-14-marge-deploiement`, mise à jour depuis `origin/main` par le coordinateur |
| Dossier de travail | `..\travaux-planner\mot-14-marge-deploiement` |
| Plan de conception | `docs/conception/moteur-planification/mot-14-marge-deploiement.md` (sur la branche) · **validé par le chef** le 2026-12-03, 8 propositions |

## Critère de « terminé »

Étape 3 seulement : migration **0100** (réservée), fonction `capaciteSalle.js`, les contrôles du § 2 du plan branchés, et les tests du § 8. **Sans marge, violations identiques à `main`, au point près.** Étape 2 déjà faite : campagne `improve`, serveur, 3 décembre (aucun critère d'échec de la marge atteint).

## Périmètre d'écriture

L'agent peut modifier :

- `backend/services/planning/capaciteSalle.js` et son test (créés) ; `affectationRules.js`, `assistant.js` (salles proposées seulement ; `proposerCreneauxReservation`, réservations, reste strict), `imprevus.js` du même dossier ; `backend/services/generation/timefold/probleme.js`, `rapport.js` et `deploiement.js` (celui-ci pour relever dans les lignes existantes du rapport les dépassements des seules séances créées) et leurs tests ; `controllers/emploiDuTempsController.js` (recherche de salle) ; `controllers/salleController.js` ; `models/Salle.js` ; `migrations/0100-*.js` ; les tests correspondants ; le catalogue des valeurs (clés `SAL.CAPACITE.*`, défaut 0) ;
- `docs/plan/modules/MOT-moteur.md` et sa fiche de session.

L'agent ne touche pas :

- `solver/` (étape 4, PR à part), les écrans et parcours (étape 5), les examens, les réservations, `bench/` (CX-20b, CX-17) ;
- `docs/plan/suivi.md` ; la migration 0099 (calendrier) ; tout autre fichier : s'arrêter et demander.

## Ce qui est déjà décidé

- Valeurs par type de salle, 0 par défaut ; exception par salle (`marge_places`, `capacite_max`, NULL) ; à la main : **averti** dans la marge, bloquant au-delà ; réservations sans marge ; le déploiement ne refuse pas un dépassement évitable, il le signale ; dépassements visibles dans le rapport. Cours +10 % et 5 places ; amphi +10 % ; labo, informatique, atelier 0 %.
- Le plan dit que la marge ne s'applique à une salle que selon sa question 4 (capacité de sécurité) : **lire la réponse dans le plan, ne pas la supposer.**
- Même formule que le contrat § 3.6 ; concordance sur un fichier commun de 200 cas avec `bench/margin.py`. Si `bench/margin.py` n'est pas sur cette branche, le dire et livrer un fichier de cas généré, sans importer `bench/`.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Chemins et `deploiement.js` | corrigés dans le périmètre (coordinateur, 3 déc., 23 h 58) | close |
| 2 | Quel lot met la marge sur le fil vers Timefold et adapte `comptages.js` (`:44`, capacité nominale) ? | bornes côté Node à l'étape 3, déploiement vérifié avec une réponse simulée ; transmission, comptages et essai de bout en bout à l'étape 4 | chef, **ouverte** |
| 3 | Représentation des valeurs par type et de la confirmation de sécurité (MP-1 n'a pas de portée « type de salle ») | deux valeurs de portée établissement, indexées par type, défaut 0 ; marge **inactive** jusqu'à l'étape 5 (activation explicite) | chef, **ouverte** |

## Prompt à donner à l'agent

```text
Mission : MOT-14 marge, étape 3. Lis AGENTS.md, docs/plan/README.md, puis docs/plan/missions/mot-14-marge.md (copie jointe) et le plan docs/conception/moteur-planification/mot-14-marge-deploiement.md. Branche feat/mot-14-marge-deploiement, dossier ..\travaux-planner\mot-14-marge-deploiement.
Migration 0100 (étendre seulement). Suite complète du serveur et tests relancés, chiffres dans la fiche de session. Un commit par morceau, git add <fichiers>, jamais de push ni de co-auteur d'agent. Si le plan contredit le code : arrête-toi et dis-le.
```
