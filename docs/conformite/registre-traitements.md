# Registre des traitements de données personnelles de Planner

<!-- Rôle : annexe de docs/plan/conformite.md (QUA-17). Chaque traitement de données personnelles du produit,
     sa finalité, ses personnes, ses données, sa base légale proposée, ses destinataires, sa durée de conservation
     et ce qui l'efface, d'après backend/models/ et les décisions datées. Plan validé : docs/conception/qualite/qua-17-conformite.md. -->

**Ce document n'est pas un avis juridique.** Il décrit ce que fait le code. Les bases légales sont des **propositions** que l'école, responsable du traitement, confirme avec son juriste. Les points à vérifier par un juriste sont listés en tête de [conformite.md](../plan/conformite.md).

| | |
|---|---|
| Lu sur | `main` à `79e1be90` (11 déc. 2026) |
| Responsable du traitement | l'école ; l'exploitant de l'installation est sous-traitant (plan, question 1) |
| Ce que le registre ne dit pas | le pays de l'hébergeur, la région des sauvegardes, les fournisseurs choisis, le numéro de déclaration CNDP : ils vont dans la [fiche d'installation](fiche-installation-modele.md), remplie hors du dépôt |
| Textes | loi 09-08 (art. 3, 4, 12, 21, 23 à 26, 43 et 44) ; RGPD (art. 5, 6, 9, 30) |

**Légende.**
- **Base proposée** : la lettre renvoie à l'**art. 4 de la loi 09-08** (a : obligation légale ; b : contrat ; c : intérêts vitaux ; d : mission d'intérêt public ; e : intérêt légitime ; « consentement » : son 1er alinéa) ; puis à l'**art. 6-1 du RGPD** (a à f). Une école publique et une école privée n'ont pas la même base : les deux sont données quand elles diffèrent.
- **Mineurs possibles** : le traitement touche des étudiants, et un étudiant de 17 ans existe dans le supérieur (plan, question 10).
- **Destinataires internes** : les rôles d'ADM-01 ([adm-01-roles-habilitations.md](../conception/administration/adm-01-roles-habilitations.md), § 4.2). Sur `main`, ces droits ne sont pas encore branchés (lots b et c d'ADM-01, en PR) : les routes vérifient encore `admin`, `enseignant` ou `etudiant`.
- **Hors de l'installation** : d'après [envois-sortants.md](../envois-sortants.md). Les sauvegardes (T-20) emportent tout.
- **Conservation** : « décidée » (décision datée) ou « dans le code » (fichier et ligne). Les durées R-1 à R-13 du § 3 ont été **décidées par le chef le 11 déc.** ; elles ne sont pas encore codées, et l'école les confirme avec son juriste.

## 1. Les traitements

| N° | Traitement | Personnes | Donnée sensible | Conservation |
|---|---|---|---|---|
| T-01 | Comptes, connexion, double authentification | tous les comptes ; mineurs possibles | non | 5 ans après l'année close ; sessions 30 jours après expiration (R-1) ; non codées |
| T-02 | Sécurité et journaux | tous les comptes, et qui tente de se connecter | non | 365 jours |
| T-03 | Fiches des étudiants et leurs groupes | étudiants ; mineurs possibles | non | 5 ans après l'année close, non codée |
| T-04 | Fiches, services et disponibilités des enseignants | enseignants, intervenants | texte libre à risque | 5 ans après la dernière année servie (R-3), non codée ; raison d'indisponibilité 12 mois |
| T-05 | Emploi du temps, séances, reports, réservations | enseignants, étudiants, personnel | texte libre à risque | 5 ans après l'année close, non codée |
| T-06 | Appel, présences, visa, retours de séance | étudiants, enseignants ; mineurs possibles | non | reçus hors ligne 12 mois ; le reste non codé |
| T-07 | Justificatifs d'absence | étudiants ; mineurs possibles | **santé possible** | fichier 12 mois ; décision 5 ans après l'année close (R-4), non codée |
| T-08 | Examens, places, surveillances | étudiants, enseignants | non | 5 ans après l'année close (R-5), non codée |
| T-09 | Espace de cours : supports, ouvertures, questions, sondages, signaux « Je suis perdu » | étudiants, enseignants | non | 90 jours (ouvertures) ; questions 90 j après l'année ; signaux 5 minutes |
| T-10 | Devoirs, copies, notes de devoirs | étudiants, enseignants | non | fichiers 2 ans ; notes 5 ans après l'année close (R-7), non codée |
| T-11 | Quiz, tentatives et résultats ; questionnaires non notés | étudiants, enseignants | non | quiz : fin de l'année plus 90 jours (R-8), non codée ; questionnaires non notés : 12 mois après la fermeture |
| T-12 | Génération par IA à partir du contenu de l'enseignant | enseignants | non | textes 30 jours ; médias effacés avec le quiz (R-9), non codé |
| T-13 | Jeux pédagogiques | étudiants, enseignants | non | fin de l'année plus 90 jours (R-8), non codée |
| T-14 | Annonces, notifications, push | tous les comptes | non | notifications 12 mois ; annonces, fin de l'année plus 90 jours (R-10), non codées |
| T-15 | Demandes et documents délivrés (attestations) | étudiants, personnel | non | 5 ans après l'année close, en attendant le juriste (R-11), non codée |
| T-16 | Stages : offres, conventions, tuteurs, présences | étudiants, **tuteurs en entreprise (tiers)** | non | 5 ans après la fin du stage (R-12), non codée |
| T-17 | Avis de stage et anciens élèves, publiés avec consentement | étudiants, anciens élèves | non | jusqu'au retrait, puis 30 jours (R-12), non codée |
| T-18 | Idées de projet proposées par l'IA | étudiants | non | 12 mois (R-13), non codée |
| T-19 | Bibliothèque : dépôts, notes, téléchargements | étudiants, enseignants | non | téléchargements 12 mois ; dépôts tant que publiés (R-13), non codée |
| T-20 | Sauvegardes | toutes | toutes | 14 jours |
| T-21 | Prévus, pas encore codés : candidatures, notes, frais, vacataires, familles, santé | — | santé (VSC-14) | à fixer par chaque fonction |
| T-22 | Projets de filière, équipes et livrables (VSC-15 et VSC-15b) | étudiants ciblés, enseignants, encadrants et gestionnaires habilités | non | dernier jalon + 90 jours, sauf conservation choisie par un gestionnaire habilité |
| T-23 | Mon stage : remises, reçus et fil (STA-05) | étudiants, référents, scolarité habilitée | non | clôture + 90 jours (visa du 18 déc.) |
| T-24 | Assistant de planification par IA (IAG-02), **pas encore activé** | personnel de planification, enseignants ; noms d'étudiants lus sur le serveur pour bloquer un envoi | texte libre à risque | demande non conservée ; usage comme T-12 |
| T-25 | Fiche de contact et CV de l'enseignant (MOB-22) | enseignants | texte libre et CV à risque | fiche masquée à la désactivation et effacée à l'anonymisation ; retrait du CV à tout moment |

## 2. Le détail

### T-01 · Comptes, connexion, double authentification
- **Finalité** : donner à chacun l'accès à ce qui le concerne ; protéger les comptes.
- **Données** : nom, prénom, identifiant, courriel, téléphone, photo, rôle ; empreinte du mot de passe, secret et codes de secours de la double authentification ; sessions (empreinte du jeton, navigateur, adresse IP, dates) ; jetons de réinitialisation ; rôles, portées, responsabilités de filière ; désactivations (motif, auteur) — `Users.js`, `AuthSession.js`, `PasswordResetToken.js`, `MfaCodeSecours.js`, `MfaDefi.js`, `PasserelleWeb.js`, `RoleCompte.js`, `PorteeRole.js`, `ResponsableFiliere.js`, `Desactivation.js`.
- **Base proposée** : b (privé) ou d (public) ; RGPD 6-1-b ou 6-1-e. La sécurité des comptes relève de l'art. 23 (T-02).
- **Destinataires internes** : administrateur système (tout) ; scolarité (comptes étudiants) ; responsable pédagogique (comptes enseignants). La personne voit son compte.
- **Hors de l'installation** : courriel d'invitation et de mot de passe oublié (adresse, nom, lien secret).
- **Conservation** : une année close est gardée **5 ans**, réglable par l'école, puis les comptes sans année vivante sont anonymisés (**décidé** le 24 oct., Q-12 ; [11-comptes-et-annees.md](../archives/plans/planner-multi-etablissements/11-comptes-et-annees.md)) : **pas encore codé** (clôture d'année, ADM-06, étape 7). Préavis de 5 jours avant une désactivation programmée (Q-14), codé (`server.js`, tâche « desactivations »). Sessions, jetons de réinitialisation, défis et passerelles : une date d'expiration, mais **aucune purge par âge trouvée** ; effacés 30 jours après expiration ou révocation (R-1, décidée le 11 déc., pas encore codée).
- **Effacement** : anonymisation par l'administrateur, après désactivation (`backend/routes/userRoutes.js:78`, `backend/services/desactivation/anonymisation.js`) : identité remplacée, codes de secours, appareil lié et abonnement d'agenda supprimés ; copies, justificatifs, contributions aux questions et réponses nominatives aux questionnaires non notés effacés. Elle ne touche pas les sessions, les jetons push, les notifications, le journal de sécurité ni les textes libres des autres traitements ; ils seront effacés avec l'anonymisation, sauf le journal qui garde sa durée (R-2, décidé le 11 déc., pas encore codé).

### T-02 · Sécurité et journaux
- **Finalité** : détecter et prouver les accès, limiter les essais de connexion.
- **Données** : événement, compte, identifiant saisi, courriel, auteur, adresse IP, navigateur, détails (`JournalSecurite.js`) ; compteurs du limiteur, par compte ou par adresse (table `CompteursDebit`, migration `0037`, sans modèle) ; journaux du serveur.
- **Base proposée** : a (art. 23 : mesures de sécurité) ; RGPD 6-1-c (art. 32) ou 6-1-f.
- **Destinataires internes** : administrateur système.
- **Conservation** : journal, **365 jours** par défaut, 30 au moins (`backend/services/journalSecurite.js:105-110`) ; compteurs, jusqu'à la fin de leur fenêtre (`purgerCompteursDebit`) ; journaux Docker, 10 Mo × 5 fichiers par service (`decisions.md`, ligne 264), soit une durée qui dépend du trafic.
- **Écart** : ces deux purges tournent sur la base par défaut seulement (`server.js`, `passage("purge-journal", …)`) ; sans effet pour le pilote (une école), à reprendre avant une deuxième école (audit d'isolation, I-7).

### T-03 · Fiches des étudiants et leurs groupes
- **Données** : numéro d'étudiant, niveau, date d'inscription, groupes (`Etudiant.js`, `Appartenir.js`) ; identité dans T-01.
- **Base proposée** : b ou d ; RGPD 6-1-b ou 6-1-e. **Mineurs possibles.**
- **Destinataires internes** : scolarité (écrit) ; direction ; responsable pédagogique (sa portée) ; enseignant (ses classes) ; l'étudiant (lui-même).
- **Conservation** : 5 ans après l'année close (Q-12), non codée. **Effacement** : anonymisation (T-01), numéro remplacé.

### T-04 · Fiches, services et disponibilités des enseignants
- **Données** : spécialité, département, grade, bureau, statut, service annuel, heures maximales, campus préféré, entreprise (vacataire) ; compétences ; services et motifs de refus ; disponibilités et **raison d'indisponibilité** (texte libre) — `Enseignant.js`, `CompetenceEnseignant.js`, `EnseignementEnseignant.js`, `Disponibilite.js`.
- **Base proposée** : b (contrat de travail ou de vacation) ; RGPD 6-1-b.
- **Destinataires internes** : direction, scolarité, responsable pédagogique, responsable de planification ; l'enseignant (sa fiche). La **raison d'indisponibilité** : l'enseignant et qui traite les changements (`changements.traiter`) ; les autres lisent « absence déclarée » ou « indisponibilité déclarée » (chef, 28 déc.).
- **Conservation** : 5 ans après la dernière année où l'enseignant a servi (R-3, décidée le 11 déc., pas encore codée). La raison d'indisponibilité est effacée 12 mois après la fin de la période, la ligne reste (chef, 28 déc. ; `backend/services/enseignants/absences.js`). **Effacement** : anonymisation (bureau, entreprise et raisons d'indisponibilité effacés).
- **Écart** : la raison d'indisponibilité et le motif de refus sont des **textes libres** ; une personne peut y écrire une raison de santé (donnée sensible, art. 1-3). Pour la raison d'indisponibilité, le site et le téléphone demandent de n'écrire aucun détail de santé ; l'aide à la saisie du motif de refus reste à créer ([conformite.md](../plan/conformite.md)).

### T-05 · Emploi du temps, séances, reports, réservations
- **Données** : séances (enseignant, groupe, salle, lien de visioconférence, report, réalisée) ; historique des changements (anciennes et nouvelles valeurs, auteur, forçage) ; demandes de report (**motif**, décision, justification d'un forçage) ; envois de l'emploi du temps ; **jeton secret** de l'agenda personnel ; réservations et participants ; événements ; auteurs des générations et des versions de paramètres ; conflits — `Affectation.js`, `HistoriqueAffectation.js`, `DemandeReport.js`, `EnvoiEdt.js`, `AbonnementCalendrier.js`, `Reservation.js`, `ReservationParticipant.js`, `Evenement.js`, `GenerationSession.js`, `PlanningSnapshot.js`, `VersionParametres.js`, `Conflit.js`.
- **Base proposée** : b ou d ; RGPD 6-1-b ou 6-1-e.
- **Destinataires internes** : tous les rôles, selon leur portée (ADM-01, § 4.2) ; chacun voit ses séances.
- **Hors de l'installation** : courriels (emploi du temps envoyé, séance affectée, reportée, annulée) ; notifications push ; Google Agenda, **seulement si** la personne s'y abonne.
- **Conservation** : 5 ans après l'année close (Q-12), non codée. **Écart** : le motif d'une demande de report est un texte libre (même risque qu'en T-04).

### T-06 · Appel, présences, visa, retours de séance
- **Données** : présence (statut, source, heure, appareil, motif, correction et son auteur) ; ouverture de l'appel et son secret ; téléphone lié et demandes de changement ; signalements de présence ; préparations, reçus et choix de l'appel hors ligne ; visa de la séance ; retour de séance (note et mot, **sans nom**) et la liste de qui a répondu — `Presence.js`, `AppelSeance.js`, `AppareilEtudiant.js`, `DemandeTelephone.js`, `SignalementPresence.js`, `AppelHorsLigne.js`, `VisaSeance.js`, `RetourSeance.js`, `RetourSeanceParticipation.js`.
- **Finalité** : l'assiduité, les heures réalisées (le visa compte pour les heures payées, décision M-1), la lutte contre la fraude à l'appel.
- **Base proposée** : b ou d ; RGPD 6-1-b ou 6-1-e ; une obligation légale d'assiduité est à vérifier par le juriste. **Mineurs possibles.**
- **Destinataires internes** : enseignant (sa séance), responsable pédagogique (corrections, sa portée), direction ; l'étudiant (ses présences).
- **Hors de l'installation** : push ; avec `PUSH_CONTENU=complet`, un nom ou un motif d'absence peut partir chez Expo (réglage de l'exploitant).
- **Conservation** : reçus de l'appel hors ligne, **12 mois** (`backend/services/presences/horsLigne.js:154`) ; présences, 5 ans après l'année close (Q-12), non codée ; téléphone lié, jusqu'à l'anonymisation.

### T-07 · Justificatifs d'absence
- **Données** : fichier déposé (photo ou document), type, taille, empreinte, statut, motif d'un refus, auteur de la décision ; séances couvertes — `justificatifs.js`.
- **Donnée sensible** : un certificat médical révèle la **santé** (09-08, art. 1-3 ; RGPD, art. 9). **Autorisation préalable** de la CNDP (art. 12-1-a, 21) et mesures de l'art. 24 ; exception de l'art. 9-2 du RGPD à déterminer. **AIPD nécessaire** ([conformite.md](../plan/conformite.md)). **Mineurs possibles.**
- **Base proposée** : b ou d pour l'absence justifiée ; la donnée de santé suit le régime ci-dessus.
- **Destinataires internes** : le fichier, l'étudiant qui l'a déposé et la scolarité, rien d'autre ; l'enseignant de la séance est prévenu quand l'absence devient justifiée, sans lire le fichier ([plan VSC-03a](../conception/vie-scolaire/vsc-03a-justificatifs-absence.md), § 1, points 2, 4 et 5).
- **Hors de l'installation** : rien ; le fichier reste dans le stockage de l'installation (skill `securite-droits`, § 3).
- **Conservation** : fichier effacé **12 mois** après la décision, ou après le dépôt s'il n'a pas été traité (décidé le 10 déc., plan VSC-03a, question 3 ; `backend/services/absences/conservation.js:9`) ; la décision reste avec l'absence, 5 ans après l'année close (R-4, décidée le 11 déc., pas encore codée). **Effacement** : aussi à l'anonymisation.

### T-08 · Examens, places, surveillances
- **Données** : sessions d'examen et leur auteur ; place de chaque étudiant ; surveillants — `SessionExamen.js`, `PlacementExamen.js`, `Surveillance.js`.
- **Base proposée** : b ou d ; RGPD 6-1-b ou 6-1-e. **Destinataires** : direction, scolarité, responsable des salles ; l'étudiant (ses examens) ; l'enseignant (ses surveillances).
- **Conservation** : 5 ans après l'année close (R-5, décidée le 11 déc., pas encore codée).

### T-09 · Espace de cours : supports, ouvertures, questions, sondages
- **Données** : sections et supports (auteur, descriptif facultatif écrit par le prof) ; **première ouverture** d'un support par étudiant (COU-05) ; questions et réponses en texte libre, signalements (COU-04) ; sondages : comptes de réponses par choix, et qui a répondu (pas quoi) — `SectionCours.js`, `SupportCours.js`, `LectureSupportCours.js`, `QuestionsClasse.js`, `Sondage.js`, `SondageChoix.js`, `SondageParticipation.js`.
- **Signaux « Je suis perdu »** (COU-20) : la séance, une empreinte de l'étudiant propre à cette séance, l'heure d'extinction — `SignalSeance.js`. L'enseignant de la séance lit un nombre, à partir de 3, et reçoit un avis sans nom ni nombre, toutes les dix minutes au plus (`avisPerdus.js`). Ni note, ni assiduité, ni statistique. Limite : l'exploitant, qui a le secret du serveur, pourrait refaire l'empreinte pendant ces minutes ; son journal des requêtes garde l'adresse réseau et l'heure d'un appel, sans le compte.
- **Base proposée** : b ou d, ou e pour les ouvertures ; RGPD 6-1-b, 6-1-e ou 6-1-f. Pour COU-04 et COU-05, **l'école confirme** la base, l'information, la durée et ses formalités CNDP avant d'allumer l'interrupteur (`lectures_supports_actives`, `questions_classe_actives` de `ConfigurationEtablissement`) ; mineurs exclus sauf visa distinct du chef (décisions du 5 déc., `decisions.md`, lignes 992 et 998).
- **Destinataires internes** : ouvertures, les seuls enseignants affectés à la classe ; questions, les étudiants et l'enseignant de la classe, modération par le responsable pédagogique.
- **Fichiers des supports** (BIB-07a) : dans StudyLib par défaut ; avec `SUPPORTS_COURS_STOCKAGE=bibliotheque`, dans le stockage de l'installation sous le préfixe de l'école, comme documents de portée « classe » de T-19 (`backend/services/cours/documentsCours.js`). L'ouverture signe un lien de 5 minutes sans noter de téléchargement ; aucune donnée nouvelle.
- **Conservation** : ouvertures **90 jours** (`backend/services/cours/lecturesSupports.js:10`) ; fils de questions **90 jours après la fin de l'année**, signalements clos **30 jours** (`backend/services/cours/questions/purge.js`) ; supports tant que le cours existe, réponses aux sondages 90 jours après leur clôture (R-6, décidée le 11 déc., pas encore codée). Un signal « Je suis perdu » (COU-20) s'éteint au bout de **5 minutes**, jamais après la fin du cours ; une tâche efface les signaux éteints toutes les dix minutes, dans chaque école (`purgerSignauxDesEcoles`), avec les avis des cours finis. Le délai entre deux avis se compte dans `CompteursDebit`, sous l'empreinte de la séance et du prof : **dix minutes**, effacé par la purge du jour.

### T-10 · Devoirs, copies, notes de devoirs
- **Données** : devoirs (auteur) ; rendus (réponses, note, commentaire, retard, copie papier ou fichier) ; fichiers — `Devoir.js`, `DevoirRendu.js`, `FichierDevoir.js`.
- **Base proposée** : b ou d ; RGPD 6-1-b ou 6-1-e. **Destinataires** : l'enseignant de la classe ; l'étudiant (sa copie).
- **Conservation** : fichiers (énoncé et copies) **2 ans** après la date limite (Q18 de COU-02 ; `backend/services/devoirs/conservation.js:8`, tâche « purge-devoirs-fichier ») ; rendus et notes 5 ans après l'année close (R-7, décidée le 11 déc., pas encore codée).

### T-11 · Quiz, tentatives et résultats ; questionnaires non notés
- **Données** : questionnaires et sessions (auteur) ; tentatives (réponses, points, pourcentage) ; parties en direct (enseignant) ; résultats (pseudo, score, rang, **nombre et durée des sorties de l'onglet, captures**, visibles de l'enseignant seul) ; jetons de connexion au quiz externe (OIDC) — `studio.js`, `QuizPartie.js`, `QuizResultat.js`, `quizDirect.js`, `OidcPayload.js`.
- **Questionnaires non notés** (QJE-14c) : les réponses nominatives sont dans `TentativesQuiz`, avec l'étudiant. Les réponses anonymes sont dans `ReponsesAnonymes`, sans étudiant ni heure. `ParticipationsAnonymes` dit qui a répondu, pas ce qui a été répondu. En anonyme, l'enseignant lit une synthèse après la fermeture seulement, à partir de 3 réponses.
- **Limite de l'anonymat**, acceptée par le chef le 26 déc. (QJE-14c, question 7). L'anonymat vaut pour l'école, l'enseignant et l'export. Seul l'exploitant du serveur, avec un accès technique, pourrait faire un rapprochement. L'éditeur du questionnaire le dit à son auteur.
- **Base proposée** : b ou d ; RGPD 6-1-b ou 6-1-e. Le relevé des sorties et des captures est une surveillance : l'information préalable de l'étudiant est à vérifier (art. 5 ; RGPD, art. 13).
- **Destinataires** : l'enseignant ; l'étudiant (ses résultats). Le quiz externe (dépôt à part) : **code non relu** ; éteint pour toute nouvelle école (D-04).
- **Conservation des quiz** : fin de l'année plus 90 jours, sauf un quiz noté versé aux notes (R-8, décidée le 11 déc., pas encore codée).
- **Conservation des questionnaires non notés** : passation, réponses et participations effacées **12 mois** après la fermeture (QJE-14, réponses 7 et 12 ; `backend/services/studio/conservation.js`, tâche « purge-questionnaires », école par école). Le questionnaire reste dans la banque de son auteur.
- **Effacement** : à l'anonymisation d'un compte, ses réponses nominatives à un questionnaire non noté partent aussitôt (QJE-14c, question 6). Une réponse anonyme reste jusqu'à l'échéance, puisque rien ne dit de qui elle est ; la participation reste aussi, attachée à un compte sans identité.

### T-12 · Génération par IA à partir du contenu de l'enseignant
- **Données** : support déposé (texte), brouillon, compteurs de jetons ; usages de l'IA ; médias de l'enseignant (audio, vidéo) et leur **transcription** — `GenerationQuiz.js`, `studio.js` (`UsageIaQuiz`, `MediaQuiz`).
- **Personnes** : enseignants (leur voix peut être dans un média). **Aucune donnée d'élève** ne part (règle du projet, `envois-sortants.md`).
- **Base proposée** : b (contrat de travail) ou e ; RGPD 6-1-b ou 6-1-f.
- **Hors de l'installation** : le fournisseur d'IA réglé par l'exploitant (sujet, texte du support, transcription, énoncés existants) ; rien sans clé.
- **Conservation** : texte des supports et brouillons, **30 jours** (`backend/services/ia/quiz.js:330`, `backend/services/studio/iaGeneration.js:272`) ; les compteurs restent ; médias effacés avec le quiz ou à la demande de l'enseignant (R-9, décidée le 11 déc., pas encore codée).

### T-13 · Jeux pédagogiques
- **Données** : progression, points, indices, échecs, solutions vues, avatar, sessions collectives, propositions en texte libre — `JeuEtatDefi.js`, `JeuModule.js`, `JeuProfil.js`, `JeuProgression.js`, `sessionsJeu.js`.
- **Base proposée** : b ou d ; RGPD 6-1-b ou 6-1-e. **Destinataires** : l'enseignant ; l'étudiant.
- **Conservation** : fin de l'année plus 90 jours, sauf un quiz noté versé aux notes (R-8, décidée le 11 déc., pas encore codée).

### T-14 · Annonces, notifications, push
- **Données** : annonces (auteur, corps, pièces jointes gardées en base, copie de la signature choisie), qui les a lues ; signatures de service (service, texte libre, téléphone et e-mail facultatifs, état actif) ; notifications (titre, texte, lien, lue) ; jetons push et plateforme — `Annonce.js`, `AnnonceDestinataire.js`, `AnnoncePieceJointe.js`, `SignatureAnnonce.js`, `Notification.js`, `PushToken.js`.
- **Base proposée** : b ou d ; RGPD 6-1-b ou 6-1-e.
- **Hors de l'installation** : courriel (corps de l'annonce, nom de l'auteur) ; push par Expo, puis Google ou Apple : texte générique par défaut, texte complet avec `PUSH_CONTENU=complet`.
- **Conservation** : notifications 12 mois ; annonces et leur copie de signature, fin de l'année plus 90 jours (R-10, décidée le 11 déc., pas encore codée).

### T-15 · Demandes et documents délivrés
- **Finalité**. Instruire les demandes de l'étudiant et du personnel, délivrer les documents de l'école et permettre de vérifier les attestations. La finalité pour le personnel est à confirmer par l'école avec son juriste.
- **Données** : demandes (usage, état, motifs) et leurs étapes ; documents délivrés (contenu figé, empreinte, **code de vérification**, révocation, archive) — `documents.js`.
- Le PDF privé déposé et la date de disponibilité au guichet font partie de la demande. La confirmation du règlement des frais ajoute l'auteur et l'heure dans la frise.
- Pour le personnel, la demande enregistre le profil, l'identité du titulaire liée au compte, la référence de dépôt, la période de travail ou le texte libre, la frise et, selon la remise, le PDF privé ou l'attestation nominative figée.
- **Base proposée** : b ou d, ou a si une loi impose le document ; RGPD 6-1-b, 6-1-c ou 6-1-e.
- **Destinataires** : la scolarité ; l'étudiant ; un tiers qui vérifie un document avec son code (seulement les champs publics du modèle, `ModeleDocument.champs_publics`).
- **Conservation** : 5 ans après l'année close, en attendant l'avis du juriste (R-11, décidée le 11 déc., pas encore codée) ; la « validité » d'un document n'est pas sa durée de conservation (R-11). Un compte anonymisé ne reçoit plus de document (`COMPTE_ANONYMISE`).
- Pour le personnel, la base et la durée sont à confirmer par l'école avec son juriste. La proposition est de compter à partir de la clôture de l'année scolaire du dossier clos ou, pour une attestation, de l'année de délivrance. La direction examine les dossiers sans année de clôture identifiable.
- L'enseignant lit ses demandes et les documents qui lui sont délivrés. La direction habilitée traite les dossiers et accède aux archives. Le tiers détenteur du code de travail voit le statut, le type, le nom de l'école, la date de délivrance et, s'il y a lieu, la date de révocation.
- L'anonymisation retire les demandes du compte, leurs frises et leurs PDF. Elle détache les attestations du compte et conserve le contenu scellé et son archive jusqu'à l'échéance de conservation. La purge à échéance et les sauvegardes suivent R-11 et T-20. Les copies exportées relèvent des règles de l'école.

### T-16 · Stages : offres, conventions, tuteurs, présences
- **Données** : offres (entreprise, **contact de l'entreprise**) ; conventions (étudiant, entreprise, missions, dates, statut, référent, **jeton de suivi** donné au tuteur) ; **tuteurs** (nom, fonction, courriel, téléphone) ; présences et jalons du stage — `OffreStage.js`, `stages.js`.
- **Personnes** : étudiants ; **tuteurs et contacts en entreprise, qui ne sont pas des comptes** : ils doivent être informés (art. 5 ; RGPD, art. 14).
- **Base proposée** : b ; RGPD 6-1-b (convention), 6-1-f pour les tuteurs.
- **Conservation** : conventions 5 ans après la fin du stage (R-12, décidée le 11 déc., pas encore codée).

### T-17 · Avis de stage et anciens élèves, publiés avec consentement
- **Données** : avis (entreprise, poste, note, rémunération, photo, auteur nommé ou non) ; fiche d'ancien élève (situation, entreprise, présentation, lien, nom complet) ; **date du consentement** et date du retrait — `stages.js` (`AvisStage`, `AncienEleve`).
- **Base proposée** : **consentement** (art. 4, 1er al. ; RGPD 6-1-a), daté dans la base ; le retrait est prévu (`retire_le`).
- **Conservation** : jusqu'au retrait, puis effacés 30 jours après (R-12, décidée le 11 déc., pas encore codée).

### T-18 · Idées de projet proposées par l'IA
- **Données** : filière, niveau, centres d'intérêt saisis par l'étudiant, idées reçues, modèle — `stages.js` (`DemandeIdeeProjet`, `IdeeProjet`).
- **Base proposée** : b (la demande de l'étudiant) ; RGPD 6-1-b.
- **Hors de l'installation** : le fournisseur d'IA reçoit le code et le nom de la filière, le niveau et les centres d'intérêt ; **ni nom, ni identifiant, ni école** (`envois-sortants.md`). Trois demandes par jour.
- **Conservation** : 12 mois (R-13, décidée le 11 déc., pas encore codée).

### T-19 · Bibliothèque : dépôts, notes, téléchargements
- **Données** : documents (auteur, modérateur, motif d'un refus, fichier) ; notes données ; **qui a téléchargé quoi** — `bibliotheque.js`. Le service de bibliothèque a son propre dépôt : **code non relu** (`envois-sortants.md`, § 5).
- **Base proposée** : b ou d ; RGPD 6-1-b ou 6-1-e.
- **Conservation** : téléchargements 12 mois ; dépôts tant que le document est publié (R-13, décidée le 11 déc., pas encore codée).

### T-20 · Sauvegardes
- **Données** : toutes les bases et tous les fichiers, **chiffrés** avec une clé publique dont la clé privée n'est pas sur le serveur ; journaux binaires de la base.
- **Hors de l'installation** : le stockage choisi par l'exploitant (rclone, scripts prévus pour Backblaze B2) : un **transfert** si ce stockage est hors du pays de l'école (art. 43 et 44) ; le stockage ne peut pas relire les données.
- **Conservation** : **14 jours**, sur le serveur et à distance (`deploy/vps/sauvegarder.sh:12`, réglage `JOURS`) ; sauvegardes d'avant déploiement, 14 jours (`decisions.md`, ligne 264). Une donnée effacée de la base reste dans les sauvegardes jusqu'à leur rotation : l'information des personnes doit le dire.

### T-21 · Prévus, pas encore codés
Candidatures (INS-01, plan validé : case « j'ai 18 ans, ou mon représentant légal… »), notes et jurys (VSC-08), frais et caisse (FIN-01), relevé des vacataires (RHP-01), familles et parents (ADM-05), santé (VSC-14, éteint par défaut, ouvert après le dossier CNDP de l'école). Chacun entre dans ce registre avec son code (règle proposée, [conformite.md](../plan/conformite.md)).

### T-22 · Projets de filière, équipes et livrables

- **Finalité et données**. Communiquer les consignes et les échéances, former les équipes, recueillir les livrables et permettre leur suivi pédagogique. Filière, année, cours ou nom de projet annuel, titre, consignes, jalons, groupes, pièces et encadrant principal. Les inscriptions viennent du référentiel. Les équipes conservent les identifiants de leurs membres et du responsable. Les rendus conservent le propriétaire, le déposant, le canal, les dates, le retard, la version et le lien ou le fichier privé. L’attestation papier conserve la date de remise et l’identifiant de l’encadrant.
- **Base proposée**, à confirmer par l’école. Art. 4 b ou d de la loi 09-08 et art. 6-1-b ou 6-1-e du RGPD. La V1 vise le supérieur. Le plan exige un visa distinct avant tout dépôt ou accès à des données réelles de mineurs. Les consignes pédagogiques sont à rédiger sans données individuelles ni données de santé.
- **Destinataires et stockage**. Lecture des consignes par les groupes et enseignants ciblés. Accès au rendu individuel pour son auteur inscrit et au rendu d’équipe pour les membres inscrits. Suivi nominatif par l’encadrant actif assigné et le responsable de filière habilité. Gestion du projet et suivi agrégé par l’administration habilitée à écrire sur sa planification. Pièces et rendus privés dans la base de l’école. Le journal T-02 contient les actions, identifiants techniques et codes de correction des équipes. Les noms de fichiers, liens et contenus restent dans le traitement T-22. Le serveur conserve les liens HTTPS sans les consulter.
- **Conservation**. Clôture au 30e jour après le dernier jalon. Purge par école au 90e jour, avec le projet, les pièces, les équipes et les rendus, y compris leurs octets. Le choix explicite « Garder ce projet » conserve cet ensemble et la clôture s’applique à la date prévue ([visa du 14 déc.](../conception/vie-scolaire/vsc-15b-livrables-equipes.md)). Le gestionnaire peut retirer un brouillon sans jalon. Les données effacées sortent des sauvegardes à la rotation de T-20.
- **Accès, rectification et effacement**. L’école répond aux demandes d’accès individuel, de correction et d’effacement. La rectification d’équipe et le remplacement du rendu suivent les étapes et les échéances du projet. Un compte désactivé ou anonymisé perd l’accès. Son nom ne figure plus dans la composition d’équipe, et les références techniques et livrables suivent la conservation du projet. L’école examine le contenu et traite tout identifiant personnel restant lors d’une demande d’effacement. Les modèles ci-dessous sont à inclure dans l’export EP-12 avec leurs liens et octets et la portée propre à chaque destinataire.

### T-23 · Mon stage : remises, reçus et fil

- **Finalité et données**. Recueillir le rapport PDF et la présentation PPTX d’un stage, leurs reçus, les échéances et le fil texte entre l’étudiant et le référent — `remisesStage.js`.
- **Base proposée**, à confirmer par l’école. Art. 4 b de la loi 09-08 et art. 6-1-b du RGPD. Un étudiant mineur possible : pas de donnée réelle avant le contrat, le dossier CNDP et le test d’intrusion.
- **Destinataires**. L’étudiant de la convention ; le référent assigné et actif ; la scolarité habilitée pour les états et l’attestation papier. Pièces privées dans la base de l’école. Le journal T-02 garde l’action et les identifiants techniques, jamais le texte ni le nom de fichier.
- **Conservation**. Fichiers, reçus et fil effacés 90 jours après la clôture (visa du chef du 18 déc.). Les échéances restent pour calculer cette clôture. Convention, présences et jalons suivent T-16.

### T-24 · Assistant de planification par IA

État : **prévu, pas encore activé**. Le code de l'étape 1 (IAG-02) prépare l'envoi et le teste sur un client simulé ; l'assistant ne s'active qu'avec le choix du fournisseur (QJE-07) et l'interrupteur de l'école (QJE-16), éteint par défaut. Plan : [IAG-02](../conception/ia/iag-02-assistant-planification.md), questions 3, 11, 19, 21 et 36.

- **Finalité** : comprendre une demande du personnel de planification, écrite en langage naturel (« M. X ne peut plus enseigner le mardi matin »), pour que Planner propose des changements que la personne relit et applique.
- **Données** : la demande saisie ; l'annuaire de l'école lu sur le serveur (noms d'enseignants, d'étudiants, de groupes et de filières : ni courriel, ni téléphone, ni identifiant d'étudiant), seulement pour poser les repères et bloquer un envoi ; la table repère → identifiants, en mémoire pendant la demande — `backend/services/assistantPlanification/`.
- **Base proposée** : b (contrat entre l'école et Planner, organisation des cours) ou e (intérêt légitime de l'école à planifier) ; RGPD 6-1-b ou 6-1-f. À confirmer par l'école et son juriste ; pour une école dont des élèves sont mineurs, **avis juridique avant l'activation** (IAG-02, question 4).
- **Hors de l'installation** : le fournisseur d'IA reçoit la demande **après pseudonymisation** (noms d'enseignants, de groupes et de filières remplacés par des repères ENS-1, GRP-1, FIL-1 ; courriels et téléphones retirés), la date du jour, les bornes de l'année et la liste des repères cités. **Une demande qui contient le nom d'un étudiant est bloquée** : rien ne part. **Ne part jamais** : nom ou identifiant d'étudiant, nom d'enseignant, motif d'une indisponibilité saisi dans Planner, emploi du temps, table des repères, clé. Le reste de la phrase part tel quel : un motif de santé écrit par la personne partirait, ce que l'aperçu montré avant l'envoi lui dit.
- **Donnée sensible** : texte libre à risque (motif de santé écrit dans la demande), comme T-04 et T-05.
- **Conservation** : la demande et la conversation **ne sont pas conservées** (IAG-02, question 11) ; l'usage (jetons, durée, modèle) suit T-12 ; un envoi bloqué se journalise **sans son texte** (T-02).

### T-25 · Fiche de contact de l'enseignant

- **Finalité**. Permettre aux étudiants de joindre leur enseignant et de consulter le CV qu'il choisit de partager. [Plan MOB-22](../conception/application/mob-22-fiche-enseignant-et-cours.md)
- **Données**. Titre facultatif choisi par l'enseignant (M., Mme, Dr, Pr ou PhD ; les deux premiers disent un genre), e-mail de contact, liens LinkedIn et site, présentation, bureau, heures de réception et choix de montrer la photo du compte. Le CV facultatif est un PDF de 5 Mo au plus dans le stockage privé MinIO de l'école. `FicheEnseignant` conserve la clé du PDF et la date du dernier dépôt. La photo affichée est limitée à 40 Ko après décodage.
- **Base proposée**. Consentement retirable sans perte, à confirmer par l'école avec son juriste (loi 09-08, art. 4 et RGPD, art. 6-1-a).
- **Destinataires**. L'enseignant consulte et modifie sa fiche. Les étudiants de ses groupes lisent les champs partagés et téléchargent le CV depuis le cours. L'application peut garder la fiche pour la lecture hors ligne et l'efface à la déconnexion. Le PDF se télécharge à la demande. Le traitement n'envoie aucune donnée à un tiers et ne journalise ni la fiche ni le CV.
- **Conservation et droits**. L'enseignant peut vider ses champs, masquer la photo et remplacer ou retirer le CV. Le retrait efface le PDF et ses métadonnées. Un compte désactivé cesse d'apparaître aux étudiants. L'anonymisation efface le PDF avant de supprimer la fiche. L'export est prévu avec EP-12.

## 3. Durées décidées le 11 déc.

Ces durées étaient des propositions ; **le chef les a toutes retenues le 11 déc.** Elles ne sont pas encore codées (fonction à créer : [conformite.md](../plan/conformite.md), § 10). L'école les confirme avec son juriste : les obligations d'archives scolaires peuvent imposer plus long.

| N° | Données | Durée décidée |
|---|---|---|
| R-1 | sessions, jetons de réinitialisation, défis, passerelles (T-01) | effacés 30 jours après leur expiration ou leur révocation |
| R-2 | ce que l'anonymisation ne touche pas (sessions, jetons push, notifications) | effacés avec l'anonymisation ; le journal garde sa durée propre |
| R-3 | fiches et disponibilités des enseignants (T-04) | la règle de Q-12 : 5 ans après la dernière année où l'enseignant a servi |
| R-4 | décision sur un justificatif, sans le fichier (T-07) | comme les présences : 5 ans après l'année close (Q-12) |
| R-5 | places et surveillances d'examen (T-08) | 5 ans après l'année close (Q-12) |
| R-6 | supports et sondages (T-09) | supports : tant que le cours existe ; qui a répondu à un sondage : 90 jours après sa clôture |
| R-7 | rendus et notes de devoirs (T-10) | 5 ans après l'année close (Q-12), comme les autres notes |
| R-8 | tentatives, résultats de quiz, progression des jeux (T-11, T-13), hors questionnaires non notés (12 mois, T-11) | fin de l'année plus 90 jours, sauf un quiz noté versé aux notes (VSC-08) |
| R-9 | médias de l'enseignant pour l'IA (T-12) | effacés avec le quiz, ou à la demande de l'enseignant |
| R-10 | notifications et annonces lues (T-14) | notifications 12 mois ; annonces, fin de l'année plus 90 jours |
| R-11 | documents délivrés (T-15) | à fixer par le juriste (obligations d'archives) ; d'ici là, 5 ans après l'année close |
| R-12 | conventions, tuteurs, avis après retrait (T-16, T-17) | conventions : 5 ans après la fin du stage ; avis et fiches retirés : effacés 30 jours après le retrait |
| R-13 | demandes d'idées, dépôts et téléchargements de la Bibliothèque (T-18, T-19) | demandes d'idées 12 mois ; qui a téléchargé quoi, 12 mois ; dépôts, tant que le document est publié |

## 4. Table de correspondance : modèle → traitement

Les 119 modèles de `backend/models/` (92 fichiers ; `acces.js`, `definitions.js` et `index.js` n'en définissent pas). Chaque modèle apparaît une fois (vérifié par script, fiche de session). Le nom du fichier est donné quand il diffère du nom du modèle.

| Traitement | Modèles |
|---|---|
| T-01 | `Users`, `AuthSession`, `PasswordResetToken`, `MfaCodeSecours`, `MfaDefi`, `PasserelleWeb`, `RoleCompte`, `PorteeRole`, `ResponsableFiliere`, `Desactivation` |
| T-02 | `JournalSecurite` |
| T-03 | `Etudiant`, `Appartenir` |
| T-04 | `Enseignant`, `CompetenceEnseignant`, `EnseignementEnseignant`, `Disponibilite` |
| T-05 | `Affectation`, `HistoriqueAffectation`, `DemandeReport`, `EnvoiEdt`, `AbonnementCalendrier`, `Reservation`, `ReservationParticipant`, `Evenement`, `GenerationSession`, `PlanningSnapshot`, `VersionParametres`, `Conflit` |
| T-06 | `Presence`, `AppelSeance`, `AppareilEtudiant`, `DemandeTelephone`, `SignalementPresence`, `PreparationsAppel` (AppelHorsLigne.js), `RecusAppelHorsLigne` (AppelHorsLigne.js), `ChoixAppelHorsLigne` (AppelHorsLigne.js), `VisaSeance`, `RetourSeance`, `RetourSeanceParticipation` |
| T-07 | `JustificatifAbsence` (justificatifs.js), `JustificatifSeance` (justificatifs.js) |
| T-08 | `SessionExamen`, `PlacementExamen`, `Surveillance` |
| T-09 | `SectionCours`, `SupportCours`, `LectureSupportCours`, `QuestionClasse` (QuestionsClasse.js), `ReponseQuestionClasse` (QuestionsClasse.js), `SignalementQuestionClasse` (QuestionsClasse.js), `Sondage`, `SondageChoix`, `SondageParticipation`, `SignalSeance` |
| T-10 | `Devoir`, `DevoirRendu`, `FichierDevoir` |
| T-11 | `Questionnaire` (studio.js), `QuestionQuiz` (studio.js), `SessionQuiz` (studio.js), `TentativeQuiz` (studio.js), `ReponseAnonyme` (studio.js), `ParticipationAnonyme` (studio.js), `QuizPartie`, `QuizResultat`, `JoueurDirect` (quizDirect.js), `ReponseDirect` (quizDirect.js), `OidcPayload` |
| T-12 | `GenerationQuiz`, `UsageIaQuiz` (studio.js), `MediaQuiz` (studio.js) |
| T-13 | `JeuEtatDefi`, `JeuModule`, `JeuProfil`, `JeuProgression`, `SessionJeu` (sessionsJeu.js), `ParticipationJeu` (sessionsJeu.js), `PropositionJeu` (sessionsJeu.js) |
| T-14 | `Annonce`, `AnnonceDestinataire`, `AnnoncePieceJointe`, `SignatureAnnonce`, `Notification`, `PushToken` |
| T-15 | `DemandeDocument`, `EtapeDemandeDocument`, `FichierDemandeDocument`, `DocumentDelivre` (documents.js) |
| T-16 | `OffreStage`, `ConventionStage` (stages.js), `TuteurStage` (stages.js), `PresenceStage` (stages.js), `JalonStage` (stages.js) |
| T-17 | `AvisStage` (stages.js), `AncienEleve` (stages.js) |
| T-18 | `DemandeIdeeProjet` (stages.js), `IdeeProjet` (stages.js) |
| T-19 | `DocumentBibliotheque` (bibliotheque.js), `NoteDocument` (bibliotheque.js), `TelechargementDocument` (bibliotheque.js) |
| T-22 | `ProjetFiliere`, `JalonProjetFiliere`, `CibleProjetFiliere`, `FichierProjetFiliere`, `EquipeProjetFiliere`, `MembreEquipeProjetFiliere`, `RenduProjetFiliere`, `FichierRenduProjetFiliere` |
| T-23 | `RemiseStage` (remisesStage.js), `FichierRemiseStage` (remisesStage.js), `MessageStage` (remisesStage.js) |
| T-25 | `FicheEnseignant` |
| aucun | `AnneeUniversitaire`, `Campus`, `ConfigurationEtablissement`, `ContrainteDeclaree`, `Cours`, `CoursComposante`, `Creneau`, `Enseignement`, `EnseignementGroupe`, `Filiere`, `Groupe`, `ParametrePlanning`, `Periode`, `Salle`, `SessionExamenGroupe`, `SessionExamenSalle`, `TrajetCampus`, `ValeurParametre`, `ConflitAffectation`, `ModeleDocument` (documents.js) |

« aucun » : aucune donnée personnelle, sauf l'identifiant d'un compte responsable ou auteur (`Cours.id_responsable`) et l'adresse de réponse de l'école (`ConfigurationEtablissement`).

## 5. Écarts relevés

- **Textes libres** (T-04, T-05, et les motifs de T-06) : une raison de santé peut y être écrite, hors du régime des données sensibles.
- **Purges sur la base par défaut seulement** (T-02, et les purges de l'appel hors ligne, des quiz par IA et des fichiers de devoirs, `server.js`) : à reprendre par école avant une deuxième école (I-7).
- **La durée de 5 ans de Q-12 est décidée mais pas codée** : tant qu'ADM-06 n'est pas fait, rien n'est effacé à l'échéance, sauf par anonymisation à la main.
- **Le numéro Q-12 sert deux fois** dans `decisions.md` (ligne 133 : conservation ; ligne 153 : images du registre). Pour le coordinateur.
