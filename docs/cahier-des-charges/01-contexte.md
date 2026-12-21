# Contexte

## Le produit

Planner est une plateforme de gestion pour les établissements d'enseignement. Elle est née du besoin de planifier les cours, les salles et les enseignants d'une école du supérieur : construire un emploi du temps sans conflit, le publier, le garder à jour. Elle est devenue un **ERP scolaire modulaire** : un socle commun (comptes, rôles, établissements, journal) sur lequel chaque école active les modules dont elle a besoin (emploi du temps, appel, notes, espace de cours, bibliothèque, quiz, application mobile, finance, admissions, documents vérifiables…).

Son premier marché est celui des écoles privées du Maroc ; la conception ne suppose aucun pays : la monnaie, le fuseau horaire, les jours fériés et les outils de l'État sont ceux de l'école (exigence EP-18, partie 7).

## Origine et histoire courte

| Période | Ce qui s'est passé | Source |
|---|---|---|
| Octobre 2026 | Premier outil de planification (site, serveur, base de données) pour une école du supérieur ; sujet de projet d'origine | `docs/ecole/` |
| Octobre à début novembre | Études de marché, onze concurrents lus, plans successifs | `docs/etude-marche/` |
| 7 novembre | Un seul plan, par modules, remplace les plans d'octobre ; le dépôt est public | `docs/plan/README.md` |
| 21 novembre | Décision d'ordre : le supérieur jusqu'au bout, puis on descend | `docs/plan/README.md`, § 2 |
| Décembre | Le pilote : une seule école du supérieur, sur sa propre installation ; application mobile, configuration autonome de l'école, planification et son studio | `docs/plan/feuille-de-route.md` |

## Les trois installations

Planner se déploie de trois façons, chacune avec le même code :

1. **Une installation par école** (décision D-01 : une base de données par école), exploitée par l'équipe ou par l'école. C'est le cas du pilote.
2. **Plusieurs écoles sur une installation**, chacune dans sa base, sans qu'aucune donnée ne passe de l'une à l'autre (module PLA, étape 2).
3. **Une instance dédiée hébergée dans le pays de l'école**, pour une école qui l'exige (question Q-23 du plan).

## Où en est le projet

Le tableau ci-dessous donne le **nombre de fonctions** du plan et leur état, tel que le suivi du projet le dit à la date de la source ; la partie 6 en donne le détail par module. Une fonction est une unité de travail livrable (une branche, une revue, une fusion). L'état « autre » regroupe les états composés (par exemple « code fait, mise en service à faire ») à lire dans le suivi.

| Mesure | Valeur | Provenance |
|---|---|---|
| Modules du plan | 31 (QJE, ancien nom de trois modules, exclu) | calculé, `docs/plan/README.md` |
| Fonctions suivies | voir le total de la partie 6 | calculé, `docs/plan/suivi.md` |
| Migrations de la base | 96 fichiers numérotés dans `backend/migrations/` (dernier fichier : 0124) ; dernier numéro réservé : 0124, d'après le tableau des réservations du `suivi.md` du coordinateur (le `suivi.md` de `main` s'arrête à 0119) | lu, `backend/migrations/` et `docs/plan/suivi.md` de la branche de coordination (21 déc.) |
| Tests du serveur (unitaires) | 1 350 réussis le 19 déc. | relevé du coordinateur dans `docs/plan/decisions.md` (19 déc.) |
| Tests du site (unitaires) | 375 réussis le 19 déc. | idem (19 déc.) |
| Tests de l'application mobile | 956 réussis, 126 suites (14 déc.) | `docs/plan/suivi.md` |

*Figure 1.1 — Les trois niveaux d'installation de Planner.*

```mermaid
flowchart TB
    subgraph U["Une école seule"]
        E1["École A<br/>base A"]
    end
    subgraph M["Plusieurs écoles"]
        E2["École B<br/>base B"]
        E3["École C<br/>base C"]
    end
    subgraph H["Instance dédiée"]
        E4["École D<br/>base D"]
    end
    CODE["Même code, mêmes images"] --> U
    CODE --> M
    CODE --> H
```
