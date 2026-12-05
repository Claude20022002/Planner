# Mission · ADM-11 · Jours fériés selon le pays de l'école (suite : migration, réglage, route, écrans)

| | |
|---|---|
| État | **terminée** : PR #341 fusionnée le 5 déc. (5 h 01, `d443c6fb`), CI verte, après recette complète du coordinateur |
| Agent | agent de Cursor (sans éditeur) ; Codex a écrit le premier lot (générateurs, sélection) le 2 déc. |
| Modèle recommandé | le plus fort de Cursor, effort élevé : migration et concurrence |
| Attribuée le | 2026-12-05, par le coordinateur de nuit ; plan et migration visés par le chef le 2 déc. (« 1 oui », `decisions.md`) |
| Module et chantier | [ADM](../modules/ADM-administration.md) · chantier ouvert le 21 nov. ; ADM-11 créée par le chef « après ADM-02 », ADM-02 faite (#281, #294, #303) |
| Fonction | ADM-11 : l'école choisit le pays de ses jours fériés (ou aucun) et le Calendrier propose les fériés de ce pays · M |
| Branche | `feat/adm-11-feries-pays` (12 commits locaux, `d835780f`), à mettre à jour depuis `origin/main` (fusion, pas de rebase) |
| Dossier de travail | `..\travaux-planner\adm-11-feries-pays` |
| Plan de conception | `docs/conception/administration/adm-11-feries-pays.md` · validé par le chef le 2 déc. |
| Migration | **0098**, réservée le 2 déc. (`suivi.md`). Elle passe après 0100 dans une base déjà migrée : Umzug applique toute migration absente de `SequelizeMeta`, et les deux touchent des tables différentes |

## Critère de « terminé »

Celui du module ADM et la « Vérification après visa » du plan : générateurs de deux pays testés (bornes d'année à cheval, dates fixes et mobiles, plages non couvertes, « à confirmer ») ; tests d'intégration du calendrier (choix nul, pays invalide, absence de droits, sélection par l'école, changement de pays, conservation des événements, répétition idempotente, deux générations simultanées) ; migration qui conserve les lignes et marche sur base neuve ; parcours de la configuration au Calendrier, en français et en anglais, avec et sans pays.

## Périmètre d'écriture

L'agent peut modifier :

- `backend/migrations/0098-*.js` (nouveau)
- `backend/models/ConfigurationEtablissement.js`, `backend/models/definitions.js` (seulement le champ du pays)
- `backend/services/etablissement/identite.js`, `backend/controllers/calendrierController.js`, `backend/routes/calendrierRoutes.js`, `backend/utils/feries*.js`, `backend/seed.js` (choix du pays de la démonstration)
- `backend/tests/` : nouveaux tests d'ADM-11, et `tests/integration/referentiel.test.js`, `tests/utils/referentiel.test.js` s'ils citent le générateur
- `frontend/src/pages/gestion/IdentiteEcole.jsx`, `frontend/src/components/calendrier/BarreAnnee.jsx`, `frontend/src/components/calendrier/useEvenements.js`, `frontend/src/services/api.js` (une fonction), les fichiers de traduction concernés (fr, en, ar si la clé existe déjà en arabe)
- `frontend/tests/parcours/` : un parcours ADM-11 nouveau
- `docs/conception/administration/adm-11-feries-pays.md` (écarts seulement), `docs/plan/modules/ADM-administration.md`, sa fiche de session

L'agent ne touche pas :

- les fichiers de la marge (#337) : `frontend/src/components/configuration/*`, `backend/services/moteur/valeurs/*`, `backend/services/planning/*`, `backend/controllers/salleController.js`
- **tout ce qui touche la connexion** (pages, composants, routes et contrôleurs d'authentification) : c'est le travail de Whissy
- `docs/plan/suivi.md`, `docs/plan/decisions.md`
- tout le reste : s'il doit en sortir, il s'arrête et le demande dans `sortie\`

## Ce qui est déjà décidé

Les six choix du plan (Maroc et France ; « Pays des jours fériés » dans l'identité de l'école, avec « Aucun pays » et un lien depuis le Calendrier ; choix vide à la migration, événements conservés ; changement de pays sans effacement ; Ramadan lié au générateur marocain, à confirmer ; couverture explicite 2026 à 2028 avec erreur claire au-delà). Le pays est validé côté serveur (code à deux lettres pris en charge) ; route réservée à l'administration et à l'école de la session.

## Limites connues de l'agent

L'agent de Cursor n'a pas Docker : il écrit les tests d'intégration et le parcours, lance les tests unitaires, le lint, la neutralité et la construction ; **le coordinateur lance l'intégration, la migration sur base neuve et sur base migrée, et le parcours** à la recette.

## Prompt à donner à l'agent

Voir le message `boites\cursor\entree\…-adm-11.md`.
