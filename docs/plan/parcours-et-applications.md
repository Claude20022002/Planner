# Parcours d'un établissement et découpage de Planner en applications

| | |
|---|---|
| Demande | chef, 4 déc. 2026 : « Mets en place un parcours complet de l'utilisation de Planner pour un établissement et fais un découpage en modules (apps qui seront vendues) » |
| Rédigé par | Claude Code (Opus 5.5), coordinateur, le 2026-12-04 |
| État | **proposition, à valider par le chef** (choix de produit) ; la vente reste gelée (5 nov.) : aucun prix ici |
| Sources | `docs/plan/modules/*.md` et `decisions.md` sur `main` (`25a3794a`) ; tuiles des applications dans `shared/charte/README.md` ; registre des modules (VEN-01) |

## 1. Ce qui est décidé

- **La planification est l'application de base** de Planner. Elle réunit le moteur (MOT) et la conception des emplois du temps (EDT). Le module garde l'identifiant EDT, et les fonctions en cours gardent leur numéro (chef, 4 déc.).
- **Le suivi est séparé** : appel, présences, visas des séances, heures réalisées. Il lit la planification sans la modifier (chef, 4 déc.).
- **La gestion des ressources est une application** (chef, 4 déc.) ; « ensuite le reste ».
- **Campus** : les bâtiments d'un même site forment un seul campus. Des campus éloignés sont des établissements séparés, reliés par le registre d'occupation (chef, 4 déc.).
- Planner se vend **par modules**. Un **socle** est toujours inclus ; les dépendances s'activent seules ; le menu suit les modules actifs (VEN-01).

## 2. Le parcours complet d'un établissement

Une année type, de la première visite à la rentrée suivante. Colonne « Aujourd'hui » : lu dans les fichiers de module. « Existe » veut dire en service sur `main` ; « plan » veut dire plan validé, sans code.

| # | Étape | Qui | Ce qui se passe | Application | Aujourd'hui |
|---|---|---|---|---|---|
| 1 | Découvrir | directeur | site vitrine, démonstration, demande de contact | Site (hors vente) | existe (VIT) ; démonstration gelée |
| 2 | Ouvrir l'établissement | Planner | une base par école, premier administrateur, modules choisis | Socle | à faire (PLA-05, VEN-01) |
| 3 | Se présenter | administrateur | nom, logo, couleurs, langue, profil pédagogique (primaire à université, formation) | Socle · Établissement | partiel (identité de l'école, profils du moteur) |
| 4 | Ouvrir l'année | administrateur | année, périodes, calendrier, jours fermés, horaires saisonniers | Socle · Établissement | partiel (années ME-18 ; EDT-02 à faire) |
| 5 | Créer les comptes | administrateur | enseignants, étudiants, personnel, rôles et droits, import Excel ou CSV | Socle · Personnes | existe (ADM) ; import commun à faire (ADM-03) |
| 6 | Décrire les lieux et le matériel | administrateur | sites, salles (capacité, marge, plafond), équipements, matériel réservable | **Ressources** | partiel (salles, campus ; marge en cours MOT-14 ; matériel EDT-07 à faire) |
| 7 | Décrire l'enseignement | responsable pédagogique | filières ou classes, groupes, cours, volumes, enseignants affectés | **Planification** | existe (enseignements, groupes) |
| 8 | Recueillir les contraintes | enseignants, administration | disponibilités et vœux, règles de l'école, contraintes déclarées | **Planification** | existe (disponibilités, MOT-13) |
| 9 | Vérifier avant le calcul | Planner | comptages : ce qui ne peut pas tenir, avant de calculer | **Planification** | existe (#330) |
| 10 | Calculer | administrateur | génération par le solveur, rapport lisible, versions annulables | **Planification** | existe (Timefold) ; noyau en intégration (MOT-14) |
| 11 | Ajuster | administrateur | déplacer une séance, réparer, forcer une règle souple | **Planification** | maquette (CU-04) |
| 12 | Publier | administration | préparation, publication, PDF, courriels, agenda (ICS), application mobile | **Planification** | existe (au mois ; EDT-08 pour semestre et année) |
| 13 | Vivre la semaine | tous | imprévus, reports proposés puis validés, réservations, examens et surveillances | **Planification** et **Ressources** | existe ; convocations EDT-06 à faire |
| 14 | Faire l'appel | enseignant | appel par QR code, trois statuts, appel après coup, hors ligne | **Suivi** | existe |
| 15 | Compter les heures | administration | visa des séances, heures réalisées, « Mon service » | **Suivi**, puis **Vacataires et heures** | partiel (visa, service) ; paie à faire (RHP) |
| 16 | Enseigner en ligne | enseignant, étudiant | espace de cours, supports, devoirs, quiz, jeux, bibliothèque, IA | Espace de cours · Quiz et jeux · Bibliothèque | existe (IA : fournisseur non choisi) |
| 17 | Évaluer | enseignant, jury | notes, crédits, jurys, bulletins | Évaluations | à faire (VSC-04, VSC-08) |
| 18 | Informer les familles | administration | annonces, absences prévenues, compte famille | Annonces · Vie scolaire et familles | annonces et notifications existent ; familles à faire (VSC-02, VSC-03) |
| 19 | Délivrer des documents | secrétariat | attestations et certificats vérifiables | Documents vérifiables | plan (DOC-01, #314) |
| 20 | Recruter l'année suivante | admissions | candidatures, accréditations, inscription | Inscriptions | plan (INS-01 #315, INS-03 #320) |
| 21 | Encaisser | caisse | frais, caisse, reçus, relances ; paiement en ligne | Frais et caisse · Paiements en ligne | plan (FIN-01 #316) ; paiements : rien |
| 22 | Piloter | direction | tableaux de bord : occupation, charge, présence, trésorerie | Pilotage | partiel (statistiques de l'emploi du temps) |
| 23 | Rendre compte à l'État | administration | Massar et autres connecteurs | Échanges avec l'État | rien |
| 24 | Clore et reconduire | administrateur | archiver l'année, reconduire la structure, recommencer en 4 | Socle · Planification | partiel (années) |

**Le fil rouge.** Tout part des étapes 6 à 12. Les ressources décrivent *où*, la planification décide *quand* et *avec qui*. Toutes les autres applications lisent ce résultat : le suivi (qui était là), les heures (qui a fait cours), les familles (où est l'enfant), le pilotage (ce qui a été fait).

## 3. Le découpage en applications

### 3.1 Le socle, toujours inclus

| Application | Contenu | Module du plan |
|---|---|---|
| **Établissement** | identité, profil pédagogique, années et périodes, calendrier, réglages, registre des modules | ADM, PLA, VEN-01 |
| **Personnes** | comptes, rôles et droits, import, connexion (et identité fournie aux applications partenaires) | ADM |
| **Annonces et notifications** | messages, notifications, envoi vers les téléphones | COM |
| **Application mobile** | un canal, pas une application vendue : chaque application achetée y apparaît | MOB |

### 3.2 Les applications vendues

| Rang | Application | Contenu | Dépend de | Module du plan | Tuile existante |
|---|---|---|---|---|---|
| **1 · base** | **Planification** | enseignements et groupes, disponibilités, règles et contraintes, vérification, calcul, ajustement, préparation, publication, PDF et agenda, reports et imprévus, planification des examens | socle ; **Ressources** | EDT (MOT fondu) | « Emploi du temps » et « Enseignements » |
| **2** | **Ressources** | sites et campus, salles (capacité, marge, plafond), équipements, matériel réservable, réservations ; plus tard, les stocks | socle | EDT (salles, campus, réservations), EDT-07, STK | aucune |
| 3 | **Suivi** | appel, présences, visas, heures réalisées, assiduité | Planification | EDT (appel, présences), VSC (appel) | « Présences » |
| 4 | Vacataires et heures | service des enseignants, vacataires, état de paie | Suivi | RHP | « Vacataires et heures » |
| 5 | Vie scolaire et familles | élèves et responsables, absences prévenues, discipline, activités | Suivi | VSC, COM | « Vie scolaire et familles » |
| 6 | Évaluations | notes, crédits, jurys, bulletins, mémoires | Planification (examens) | VSC-04, VSC-08, VSC-10, VSC-11 | « Évaluations, crédits et jurys » |
| 7 | Espace de cours | supports, devoirs, sondages, échanges | Planification (classes) | COU | « Espace de cours » |
| 8 | Quiz et jeux | studio quiz, quiz en direct, jeux pédagogiques | Espace de cours | QUI, JEU | « Quiz et jeux » |
| 9 | Bibliothèque | fichiers, ressources partagées | socle | BIB | « Bibliothèque » |
| 10 | Inscriptions | candidatures, admissions, accréditations, réinscription | socle | INS | « Inscriptions » |
| 11 | Frais et caisse | frais, caisse, reçus, relances, export comptable | Inscriptions | FIN | « Frais et caisse » |
| 12 | Paiements en ligne | paiement, rapprochement | Frais et caisse | PAI | « Paiements en ligne » |
| 13 | Documents vérifiables | attestations, certificats | Inscriptions ou Évaluations | DOC | « Documents vérifiables » |
| 14 | Pilotage | tableaux de bord de la direction | toute application active | PIL | « Pilotage » |
| 15 | Échanges avec l'État | Massar, puis autres connecteurs | Vie scolaire ou Évaluations | ETA | « Échanges avec l'État » |
| 16 | Stages | offres, conventions, tuteurs | Inscriptions | STA | « Stages » |
| 17 | Formation et financeurs | formation continue, financeurs, assiduité | Planification, Suivi | FOR | « Formation et financeurs » |
| — | Option IA | assistant de l'enseignant, tuteur | Espace de cours | IAG | — |
| — | Plus tard | services annexes (cantine, transport, internat), réseaux d'écoles | — | SER, GRP | — |

### 3.3 Trois remarques sur ce découpage

1. **« Enseignements » rejoint Planification.** La tuile existe à part. Mais la structure pédagogique (classes, groupes, cours, volumes) est l'entrée même du calcul : sans elle, la planification n'a rien à planifier. On peut en faire une partie de Planification, ou du socle (question 2).
2. **Ressources a besoin d'une tuile** (charte, VIT-09). Elle prendrait les salles, les campus et les réservations, aujourd'hui dans EDT. Le solveur continue de lire ces données ; seul le propriétaire des tables change (question 3).
3. **Le suivi existe déjà**, sous la tuile « Présences ». Le renommer « Suivi » couvre aussi les visas et les heures réalisées (question 4).

## 4. Ce qu'il faudrait pour vendre ainsi

- **VEN-01**, le registre des modules : dépendances, activation, menu. C'est le préalable technique.
- **PLA-05**, la création d'une école par une commande : une base par école.
- **Fichiers de module** à mettre à jour après le visa :
  - « Planification » (EDT avec MOT fondu) ;
  - un nouveau fichier « Ressources » (code proposé : RES) ;
  - un fichier « Suivi » (code proposé : SUI), ou une section d'EDT (question 5) ;
  - `docs/plan/README.md` et `suivi.md`, par le coordinateur.
- **Les prix** restent hors de ce document : la vente est gelée, et aucun des quatre prix qui ont circulé n'est en vigueur.

## 5. Questions au chef

1. **Socle** : Établissement, Personnes, Annonces et notifications, et l'application mobile comme canal ? Proposition : oui.
2. **Enseignements** : dans Planification ? Proposition : oui, la structure pédagogique est l'entrée du calcul ; la tuile « Enseignements » devient un écran de Planification.
3. **Ressources** : sites, campus, salles, équipements, matériel réservable et réservations, puis les stocks (STK) ? Les **enseignants** restent dans Personnes, et leurs disponibilités dans Planification ? Proposition : oui aux deux.
4. **Suivi** : renommer la tuile « Présences » en « Suivi » ? Proposition : oui.
5. **Codes** : RES pour Ressources, et SUI pour Suivi en module à part ? Proposition : oui. Les fonctions en cours gardent leur numéro.
6. **Ordre des applications** : le rang du § 3.2 (Planification, Ressources, Suivi, puis vacataires, vie scolaire, évaluations…) devient-il l'ordre de travail après MOT-14 ? Proposition : oui, sous réserve des chantiers ouverts (3 au plus).
7. **Planification sans Ressources** : peut-on vendre Planification seule ? Proposition : non. Ressources est **incluse** dans Planification, et vendue seule pour une école qui ne veut que les réservations.
