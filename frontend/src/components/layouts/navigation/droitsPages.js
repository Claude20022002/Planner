/**
 * Droits des pages du site (ADM-01 lot d, § 4.3 du plan) : pour chaque adresse protégée, ce qui l'ouvre.
 * Données seules, sans JSX : la garde (PrivateRoute), le menu et le test du serveur lisent la même table.
 *
 * Une règle : `droits` (un parmi, noms de la matrice du serveur) et `roles` (un parmi, codes d'ADM-01 lus
 * dans user.roles, pour les pages « soi » : Q3). Donnés ensemble, les deux sont exigés. Une liste de
 * règles s'ouvre par l'une d'elles (« un rôle ou un droit »). Une adresse
 * absente de la table s'ouvre à tout compte connecté, sauf si la garde la nomme (elle reste alors fermée).
 * Le site masque, le serveur décide (exigerDroit, exigerPortee) : la portée n'est pas lue ici.
 */
import { SURVEILLANCES_ACTIVES } from '../../../../../shared/fonctions.js';

/** Les huit rôles du personnel (codes.js du serveur, A15) : vérifiés par le test droitsDuSite. */
export const ROLES_PERSONNEL = [
  'admin_systeme', 'direction', 'scolarite', 'resp_pedagogique',
  'resp_planification', 'resp_salles', 'comptabilite', 'vie_scolaire',
];

const ENSEIGNANTS = ['enseignant', 'intervenant'];
const ETUDIANT = ['etudiant'];
const droits = (...liste) => ({ droits: liste });
const roles = (...liste) => ({ roles: liste.flat() });

const APPEL = droits('presences.saisir', 'presences.corriger');
const STATISTIQUES = droits('statistiques.ecole', 'statistiques.salles', 'statistiques.charges', 'statistiques.usage');
const CALENDRIER = droits('calendrier.ecrire', 'planning.generation_lire');
const JUSTIFICATIFS = droits('justificatifs.traiter');

/** Adresse (motif de la route) → règle. */
export const DROITS_PAGES = Object.freeze({
  // Administration système
  '/gestion/utilisateurs': droits('comptes.lire'),
  '/gestion/journal-securite': droits('journal.lire'),
  '/gestion/identite': droits('etablissement.ecrire'),
  '/gestion/signatures': droits('etablissement.ecrire'),
  // Direction (Q2 : l'ancien tableau de l'administration)
  '/dashboard/admin': droits('planning.valider'),
  '/statistiques': STATISTIQUES,
  '/gestion/configuration': droits('moteur.lire'),
  // Scolarité et vie scolaire
  '/gestion/etudiants': droits('etudiants.lire'),
  '/gestion/signalements-presence': droits('presences.signalements', 'presences.telephone'),
  '/gestion/demandes-report': droits('changements.traiter', 'imprevus.salles'),
  '/gestion/imprevus': droits('changements.traiter', 'imprevus.salles'),
  '/gestion/justificatifs': JUSTIFICATIFS,
  '/gestion/justificatifs/guichet': JUSTIFICATIFS,
  '/mes-absences': droits('justificatifs.deposer'),
  // Pédagogie (Q12 : la direction lit les groupes et les cours)
  // Lecture : direction et scolarité par enseignants.fiche ; le responsable de filière (pédagogique à portée filière,
  // qui a aussi enseignants.fiche) reste dehors, comme avant le lot d (Q-F4)
  '/gestion/filieres': [droits('filieres.ecrire'), { droits: ['enseignants.fiche'], roles: ['direction', 'scolarite'] }],
  '/gestion/enseignants': droits('enseignants.fiche'),
  '/gestion/groupes': droits('referentiel.ecrire', 'enseignants.fiche'),
  '/gestion/cours': droits('referentiel.ecrire', 'enseignants.fiche'),
  '/gestion/enseignements': droits('enseignements.lire'),
  '/gestion/preparation': droits('preparation.lire'),
  '/gestion/suivi': droits('suivi.gerer', 'vacataires.exporter', 'enseignements.lire'),
  '/gestion/liens-ecole': droits('bibliotheque.liens.ecrire'),
  // Planification : l'intervenant lit le planning par sa propre page (Q5)
  '/gestion/emplois-du-temps': { ...droits('planning.lire'), roles: ROLES_PERSONNEL.concat('observateur') },
  '/gestion/affectations': { ...droits('planning.lire'), roles: ROLES_PERSONNEL.concat('observateur') },
  '/gestion/conflits': droits('conflits.lire'),
  '/gestion/generation-automatique': droits('planning.generation_lire'),
  '/gestion/examens': droits('examens.consulter'),
  '/gestion/calendrier': CALENDRIER,
  '/gestion/creneaux': CALENDRIER,
  // Studio de planification (EDT-09 E2) : tout compte qui a planning.lire, comme sur main ; le menu est plus étroit (entreeStudio.js)
  '/planification/studio': droits('planning.lire'),
  // Salles
  '/gestion/salles': droits('salles.ecrire'),
  '/gestion/campus': droits('salles.ecrire'),
  '/reservations': droits('reservations.consulter', 'reservations.lire'),
  // L'appel : la direction n'y entre pas, la matrice ne lui donne aucun droit de présence (Q1)
  '/appel/:id': APPEL,
  '/appel/:id/projection': APPEL,
  '/mes-classes/:idCours/:idGroupe': APPEL,
  // Espace enseignant (l'intervenant y entre, Q5)
  '/dashboard/enseignant': roles(ENSEIGNANTS),
  '/emploi-du-temps/enseignant': roles(ENSEIGNANTS),
  '/mes-affectations': roles(ENSEIGNANTS),
  '/mes-classes': droits('presences.saisir'),
  '/mes-services': droits('services.repondre'),
  '/disponibilites': droits('disponibilites.saisir'),
  '/demandes-report': droits('changements.demander'),
  '/studio-quiz': droits('quiz.creer'),
  '/studio-quiz/:id': droits('quiz.creer'),
  '/studio-quiz/passations/:id': droits('quiz.creer'),
  '/studio-quiz/direct/:id': droits('quiz.creer'),
  // Jeux : les pages communes par le droit, celles d'un seul côté par le rôle (Q3)
  '/jeux': droits('jeux.jouer'),
  '/jeux/terminal-linux': droits('jeux.jouer'),
  '/jeux/devoirs-fichier': droits('jeux.jouer'),
  '/jeux/devoirs-fichier/:id': droits('jeux.jouer'),
  '/jeux/:code': droits('jeux.jouer'),
  '/jeux/sessions/:id': roles(ENSEIGNANTS),
  '/jeux/session/:code': roles(ETUDIANT),
  '/jeux/direct/:id': roles(ETUDIANT),
  '/jeux/devoirs/:id': roles(ETUDIANT),
  // Portail étudiant
  '/dashboard/etudiant': roles(ETUDIANT),
  '/emploi-du-temps/etudiant': roles(ETUDIANT),
  '/presence': roles(ETUDIANT),
  '/mes-cours': roles(ETUDIANT),
  '/mes-cours/a-faire': roles(ETUDIANT),
  '/mes-cours/:idCours/:idGroupe': roles(ETUDIANT),
  '/quiz': roles(ETUDIANT),
  '/quiz/code/:code': roles(ETUDIANT),
  '/quiz/direct/:id': roles(ETUDIANT),
  '/quiz/questionnaire/:id': roles(ETUDIANT),
  '/quiz/tentative/:id': roles(ETUDIANT, ENSEIGNANTS),
  // Portail des documents (DOC-01, MOB-23 7a) : l'étudiant et l'enseignant pour leurs demandes, ou qui délivre
  // ou lit les demandes des enseignants. Avant, Documents.jsx gardait par user.role et requiredDroit
  '/documents': [roles(ETUDIANT, 'enseignant'), droits('documents.demandes.delivrer', 'documents.enseignants.demandes.lire', 'documents.enseignants.demandes.traiter')],
  '/mes-examens': roles(ETUDIANT, SURVEILLANCES_ACTIVES ? ROLES_PERSONNEL : []),
  // La double authentification : tout compte sauf l'étudiant
  '/securite': roles(ROLES_PERSONNEL, ENSEIGNANTS, 'observateur'),
  // Évaluations (lots de NOT, déjà gardés par droit)
  '/evaluations/maquette/:id?': droits('notes.maquette.ecrire'),
  '/evaluations/parametres': droits('parametres.modifier'),
  '/evaluations/gestion/:id?': droits('notes.lire.gestion'),
  '/evaluations/jury/:id?': droits('notes.lire.gestion'),
  '/evaluations/saisie/:contexte?/:id?': droits('notes.saisir'),
  '/mes-resultats/:id?': droits('notes.lire.siennes'),
});
