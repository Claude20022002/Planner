# PIL · Pilotage

**Objet** : les tableaux de bord de la direction, **tirés de données vérifiées et traçables** :
- trésorerie : encaissé, attendu, en retard par classe et par mois, prévision ;
- présence des enseignants ;
- avancement de la saisie des notes ;
- somme due aux vacataires.

Un tableau de bord ne vaut que ce que vaut la saisie : PIL ne montre que des chiffres dont la source est tracée.

**Hors module** : les statistiques de l'emploi du temps (occupation des salles, charge des enseignants), qui restent dans EDT.

**Tables possédées** : aucune ; PIL lit les autres modules par leurs services.

**Origine** : inventaire du 11 novembre (besoin R), décision du 13 novembre.

## Ce qui existe

- **Statistiques de l'emploi du temps** : écran « Statistiques » (occupation des salles, charge des enseignants) ; `services/statistiques/usage.js`.
- **Absent** : trésorerie, présence des enseignants, avancement des notes.

## Actions par rôle

Recopié du [parcours et applications](../parcours-et-applications.md), § 5, validé par le chef le 4 déc. Ce que le module apporte à l'administration est vendu ; les actions des rôles sont gratuites pour la personne. ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4 du document).

- **Vendu** : avec un autre module.
- **Scolarité, administration** : tableaux de bord ; campagnes d'avis sur les enseignants (question 3).
- **Enseignant** : voir les résultats qui le concernent.
- **Étudiant** : répondre aux campagnes.
- **Parent** : —

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| PIL-01 | Trésorerie : encaissé, attendu, en retard par classe et par mois ; prévision | — | 7 | M | FIN-02, PAI-01 | reporté (étape 7, feuille de route du 21 nov. ; la parité du 17 nov. la reprenait) |
| PIL-02 | Personnes : présence des enseignants, avancement de la saisie des notes, somme due aux vacataires | — | 7 | M | RHP-03, VSC-04 | reporté (étape 7, feuille de route du 21 nov. ; la parité du 17 nov. la reprenait) |
| PIL-03 | Rapports à la demande : colonnes, filtres et regroupements sur les données de l'école, rapport enregistré, export (CSV protégé, PDF), partage à un rôle | — | 7 | L | ADM-01 | à faire |

## Critères de « terminé »

- **PIL-01 et PIL-02** : chaque chiffre affiché mène, en un clic, aux lignes qui le composent.
- **PIL-03** : un rapport ne montre que ce que le rôle qui le lit a le droit de voir, même partagé.

## Références

- [Inventaire du 11 novembre, rapport](<../../etude-marche/reports/Outils scolaires et besoins par pays.md>) : besoin R.
