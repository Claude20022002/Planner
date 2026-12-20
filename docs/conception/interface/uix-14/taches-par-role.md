# UIX-14 · Les tâches de chacun des douze rôles

Annexe du [plan UIX-14](../uix-14-ecrans-roles.md), § 4.2. Méthode du chef (19 déc.) : se mettre à la place du rôle, lister ses tâches de la plus fréquente à la plus rare, dire pour chacune ce qu'il lui faut dans Planner, et seulement ensuite en déduire ses écrans.

**Comment lire.** Une tâche **sans marque** est établie par un document (matrice d'ADM-01 § 4.2, réponses A1 à A15, étude des parcours par rôle, code actuel). Une tâche marquée **(à confirmer)** est ma lecture du métier : aucun document ne la fixe, elle est reprise au § 3 du plan en question numérotée avec sa proposition (T1 à T14). « Outil » nomme l'écran ou la route d'aujourd'hui ; « manque » nomme ce qui n'existe pas, sans inventer de solution. Les fréquences : **chaque jour**, **chaque semaine**, **chaque mois**, **à la rentrée** (début d'année ou de semestre), **ponctuel**. Le déclencheur est une **demande** (quelqu'un attend), une **échéance** ou une **alerte** (Planner signale).

Le sigle de chaque rôle est celui d'ADM-01 § 4.1. Le **parent** (rôle 8 bis) n'est pas attribuable avant ADM-05 : il n'a pas de tableau.

---

## 1. SYS · Administrateur système

**Qui.** La personne technique de l'école : souvent une seule, parfois le responsable informatique ou l'adjoint de direction. Elle ne gère ni les notes, ni les élèves, ni l'emploi du temps (décision du 6 déc., « technique seul »). Sa semaine est calme ; ses pics sont la rentrée (centaines de comptes) et un incident (compte bloqué, soupçon d'intrusion).

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Créer, désactiver, réactiver un compte du personnel | chaque semaine | demande (arrivée ou départ) | `/gestion/utilisateurs` | — |
| Donner ou retirer un rôle, fixer une portée ou une date de fin | chaque semaine | demande | panneau « Rôles » (ADM-01, lot b) | écran non codé |
| Débloquer un compte, réinitialiser un mot de passe, aider à la double authentification | chaque semaine | demande | `/gestion/utilisateurs` | — |
| Lire le journal de sécurité après une alerte ou chaque semaine | chaque semaine | alerte | `/gestion/journal-securite` | — |
| Tenir l'identité de l'école (nom, logo, couleurs) | ponctuel | échéance (rentrée) | `/gestion/identite` | — |
| Suivre l'usage : comptes actifs du mois, par rôle | chaque mois | échéance | bloc « Usage du mois » (R-12) | — |
| Allumer ou éteindre une fonction pour l'école (jeux, IA, quota) | ponctuel | demande de la direction | réglage de l'école (interrupteurs de `shared/fonctions.js`) | aucun écran dédié connu (à confirmer) |
| Voir les comptes qui demandent un geste : mot de passe provisoire jamais changé, double authentification non activée, compte bloqué (à confirmer) | chaque semaine | alerte | — | **manque** : aucune liste ; à confirmer au lot c1 si une route la donne |
| Importer des comptes en masse à la rentrée (enseignants) | à la rentrée | échéance | import des enseignants (rôle PED à portée école, réponse 10 d'ADM-01) | — |

## 2. DIR · Direction

**Qui.** Le directeur, le directeur des études, le doyen. Il décide, il ne saisit pas. Il ouvre Planner quelques minutes, plusieurs fois par semaine : « est-ce que ça tourne, qu'est-ce qui attend ma décision ? ». Ses pics : la rentrée (valider l'emploi du temps), la fin de semestre (jurys), les alertes.

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Valider une version de l'emploi du temps, ou la renvoyer avec un motif | à la rentrée, puis à chaque révision | demande (proposition du rôle 9) | — | **manque** : EDT-10 (conçu, droit `planning.valider`) |
| Savoir d'un coup d'œil où en est l'école : séances de la semaine, salles, enseignements en retard | chaque semaine | échéance | `/statistiques`, blocs « Cette semaine » et « Suivi » | résumé d'un chiffre par domaine (§ 4.4) |
| Lire les statistiques de toute l'école | chaque mois | échéance | `/statistiques` | — |
| Régler les règles de génération (contraintes générales) | ponctuel | échéance (rentrée) | `/gestion/configuration` (droit A) | — |
| Écrire une annonce à toute l'école | ponctuel | demande | `/annonces` (O école) | — |
| Valider un jury, une décision de passage (à confirmer) | fin de semestre | échéance | — | **manque** : VSC-08 (évaluations, crédits et jurys) |
| Signer des documents (attestations, diplômes) (à confirmer) | ponctuel | demande | — | **manque** : DOC (signature de la direction) |
| Voir les décisions en attente sans réponse depuis longtemps (à confirmer) | chaque semaine | alerte | — | **manque** : aucun délai défini |

## 3. SCO · Secrétariat et scolarité

**Qui.** L'équipe d'accueil des étudiants. Elle répond aux demandes : un dossier à ouvrir, un certificat à délivrer, un report à traiter, un justificatif à décider. Sa journée est faite de files à vider. Ses pics : la rentrée (inscriptions), la fin de semestre (relevés), les examens.

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Créer un compte étudiant, corriger un dossier, rattacher à un groupe | chaque jour à la rentrée, puis chaque semaine | demande | `/gestion/etudiants` (import compris) | — |
| Décider les demandes de report des enseignants | chaque semaine | demande | `/gestion/demandes-report` | — |
| Enregistrer un imprévu (enseignant absent, salle indisponible) | chaque semaine | alerte | `/gestion/imprevus` | — |
| Décider un justificatif d'absence déposé par l'étudiant | chaque jour | demande | `/gestion/justificatifs` (VSC-03a, interrupteur) | — |
| Délivrer un document (attestation, certificat) demandé par l'étudiant | chaque jour | demande | `/documents`, `/demandes` (DOC) | — |
| Préparer groupes et cours avec le responsable pédagogique | à la rentrée | échéance | `/gestion/groupes`, `/gestion/cours` (O) | — |
| Écrire une annonce à toute l'école | ponctuel | demande | `/annonces` | — |
| Signer les conventions de stage, publier des offres (à confirmer : le secrétariat, ou le responsable) | chaque semaine | demande | `/conventions-stage`, `/offres-stage` (STA) | — |
| Éditer relevés de notes et bulletins | fin de semestre | échéance | — | **manque** : VSC-08 (relevés) |
| Inscrire un nouvel étudiant (dossier, pièces, admission) | à la rentrée | demande | — | **manque** : INS (admissions) |

## 4. PED · Responsable pédagogique

**Qui.** Le responsable de filière ou de département, le plus souvent un enseignant. Il décrit ce qu'on enseigne (filières, groupes, cours, volumes, qui enseigne quoi) puis suit que cela se fait. Portée : une filière, un niveau, un cycle ou l'école. Ses pics : avant la génération (tout doit être décrit) et chaque fin de mois (heures visées).

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Décrire filières, groupes, cours, enseignements (volumes, enseignant de chaque cours) | à la rentrée | échéance | `/gestion/filieres`, `/groupes`, `/cours`, `/enseignements` | — |
| Vérifier que la préparation est complète avant de passer la main à la planification | à la rentrée | échéance | `/gestion/preparation` | — |
| Suivre les heures réalisées et viser les séances de sa filière | chaque semaine | échéance | `/gestion/suivi` | — |
| Confirmer ou écarter les séances du mois sans appel validé, avant la paie | chaque mois | échéance | file « À traiter » (R-11), `suiviAPI.seancesAVerifier` | — |
| Tenir les fiches des enseignants (statut, vacataire) | ponctuel | demande | `/gestion/enseignants` | — |
| Exporter les heures des vacataires pour la comptabilité | chaque mois | échéance | export CSV du suivi | accès limité à l'admin aujourd'hui |
| Corriger un appel dans sa portée | chaque semaine | demande | `/appel/:id` (corrections) | — |
| Modérer les supports d'un cours, les documents de la Bibliothèque | ponctuel | alerte | espace de cours, `/biblio/documents` | — |
| Piloter les projets de filière | ponctuel | échéance | `/projets-filiere` | — |
| Définir maquettes de notes et crédits | à la rentrée | échéance | `/evaluations/maquette` (VSC-08) | en cours de construction |

## 5. ENS · Enseignant

**Qui.** Un enseignant permanent, souvent aussi responsable de filière. Il enseigne, fait l'appel, prépare ses cours et demande peu à l'administration. Il ouvre Planner **à l'entrée du cours** : « ma séance, mon groupe, l'appel ». Sur téléphone d'abord. Ses pics : début de semestre (disponibilités), examens (surveillances), fin de semestre (notes).

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Voir sa journée et sa semaine : où, quand, quel groupe | chaque jour | échéance | `/emploi-du-temps/enseignant` | — |
| Faire l'appel d'une séance | chaque séance | échéance | `/appel/:id`, projection | appel hors ligne (MOB-08) |
| Ouvrir un groupe : supports, devoirs, questions, étudiants | chaque semaine | échéance | `/mes-classes`, espace de classe | — |
| Préparer et lancer un quiz ou un jeu | chaque semaine | échéance | `/studio-quiz`, `/jeux` | — |
| Déclarer ses disponibilités et contraintes | à la rentrée | demande de la planification | `/disponibilites` | — |
| Demander le report d'une séance ; confirmer une proposition | ponctuel | demande | `/demandes-report` | — |
| Consulter son service et ses heures réalisées | chaque mois | échéance | `/mes-services` | relevé de paie du vacataire (RHP-01) |
| Voir ses surveillances d'examen | ponctuel | échéance | `/mes-examens` | — |
| Écrire à ses groupes (annonce) | ponctuel | demande | `/annonces` (interrupteur) | — |
| Viser sa séance | chaque semaine | échéance | via l'appel et le suivi (à confirmer) | — |
| Saisir les notes | fin de semestre | échéance | `/evaluations/saisie` (VSC-08) | en cours de construction |
| Demander de l'aide à un assistant (IA) pour préparer un cours (à confirmer) | chaque semaine | demande | — | **manque** : IAG (orientation du 9 déc. : « l'IA dans chaque rôle où elle aide ») |

## 6. SAL · Responsable des salles

**Qui.** Le gestionnaire du bâti et du matériel : régisseur, intendant, responsable logistique. Il dit **quelle salle est utilisable, avec quoi, quand**. Il arbitre les demandes de réservation hors cours. Ses pics : la rentrée (inventaire) et un incident (salle fermée).

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Décider une réservation de salle hors cours | chaque semaine | demande | `/reservations` | — |
| Marquer une salle indisponible (travaux, panne) | ponctuel | alerte | `/gestion/salles` (indisponibilités) | — |
| Tenir la liste des salles : capacité, équipements, campus | à la rentrée | échéance | `/gestion/salles`, `/gestion/campus` | — |
| Voir l'occupation des salles de la semaine, repérer les salles vides ou saturées | chaque semaine | échéance | bloc « Cette semaine », `/statistiques` | — |
| Savoir quelle salle est touchée par un conflit ou un imprévu (à confirmer) | ponctuel | alerte | `/gestion/imprevus` en lecture | pas de vue par salle |
| Suivre le matériel, signaler une panne (à confirmer) | ponctuel | alerte | — | **manque** : pas de registre du matériel |

## 7. CPT · Comptabilité

**Qui.** Le comptable ou l'aide-comptable de l'école. Il ne s'intéresse ni aux séances, ni aux classes : il veut les montants (frais, paie des vacataires, encaissements). Aujourd'hui, **un seul outil existe** pour lui. Ses pics : la fin du mois (paie) et la rentrée (frais).

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Exporter les heures réalisées des vacataires pour la paie | chaque mois | échéance | export CSV du suivi | accès réservé à l'admin et au responsable aujourd'hui (ADM-01 lot c) |
| Voir les heures du mois par enseignant, vacataires séparés | chaque mois | échéance | bloc « Suivi » (heures réalisées) | — |
| Encaisser des frais, éditer un reçu, suivre les impayés | chaque jour | demande | — | **manque** : FIN-01 (plan validé, code après VEN-02) |
| Rapprocher les paiements en ligne | chaque jour | alerte | — | **manque** : PAI |
| Calculer et déclarer la paie des vacataires | chaque mois | échéance | — | **manque** : RHP-01 (relevé mensuel) |

## 8. ETU · Étudiant

**Qui.** Un étudiant de 18 à 25 ans, sur **téléphone** surtout, parfois sur le poste de la salle. Il vient chercher une information immédiate : « où est mon prochain cours, y a-t-il un changement, quand est mon examen ? ». Sa session dure 30 secondes. Ses pics : veille de la rentrée, période d'examens, publication des résultats.

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Voir sa journée et sa semaine | chaque jour | échéance | `/emploi-du-temps/etudiant` | — |
| Être prévenu d'un changement (séance annulée, déplacée) | chaque jour | alerte | notifications | — |
| Lire les annonces de l'école et de ses groupes | chaque semaine | alerte | `/annonces` | — |
| Ouvrir un cours : supports, devoirs | chaque semaine | échéance | `/mes-cours` | — |
| Passer un quiz ou rejoindre un jeu de la classe | chaque semaine | demande de l'enseignant | `/quiz` (par code) | sans téléphone (EP-18, M-2) |
| Voir ses examens et ses places | ponctuel | échéance | `/mes-examens` | — |
| Déposer un justificatif d'absence | ponctuel | alerte | `/mes-absences` (VSC-03a) | — |
| Demander un document (attestation) | ponctuel | demande | `/documents` | — |
| Voir ses résultats | fin de semestre | échéance | `/mes-resultats` (VSC-08) | en cours de construction |
| Chercher un stage, suivre sa convention, lire des avis | ponctuel | échéance | espace Carrière (`/offres-stage`, `/conventions-stage`…) | le catalogue d'offres est incomplet (étude des parcours) |

## 9. PLN · Responsable de planification

**Qui.** Celui qui **construit** l'emploi du temps (A1) : une personne, parfois deux (par filière). C'est le métier le plus lourd en écrans. Sa journée en période de génération : conflits, déplacements, rappels aux enseignants. Hors période : reports, imprévus, examens. Ses pics : avant la rentrée (génération, publication) et chaque imprévu.

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Voir l'emploi du temps (grille, liste, mois) et le corriger | chaque jour en période | alerte | `/gestion/emplois-du-temps`, `/gestion/affectations` | Studio de planification (EDT-09, conçu) |
| Planifier une séance à la main | chaque semaine | demande | `/gestion/affectations` | — |
| Résoudre les conflits | chaque jour en période | alerte | `/gestion/conflits` | explications (EDT-03) |
| Générer l'emploi du temps | à la rentrée | échéance | `/gestion/generation-automatique` | — |
| Tenir le calendrier de l'année et les créneaux | à la rentrée | échéance | `/gestion/calendrier`, `/gestion/creneaux` | fériés selon le pays (ADM-11) |
| Recueillir les disponibilités des enseignants et relancer ceux qui n'ont pas répondu (à confirmer) | à la rentrée | échéance | `/disponibilites` (chaque enseignant) | **manque** : pas de vue « qui a répondu » |
| Replacer une séance après un report ou un imprévu | chaque semaine | demande | `/gestion/demandes-report`, `/gestion/imprevus` | — |
| Planifier examens et surveillances | avant chaque session | échéance | `/gestion/examens` | — |
| Proposer une version à la direction, puis la publier | à la rentrée, puis à chaque révision | échéance | — | **manque** : EDT-10 |
| Envoyer l'emploi du temps du mois (courriel, impression) | chaque mois | échéance | `/emploi-du-temps/mensuel` | — |
| Vérifier à blanc les règles de génération | ponctuel | demande | `/gestion/configuration` (lecture, V12) | — |
| Corriger l'emploi du temps en langage naturel avec une IA | à chaque changement | demande | — | **manque** : IAG-02 (priorité du 9 déc.) |

## 10. INT · Intervenant

**Qui.** Un vacataire ou un professionnel invité : il vient donner quelques séances et repart. Il ne gère aucun cours en dehors de ses séances (A5, A6). Il veut savoir **quand il intervient**, faire l'appel, et être payé. Il ne se cumule pas avec le rôle enseignant (A8).

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Voir ses séances | chaque semaine | échéance | `/emploi-du-temps/enseignant` | — |
| Faire l'appel de sa séance | chaque séance | échéance | `/appel/:id` | appel hors ligne (MOB-08) |
| Ouvrir ses classes (lecture) | chaque semaine | échéance | `/mes-classes` | — |
| Lancer un quiz ou un jeu (sans IA, V14) | ponctuel | demande | `/studio-quiz`, `/jeux` | — |
| Déclarer ses disponibilités | à chaque contrat | demande | `/disponibilites` | — |
| Vérifier ses heures et son relevé de paie | chaque mois | échéance | `/mes-services` | **manque** : relevé de paie (RHP-01) |
| Viser sa séance | chaque semaine | échéance | via l'appel et le suivi (à confirmer) | — |
| Voir ses surveillances d'examen | ponctuel | échéance | `/mes-examens` | — |

Ni annonces, ni écriture du cours (A6) : ces entrées ne sont pas dans sa version de l'application.

## 11. OBS · Observateur

**Qui.** Un inspecteur, un auditeur, un partenaire qualité, un parent d'association : il **regarde**, pour une durée limitée (date de fin obligatoire, A11), sur une portée. Il ne voit **aucun nom d'étudiant** (A9). Il ouvre Planner rarement, pour une mission d'une journée à quelques semaines.

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Consulter l'emploi du temps de sa portée | ponctuel | demande de sa mission | `/emploi-du-temps` (lecture) | droits à poser (lot c) |
| Consulter les enseignements, les volumes, les heures réalisées | ponctuel | demande | `/gestion/enseignements`, `/gestion/suivi` (lecture) | idem |
| Consulter les statistiques de sa portée, sans nom d'étudiant | ponctuel | demande | `/statistiques` | idem |
| Lire les supports de cours de sa portée | ponctuel | demande | espace de cours (lecture) | idem |
| Savoir **quand son accès finit** et **sur quoi il porte** | chaque visite | alerte (mode caché, RI-09) | — | **manque** : rien ne l'affiche |

## 12. VIE · Vie scolaire

**Qui.** Les surveillants, les conseillers d'éducation. Ils tiennent la présence **au quotidien** : qui est absent, qui a prévenu, qui a changé de téléphone. Ils traitent des listes courtes, toute la journée. Ils ne touchent ni au contenu des cours ni à l'emploi du temps (A13, A14).

| Tâche | Fréquence | Déclencheur | Outil dans Planner | Manque |
|---|---|---|---|---|
| Traiter les demandes de changement de téléphone (l'étudiant qui scanne l'appel) | chaque jour | demande | `/gestion/signalements-presence` | — |
| Corriger un appel (erreur de saisie, élève présent marqué absent) | chaque jour | demande | `/appel/:id` (corrections) | — |
| Voir l'assiduité d'une classe, d'un étudiant | chaque semaine | échéance | espace de classe (lecture) | pas de vue d'assiduité par étudiant |
| Décider un justificatif d'absence (A13 : à VIE, à terme) | chaque jour | demande | `/gestion/justificatifs` aujourd'hui chez la scolarité | **partage à confirmer** (T7) |
| Recevoir et relayer les absences prévenues par les familles | chaque jour | demande | — | **manque** : VSC-03 |
| Enregistrer un incident, une sanction | ponctuel | alerte | — | **manque** : VSC-13 |
| Lire l'emploi du temps pour retrouver une classe | chaque jour | demande | `/emploi-du-temps` (lecture) | — |

---

## Confirmations demandées (reprises au § 3 du plan)

| N° | Tâche à confirmer | Rôle | Proposition |
|---|---|---|---|
| T1 | Importer des comptes en masse : le rôle SYS ou le rôle PED ? | SYS | PED pour les enseignants (réponse 10 d'ADM-01), SCO pour les étudiants : rien de plus pour SYS |
| T2 | Allumer ou éteindre une fonction de l'école (jeux, IA) : où ? | SYS | une rubrique « Fonctions de l'école » dans Administration système (réglage existant, écran à confirmer au lot d) |
| T3 | Liste des comptes qui demandent un geste | SYS | exclue de la première page tant qu'aucune route ne la donne |
| T4 | Décisions en attente sans réponse depuis longtemps | DIR | exclue : aucun délai défini, aucun module n'en produit encore |
| T5 | Valider jurys et décisions de passage ; signer documents | DIR | sans écran tant que VSC-08 et DOC n'existent pas ; décrits au § 4.3 comme blocs futurs |
| T6 | Conventions et offres de stage : secrétariat ou responsable ? | SCO | le secrétariat signe (module STA : propriétaire SCO) ; le responsable pédagogique voit les offres de sa filière |
| T7 | Justificatifs d'absence : qui décide ? | SCO, VIE | SCO aujourd'hui (VSC-03a) ; VIE à l'arrivée de VSC-03 (A13) |
| T8 | Viser sa séance : par quel écran ? | ENS, INT | par l'appel (une validation unique), sans écran séparé |
| T9 | Assistant d'IA pour préparer un cours | ENS | hors UIX-14 ; la place est notée dans l'Espace enseignant |
| T10 | Matériel et pannes de salle | SAL | hors UIX-14 : fonction à décider |
| T11 | Disponibilités : savoir qui a répondu | PLN | hors UIX-14 : fonction à décider ; la file « Disponibilités » du tableau de la planification attend |
| T12 | Paie du vacataire visible dans « Mon service » | INT | non : RHP-01 |
| T13 | Assiduité par étudiant | VIE | hors UIX-14 : VSC-03 et VSC-13 |
| T14 | Un observateur voit son périmètre et sa date de fin | OBS | oui, en bandeau permanent de son application |
