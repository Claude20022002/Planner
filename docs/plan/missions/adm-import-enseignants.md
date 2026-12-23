# Mission · correctif ADM · import des enseignants : champs obligatoires vérifiés avant toute écriture

| | |
|---|---|
| État | **terminée** : PR #342 fusionnée le 5 déc. (6 h 47, `685f02cf`), CI verte ; régression prouvée par le coordinateur (3 rouges sur `main`, 18/18 avec le correctif) |
| Agent | agent de Cursor (sans éditeur) |
| Modèle recommandé | le plus fort de Cursor, effort moyen : transaction et tests d'intégration |
| Attribuée le | 2026-12-05 (nuit), par le coordinateur ; défaut trouvé par la recette QUA-13 lot a |
| Module et chantier | [ADM](../modules/ADM-administration.md) · chantier ouvert le 21 nov. |
| Fonction | correctif S : une ligne d'import sans spécialité ou sans département est refusée avant toute écriture ; pas de compte orphelin ni d'invitation pour une ligne refusée |
| Branche | `fix/adm-import-enseignants` (depuis `main` `d443c6fb`, plan `e41ccdad`) |
| Dossier de travail | `..\travaux-planner\adm-import-enseignants` |
| Plan de conception | `docs/conception/administration/correctif-import-enseignants.md` · validé par le coordinateur (S, sans migration ni choix de produit) |

## Critère de « terminé »

Celui du § 1 du plan, avec les tests du § 8 (dont la régression rouge sur `main`, verte avec le correctif).

## Périmètre d'écriture

- `backend/services/enseignants/ligneImport.js` (nouveau)
- `backend/controllers/enseignantController.js` (seulement `importEnseignants` et ce qui sort vers `ligneImport.js` ; la taille du fichier baisse)
- `backend/tests/integration/enseignants.test.js`
- `docs/plan/modules/ADM-administration.md` (une ligne), sa fiche de session

L'agent ne touche pas :
- la mise à jour de rôle d'un compte existant (l. 309) : **question 2 du plan, au chef** ;
- tout ce qui touche la connexion (Whissy) ; `services/comptes.js` (seulement importé) ;
- `docs/plan/suivi.md`, `docs/plan/decisions.md` ;
- **`npm install` interdit** : les `node_modules` sont des jonctions partagées.

## Limites connues de l'agent

Pas de Docker : il écrit les tests d'intégration et lance unitaires, lint et neutralité ; **le coordinateur lance l'intégration** (rouge sur `main`, verte avec le correctif).
