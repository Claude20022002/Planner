# VSC · Vie scolaire

**Objet** : ce qu'une école privée achète d'abord, et que Planner n'a pas encore :
- élèves et familles ;
- inscriptions ;
- affectation aux groupes de langue et d'option ;
- absences prévenues aux parents ;
- notes, bulletins et conseil de classe ;
- Massar.

**Hors module** :
- l'appel lui-même : il existe déjà ; son module propriétaire est [SUI · Suivi](SUI-suivi.md) depuis le 4 déc. (avant : EDT) ; VSC-03 et VSC-06 s'appuient dessus ;
- les frais : FIN ;
- l'espace parents dans l'application : MOB-05.

**Tables possédées** (après VSC-01) : `Etudiant`, `Appartenir`, et les tables nouvelles du scolaire (responsable légal, inscription, évaluation, note, période de notes, bulletin). La présence (`AppelSeance`, `Presence`, `SignalementPresence`) est à [SUI](SUI-suivi.md) depuis le 4 déc.

## Ce qui existe

- **Appel** (QR code, trois statuts, signalements, téléphone de l'étudiant, projection) : décrit dans [SUI](SUI-suivi.md) depuis le 4 déc.
- **`Etudiant` dépend de `Users`** : la clé est `id_user`, et `Users.email` et `password_hash` sont obligatoires. **Un élève ne peut donc pas exister sans compte.** Décision du 8 novembre : un élève a un compte, créé par son établissement ; reste à savoir avec quoi se connecte un enfant sans adresse (Q-20).
- **Champs obligatoires propres au supérieur** : `Cours.semestre`, `Cours.volume_horaire`, `Cours.type_cours`, `Groupe.id_filiere`.
- **Projets de filière (VSC-15, en recette)** : dans Applications, les groupes et enseignants concernés consultent les projets publiés, les jalons, la fiche imprimable et les pièces. Le responsable de filière et la planification habilitée préparent, publient et retirent les projets. [Contrat et droits](../../api/projets-filiere.md).
- **Conception C-5** : le plan du document et 14 questions, dans [conception-c5](../../conception/vie-scolaire/conception-c5-modele-donnees-scolaire.md). Le plan attend la validation du chef de projet avant d'être rempli.

## Actions par rôle

Recopié du [parcours et applications](../parcours-et-applications.md), § 5, validé par le chef le 4 déc. Ce que le module apporte à l'administration est vendu ; les actions des rôles sont gratuites pour la personne. ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4 du document).

**Évaluations**

- **Vendu** : oui.
- **Scolarité, administration** : maquettes, crédits, jurys, bulletins, relevés, mémoires.
- **Enseignant** : ★ saisir les notes de sa classe (question 2) ; siéger en jury.
- **Étudiant** : voir ses notes et relevés ; réclamer sur une note.
- **Parent** : voir les bulletins.

**Vie scolaire et familles**

- **Vendu** : oui.
- **Scolarité, administration** : dossier de l'élève, responsables, discipline, activités, absences prévenues.
- **Enseignant** : noter un incident ; écrire aux familles.
- **Étudiant** : voir ses sanctions et activités.
- **Parent** : compte famille ; prévenir une absence ; écrire à l'école.

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| VSC-01 | **Modèle de données du scolaire** (conception seule, avec diagrammes) : entités, correspondance avec le supérieur, profils, plusieurs écoles, plan de migrations, propriétaires des tables, appartenance aux groupes transversaux (Q-3 de conception-c5, retenue le 8 novembre). Réponse à Q-20 (compte de l'élève) | C-5 | 1 | L | — | plan du document à valider |
| VSC-02 | Élèves et familles : responsables légaux, inscription d'une année, réinscription, fratries | F-10 | 6 | L | VSC-01, PLA-01 | à faire |
| VSC-03 | Absences prévenues aux parents (envoi par COM), justificatifs, saisie déléguée (EP-6). **Part « justificatifs » avancée en VSC-03a** (lot 1b de MOB-13, sans la part des parents, étape 3, L en trois lots M, dépend de MOB-13 et pas de VSC-02) : l'étudiant dépose, la scolarité décide, l'absence devient justifiée ; plan [vsc-03a-justificatifs-absence.md](../../conception/vie-scolaire/vsc-03a-justificatifs-absence.md), **en attente du visa du chef** (10 déc.). Reste dans VSC-03 : prévenir les parents et la saisie déléguée | F-12 | 6 | M | VSC-02, COM-01 | à faire (VSC-03a : plan écrit) |
| VSC-04 | Notes et bulletins : périodes, évaluations, coefficients, note absente distincte de zéro, verrouillage par période, tableau d'avancement de la saisie, conseil de classe ; comprend le carnet de notes officiel et les grilles d'évaluation | F-13, EC-3, EC-4 | 6 | XL | VSC-02, Q-06, Q-16 | à faire |
| VSC-06 | Formation professionnelle : profil, assiduité pour les bourses | F-20 | 4 | M | MOT-05 | à faire |
| VSC-07 | Affectation des élèves aux groupes de langue et d'option : un élève, une classe, un seul groupe par langue ; effectif plafonné ; ces appartenances sont celles que MOT-06 lit | Q-3 de conception-c5 | 5 | M | VSC-01, MOT-05 | à faire |
| VSC-08 | Évaluations, crédits et jurys du supérieur, matières et unités d’enseignement, compensation, rattrapage, épreuves publiées, délibération et relevé. Modèle commun avec VSC-04 | — (décision du chef du 21 nov.) | 3 | L | Relevés vérifiables avec DOC-01 | Avenant 2 : serveur relu et vérifié sur MySQL. Sur le site, catalogue, maquette par modules, lecture du jury, Mes notes par semestre ou par date et relevé privé par module. Recette du site et lot mobile à suivre. [Contrat API](../../api/evaluations.md) · [Avenant 2](../../conception/vie-scolaire/vsc-08-avenant-2-unites-epreuves.md) |
| VSC-09 | Activités et clubs : inscription, encadrant, créneaux placés sans conflit avec les cours, présence | — | 6 | M | VSC-02 | à faire |
| VSC-10 | Notes du supérieur : crédits, système LMD, compensation, rattrapage, relevé ; moyenne pondérée de type GPA pour l'école qui la demande | — | — | L | VSC-04 | fondue dans VSC-08 (décision du chef du 21 nov. : crédits, sans nommer « LMD ») |
| VSC-11 | Mémoires et projets de fin d'études : sujet, encadrant, jalons, dépôt, jury, soutenance placée sans conflit | — | 3 | M | COU-02 ; les étudiants du modèle actuel (VSC-02 retirée le 26 nov., décision du chef) | à faire |
| VSC-12 | Choix des options et matières facultatives par l'élève ou sa famille, avec quotas et date limite ; les choix forment les groupes du moteur (groupes de langue de MOT-06) | — | 5 | M | VSC-02, MOT-06 | à faire |
| VSC-13 | Discipline : incidents, sanctions graduées, conseil de discipline, famille prévenue par COM ; durée de conservation fixée par l'école, puis effacement (parité OpenEduCat ; numéro VSC-07 de [parite-openeducat.md](../parite-openeducat.md) déplacé : VSC-07 pris par l'affectation des groupes de langue sur `main`) | — | 6 | M | VSC-02, COM-01 | à faire |
| VSC-14 | Infirmerie, **module facultatif éteint par défaut** : allergies et traitements utiles à l'école, passages, contacts d'urgence ; lu par l'infirmier et la direction seulement ; ouvert après le dossier CNDP de l'école | — | à placer | M | VSC-02, ADM-01 | conditionnel (dossier CNDP) |
| VSC-15 | Projets de filière : le responsable de filière crée un projet (cours rattaché ou projet annuel comme PACTE ou PIC, encadrant, groupes, jalons datés, pièces, impression) ; l'étudiant le voit dans Applications > Projets (chef, 13 déc.). [Conception visée](../../conception/vie-scolaire/vsc-15-projets-filiere.md) | — | libre | M | COU-02, pièces S1 | serveur et site fusionnés (#520, migration 0117) ; application en version C |
| VSC-15b | Livrables individuels et d’équipe par jalon, remises papier, suivi par l’encadrant et conservation avec le projet. [Conception visée](../../conception/vie-scolaire/vsc-15b-livrables-equipes.md) et [contrat](../../api/projets-filiere.md#livrables-et-équipes-vsc-15b) | — | libre | L | VSC-15 | reprise de la recette du 18 déc. sur `feat/vsc-15b-livrables-equipes`. Le site explique l’attestation en brouillon et permet de réessayer un dépôt occupé avec le fichier déjà choisi. La démo prépare une équipe et un rendu fictifs. Recette de la reprise sur base neuve à valider, puis transmission à la version C après fusion |

VSC-14 correspond au module candidat **Santé**, inscrit dans [SER](SER-services-annexes.md) le 4 déc. (attend un avis juridique).

Décisions du 13 novembre : VSC-05 (Massar) est devenue **ETA-02** ([ETA](ETA-echanges-etat.md)) ; le plafond de cumul de VSC-06 (F-22) est passé dans **RHP-02** ([RHP](RHP-personnel-paie.md)). Le numéro VSC-05 ne resservira pas.

MOB-21 B1 ajoute le choix par école entre crédits et coefficients dans le détail des résultats étudiants sur le site. Les moyennes et les notes d’épreuve publiées se lisent dans les deux modes. Le mode coefficients lit les coefficients de la maquette de la publication. La migration 0125 et le réglage sont à relire avant livraison. [Conception MOB-21](../../conception/application/mob-21-retours-demo-hestim.md#4-solution)

## Critères de « terminé »

- **VSC-01** :
  - les 14 questions sont tranchées et écrites dans [decisions.md](../decisions.md) ;
  - l'étude d'impact de Q-20 couvre chaque fichier qui lit `Users.email` ;
  - les numéros 0062 à 0079 sont réservés dans [suivi.md](../suivi.md) ;
  - le document est relu par les deux groupes.
- **VSC-02** : une fratrie de trois enfants est inscrite par un seul responsable légal ; un enfant sans compte apparaît dans l'emploi du temps de sa classe.
- **VSC-03** : le parent est prévenu de l'absence ; un justificatif accepté distingue cette absence de l'absence injustifiée que ETA-02 exporte.
- **VSC-07** : dans un collège fictif, chaque élève est dans une classe et dans un seul groupe de chaque langue vivante ; un groupe plein est refusé en nommant le groupe et l'effectif ; le fichier produit est calculable par MOT-06 sans conflit d'élève.
- **VSC-04** :
  - le bulletin d'une classe s'imprime en un clic ;
  - une absence à une évaluation ne change pas la moyenne ;
  - une note modifiée après verrouillage garde son historique.
- **VSC-01** (21 nov.) : la conception prévoit **plusieurs systèmes d'évaluation dans une même école**, réglés par classe (deux sous-systèmes, séquences ou trimestres), sans nommer de pays (N7) ; le modèle d'évaluation reste commun avec VSC-08 (le supérieur). Puis VSC-01 se gèle sans code (le supérieur d'abord).
- **VSC-13** : une sanction n'est visible que de la direction, de l'enseignant concerné et de la famille ; elle s'efface à la date fixée par l'école, et un test le prouve.
- **VSC-14** : le module refuse de s'allumer tant que l'école n'a pas déclaré son dossier CNDP ; un enseignant ne lit aucune donnée de santé, sauf l'alerte qu'il doit connaître (allergie grave), si l'école l'a choisi.
- **VSC-12** : deux élèves de deux classes qui choisissent la même langue sont dans le même groupe du moteur, sans conflit dans leur emploi du temps.

## Condition légale

**Aucune donnée réelle de mineur** avant :
- le contrat de sous-traitance ;
- le dossier CNDP de l'école ;
- le test d'intrusion (EXP-08).

Ni CIN obligatoire ni donnée de santé dans le socle : selon la loi 09-08, elles imposent une autorisation préalable de la CNDP. La santé est un module facultatif à part (VSC-14), éteint par défaut et ouvert seulement après le dossier CNDP de l'école ; la présence biométrique est écartée (décision du 17 nov.).

## Exigences produit

EP-5, EP-6, EP-7, EP-8.

## Références

- Archives : [plan par fonctionnalités, F-10 à F-22](../../archives/plans/plan-produit/03-plan-par-fonctionnalites.md), [revue d'architecte, B-2 et A-5](../../archives/plans/plan-produit/06-revue-architecte.md)
