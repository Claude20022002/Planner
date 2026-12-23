# Session du 3 décembre 2026 · MOT-14 · CX-11

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT-14, étude demandée par le chef |
| Branche | `etude/mot-14-generateur` |
| Dossier de travail isolé | `..\travaux-planner\mot-14-codex-local\cx11\work` |
| Base commune | `20f96c86` |
| Dernier commit de code | `cd937505` |

## Plan

Les cinq variantes de la mission sont greffées sur les emplois du temps `S1-medium` à `S4-medium`, pour les graines 401 à 403. Chaque greffe ajoute des leçons et des ressources dédiées. Le certificat sous `meta.infeasibility_proof` identifie les leçons par les types de salle requis et les créneaux par jour et rang. Ces sélecteurs résistent à la permutation et au renommage. [Mission CX-11](../../bench/tasks/TASK-CX-11-hard-infeasible.md)

## Fait

| Variante | Contradiction |
|---|---|
| `clique` | Trois leçons pour deux créneaux. Chacune des trois paires partage un enseignant différent. |
| `half_day` | Trois séances doubles pour un groupe. Chacun des deux segments de trois créneaux en loge une. |
| `travel` | Un groupe occupe deux créneaux contigus dans deux salles de campus différents. Le trajet requis est de 30 minutes. |
| `daily_cap` | Un créneau ajouté au premier jour porte à 540 minutes les neuf séances obligatoires d’un groupe, dont le plafond quotidien est de 480 minutes. |
| `windows` | Trois leçons aux enseignants et groupes distincts demandent la même salle durant deux créneaux communs. |

`cd937505` livre les greffes, les tests des certificats et l’exécuteur de mesure. Le dépôt Git partagé refuse la création du verrou `ORIG_HEAD`. La branche a été avancée de `3147b45c` à `20f96c86` dans le dépôt isolé, puis le lot a été livré par bundle.

## Vérifié

- La suite générateur et vérificateur passe avec 136 tests et 1 906 sous-tests en 31,44 s. Les 83 tests propres à CX-11 passent en 11,73 s. La CLI a exporté `half_day` avec son certificat.
- Les 60 certificats sont revérifiés indépendamment et les comptages hebdomadaires passent pour les groupes, chaque enseignant avec ses indisponibilités, et toutes les unions de familles de salles admissibles. Les quatre variantes historiques servent de contrôles positifs. Les dix empreintes historiques correspondent à la base avant CX-11.
- Les 240 témoins réduits passent `bench.verifier`. Chacun conserve la solution plantée et complète le certificat après retrait de l’une de ses leçons. Les cinq certificats ont aussi été revérifiés après permutation et renommage.
- Les 60 enveloppes passent le schéma du banc à `a8f5cd9b`. La fusion à blanc sur cette tête est passée sans conflit.

## Campagne

CP-SAT a rendu `INFEASIBLE` sur les 60 instances. Le temps de recherche va de 0,201 à 35,502 s, pour un total de 2,858 à 66,504 s. Sur les 60 essais initiaux, le noyau a rendu 59 fois `unknown` et une fois `timeout` sur `clique` S4, graine 402, après 10,381 s. La reprise à budget identique a rendu `unknown` en 9,451 s. Le statut initial figure au tableau.

Les trois valeurs de chaque cellule suivent l’ordre 401, 402, 403. Le temps de preuve est le temps de recherche CP-SAT et le total inclut la construction du modèle. Mesures séquentielles au profil `core`, un fil, limite de 120 s pour CP-SAT 9.15.6755 et de 10 s pour le noyau CX-10 sur Java 17.0.20 (build 1). Les 120 relevés initiaux et les reprises sont dans `..\mot-14-codex-local\cx11\mesures-cx11.jsonl` et `reprises-cx11.jsonl`.

| Variante | Taille | CP-SAT, preuve (s) | CP-SAT, total maximal (s) | Noyau, statut |
|---|---:|---:|---:|---|
| `clique` | S1 | 0,356 / 0,202 / 0,201 | 4,741 | unknown / unknown / unknown |
| `clique` | S2 | 1,674 / 1,331 / 1,142 | 5,268 | unknown / unknown / unknown |
| `clique` | S3 | 3,768 / 5,000 / 4,610 | 15,015 | unknown / unknown / unknown |
| `clique` | S4 | 19,672 / 31,199 / 35,502 | 66,504 | unknown / timeout / unknown |
| `half_day` | S1 | 0,447 / 0,611 / 0,551 | 13,670 | unknown / unknown / unknown |
| `half_day` | S2 | 0,890 / 0,759 / 1,020 | 10,775 | unknown / unknown / unknown |
| `half_day` | S3 | 3,600 / 5,276 / 4,766 | 14,770 | unknown / unknown / unknown |
| `half_day` | S4 | 12,016 / 13,795 / 18,504 | 40,059 | unknown / unknown / unknown |
| `travel` | S1 | 0,306 / 0,229 / 0,240 | 4,144 | unknown / unknown / unknown |
| `travel` | S2 | 1,663 / 1,404 / 1,689 | 6,184 | unknown / unknown / unknown |
| `travel` | S3 | 3,885 / 4,299 / 4,416 | 12,655 | unknown / unknown / unknown |
| `travel` | S4 | 12,524 / 9,984 / 11,922 | 25,026 | unknown / unknown / unknown |
| `daily_cap` | S1 | 1,443 / 1,173 / 0,959 | 5,513 | unknown / unknown / unknown |
| `daily_cap` | S2 | 3,186 / 3,283 / 4,408 | 8,565 | unknown / unknown / unknown |
| `daily_cap` | S3 | 13,207 / 14,963 / 11,795 | 25,027 | unknown / unknown / unknown |
| `daily_cap` | S4 | 34,832 / 33,110 / 32,562 | 51,185 | unknown / unknown / unknown |
| `windows` | S1 | 0,263 / 0,228 / 0,253 | 4,090 | unknown / unknown / unknown |
| `windows` | S2 | 0,581 / 0,721 / 0,456 | 4,761 | unknown / unknown / unknown |
| `windows` | S3 | 0,810 / 0,823 / 0,899 | 7,497 | unknown / unknown / unknown |
| `windows` | S4 | 1,558 / 1,629 / 1,507 | 13,591 | unknown / unknown / unknown |

## État laissé

CX-11 est livré au coordinateur pour relecture et intégration. Le corpus mesure cinq contradictions locales répétées sur des bases de quatre tailles. Les variantes CX-11 exigent une base sans contraintes déclarées, suivant le périmètre accepté par l’adaptateur CP-SAT du banc.

## Recette du coordinateur

Depuis le dossier du banc, importer le bundle et intégrer les commits sur la tête courante après relecture.

```powershell
git fetch "..\boites\codex\sortie\2026-12-03-mot-14-cx11.bundle" refs/heads/etude/mot-14-generateur
..\bench-venv\Scripts\python.exe -B -m pytest bench/generator/tests bench/verifier/tests -q
..\bench-venv\Scripts\python.exe -B -m bench.generator.tests.mesurer_variantes_dures --out "..\mot-14-cx11-relecture.jsonl"
```

## Commandes pour le chef

Le chef lance ces commandes depuis le dossier du banc après intégration et décision de publication.

```powershell
git push -u origin etude/mot-14-banc-solveur
gh pr create --base main --head etude/mot-14-banc-solveur --title "MOT-14 : audit et banc du solveur" --fill
```

## Prompt de reprise

> Reprends MOT-14 sur `etude/mot-14-banc-solveur`. Lis AGENTS.md, TASK-CX-11 et cette fiche. Importe le bundle CX-11 sur la tête courante, relis les certificats et rejoue les tests du générateur et du vérificateur. La campagne a utilisé S1 à S4 en tension moyenne, graines 401 à 403, un seul calcul lourd à la fois. Conserve les statuts initiaux des mesures lors de la recette. Les instances paires CB-CTT d’ITC-2007 restent scellées.
