# MOT-16a · Couverture d'ITC 2019 (étape 4) — plan court

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · aucun chantier ouvert pour MOT-16 |
| Branche | `feat/mot-16a-jeux-publics` |
| Plan parent | `mot-16-benchmark-public.md` (branche `etude/mot-16-benchmark-public`), **visé par le chef** le 5 déc. ; ce texte en précise le § 4.2.3 et le corrige sur trois lignes (§ 6) |
| Rédigé par | Claude Code (Opus 5.5), Claude n° 2, le 2026-12-05 |
| Accords du chef | question 3 : **oui**, le chef crée le compte (5 déc., soir) ; E2-1 : extension du noyau **après le verdict** de MOT-14 ; E4-6 : **non**, la règle du plan tient ; E4-12 et E4-13 : **oui** aux propositions (5 déc., 20 h 20) |
| **Validé** | **par le coordinateur, le 5 déc. à 19 h 45**, avec une correction sur E4-8 (trajets non triangulaires et `SameAttendees` obligatoire → non prise en charge) ; E4-1 à E4-5, E4-7, E4-9 à E4-11 retenues telles quelles |

Aucune ligne de code avant la ligne « Validé ». Rien de copié : ce qui suit vient du texte du site, lu le 5 déc. dans son script (`bundle.js`, pages *Format*, *Instances*, FAQ), hors du dépôt. Aucune instance n'est encore lue : leurs comptes viendront du rapport.

## 1. Objet et critère de « terminé »

Lire les 36 instances d'ITC 2019 (6 de test, 10 *early*, 10 *middle*, 10 *late*) et publier leur **rapport de couverture** : une instance n'est mesurable que si tout ce qui est obligatoire se traduit (règle du plan, § 4.2). La conversion et le retour au format officiel ne s'écrivent que pour des instances mesurables (étape 4b, E4-10).

Étape 4a terminée quand :

1. `python -m bench.public.itc2019 ..\instances-publiques\itc2019 --json <fichier hors dépôt>` lit les 36 fichiers déposés par le chef et rend, pour chacune, un verdict, ses raisons et ses notes ;
2. le verdict sort d'**une seule table de règles**, que la conversion de l'étape 4b lira telle quelle (même principe qu'XHSTT) ;
3. `telecharger.py` vérifie l'empreinte des fichiers déposés à la main (accès « compte ») et ne télécharge jamais rien derrière le compte ;
4. les tests sur une instance fictive couvrent chaque règle du § 4 ; aucune instance publique dans le dépôt.

## 2. Ce que la source établit

| Constat (texte du site) | Conséquence |
|---|---|
| Une classe choisit **une** option de temps dans sa liste : `days` (7 bits), `start` et `length` en créneaux de 5 min, `weeks` (bits), `penalty`. « All meetings of a class start at the same time, run for the same number of slots, and are placed in the same room » | une option à plusieurs jours n'a pas d'équivalent (une leçon = un jour) ; une option à un seul jour donne un créneau libre `(jour, debut, fin)` |
| Chaque classe a sa liste de salles, avec pénalité, ou `room="false"` ; « only rooms that are big enough and meet all the requirements … are listed » | domaine de salle exprimable par jetons, comme pour XHSTT ; la capacité est déjà filtrée |
| Salle indisponible : `days`, `start`, `length`, `weeks` | il faut une règle qui occupe la salle, semaines comprises |
| Trajets **de salle à salle**, en créneaux, symétriques, seuls les non nuls listés | `campusId` par salle et `trajets` par paire, défaut 0 (§ 4) |
| 19 types de distribution, chacun obligatoire ou à pénalité ; les enseignants sont dits par `SameAttendees` | ressource fictive pour `SameAttendees` et `NotOverlap` ; presque tous les autres n'ont pas d'équivalent |
| Chaque étudiant suit une classe par sous-partie d'**une** configuration de chaque cours demandé, dans la limite des places et des liens parent-enfant ; les conflits d'étudiants sont **souples** | répartition à décider par le solveur : absente du contrat (plan, § 4.2.3) |
| Statistiques publiées : « Days Per Class » = 1,00 pour 6 des 10 *early* ; « Weeks Per Class » souvent loin du nombre de semaines (tg-fal17 : 1,16 sur 14) ; 561 à 2 641 classes par instance *early* ; en moyenne 9 à 118 options de temps par classe | des instances sans classe à plusieurs jours existent ; le calendrier v1.3 sera souvent nécessaire ; la borne de 500 créneaux du service sera décisive |
| Validation : se connecter, page *Validation* ; le bouton *Upload* n'apparaît qu'après une validation réussie (FAQ W1). Le validateur exige toutes les classes placées et des inscriptions d'étudiants valides | on peut **valider sans déposer** (question 3 du plan) ; une solution sans répartition des étudiants ne passe pas |

Une limite du contrat pèse sur tout le reste : **`contraintesDeclarees` est refusé avec `calendrier`** (v1.3, § 3.7). Une instance qui a besoin du calendrier ne peut donc rien traduire par contrainte déclarée.

## 3. Questions

| N° | Question | Proposition | Décide |
|---|---|---|---|
| E4-1 | Le site ne sert les instances qu'après connexion. Comment les fait-on entrer dans le banc ? | le chef télécharge les 36 et les dépose dans `..\instances-publiques\itc2019\<nom>.xml` (chemins déjà au manifeste) ; si le site sert des archives, je règle les entrées du manifeste sur elles avant de noter les empreintes. `telecharger.py`, pour un accès « compte » : fichier présent → empreinte vérifiée, ou notée avec `--noter` ; absent → état « compte » ; jamais de réseau | chef (dépôt) ; coordinateur (code) |
| E4-2 | Le plan parent dit « temps et salles permis par classe, avec pénalité : non pris en charge ». Or le domaine de temps se dit exactement : un régime par durée (`h08`) et un enseignant fictif propre à la classe, indisponible sur les créneaux de son régime hors de ses options (`h10`, compatible avec le calendrier). | oui : domaine de temps exact ; les **pénalités** d'options (souples) sont ignorées et notées. Si une classe a des options de durées différentes, régime nul et vœux sur tous les créneaux hors domaine. Correction du § 4.2.3 après validation. Le coût obtenu diffère donc de celui d'ITC : le rapport le dit, et seul le validateur officiel donne le coût ITC | coordinateur : **retenue** |
| E4-3 | Domaine de salle ? | un jeton d'équipement par ensemble de salles distinct (même règle qu'E3-7) ; `room="false"` → `distanciel`, poids de `s07` à 0 ; `effectif` 1, la capacité étant déjà filtrée par le jeu ; pénalités de salle ignorées et notées | coordinateur |
| E4-4 | Salle indisponible ? Le plan parent la dit « non prise en charge ». | une **leçon fictive épinglée** par bloc et par jour : salle fixée, créneau du bloc, semaines du bloc, sans enseignant ni groupe : `h01` occupe la salle, semaines comprises. Exact ; ses créneaux comptent dans la borne. Correction du § 4.2.3 | coordinateur |
| E4-5 | Semaines ? | options d'une même classe aux semaines différentes → le solveur choisirait les semaines : **non prise en charge** (« semaines à choisir »). Sinon `lecons[].semaines` ; `calendrier` (W = `nrWeeks`) seulement si deux classes ou blocs n'ont pas les mêmes semaines | coordinateur |
| E4-6 | Une classe qui a **une** option à plusieurs jours, ou au 7ᵉ jour, rend l'instance « non prise en charge » (règle du plan). Pourrait-on plutôt **retirer** ces options, si chaque classe en garde une ? Le problème devient plus contraint ; une solution reste valide pour le validateur, mais ce n'est plus tout à fait l'instance publiée. | non : la règle du plan tient. Le rapport ajoute une note par instance (« mesurable si l'on retirait ces options : oui ou non ») pour une décision ultérieure | chef : **non, règle du plan** (5 déc., soir) |
| E4-7 | Étudiants ? | un cours demandé qui admet **plus d'une** combinaison de classes → « répartition des étudiants » : **non prise en charge** (plan). Une seule combinaison partout : le critère étudiants (souple) n'est pas modélisé, c'est noté, et le retour écrit l'inscription imposée. Autre voie, écartée : une feuille par combinaison (`h03`), plus stricte qu'ITC | coordinateur |
| E4-8 | Trajets ? | `campusId` = la salle, `trajets` = valeur × 5 min par paire, `trajetDefautMinutes` 0 : la matrice est reprise telle quelle. `h12` ne juge que les voisines : `SameAttendees` obligatoire est **exacte si l'inégalité triangulaire tient** sur les trajets (le lecteur la vérifie). **Sinon, l'instance est non prise en charge** (« trajets non triangulaires avec `SameAttendees` obligatoire ») : ne contrôler que les voisines serait moins strict qu'ITC, et la règle d'E4-9 vaut ici aussi. `NotOverlap` par ressource fictive : exacte sans trajet, plus stricte sinon (`h12` s'y applique aussi), notée | coordinateur : **corrigée** (5 déc., 19 h 45) |
| E4-9 | Quelles distributions traduit-on ? | **seulement** l'exact et le plus strict (§ 4) ; toutes les autres sont ignorées : obligatoire → non prise en charge, souple → poids non modélisé. Le rapport compte, par type, les instances qu'il bloque, pour que le propriétaire du contrat juge une extension, sans rien demander d'ici là | coordinateur |
| E4-10 | Que fait-on si aucune instance n'est mesurable ? | l'étape 4 s'arrête au rapport (« 0 sur 36 », raisons publiées) ; pas de conversion ni de retour sans instance à convertir. Sinon, étape 4b par un ajout à ce plan, validé avant le code ; validation en ligne **sans dépôt**, comptes du chef seulement | coordinateur ; chef pour les envois au site |
| E4-12 | La borne « corps de 5 Mio » ne se mesure que sur le JSON converti, qui vient en 4b. Que dit le rapport de 4a ? | 4a vérifie les bornes que l'on compte (créneaux, leçons, vœux, contraintes, salles) ; la taille du corps est notée « à mesurer en 4b » et se juge sur le vrai JSON : une instance qui la dépasse passe alors « hors des bornes du service » | chef : **retenue** (5 déc., 20 h 20) |
| E4-13 | Faut-il une leçon épinglée pour **chaque** bloc d'indisponibilité de salle ? | non : seulement les blocs qui chevauchent (jour, heure, semaines) au moins une option d'une classe qui peut prendre la salle ; les autres ne gênent personne, les retirer reste exact. Les blocs du 7ᵉ jour tombent ainsi d'eux-mêmes ; le rapport compte les blocs retirés | chef : **retenue** (5 déc., 20 h 20) |
| E4-11 | Part du poids souple non modélisé ? Dans ITC, les pénalités de temps, de salle et les conflits d'étudiants ne sont pas des poids par contrainte. | la part se calcule sur les **distributions souples** (pénalité × poids `distribution`) ; les trois autres critères sont notés « non modélisés », avec leur poids d'`optimization` | coordinateur |

## 4. Solution

Principe : **une table de règles**, lue par le rapport et, en 4b, par la conversion. Ordre de préférence : règle native exacte, contrainte déclarée exacte, plus stricte, ignorée. Une traduction moins stricte qu'ITC n'est jamais retenue pour une règle obligatoire (E4-8, E4-9).

| ITC 2019 | Contrat | Statut |
|---|---|---|
| Option à un jour, jours 1 à 6 | créneau `(jour, start × 5, (start + length) × 5)`, un par triplet distinct ; `rang` = ordre dans le jour ; `suivantId` nul ; leçon `longueur` 1 | exact |
| Option à plusieurs jours, ou au 7ᵉ jour | — | **non prise en charge** (E4-6) |
| Liste des options d'une classe | régime `"L<durée>"` ; enseignant fictif propre à la classe, `INDISPONIBLE` hors de ses options (aucun si elle les a toutes) | exact (E4-2) |
| Pénalité d'une option, d'une salle | — | ignorée, notée (E4-2, E4-3, E4-11) |
| Semaines d'une classe | `lecons[].semaines`, `calendrier` si nécessaire | exact ; semaines à choisir → **non prise en charge** (E4-5) |
| Liste des salles ; `room="false"` | jeton du domaine ; `distanciel` | exact (E4-3) |
| Salle indisponible | leçon fictive épinglée, pour les seuls blocs qui touchent une option d'une classe de la salle | exact (E4-4, E4-13) |
| Trajets | campus par salle, `trajets` par paire | voir E4-8 |
| `SameAttendees` | enseignant fictif propre à la contrainte (`h02`, `h12`) | obligatoire : exact si les trajets sont triangulaires, sinon **non prise en charge** (E4-8) ; souple : ignorée |
| `NotOverlap` | idem, sans trajet | obligatoire : exact ou plus strict (noté) ; souple : ignorée |
| `SameStart`, `SameTime` (sans calendrier) | `d_ensemble EN_MEME_TEMPS` (premier, chacun des autres) | plus strict (même jour exigé) ; avec calendrier : ignorée |
| `DifferentDays` (sans calendrier) | `d_ensemble JAMAIS_LE_MEME_JOUR` sur toutes les classes | obligatoire : exact ; souple : ignorée (couples comptés deux fois) |
| Les 14 autres types | — | ignorée |
| Étudiants | — | combinaison unique : note ; sinon **non prise en charge** (E4-7) |
| Taille | bornes du service : 500 créneaux, 5 000 leçons (fictives comprises), 200 000 vœux, 2 000 contraintes, corps de 5 Mio | au-delà : **non prise en charge** (« hors des bornes du service ») ; en 4a, le corps est « à mesurer en 4b » (E4-12) ; la borne de 2 000 salles du contrat est vérifiée aussi |

Comme pour XHSTT, la décision vient en deux temps : la **structure** (jours, semaines, étudiants, taille), puis chaque **distribution**. Le rapport reprend le format commun de `couverture.py`, sans changement.

## 5. Fichiers

| Fichier | Créé / modifié | Rôle | Taille |
|---|---|---|---|
| `bench/public/itc2019_lecture.py` | créé | lecture du XML (salles, trajets, blocs, cours, options, distributions, étudiants) ; combinaisons par cours ; inégalité triangulaire | 150 |
| `bench/public/itc2019.py` | créé | table de règles, rapport de couverture, ligne de commande | 200 au plus |
| `bench/public/telecharger.py` | modifié | accès « compte » : vérifier ou noter un fichier déposé (E4-1) | + 15 |
| `bench/public/manifeste.json` | modifié | empreintes des 36 après dépôt, relues, dans un commit seul | — |
| `bench/public/tests/itc2019_fictif.py`, `test_itc2019.py`, `test_telecharger.py` | créés ou modifiés | instance fictive paramétrable ; aucune donnée publique | — |
| 4b, si E4-10 le permet | `itc2019_conversion.py`, `itc2019_retour.py` | par un ajout à ce plan | — |

Le plan parent prévoyait `itc2019.py` et `itc2019_retour.py` de 250 lignes : deux fichiers en 4a pour rester sous 200. Aucun changement du contrat, du vérificateur, des adaptateurs ni du noyau.

## 6. Corrections du plan parent (après validation, commit seul)

§ 4.2.3 : « Temps et salles permis par classe » → domaine exact, pénalités ignorées (E4-2, E4-3) ; « Salle indisponible » → leçon fictive épinglée, exact (E4-4) ; « Trajets entre salles » → campus par salle, exact si l'inégalité triangulaire tient ; sinon, avec un `SameAttendees` obligatoire, non pris en charge (E4-8). § 5 : les fichiers ci-dessus.

## 7. Tests

- Structure : une option à deux jours, une au 7ᵉ jour, des semaines différentes dans une classe → non prise en charge, chacune avec sa raison ; une instance au-delà d'une borne → « hors des bornes du service ».
- Domaines : options d'une classe → vœux du fictif sur les seuls créneaux de son régime hors options ; ensemble de salles → un jeton ; bloc d'indisponibilité → une leçon épinglée par jour.
- Étudiants : deux classes dans une sous-partie d'un cours demandé → non prise en charge ; combinaison unique → note.
- Distributions : `SameAttendees` obligatoire sur des trajets triangulaires → exacte, non triangulaires → non prise en charge, avec sa raison ; trajets non triangulaires sans `SameAttendees` obligatoire → mesurable ; `DifferentDays` obligatoire avec calendrier → non prise en charge ; un type sans équivalent, obligatoire → non prise en charge, souple → part du poids comptée.
- `telecharger.py` : fichier « compte » présent et juste → « present » ; empreinte fausse → arrêt ; absent → « compte » ; aucune lecture du réseau.
- Existant : `pytest bench/public bench/field bench/verifier` vert ; aucune instance publique suivie par git ; `node scripts/verifier-neutre.mjs`.

## 8. Étapes

| Étape | Contenu | Attend |
|---|---|---|
| 4a | lecteur, table, rapport de couverture des 36 (hors dépôt), `telecharger.py`, empreintes | ce plan validé ; dépôt des fichiers par le chef (E4-1) |
| 4b | conversion, retour, validation en ligne sans dépôt | au moins une instance mesurable ; ajout à ce plan validé (E4-10) |

Risque à lever au début de 4b : le noyau et Timefold sur des créneaux qui se chevauchent (le contrat le permet, § 3 ; aucune instance du banc ne l'a encore fait).
