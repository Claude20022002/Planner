# MOT-16a · Conversion XHSTT (fin de l'étape 3) — plan court

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · aucun chantier ouvert pour MOT-16 |
| Branche | `feat/mot-16a-jeux-publics` |
| Plan parent | `mot-16-benchmark-public.md` (branche `etude/mot-16-benchmark-public`), **visé par le chef** le 5 déc. ; ce texte en précise le § 4.2.2 et le corrige sur deux points (§ 6) |
| Rédigé par | Claude Code (Opus 5.5), Claude n° 2, le 2026-12-05 |
| **Validé** | coordinateur, 5 déc. 2026, 17 h 35 (fonction M, banc seul, sans migration ni enjeu de sécurité ; E3-2 à E3-9 : propositions retenues) |

Aucune ligne de code de conversion avant la ligne « Validé ». Rien de copié : les chiffres ci-dessous sont des comptes, lus le 5 déc. dans `XHSTT-2014.zip`, hors du dépôt.

## 1. Objet et critère de « terminé »

Convertir chaque instance XHSTT-2014 **mesurable** vers `instance.v1`, puis relire une solution du banc au format XHSTT (`xhstt_retour.py`) pour le validateur officiel (KHE, question E1-1).

Terminé quand :

1. `python -m bench.public.xhstt <archive> --convertir <dossier hors dépôt>` écrit une instance par instance mesurable, lue par `bench.verifier` sans erreur d'entrée (aucun code 2 ; une solution vide rend 1, non faisable), et une solution construite à la main relue sur l'instance fictive ;
2. le rapport de couverture et la conversion appliquent **les mêmes règles** (une seule table) ;
3. une solution du banc revient en `<SolutionGroup>` XHSTT valide, avec un sous-événement par leçon ;
4. tests sur une instance fictive : découpe, ressources, pauses, contraintes déclarées, aller-retour.

## 2. Ce que la lecture des 19 instances « mesurables » a établi

| Constat | Instances | Conséquence |
|---|---|---|
| `SplitEvents` **obligatoire** qui interdit toute découpe (`MaximumAmount` 1) d'événements de durée 3 ou 4 | FI-PB-98 (92 événements de 3), FI-WP-06 (14), IT-I4-96 (40 de 3, 40 de 4) | une leçon dure 1 ou 2 créneaux : découpe obligatoire impossible → **non prise en charge** (règle du plan, § 4.2.2), que `xhstt.py` n'applique pas encore |
| `SplitEvents` obligatoire qui impose des morceaux de 3 ou de 4 | US-WS-09 (91 événements) | idem → **non prise en charge** |
| Aucun événement n'a de salle (ni fixée ni à choisir) | BR-*, GR-*, IT-I4-96, KS-PR-11, ZA-WD-09 ; partiellement NL-* (11 à 350), ES-SS-08 (206), ZA-LW-09 (167) | le contrat exige une salle en présentiel (`h07`) |
| `PreferTimes` obligatoire, `Duration` 2, qui interdit le début d'une double **exactement** en fin de journée (et à la pause de midi pour KS-PR-11), sur tous les événements | BR-*, NL-*, KS-PR-11 | se dit sans contrainte déclarée : `suivantId` nul à ces créneaux (une double ne peut pas y commencer, `h09`) |
| `SpreadEvents` « au plus 1 (ou 2, ou 4) par jour » par groupe d'événements | 14 des 15 restantes (obligatoire dans 13, souple dans GR-PA-08) | aucune règle dure native : il faut `d_plafond` (`SEANCES`, par paquet et par jour) |
| `LinkEvents` (même heure) | GR-*, UK-SP-06, NL-*, ZA-* | `d_ensemble EN_MEME_TEMPS` |
| Ressources `Student` (453 et 498) en plus des classes | NL-KP-03, NL-KP-05 | des feuilles de plus |
| 27 à 31 créneaux par jour (trois grilles parallèles, par niveau) | ZA-LW-09 | 31 × 60 min dépasse une journée |
| **Les adaptateurs CP-SAT et MILP refusent toute contrainte déclarée** (`bench/adapters/cpsat/model.py:179`, `bench/adapters/milp_model.py:166`, `bench/adapters/common.py:99`) ; le noyau et le service Timefold les prennent | — | sans extension, CP-SAT refuse **les 15** instances XHSTT mesurables : 14 par `SpreadEvents`, ZA-LW-09 par ses `LinkEvents` et `PreferTimes` souples (question 14 du plan : publié « refusé ») |

Avec la règle du plan appliquée, XHSTT-2014 compte **15 instances mesurables** et 10 non prises en charge (au lieu de 19 et 6). Après E3-10 (relecture de chaque contrainte obligatoire, étape 3a) : **13 mesurables** et 12 non prises en charge.

## 3. Questions

| N° | Question | Proposition | Décide | Bloque |
|---|---|---|---|---|
| E3-2 | Appliquer la règle « découpe obligatoire impossible → non prise en charge » à `xhstt.py` ? Le verdict passe de 19 à 15 mesurables (FI-PB-98, FI-WP-06, IT-I4-96, US-WS-09 sortent). | oui : c'est la règle écrite au § 4.2.2 ; un test sur une instance fictive le garde | coordinateur (vu avant tout changement du verdict, réponse du 5 déc. à E3-1) | conversion |
| E3-3 | CP-SAT refuse les contraintes déclarées, donc les 15 instances XHSTT mesurables. Que fait-on ? | le convertisseur écrit les contraintes déclarées quand aucune règle native ne suffit, et n'en écrit **aucune** quand une règle native est exacte (§ 4) ; la demande d'apprendre `d_plafond`, `d_ensemble` et `d_plage` à CP-SAT part au propriétaire des adaptateurs avant l'étape 5 ; sans elle, CP-SAT est publié « refusé » sur ces instances (question 14), jamais retiré du tableau | coordinateur ; le chef si l'on retire un adversaire | étape 5 |
| E3-4 | Événement sans salle ? | `distanciel: true`, salle nulle ; poids de `s07` à 0. XHSTT ne juge pas la salle de ces événements | coordinateur | conversion |
| E3-5 | Découpe d'un événement de durée D (ou de 2 que le jeu permet de couper) ? | parmi les découpes en morceaux de 1 et 2 : respecter `SplitEvents` et `DistributeSplitEvents` obligatoires, puis le plus petit coût de leurs versions souples, puis le moins de morceaux. Aucune découpe possible : non prise en charge (E3-2). Règle générique, aucune décision par instance | coordinateur | conversion |
| E3-6 | Créneaux ? | un créneau par `Time`, `rang` = ordre dans son `Day` ; 60 min dès 8 h si la journée tient (16 créneaux au plus), sinon `960 // n` minutes (ZA-LW-09 : 30 min) ; `suivantId` nul en fin de journée et là où une `PreferTimes` obligatoire de durée 2 interdit le début d'une double à **tous** les événements | coordinateur | conversion |
| E3-7 | Ressources ? | `Teacher` → `enseignants` ; `Class` et `Student` → feuilles sans hiérarchie (`groupes` = `groupesDirects` = `feuilles`) ; salle fixée → jeton propre à la salle ; salle à choisir → jeton propre à son domaine (`PreferResources` obligatoire), aucun jeton sans domaine ; `capacite` et `effectif` à 1 (XHSTT ne dit pas de capacité) | coordinateur | conversion |
| E3-8 | Poids des contraintes souples, propres à chaque contrainte dans XHSTT ? | une contrainte déclarée `SOUPLE` par contrainte XHSTT, avec son poids (0 à 1 000) ; `poidsDesRegles` met toutes les règles de Planner à 0, sauf `s04` au poids de `LimitIdleTimes` des classes (le plus grand s'il y en a plusieurs, approchée) ; coût quadratique ou en marche → linéaire, approchée | coordinateur | conversion |
| E3-9 | Le § 4.2.2 du plan dit `PreferTimes` → `d_plage` « exact si coût linéaire ». Or `d_plage` compte les créneaux **occupés**, XHSTT juge le **début** : exact pour une leçon de 1 créneau, approché pour une double (sauf le cas des pauses, E3-6). Corriger le plan ? | oui : correction du tableau du § 4.2.2 sur `etude/mot-16-benchmark-public`, commitée seule après cette validation ; le rapport de couverture compte la contrainte « approchée » quand elle vise une double | coordinateur | rapport de couverture |
| E3-10 | GR-PA-08 et KS-PR-11 ont une `LimitBusyTimes` **obligatoire** à minimum non nul sur un groupe de temps qui n'est pas un jour (« classes occupées aux premières heures ») ; aucune règle du contrat ne dit « être occupé ». Appliquer la règle « obligatoire ignorée → non prise en charge » ? | oui : 15 → 13 mesurables, raison publiée, jamais retirées du tableau ; test sur une instance fictive | chef | **oui** (chef, 5 déc., 18 h 30) |
| E3-11 | Un événement demande plusieurs salles (NL-KP-09 : 32 ; ES-SS-08 : 19) ; une leçon n'a qu'une salle | une **leçon d'ombre** par salle en plus, même longueur, sans enseignant ni groupe, effectif 1, jeton de sa salle ou de son domaine, liée à la leçon principale par `d_ensemble EN_MEME_TEMPS DUR` : exact | chef | **oui** (chef, 5 déc., 18 h 30) |

Questions toujours ouvertes et utiles ici : **E1-1** (chef : compiler et exécuter KHE et `validator.cc` sur le poste ; sans elle, l'aller-retour est vérifié par nos tests seulement) ; **E1-3** (chef : envoi des brouillons).

## 4. Solution

Principe : **une seule table de règles**, lue par le rapport de couverture et par la conversion, pour qu'une instance ne puisse jamais être dite « traduite » sans l'être. Ordre de préférence pour chaque contrainte : règle native exacte, puis contrainte déclarée exacte, puis approchée, puis ignorée.

| XHSTT | Contrat | Statut |
|---|---|---|
| `Time`, `Day` | créneau, `jour`, `rang` (E3-6) | exact jusqu'à 6 jours |
| Événement de durée 1 ou 2 non coupable | leçon `longueur` 1 ou 2 | exact |
| Événement découpé (E3-5) | une leçon par morceau, `enseignementId` commun | approché (découpe fixée) |
| `AvoidClashes` obligatoire | `h01` à `h03` | exact (plus strict pour une ressource non visée) |
| `AvoidUnavailableTimes` obligatoire | vœu `INDISPONIBLE` de l'enseignant ; pour une classe, un élève ou une salle fixée (instance sans salle à choisir), d'un enseignant fictif propre à la ressource ; salle quand des salles sont à choisir : `d_plage DUR` sur les salles | exact |
| `AvoidUnavailableTimes` souple | `d_plage SOUPLE` × poids sur les leçons de la ressource | exact si linéaire |
| `PreferTimes` obligatoire, autres cas | vœux `INDISPONIBLE` d'un enseignant fictif propre à la contrainte **et à l'événement** (aucun conflit inventé entre classes), sur les créneaux hors liste | exact en longueur 1, approché en longueur 2 (E3-9) |
| `PreferTimes` obligatoire qui vise **toutes les leçons doubles et rien d'autre** (attribut `Duration` 2, ou événements visés tous doubles, ex. FI-MP-06) | `suivantId` nul aux créneaux hors liste (E3-6) ; aucune contrainte déclarée | exact (moins strict que l'enseignant fictif, qui interdirait aussi de finir une double sur un créneau exclu) |
| `PreferTimes` souple | `d_plage SOUPLE` sur les créneaux hors liste | idem E3-9 |
| `SpreadEvents`, groupes de temps = jours, côté maximum | `d_plafond SEANCES`, seuil = maximum, `DUR` ou `SOUPLE` × poids | exact si linéaire et minimum nul ; sinon approché |
| `LinkEvents` | `d_ensemble EN_MEME_TEMPS` par couple (premier événement, chacun des autres) | exact en longueur 1 |
| `LimitBusyTimes`, côté maximum, par jour | `d_plafond HEURES` (créneaux de 60 min) | approché (minimum ignoré, quadratique) ; minimum seul ou groupe de temps hors jour : ignoré (E3-10) |
| `LimitIdleTimes` des classes | `s04` | approché |
| `AssignResource` / `PreferResources` d'une salle | jeton du domaine (E3-7) | exact si obligatoire ; approché (rendu dur) si souple |
| Événement à plusieurs salles | leçon d'ombre par salle en plus, `d_ensemble EN_MEME_TEMPS DUR` (E3-11) | exact |
| `ClusterBusyTimes`, `OrderEvents`, `AvoidSplitAssignments`, trous des enseignants | rien | ignoré (inchangé) |

```mermaid
sequenceDiagram
    participant A as XHSTT-2014.zip (hors dépôt)
    participant X as xhstt.py
    participant R as table de règles
    participant B as instance.v1 (hors dépôt)
    participant S as solveur du banc
    participant Y as xhstt_retour.py
    participant K as KHE (E1-1)
    A->>X: une instance
    X->>R: chaque contrainte, chaque événement
    R-->>X: statut + traduction
    X-->>X: rapport de couverture
    X->>B: si mesurable : leçons, créneaux, vœux, contraintes déclarées
    B->>S: résolution (noyau, Timefold ; CP-SAT selon E3-3)
    S->>Y: solution.v1
    Y->>K: SolutionGroup (un sous-événement par leçon)
    K-->>Y: coût d'infaisabilité et d'objectif
```

## 5. Fichiers

| Fichier | Créé / modifié | Rôle | Taille |
|---|---|---|---|
| `bench/public/xhstt_lecture.py` | créé (étape 3a) | lecture de l'instance et découpe (E3-5), sorties de `xhstt.py` pour qu'il reste sous 200 lignes | 140 |
| `bench/public/xhstt.py` | modifié | table de règles, couverture (E3-2, E3-9), option `--convertir` | 200 au plus |
| `bench/public/xhstt_conversion.py` | créé | instance XHSTT → `instance.v1` (le plan prévoyait 250 lignes dans `xhstt.py` : deux fichiers pour rester sous 200) | 200 |
| `bench/public/xhstt_retour.py` | créé | `solution.v1` → `SolutionGroup` XHSTT | 120 |
| `bench/public/tests/test_xhstt*.py` | créés ou modifiés | instance fictive, aucune donnée publique | — |

Aucun changement du contrat, du vérificateur, des adaptateurs ni du noyau ; aucune instance, brute ou convertie, dans le dépôt.

## 6. Corrections du plan parent (après validation)

1. § 4.2.2, ligne `PreferTimes` : « exact pour une leçon de 1 créneau ; approché pour une double, sauf l'interdiction d'une double à cheval sur une pause, dite par `suivantId` » (E3-9).
2. § 4.2.2 : ajouter « les adaptateurs CP-SAT et MILP refusent les contraintes déclarées » et le renvoi à la question 14 (E3-3).

## 7. Tests

- Découpe : durée 5 sans contrainte → 2 + 2 + 1 ; `SplitEvents` obligatoire sans découpe sur une durée 3 → non prise en charge ; `MaximumDuration` 1 → morceaux de 1.
- Pauses : une `PreferTimes` obligatoire de durée 2 qui exclut les fins de journée donne `suivantId` nul là, et aucune contrainte déclarée.
- Ressources : événement sans salle → `distanciel` ; salle à choisir → jeton du domaine sur chaque salle du domaine.
- Contraintes déclarées : `SpreadEvents` « au plus 1 par jour » → `d_plafond SEANCES` seuil 1 ; vérifié par `bench.verifier` sur une solution construite à la main.
- Aller-retour : solution construite → `SolutionGroup` → relue → mêmes affectations.
- Couverture et conversion d'accord : une contrainte « traduite » au rapport produit toujours sa traduction.
- Existant : `pytest bench/public` et `bench/field` verts ; aucune instance publique suivie par git.

## 8. Étapes

| Étape | Contenu | Attend |
|---|---|---|
| 3a | table de règles commune, verdict corrigé (E3-2, E3-9), rapport hors dépôt refait | ce plan validé |
| 3b | conversion des 15 mesurables, vérifiées par `bench.verifier` (entrée valide) | 3a ; E3-4 à E3-8 |
| 3c | retour au format XHSTT ; essai avec KHE | 3b ; E1-1 |
