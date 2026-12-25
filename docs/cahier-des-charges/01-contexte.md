# Introduction générale {.unnumbered}

Ce cahier des charges décrit Planner tel qu'il est construit le 24 décembre 2026 à 23 h 35, et ce qu'il doit encore tenir. Il s'adresse à un lecteur technique qui rejoint le projet ou le relit. Il ne remplace pas les plans du dépôt : chaque partie renvoie au fichier qui fait foi et cite la date de sa source.

Les parties 1 à 5 posent le cadre : le produit et son histoire, la problématique d'ingénierie, les objectifs et les exigences produit, le périmètre, puis les rôles. Les parties 6 et 7 disent ce que le produit doit faire, module par module, puis en sécurité, en accessibilité et en sobriété. Les parties 8 à 10 décrivent comment il le fait : l'architecture, le matériel avec ses mesures, puis l'exploitation. Les parties 11 à 13 portent sur la conduite du projet : les étapes, les risques et les critères de recette. Le glossaire et les annexes viennent en dernier ; l'annexe E, la liste des routes de l'API, est produite à partir du code.

Chaque chiffre dit d'où il vient : mesuré, réel agrégé, configuré, calculé, décidé, ou « à mesurer » quand il n'existe pas encore. Le dépôt est public, si bien que le document ne nomme ni école, ni personne, ni machine. Les mesures tournent sur « le serveur de référence », et aucune donnée d'une école réelle n'y figure.

# Contexte

Cette partie présente le produit, son histoire depuis octobre 2026, ses trois façons de s'installer et l'état du projet en quelques nombres.

## Le produit

Planner est une plateforme de gestion pour les établissements d'enseignement. Elle est née du besoin de planifier les cours, les salles et les enseignants d'une école du supérieur : construire un emploi du temps sans conflit, le publier, le garder à jour. Elle est devenue un ERP scolaire modulaire : un socle commun (comptes, rôles, établissements, journal) sur lequel chaque école active les modules dont elle a besoin (emploi du temps, appel, notes, espace de cours, bibliothèque, quiz, application mobile, finance, admissions, documents vérifiables…).

Son premier marché est celui des écoles privées du Maroc ; la conception ne suppose aucun pays : la monnaie, le fuseau horaire, les jours fériés et les outils de l'État sont ceux de l'école (exigence EP-18, partie 7).

## Origine et histoire courte

| Période | Ce qui s'est passé | Source |
|-----------------|-------------------------------------------------------|----------------------------|
| Octobre 2026 | Premier outil de planification (site, serveur, base de données) pour une école du supérieur ; sujet de projet d'origine | `docs/ecole/` |
| Octobre à début novembre | Études de marché, onze concurrents lus, plans successifs | `docs/etude-marche/` |
| 7 novembre | Un seul plan, par modules, remplace les plans d'octobre ; le dépôt est public | `docs/plan/README.md` |
| 21 novembre | Décision d'ordre : le supérieur jusqu'au bout, puis on descend | `docs/plan/README.md`, § 2 |
| Décembre | Le pilote : une seule école du supérieur, sur sa propre installation ; application mobile, configuration autonome de l'école, planification et son studio | `docs/plan/feuille-de-route.md` |

Table: Les étapes de Planner, d'octobre à décembre 2026.

## Les trois installations

Planner se déploie de trois façons, chacune avec le même code :

1. Une installation par école (décision D-01 : une base de données par école), exploitée par l'équipe ou par l'école. C'est le cas du pilote.
2. Plusieurs écoles sur une installation, chacune dans sa base, sans qu'aucune donnée ne passe de l'une à l'autre (module PLA, étape 2).
3. Une instance dédiée hébergée dans le pays de l'école, pour une école qui l'exige (question Q-23 du plan).

## Où en est le projet

Le tableau suivant donne le nombre de fonctions du plan et leur état, tel que le suivi du projet le dit à la date de la source ; la partie 6 en donne le détail par module. Une fonction est une unité de travail livrable (une branche, une revue, une fusion). L'état « autre » regroupe les états composés (par exemple « code fait, mise en service à faire ») à lire dans le suivi.

| Mesure | Valeur | Provenance |
|------------------|----------------------------------------------------|------------------------------|
| Modules du plan | 31 (QJE, ancien nom de trois modules, exclu) | calculé, `docs/plan/README.md` |
| Fonctions suivies | 234, dont 53 faites, 24 en cours et 98 à faire (détail par module : partie 6) | calculé par `etat-modules.mjs`, `docs/plan/suivi.md` de la branche de coordination (24 déc., 22 h 53) |
| Migrations de la base | 100 fichiers numérotés dans `backend/migrations/` (dernier fichier : 0129 ; 0120, 0123 et 0127 n'ont pas de fichier) ; dernier numéro réservé : 0129, d'après le tableau des réservations du `suivi.md` du coordinateur (le `suivi.md` de `main` s'arrête à 0119) | lu, `backend/migrations/` à `main` `9af441bb` et `docs/plan/suivi.md` de la branche de coordination (25 déc.) |
| Tests du serveur (unitaires) | 1 350 réussis le 19 déc. ; pas de relevé plus récent sur `main` (partie 13) | relevé du coordinateur dans `docs/plan/decisions.md` (19 déc.) |
| Tests du site (unitaires) | 375 réussis le 19 déc. sur `main` ; 427 le 24 déc. sur une branche (partie 13) | idem (19 déc.) |
| Tests de l'application mobile | 956 réussis, 126 suites (14 déc.) ; 172 suites le 24 déc. sur une branche (partie 13) | `docs/plan/suivi.md` |

Table: Le projet en nombres, avec la date de chaque source.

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

## Conclusion

Planner part d'un outil de planification pour une école du supérieur et devient un ERP scolaire modulaire, conçu sans pays précis. Le même code sert une école seule, plusieurs écoles sur une installation, ou une instance dédiée. En décembre, tout le travail vise le pilote : une école du supérieur sur sa propre installation. La partie 2 dit les difficultés que ce produit doit résoudre.
