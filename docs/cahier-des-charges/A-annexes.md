# Annexes

## Annexe A. Sources du cahier

| Sujet | Fichier |
|---|---|
| Plan, étapes, exigences produit | `docs/plan/README.md` |
| État des fonctions | `docs/plan/suivi.md` |
| Décisions et questions ouvertes | `docs/plan/decisions.md` |
| Modules | `docs/plan/modules/*.md` |
| Produit rôle par rôle | `docs/plan/prd-par-role.md`, `docs/plan/app-flow.md`, `docs/plan/design-brief.md` |
| Feuille de route du pilote | `docs/plan/feuille-de-route.md` |
| Conformité | `docs/plan/conformite.md`, `docs/conformite/` |
| Envois sortants | `docs/envois-sortants.md` |
| Architecture | `docs/architecture/vue-d-ensemble/`, `docker-compose.yml`, `deploy/vps/` |
| Déploiement | `DEPLOIEMENT.md` |
| Serveur de référence | `docs/recette/serveur-2026-11.md` |
| Mesures du solveur | `docs/conception/moteur-planification/mesures.md` |
| Mesure E6 du solveur (protocole gelé) | `bench/tasks/E6-PROTOCOLE.md`, révision `e2a37cba` (branche d'étude `etude/mot-14-e6`, pas encore sur `main`) ; verdict d'E6b dans `docs/plan/decisions.md` (20 déc.) |
| Routes de l'API | `backend/routes/`, montées dans `backend/app.js` |
| Sauvegardes et supervision | `docs/recette/essais-restauration.md`, `docs/recette/essais-supervision.md` |
| Études de marché | `docs/etude-marche/` |

## Annexe B. Variables d'environnement structurantes (sans valeurs)

| Variable | Rôle |
|---|---|
| `APP_TIMEZONE` | fuseau de l'école ; obligatoire, sans valeur par défaut |
| `SOLVER_URL` | adresse interne du solveur |
| `SOLVER_MOTEUR` | moteur du solveur : Timefold (défaut) ou noyau |
| `SOLVER_RECHERCHES` | noyau : recherches en parallèle d'un calcul seul (1 par défaut) |
| `SOLVER_LNS` | noyau : LNS par fenêtres F2 et F4, `oui` ou `non` (`non` par défaut) |
| `IA_URL`, `IA_MODELE`, `IA_CLE` | fournisseur d'IA ; vides, rien ne part |
| `SMTP_*`, `EMAIL_*` | courriel ; vides, rien ne part |
| `PUSH_DISABLED`, `PUSH_CONTENU` | notifications : éteindre, ou texte complet |
| `MOTS_DE_PASSE_FUITES` | contrôle des mots de passe divulgués |
| `SUPERVISION_TOKEN`, `SUPERVISION_SEUIL_ERREURS` | accès aux mesures, seuil d'alerte |
| `SUPPORTS_COURS_STOCKAGE` | où se rangent les supports de cours |

## Annexe C. Comment relire ce cahier

1. Chaque partie cite ses sources ; vérifier la date de la source.
2. Un chiffre sans mention de provenance est un défaut : le signaler.
3. Une mesure « à mesurer » n'est pas une valeur par défaut : ne pas la remplacer par une estimation.

## Annexe D. Routes de l'API, par fichier

Le tableau suivant est **produit** par `routes-api.mjs` à partir de `backend/routes/`, à la date de la version du document. Il ne recopie pas le code : il compte. Une ligne par fichier de routes, avec :

- le **préfixe**, lu dans le commentaire de tête du fichier, ou dans la constante de montage qu'il exporte ; un sous-routeur prend le préfixe du routeur qui le charge ;
- le **nombre de routes par verbe** HTTP (`GET` lit, `POST` crée ou agit, `PUT` et `PATCH` modifient, `DELETE` retire) ;
- le **rôle**, recopié du commentaire de tête du fichier, suivi du nom du fichier.

Un fichier qu'aucun autre ne charge est marqué « non monté » : ses routes ne sont pas servies et ne comptent pas dans le total. Le détail d'une route (droits, paramètres) se lit dans son fichier. Les gardes communes (session, protection CSRF, limite de débit, choix de l'établissement) sont posées dans `backend/app.js`, avant les routeurs.

