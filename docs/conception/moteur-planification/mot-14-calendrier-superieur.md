# MOT-14 · Calendrier du supérieur : heures, dates, groupes décalés — conception

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · programme MOT-14, demande directe du chef (3 déc. 2026). Lève l'écart F-1 pour le supérieur |
| Branche | `feat/mot-14-calendrier`, depuis `main` `202bc604`, dossier `..\travaux-planner\mot-14-calendrier` |
| Taille | **L, migration** (0099, libre, à réserver après le visa) |
| Rédigé par | Claude Code (Opus 5.5), coordinateur, le 2026-12-03 |
| **Validé** | par Claude20022002 le 2026-12-03, avec les propositions des questions 2 à 17 (question 1 ouverte) |

Équations : `docs/MODELE_MATHEMATIQUE.md` § 5.2 (branche `etude/mot-14-banc-solveur`). Pratiques observées ailleurs : `docs/PROCESSUS_ETABLISSEMENTS_PRIVES.md`, même branche.

## 1. Objet et critère de « terminé »

**Décisions du chef (3 déc.)** : « Chaque cours au supérieur possède un nombre d'heures, et un planning possède un début et une fin ; chaque groupe ne commence pas forcément à la même date et certaine… » (message interrompu : **question 1**) ;
dates **par groupe** et **par cours et groupe**, la seconde l'emportant ; marge, OR-Tools et comptages : décidés à part.

**Terminé quand** :

- un cours de 30 h pour un groupe qui commence six semaines après les autres est planifié **dans ses dates**, ses 30 h tenues ou le manque dit **avant** le déploiement, en heures ;
- deux cours dont les semaines ne se croisent pas peuvent prendre le même créneau, la même salle et le même enseignant (aujourd'hui : refusé, F-1) ;
- le nombre de séances par semaine se **déduit** des heures et des dates ; la saisie actuelle reste une valeur imposée possible ;
- la date la plus fine l'emporte, et l'écran dit d'où vient la date appliquée ;
- sans aucune date saisie : **même problème, même score, même planning** qu'aujourd'hui, au point près (test de référence) ;
- le vérificateur du banc, écrit d'après le contrat seul, est d'accord avec le moteur ; mutants tués ; CI verte, parcours compris.

## 2. Ce qui existe

| Quoi | Où | Pour ce plan |
|---|---|---|
| Heures d'un cours : `CoursComposante.volume_heures` ; `Enseignement.heures_prevues` | `backend/models/CoursComposante.js`, `Enseignement.js` | réutilisées. Tenues **au déploiement** seulement (`deploiement.js:102-148`), inconnues du calcul |
| Début et fin d'un planning : la période | `models/Periode.js` (`date_debut`, `date_fin`, `nb_semaines`) | réutilisés : valeur par défaut de tout le monde |
| Rythme d'une composante : `semaine_debut`, `semaine_fin`, `seances_par_semaine` | `models/CoursComposante.js` ; lus à `deploiement.js:96-97` et `probleme.js:123` | gardés. `seances_par_semaine` est accepté jusqu'à **20** à la saisie (`validationMiddleware.js:430`) et **ramené à 6 sans le dire** (`probleme.js:123`) |
| Date par groupe, par cours et groupe | **rien** | à créer |
| Conflits selon les semaines | **rien** : `probleme.js` n'envoie aucune date | à créer |
| Jours fermés : fériés, vacances, examens, avec portée et plage horaire | `models/Evenement.js` ; contrôlés au déploiement (`affectationRules.js`, « Événements bloquants ») | à envoyer au calcul |
| Occupations déjà en place : épinglées dès **deux** dates, sur toute la semaine type | `probleme.js:176-200` | à dater : elles n'occuperont que leurs semaines |
| Indisponibilité d'un enseignant : prise seulement si elle couvre toute la période | `probleme.js:232` | à dater aussi |
| Reste de volume : dernière séance raccourcie | `volume.js:29` | inchangé |

Le groupe est annuel (`Groupe.annee_scolaire`) et la période est un semestre : une date « par groupe » doit donc être **par groupe et période** (question 3). `EnseignementGroupe` est déjà le couple (cours, groupe) de la période.

## 3. Questions et réponses

| N° | Question | Proposition par défaut | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **Suite de votre message** : « chaque groupe ne commence pas forcément à la même date et certaine… » ? | aucune supposée | plan validé le 3 déc. ; **la suite du message reste attendue** : si elle change une règle, ce plan se corrige et se revalide | — |
| 2 | Un « cours » pour la date la plus fine : le module entier, ou sa partie (CM, TD, TP) ? | **la partie** : c'est l'enseignement, déjà relié au groupe. L'écran permet de poser la même date pour tout le module en un geste | **oui** (3 déc.) | données |
| 3 | La date d'un groupe vaut-elle pour l'année ou pour une période ? | **par période** (S1 et S2 peuvent différer) | **oui** (3 déc.) | migration |
| 4 | Un TD sans date hérite-t-il de sa promotion ? | **oui**, de l'ancêtre le plus proche qui en a une ; sinon la période. Ordre complet : cours et groupe, cours et ancêtre, groupe, ancêtre, période | **oui** (3 déc.) | priorité |
| 5 | **Séance commune** (un CM pour quatre TD) quand un TD commence plus tard : on attend tout le monde, ou on commence sans lui ? | **on commence** (union des semaines) ; le groupe en retard n'occupe que ses semaines, et le calcul affiche ses **heures manquantes** par cours, pour décider d'un rattrapage ou d'un groupe à part | **oui** (3 déc.) | calcul |
| 6 | Un cours et groupe peut-il dépasser les dates du groupe ou de la période ? | du groupe : **oui**, la plus fine l'emporte, avec un avertissement ; de la période : **non**, refusé à la saisie | **oui** (3 déc.) | saisie |
| 7 | Une date de début en milieu de semaine : la semaine est-elle active ? | **oui**, les seuls jours compris dans les dates sont utilisables | **oui** (3 déc.) | calcul |
| 8 | Le nombre de séances par semaine est-il déduit ? | **oui** : séances = heures ÷ durée, par semaine = séances ÷ semaines actives, arrondi au-dessus. `seances_par_semaine` saisi l'emporte ; plafond porté de 6 à **12**, au-delà refus écrit, jamais de coupe silencieuse | **oui** (3 déc.) | calcul |
| 9 | « CM avant TD » (préférence) : dans la semaine, ou dans le semestre ? | **dans le semestre** : le *i*-ième TD après le *i*-ième CM ; dans la semaine type, la règle actuelle pèse 57 à 59 % du coût à 300 étudiants, 36 % à 800, 22 % à 2 000 (quatre instances, premier relevé, non gelé) | **oui** (3 déc.) | préférence, peut attendre |
| 10 | Quand il faut deux séances par semaine au début et une ensuite, lesquelles s'arrêtent ? | la **dernière** séance de la semaine s'arrête dès que les heures sont tenues ; aucune séance ne change de créneau | **oui** (3 déc.) | calcul |
| 11 | Un groupe peut-il changer de créneau en cours de période (nouvelle semaine type à chaque changement) ? | **non** en première version : un créneau par séance, pour toutes ses semaines | **oui** (3 déc.) | modèle |
| 12 | Heures non plaçables : le calcul échoue, ou il rend le meilleur planning avec le manque ? | **il le rend**, le manque au niveau **moyen** (indispensable, jamais compensé par une préférence), et le dit par cours et groupe | **oui** (3 déc.) | calcul |
| 13 | Un jour férié dans les semaines actives : perdu ou rattrapé ? | **rattrapé** dans les semaines restantes si les dates le permettent (c'est déjà ce que fait le déploiement) ; le calcul préfère les jours moins touchés | **oui** (3 déc.) | calcul |
| 14 | Le plafond d'heures par semaine de l'enseignant entre-t-il au calcul en même temps (les semaines le rendent enfin calculable) ? | **non, à part** : c'est le plan de la marge étendue (catalogue § D.6) | **oui** (3 déc.) | périmètre |
| 15 | Quel moteur d'abord : le noyau ou Timefold ? | **banc et noyau d'abord**, puis Timefold (service en place), sur branches mesurées ; déploiement et écrans ensuite. Aucune bascule du produit vers le noyau ici | **oui** (3 déc.) | ordre |
| 16 | Alternance (semaines en entreprise) : par les mêmes dates ? | **pas maintenant** : le modèle accepte des semaines non continues (masque), l'écran ne saisit qu'un début et une fin | **oui** (3 déc.) | périmètre |
| 17 | Qui peut saisir ces dates ? | administrateur et responsable de filière sur sa filière, comme la maquette | **oui** (3 déc.) | droits |

## 4. Solution

**Principe.** Chaque séance reçoit un **masque de semaines actives**, calculé avant le solveur d'après les dates. Deux séances ne se gênent que si leurs horaires **et** leurs semaines se croisent. C'est la condition d'ITC-2019 (semaines, jours, début, durée :
Holm et al., MIP d'ITC-2019, § 4.2.9, lu), en plus simple : le masque est une **donnée**, pas une décision. Une période de 62 semaines tient dans un entier de 64 bits.

```mermaid
flowchart LR
  P["Période"] --> R{"Date la plus fine"}
  G["Groupe et période<br/>(hérité de l'ancêtre)"] --> R
  CG["Cours et groupe"] --> R
  R --> M["Masque de semaines<br/>par séance et par groupe"]
  H["Heures du cours"] --> N["Séances par semaine"]
  M --> N
  M --> S["Calcul : conflit si<br/>horaires ET semaines se croisent"]
  N --> S
  F["Jours fermés"] --> S
  S --> D["Déploiement : dates du masque"]
  S --> B["Bilan : heures manquantes<br/>par cours et groupe"]
```

**Trois modèles comparés**

| Modèle | Décide | Taille | Retenu |
|---|---|---|---|
| **A. Masque fixe, un créneau par séance** | créneau, salle | celle d'aujourd'hui ; le graphe des conflits **perd** des arêtes | **oui** : stable pour l'étudiant, comptages justes par segment |
| B. Une semaine type par segment | créneau, salle, par segment | × segments, plus un coût de stabilité | non (question 11) |
| C. Chaque séance datée (langage UTP) | semaine, créneau, salle | × semaines | non : perd la régularité hebdomadaire |

**Segments.** Les dates de changement découpent la période en segments (semaines de mêmes masques). Les règles « par jour » (heures, trous, campus, trajet, contraintes déclarées) se comptent **par segment**, pondérées par son nombre de semaines ; les règles par séance par $|A(\ell)|$.
Sans date, un seul segment de **poids 1** : mêmes nombres qu'en v1.2. Nombre de segments et coût sur le noyau : **non mesurés** (aucun code permis) ; mesure à l'étape 2, avec critère d'arrêt : si le noyau perd plus de la moitié de ses évaluations par seconde à 8 segments, on s'arrête et on revient au chef.

**Noyau** : matrice de conflits déjà statique (`bench/kernel/java/Donnees.java:170`) : il suffit d'y exiger des semaines communes ; les compteurs par (ressource, créneau) passent à (ressource, créneau, segment). **Timefold** : `Occupation` gagne le segment. **Vérificateur** : semaine par semaine, sans segments,
donc écrit autrement que le moteur (indépendance). **Contrat** : v1.3, champs facultatifs `semaines` par leçon et par groupe, `joursFermes`, `volumeMinutes`.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0099-dates-groupes.js` | créé | § 6 | 60 |
| `backend/models/GroupePeriode.js` ; `EnseignementGroupe.js` | créé ; modifié | dates facultatives | 40 ; +10 |
| `backend/services/planning/dates.js` | créé | règle de priorité et héritage (fonction pure) | 150 |
| `backend/services/generation/timefold/semaines.js` | créé | masques, segments, séances par semaine | 200 |
| `probleme.js` (291 lignes, à ne pas grossir), `deploiement.js`, `avertissements.js` | modifiés | envoient et lisent les masques ; heures manquantes | +40 |
| `solver/…/domain/Lecon.java` (292 lignes, à découper), `Occupation.java`, contraintes par jour | modifiés | segment | — |
| `bench/` : contrat v1.3, schémas, vérificateur, générateur, noyau, oracle CP-SAT | modifiés | banc d'abord | — |
| `frontend/` : dates du groupe, dates d'un cours pour un groupe, bilan | créés | après le moteur, conception d'écran à part | — |

## 6. Données et migration

Migration **0099**, « étendre » seulement, réversible, sans reprise de données :

- `GroupesPeriodes(id_groupe, id_periode, date_debut NULL, date_fin NULL)`, clé (`id_groupe`, `id_periode`), propriétaire MOT ;
- `EnseignementGroupes` : `date_debut NULL`, `date_fin NULL`. Sur une base existante : tout nul, donc aucun changement.

`semaine_debut` et `semaine_fin` de la composante restent : ils se lisent comme une date de niveau « cours, tous groupes », entre « cours et groupe » et « groupe ».

## 7. Sécurité, isolation et exigences produit

Aucune donnée personnelle nouvelle. Droits : question 17. Base par école : tables dans la base de l'école, lues par la connexion du modèle. EP-4 : chaque manque dit son cours, son groupe, ses heures et quoi faire. EP-10 : mesure avant/après. Aucun pays supposé : les jours fermés viennent des événements de l'école.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M18 | étude 14 (supérieur oublié) | appliquée | groupes décalés, CM/TD/TP, vacataires |
| M1 | étude 14 (emploi du temps non calculé) | appliquée | les heures entrent dans le calcul et le manque s'explique |
| — | Hyperplanning 2018 : « Dates d'entrée et de sortie des groupes » | appliquée | confirme l'usage : c'est une fonction connue des éditeurs du supérieur |
| — | UniTime, Untis : motifs de dates, groupes de cours datés | appliquée en partie | début et fin ; motifs alternés plus tard (question 16) |

Public : le supérieur d'abord ; le masque sert ensuite au collège (semaines A/B) et à la formation, sans rien changer au modèle.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A. Élève sans appareil | sans objet : la date se lit dans l'emploi du temps imprimé ou affiché existant | — |
| B. Connexion lente | écran d'administration, deux champs de date : poids à mesurer dans la PR | mesure EP-19 |
| C. Ordinateur et projecteur, ou rien | sans objet : travail d'administration | — |

## 8. Tests

- Priorité : table des cinq niveaux, héritage, date hors période refusée (fonction pure).
- Masques : début en milieu de semaine, férié, période de 62 semaines, groupe sans semaine active (refus écrit).
- **Non-régression** : sans date, `probleme` et score identiques, octet pour octet, sur le jeu de démonstration.
- Métamorphiques, **à nombre de séances fixé** : retirer une semaine d'un masque ne crée jamais de conflit ; toutes les dates égales à la période = aucune date. (Sans cette précaution, raccourcir des dates ajoute des séances par semaine : aucune monotonie.)
- Cas miroir : deux groupes aux semaines disjointes, un enseignant, une salle, un créneau : faisable **seulement** grâce aux dates.
- Vérificateur contre moteur : 40 instances à dates, 0 écart ; mutants (ignorer les masques, union pour intersection, priorité inversée) tués.

## 9. Étapes de livraison

1. Ce plan, visé ; réservation de 0099 ; `suivi.md` par le coordinateur.
2. Contrat v1.3, générateur d'instances à dates et vérificateur (Codex), puis noyau (Codex), mesure du coût par segment (coordinateur, serveur libre). **Point d'arrêt** : mesure montrée au chef.
3. Timefold (branche mesurée, sans fusion).
4. Migration, priorité, `semaines.js`, `probleme.js`, `deploiement.js`, avertissements.
5. Écrans (conception à part), parcours.
6. Mise à jour des comptages par segment (`feat/mot-14-comptages*`, une fois fusionnées).

## 10. Risques et retour arrière

Compteurs × segments : mesure à l'étape 2 avec seuil écrit. Séance commune mal comprise (question 5) : le bilan montre les heures de **chaque** groupe. Retour : dates vides = comportement d'aujourd'hui ; la migration se défait sans perte tant qu'aucune date n'est saisie.

## 11. Hors périmètre

Alternance et semaines A/B (16), changement de créneau en cours de période (11), plafond hebdomadaire (14), examens, Ramadan (inchangé : `ramadan.js` au déploiement), choix du moteur du produit, marge de capacité (plan à part).
