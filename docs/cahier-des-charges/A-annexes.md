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
| Sauvegardes et supervision | `docs/recette/essais-restauration.md`, `docs/recette/essais-supervision.md` |
| Études de marché | `docs/etude-marche/` |

## Annexe B. Variables d'environnement structurantes (sans valeurs)

| Variable | Rôle |
|---|---|
| `APP_TIMEZONE` | fuseau de l'école ; obligatoire, sans valeur par défaut |
| `SOLVER_URL` | adresse interne du solveur |
| `SOLVER_MOTEUR` | moteur du solveur : Timefold (défaut) ou noyau |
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
