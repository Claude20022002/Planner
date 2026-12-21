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

| Bloc | Contenu | État à la date de la feuille (11 déc.) |
|---|---|---|
| D. Application mobile | l'étudiant et l'enseignant, complets, sur un vrai téléphone | ouvert, priorité 1 |
| B. L'école se configure seule | mise en route sans consultant | ouvert, priorité 2 |
| C. Planification et son studio | calcul, ajustement et publication | en pause depuis le 10 déc. |
| E. Devoirs et supports de cours | | pas encore ouvert |
| A. Héberger une école seule | installation dédiée | ouvert, en attente |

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
