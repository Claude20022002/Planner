# EDT · Planification

**Module de base de Planner, vendu et utilisable seul** (décisions du chef du 4 déc. ; [parcours et applications](../parcours-et-applications.md), § 1 et § 5). Il garde le code **EDT** ; les fonctions gardent leur numéro, les nouvelles prennent `EDT-`. Ancien nom : « Emploi du temps, côté application ».

**Objet** : concevoir, calculer et publier les emplois du temps :
- **Enseignements** : filières, classes et groupes, cours et leurs composantes, volumes, enseignements et leurs enseignants ;
- **moteur** : paramètres et contraintes, solveur et génération, profils (fichier à part : [MOT · Moteur](MOT-moteur.md), rattaché à ce module) ;
- séances, créneaux et affectations ;
- préparation, publication et envoi mensuel ;
- reports et imprévus ;
- disponibilités des enseignants et services proposés ;
- examens et surveillances ;
- calendrier ;
- PDF et agenda (ICS).

C'est le cœur du produit d'aujourd'hui, et il est mûr.

**Hors module** :
- sites, campus, salles, équipements, matériel et réservations : [RES · Ressources](RES-ressources.md), que Planification lit ;
- appel, présences, visas et heures réalisées : [SUI · Suivi](SUI-suivi.md), qui lit la planification ;
- les enseignants comme personnes (`Enseignant`, `CompetenceEnseignant`) : Personnes ([ADM](ADM-administration.md)).

**Tables possédées** :
- planification : `Affectation`, `Creneau`, `Conflit`, `HistoriqueAffectation`, `DemandeReport`, `Disponibilite`, `SessionExamen*`, `Surveillance`, `Evenement`, `EnvoiEdt`, `AbonnementCalendrier` ;
- Enseignements (réponse 18 du chef, 4 déc.) : `Filiere`, `Groupe`, `Cours`, `CoursComposante`, `Enseignement`, `EnseignementEnseignant`, `EnseignementGroupe` ;
- moteur : voir [MOT](MOT-moteur.md).

Passées le 4 déc. : `Salle`, `Campus`, `TrajetCampus`, `Reservation`, `ReservationParticipant` vers [RES](RES-ressources.md) ; `VisaSeance`, `AppelSeance`, `Presence`, `SignalementPresence`, `AppareilEtudiant`, `DemandeTelephone`, `AppelHorsLigne` vers [SUI](SUI-suivi.md).

Calendrier de l'année : `Evenement` (fériés, vacances, événements qui bloquent les affectations) et la route `calendrier` restent ici, mais restent allumés quand Planification est éteinte, car le calendrier est dans le socle (réponse 22 du chef, 4 déc. ; [VEN-01](VEN-vente-modules.md), § 3, point 3). Il n'y a pas de table `Calendrier` ; `AnneeUniversitaire` et `Periode` sont à [ADM](ADM-administration.md).

## Ce qui existe

- **Serveur** :
  - routes `affectation`, `creneau`, `conflit`, `emploiDuTemps`, `preparation`, `imprevu`, `demandeReport`, `disponibilite`, `service`, `examen`, `evenement`, `calendrier`, `agenda` ; Enseignements : `filiere`, `groupe`, `cours`, `enseignement` ;
  - services `services/planning/*` (ramadan, assistant ; `visaSeances.js` et `suivi.js` relèvent de SUI, `reservations.js` de RES, sans déplacement de fichier), `services/calendrier/envoiEdt.js`.
  - disponibilités : les dates de début et de fin sont vérifiées à la création et à la modification. Les réponses qui incluent une fiche enseignant rendent son numéro de compte, son prénom et son nom.
  - périodes saisonnières (EDT-02a, en cours) : seule une période de ramadan **confirmée** change les heures (`ramadan.js`) ; une période saisonnière est de portée établissement, non bloquante, une seule par date (`periodesSaisonnieres.js`) ; aperçu et confirmation dans une transaction (`apercuHoraire.js`, `conflitsHoraire.js`), routes `GET /api/evenements/:id/apercu-horaire` et `…/apercu-horaire/proposition`. Un avis par personne à la confirmation, aux dates changées et à la suppression (`avisHoraire.js`, écrits en lots de 1 000 ; chaque lot planifie lui-même le push de ses destinataires, car `bulkCreate` saute le crochet `Notification.afterCreate`). Après la confirmation, traitement des conflits (`traitementHoraire.js`) : `POST …/apercu-horaire/a-reprogrammer` (par lot ; demande de report motif « Horaire saisonnier », circuit R-1, un avis par personne) et `POST …/apercu-horaire/garder` (forçage justifié, tracé). Écran : dans le Calendrier, un type saisonnier n'a ni portée ni case « bloquant » ; la fenêtre d'aperçu (`ApercuHoraireDialog.jsx`, `ConflitsHoraire.jsx`, `useApercuHoraire.js`) s'ouvre après la création et par « Voir l'aperçu des horaires » ; lecture seule avant la confirmation, traitement des conflits après. Parcours : `horaires-saisonniers.spec.cjs`.
- **Site** : `pages/gestion/*`, `pages/emploi-du-temps/*`, `EdtMensuel`, `MesAffectations`, `DemandesReport`, `Disponibilites`, `MesExamens`.
- **Explications des refus et des conflits (EDT-03, branche de travail)**. Le rapport de génération conserve les preuves de préparation, de calcul et de déploiement. Pour un résultat final de 300 leçons au plus, le solveur cherche les motifs des leçons incomplètes avec le budget fixé les 21 et 22 décembre 2026. Le détail paginé reprend les droits de lecture des sessions. Le détail d'un conflit reprend les ressources attestées par ses séances liées. [Conception EDT-03](../../conception/emploi-du-temps/edt-03-explication-conflits.md)
- **Verdict partagé du studio** (EDT-09, étape 1 : E1, puis D1, #599). Toutes les règles de `validerAffectation` sont dans `shared/planning/verdict/` : `calendrier.js`, `salle.js`, `conflits.js`, `charges.js`, et `regles.js` (`evaluerRegles`, dans l'ordre de `validerAffectation`) ; `grille.js` évalue la grille par tranches de 50 ms au plus. Le module rend des codes et des faits, jamais de texte. **`validerAffectation` appelle ce verdict partagé** : `affectationRules.js` passe de 380 à 43 lignes et ses exports ne changent pas. Deux fichiers nouveaux dans `services/planning` : `contexteAffectation.js` (lectures et verrous) et `seancesEnCache.js` (cache de la passe en série) ; `violationsAffectation.js` y écrit désormais les messages en français et les preuves. La sortie de `validerAffectation` reste identique à l'octet près sur les 65 scénarios figés par la caractérisation. Le jeu de la semaine est lu par `services/planning/studio/semaine.js`.
- **PDF** : produit dans le navigateur (`utils/exportEmploiDuTemps.js`). La grille suit les créneaux de l'école (ME-1, #149).
- **Appel, liste d'appel imprimable, appel après coup, visa de MOB-08** : décrits dans [SUI](SUI-suivi.md) depuis le 4 déc.
- **Structure figée après génération** (EDT-01, `services/planning/structurePlanifiee.js`) : dès qu'une séance générée touche un groupe, un enseignement ou une composante, leurs champs de structure (effectif, type, parent, volume, période, groupes, paramètres de planification), leur suppression, une fusion ou un découpage sont refusés en 409 `STRUCTURE_DEJA_PLANIFIEE`, avec la règle et quoi faire. Le nom d'un groupe, le libellé d'un enseignement et la mention d'une composante restent libres. Ces écritures et la génération prennent un verrou MySQL nommé par école : pendant un calcul, l'écriture reçoit 409 `PLANNING_EN_COURS` après 5 s d'attente.
- **Convocations aux examens** (EDT-06, migration 0111, `services/planning/placements.js` et `convocations.js`) : à la publication d'un examen, chaque étudiant actif de ses groupes et sous-groupes reçoit une salle et une place (table `PlacementsExamen`), par nom, salle après salle, d'abord jusqu'à l'effectif prévu puis jusqu'aux places d'examen ; une nouvelle publication garde les places ; sans assez de places, la publication est refusée en 409 `PLACES_INSUFFISANTES`. Chaque étudiant est prévenu de sa salle, de sa place et de son heure, et lit sa convocation dans « Mes examens ». L'heure de convocation est le début de l'épreuve moins le délai de l'école (`EXA.EPREUVE.DELAI_CONVOCATION`, catalogue du moteur, vide par défaut : sans lui, l'heure de début) ; le panneau de configuration ne le montre pas. L'administration imprime toutes les convocations et les listes d'émargement (`GET /examens/:id/convocations`, `/emargement`), en français, en anglais ou en arabe ; la liste « à afficher » n'est proposée qu'au supérieur. Un contrôle n'a pas de place.
- **Décisions en vigueur** :
  - publication par l'administration ;
  - report proposé par le système puis validé (21 octobre) ;
  - Planification est le module de base ; une école peut ne prendre qu'elle (4 déc.).

## Actions par rôle

Recopié du [parcours et applications](../parcours-et-applications.md), § 5, validé par le chef le 4 déc. Ce que le module apporte à l'administration est vendu ; les actions des rôles sont gratuites pour la personne. ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4 du document).

- **Vendu** : **oui**.
- **Scolarité, administration** : décrire classes, cours et volumes ; calculer, vérifier, ajuster ; versions et publication ; traiter reports et imprévus ; examens et surveillances.
- **Enseignant** : ★ voir son emploi du temps ; ★ donner ses disponibilités ; ★ demander un report ; voir ses surveillances.
- **Étudiant** : ★ voir son emploi du temps, ses examens, les changements.
- **Parent** : ★ voir l'emploi du temps de son enfant.

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| EDT-01 | Changement structurel refusé une fois les séances générées (groupes, volumes), avec un message qui dit quoi faire | ME-2b réduit | 3 | S | MOT-01 | codée, PR à relire (`feat/edt-01-changement-structurel`) |
| EDT-02 | Horaires saisonniers (ramadan, hiver, été) appliqués sans tout regénérer | F-11 | 3 | M | MOT-01 | en cours (02a fait : serveur, avis, traitement, écran et parcours ; 02b à faire) |
| EDT-03 | Écran d'explication des conflits et des refus : la règle, le groupe, la solution proposée (EP-4) | — | 3 | M | MOT-03 | à faire |
| EDT-04 | Publication, PDF et courriels selon l'école : marque, langue, vocabulaire du profil, sans mot propre au supérieur pour une école scolaire | — | 3 | M | UIX-02 | à faire |
| EDT-05 | Paramètres datés complets : un réglage change à une date, sans toucher le passé | ME-2b complet | 7 | L | MOT-01 | reporté |
| EDT-06 | Convocations aux examens : salle, place et heure par élève, liste d'émargement, PDF en français, anglais et arabe | — | 3 | S | les étudiants du modèle actuel (VSC-02 retirée le 26 nov., décision du chef) | plan visé (#429) ; codée, PR à relire (`feat/edt-06-convocations-code`, migration 0111) |
| EDT-08 | Modèles d'emploi du temps proposés aux établissements : chaque école choisit son rythme (au mois, au semestre, à l'année) ; préparation, publication, vue, PDF et envoi suivent ce rythme. Le modèle au mois d'aujourd'hui reste celui par défaut (demande du chef du 29 nov.) | — | libre | L | EDT-04 ; le réglage de l'école dans ADM ; les périodes du moteur (MOT) | à faire : plan au chef (choix de produit) ; ensuite, le site (VIT-25) cesse de ne montrer que le mois |
| EDT-09 | Studio de planification : déplacer une séance sur la grille de la semaine (souris, doigt, clavier), verdict et raison avant toute écriture, lot de changements en attente, réarrangement local autour du déplacement, écart au planning publié | nOS (étude 16) | 3 | L | MOT-03 ; étape 6 : MOT-14 E4 | à concevoir : [plan à valider](../../conception/emploi-du-temps/edt-09-studio-planification.md) (`etude/edt-09-studio-planification`) ; [vision d'ensemble du studio](../../conception/emploi-du-temps/studio-planification.md) (7 déc., à valider) ; **écran revu le 12 déc.** (`etude/edt-09-studio-inspire`) : zones, geste pas à pas, clavier, réajustement en groupe, premier pas codable |
| EDT-10 | Validation de l'emploi du temps par la direction avant publication : le responsable de planification (rôle 9) propose la version (`planning.proposer`, avenant d'ADM-01, A4 ; écart relevé par UIX-14 le 20 déc.), la direction valide ou renvoie avec un motif, le responsable publie ensuite, jamais avant ; journal de qui demande, valide et publie (ADM-01, réponse 6b ; chef, 6 déc. ; numéro par le coordinateur) | — | libre | M | ADM-01, lot c2 (droit « valider ») ; EDT-04 (publication) | à faire, après le lot c2 d'ADM-01 |
| EDT-11 | Attente de la génération : une seule zone, trois étapes animées (mouvement réduit respecté), meilleure solution trouvée, durée écoulée et restante, « Arrêter et garder cette solution » (chef, 23 déc. ; [plan](../../conception/emploi-du-temps/edt-11-attente-generation.md)) | R-4 (attente) | 3 | M | — | terminée, à pousser (`feat/edt-11-attente-generation`), description de PR prête |
| EDT-12 | Absences déclarées dans la page Imprévus, avec leur motif | — | libre | S | — | plan accepté par le chef le 29 déc., à faire |

EDT-07 (équipements et matériel) est passée dans [RES](RES-ressources.md) le 4 déc., avec son numéro.

## Critères de « terminé »

- **EDT-01** : tenter de modifier un groupe après une génération donne un refus clair et un test qui le fige.
- **EDT-02** : passer à l'horaire de ramadan sur une période donnée ne déplace que les séances de cette période. Un parcours le prouve.
- **EDT-03** : chaque refus du solveur, et chaque conflit, s'affiche avec ses trois éléments. Un parcours le prouve.
- **EDT-04** : le PDF d'une école fictive de collège ne contient ni « filière » ni « semestre ».
- **EDT-08** : une école fictive réglée « au semestre » prépare, publie, imprime et envoie son emploi du temps pour le semestre, sans aucun écran ni texte « du mois » ; une école réglée « au mois » ne voit aucun changement. Un parcours le prouve pour chacun des trois rythmes.

## Exigences produit

EP-4, EP-10 (pages de gestion en moins de 1 s).

## Références

- Archives : [remarques par profil](../../archives/plans/remarques-par-profil.md), [retours du 21 octobre](../../archives/plans/retours-2026-10-21.md), [conception de ME-1](../../archives/plans/planner-multi-etablissements/conception-me1-grille-pdf-groupe-b.md)
