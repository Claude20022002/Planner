# Planning et jalons

## Principe

Le plan est une suite d'**étapes, pas de dates** : aucune date n'est promise tant que l'effectif n'est pas connu. Les tailles sont des estimations avant conception (S : une demi-journée, M : 2 jours, L : 5 jours, XL : plus de 10, bruts) à multiplier par 1,5 à 2 pour du temps réel. Une fonction d'une étape peut commencer avant la fin de la précédente si ses dépendances sont faites.

## Les étapes

*Figure 11.1 — Les huit étapes de la feuille de route (sans dates).*

```mermaid
flowchart TB
    E0["0. Tout fusionné"] --> E1["1. Fondations<br/>serveur, mesure du solveur"]
    E1 --> E2["2. Plusieurs écoles<br/>isolation"]
    E2 --> E3["3. Le supérieur<br/>jusqu'au bout"]
    E3 --> E4["4. Formation<br/>professionnelle"]
    E4 --> E5["5. Lycée,<br/>puis collège"]
    E5 --> E6["6. Pack<br/>École privée"]
    E6 --> E7["7. Durée de vie<br/>passage d'année, échelle"]
```

Le contenu de chaque étape est dans la partie 3 et dans `docs/plan/README.md`, § 2.

## Le pilote

Décision du 7 décembre : **une seule école du supérieur, sur sa propre installation**. Plusieurs écoles sur une installation viennent après le pilote, sauf la base neuve (PLA-03). La feuille de route (`docs/plan/feuille-de-route.md`) le découpe en blocs courts, qui comptent comme des chantiers : au plus trois ouverts, un bloc se ferme avant qu'un autre s'ouvre à sa place.

| Bloc | Contenu | État à la date de la feuille (11 déc.) | État au 24 déc. (`decisions.md`) |
|---|---|---|---|
| D. Application mobile | l'étudiant et l'enseignant, complets, sur un vrai téléphone | ouvert, priorité 1 | ouvert, priorité 1 ; MOB-21 et MOB-23 lot 1 fusionnés, MOB-16, MOB-22 et MOB-23 7a en PR |
| B. L'école se configure seule | mise en route sans consultant | ouvert, priorité 2 | ouvert ; lot d d'ADM-01 (navigation par application) en branche, ADM-03 et ADM-04 sans plan (bilan des modules, 24 déc.) |
| C. Planification et son studio | calcul, ajustement et publication | en pause depuis le 10 déc. | **rouvert par exception jusqu'à la fin d'E3** (chef, 24 déc., 0 h 18), puis en pause tant que D n'est pas fermé |
| E. Devoirs et supports de cours | | pas encore ouvert | pas encore ouvert |
| A. Héberger une école seule | installation dédiée | ouvert, en attente | EXP-02 et EXP-03 faits : **production à côté de n8n depuis le 18 déc.** ; reste 4 fonctions (EXP-04 en cours, EXP-05, PLA-03b, EXP-08) |
| F. Inscriptions, heures et frais du supérieur | RHP-01 et INS-01, puis INS-03, FIN-01, INS-02, FIN-02, FIN-04 | — | décidé le 24 déc. : s'ouvre à la fermeture de D |

**Ordre de travail au 24 déc.** : le mobile d'abord (bloc D) ; le studio jusqu'à la fin d'E3 ; la sécurité (QUA-19) en continu ; les mesures du solveur (P2, puis M0, puis P1) quand le chef les lance. Aucune date n'est promise.

## Organisation du travail

| Règle | Contenu |
|---|---|
| Une tâche, une branche | `feat/`, `fix/`, `etude/`, `doc/`… puis l'identifiant de la fonction |
| Plan avant le code | un plan de conception, visé par le chef (ou par le coordinateur pour une fonction S ou M sans migration, sécurité, donnée de mineur ni choix de produit) ; aucun code avant le visa |
| Chantiers | au plus trois ouverts à la fois ; un chantier commencé se termine |
| Migrations | le numéro se réserve au suivi avant d'écrire la migration |
| Fin de session | travail commité, fichier du module à jour, fiche de session avec son prompt de reprise |

## État d'avancement

L'état des fonctions par module est dans la partie 6 (tableau produit à partir du suivi). Le suivi du projet (`docs/plan/suivi.md`) en est la seule source ; ce document n'en recopie que le total, à la date de sa version.
