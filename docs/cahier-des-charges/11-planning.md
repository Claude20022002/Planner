# Planning et jalons

Cette partie donne la règle du planning, les huit étapes, le découpage du pilote en blocs avec leur état au 24 décembre, et les règles d'organisation du travail.

## Principe

Le plan est une suite d'étapes sans date : aucune date n'est promise tant que l'effectif n'est pas connu. Les tailles sont des estimations avant conception (S : une demi-journée, M : 2 jours, L : 5 jours, XL : plus de 10, bruts) à multiplier par 1,5 à 2 pour du temps réel. Une fonction d'une étape peut commencer avant la fin de la précédente si ses dépendances sont faites.

## Les étapes

*Figure 11.1 — Les huit étapes de la feuille de route (sans dates).*

```mermaid
flowchart TB
    subgraph R1[" "]
        direction LR
        E0["Étape 0 : tout fusionné"] --> E1["Étape 1 : fondations<br/>serveur, mesure du solveur"]
        E1 --> E2["Étape 2 : plusieurs écoles<br/>isolation"]
        E2 --> E3["Étape 3 : le supérieur<br/>jusqu'au bout"]
    end
    subgraph R2[" "]
        direction LR
        E4["Étape 4 : formation<br/>professionnelle"] --> E5["Étape 5 : lycée,<br/>puis collège"]
        E5 --> E6["Étape 6 : pack<br/>École privée"]
        E6 --> E7["Étape 7 : durée de vie<br/>passage d'année, échelle"]
    end
    R1 --> R2
```

Le contenu de chaque étape est dans la partie 3 et dans `docs/plan/README.md`, § 2.

## Le pilote

Décision du 7 décembre : une seule école du supérieur, sur sa propre installation. Plusieurs écoles sur une installation viennent après le pilote, sauf la base neuve (PLA-03). La feuille de route (`docs/plan/feuille-de-route.md`) le découpe en blocs courts, qui comptent comme des chantiers : au plus trois ouverts, un bloc se ferme avant qu'un autre s'ouvre à sa place.

| Bloc | Contenu | État à la date de la feuille (11 déc.) | État au 24 déc., 23 h 35 (`decisions.md`, `main`) |
|---|---|---|---|
| D. Application mobile | l'étudiant et l'enseignant, complets, sur un vrai téléphone | ouvert, priorité 1 | ouvert, priorité 1 ; MOB-21, MOB-23 lots 1 et 7a, MOB-16 lots 1a, 1b et 2 fusionnés ; MOB-22 : serveur fusionné (#615, migration 0128), écrans en PR (#616) |
| B. L'école se configure seule | mise en route sans consultant | ouvert, priorité 2 | ouvert ; lot d d'ADM-01 (navigation par application) en PR (#671), en relecture de sécurité, ADM-03 et ADM-04 sans plan (bilan des modules, 24 déc.) |
| C. Planification et son studio | calcul, ajustement et publication | en pause depuis le 10 déc. | rouvert par exception jusqu'à la fin d'E3 (chef, 24 déc., 0 h 18) ; E3 est entière sur `main` (24 déc., 15 h 43) : la fermeture du bloc revient au chef |
| E. Devoirs et supports de cours | | pas encore ouvert | pas encore ouvert |
| A. Héberger une école seule | installation dédiée | ouvert, en attente | EXP-02 et EXP-03 faits : production à côté d'un service voisin depuis le 18 déc. ; reste 4 fonctions (EXP-04 en cours, EXP-05, PLA-03b, EXP-08) |
| F. Inscriptions, heures et frais du supérieur | RHP-01 et INS-01, puis INS-03, FIN-01, INS-02, FIN-02, FIN-04 | — | décidé le 24 déc. : s'ouvre à la fermeture de D |

Table: Les blocs du pilote, à la date de la feuille de route et au 24 décembre.

Au 24 déc., 23 h 35, l'ordre de travail est le suivant : le mobile d'abord (bloc D) ; la sécurité (QUA-19 et le test d'intrusion EXP-08) en continu ; l'assistant de planification (IAG-02, étape 3, le cache) ; E4 du studio a son plan de travail et les réponses du chef, et attend la décision sur le bloc C. Les trois pistes mesurées du solveur (P1, P2, P3) ne sont pas retenues : la suite de MOT-14 revient au chef.

## Organisation du travail

| Règle | Contenu |
|---|---|
| Une tâche, une branche | `feat/`, `fix/`, `etude/`, `doc/`… puis l'identifiant de la fonction |
| Plan avant le code | un plan de conception, visé par le chef (ou par le coordinateur pour une fonction S ou M sans migration, sécurité, donnée de mineur ni choix de produit) ; aucun code avant le visa |
| Chantiers | au plus trois ouverts à la fois ; un chantier commencé se termine |
| Migrations | le numéro se réserve au suivi avant d'écrire la migration |
| Fin de session | travail commité, fichier du module à jour, fiche de session avec son prompt de reprise |

Table: Les règles d'organisation du travail.

## État d'avancement

L'état des fonctions par module est dans la partie 6 (tableau produit à partir du suivi). Le suivi du projet (`docs/plan/suivi.md`) en est la seule source ; ce document n'en recopie que le total, à la date de sa version.

## Conclusion

Le planning se compte en étapes et non en dates, tant que l'effectif n'est pas connu. Le pilote se découpe en blocs courts, trois ouverts au plus. Au 24 décembre, le bloc D, le mobile, passe en premier ; l'étape E3 du studio est sur `main`, et la fermeture du bloc C revient au chef. Le bloc F s'ouvrira à la fermeture de D. La partie 12 recense les risques qui pèsent sur ce plan.
