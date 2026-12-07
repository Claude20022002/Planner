import { codesRoles, porteesDe } from "./roles.js";

/**
 * Droits nommés → rôles (ADM-01, § 4.2 du plan et annexe adm-01-routes.md) : seule source. Une
 * route exige un droit (middleware/habilitationMiddleware.js), jamais un rôle écrit en dur.
 *
 * PED : responsable pédagogique, dans sa portée (listes filtrées, objet hors portée : 404).
 * PED_ECOLE : responsable pédagogique à portée « ecole » seulement (une portée plus étroite : 403).
 * ENS, ETU : le contrôle « ses séances, ses classes, soi » reste dans le contrôleur ou le service.
 * ecriture : le droit crée, modifie ou supprime (contrôlé par le test de la matrice).
 */
const SYS = "admin_systeme";
const DIR = "direction";
const SCO = "scolarite";
const PED = "resp_pedagogique";
export const PED_ECOLE = "resp_pedagogique:ecole";
const ENS = "enseignant";
const SAL = "resp_salles";
const CPT = "comptabilite";
const ETU = "etudiant";
const TOUS = [SYS, DIR, SCO, PED, ENS, SAL, CPT, ETU];

const lire = (...roles) => ({ roles, ecriture: false });
const ecrire = (...roles) => ({ roles, ecriture: true });

export const DROITS = Object.freeze({
    // Tout compte connecté, sur lui-même (profil, notifications, agenda, appareils)
    "compte.soi": lire(...TOUS),
    "notifications.soi": ecrire(...TOUS),
    "annonces.lire": lire(...TOUS),

    // Comptes, rôles, sécurité, journal (SYS seul)
    "comptes.lire": lire(SYS),
    "comptes.ecrire": ecrire(SYS),
    "comptes.roles": ecrire(SYS),
    "journal.lire": lire(SYS),

    // Identité de l'école ; contraintes générales et réglages du moteur (réponse 6c)
    "etablissement.lire": lire(SYS, DIR),
    "etablissement.ecrire": ecrire(SYS),
    "moteur.lire": lire(DIR, PED_ECOLE),
    "moteur.verifier": lire(DIR, PED_ECOLE),
    "moteur.appliquer": ecrire(DIR),
    "parametres.lire": lire(DIR, PED_ECOLE),
    "parametres.modifier": ecrire(DIR),

    // Statistiques
    "statistiques.ecole": lire(DIR),
    "statistiques.salles": lire(DIR, SAL),
    "statistiques.charges": lire(DIR, PED),
    "statistiques.usage": lire(DIR, SYS),

    // Référentiel et préparation
    "filieres.ecrire": ecrire(PED_ECOLE),
    "filieres.responsables": ecrire(SYS),
    "referentiel.ecrire": ecrire(PED, SCO),
    "preparation.lire": lire(PED, DIR),
    "preparation.ecrire": ecrire(PED),

    // Enseignants, étudiants
    "enseignants.lire": lire(ENS, DIR, SCO, PED, SAL),
    "enseignants.ecrire": ecrire(PED_ECOLE),
    "enseignants.charges": lire(PED, DIR),
    "etudiants.lire": lire(SCO, DIR, PED),
    "etudiants.ecrire": ecrire(SCO),
    "appartenances.ecrire": ecrire(SCO),

    // Calendrier, créneaux, événements
    "calendrier.ecrire": ecrire(PED_ECOLE),

    // Salles, campus, réservations
    "salles.ecrire": ecrire(SAL),
    "reservations.lire": lire(SAL, DIR),
    "reservations.gerer": ecrire(SAL),

    // Planification
    "planning.lire": lire(PED, DIR, SCO, SAL),
    "planning.ecrire": ecrire(PED),
    "planning.forcer": ecrire(PED_ECOLE),
    "planning.generer": ecrire(PED_ECOLE),
    "planning.generation_lire": lire(PED_ECOLE, DIR),
    "planning.publier": ecrire(PED_ECOLE),
    "planning.valider": ecrire(DIR),
    "edt_mensuel.publier": ecrire(PED),
    "edt_mensuel.etat": lire(PED, DIR),
    "conflits.lire": lire(PED_ECOLE, DIR),
    "conflits.gerer": ecrire(PED_ECOLE),
    "examens.lire": lire(PED_ECOLE, DIR, SCO),
    "examens.gerer": ecrire(PED_ECOLE),

    // Changements : reports, imprévus, disponibilités
    "changements.traiter": ecrire(SCO, PED_ECOLE),
    "changements.demander": ecrire(ENS),
    "imprevus.salles": ecrire(SCO, SAL),
    "disponibilites.gerer": ecrire(PED_ECOLE),
    "disponibilites.saisir": ecrire(ENS),

    // Suivi, visa, vacataires
    "suivi.gerer": ecrire(PED),
    "seances.viser": ecrire(ENS),
    "vacataires.exporter": lire(CPT, PED_ECOLE),

    // Présences
    "presences.saisir": ecrire(ENS),
    "presences.corriger": ecrire(SCO, PED),
    "presences.signalements": ecrire(SCO),
    "presences.scanner": ecrire(ETU),

    // Annonces (réponse 11)
    "annonces.ecole": ecrire(DIR, SCO),
    "annonces.portee": ecrire(PED),
    "annonces.groupes": ecrire(ENS),
    "annonces.toutes": ecrire(DIR, SCO),

    // Espace de cours, sondages, devoirs
    "espace_cours.lire": lire(ENS, PED, DIR, ETU),
    "espace_cours.ecrire": ecrire(ENS, PED),
    "devoirs.lire": lire(ENS, PED),
    "devoirs.rendre": ecrire(ETU),
    "sondages.repondre": ecrire(ETU),

    // Studio quiz, IA, jeux, services de l'enseignant (inchangés)
    "quiz.creer": ecrire(ENS),
    "jeux.jouer": ecrire(ENS, ETU),
    "activites.lire": lire(ENS, ETU),
    "services.repondre": ecrire(ENS),
});

const definition = (droit) => {
    const d = DROITS[droit];
    if (!d) throw new Error(`Droit inconnu : ${droit}`);
    return d;
};

const aPorteeEcole = (user) => porteesDe(user).some((p) => p.type === "ecole");

/** Entrées de la matrice qu'un compte remplit (« resp_pedagogique:ecole » exige la portée école). */
const entreesRemplies = (user, droit) => {
    const roles = codesRoles(user);
    return definition(droit).roles.filter((e) => (e === PED_ECOLE ? roles.includes(PED) && aPorteeEcole(user) : roles.includes(e)));
};

/** Un des rôles du compte a ce droit. */
export const aDroit = (user, droit) => entreesRemplies(user, droit).length > 0;

/**
 * Le compte a ce droit sans limite de portée : par un rôle sans portée (SCO, DIR…), par la portée
 * école, ou par une entrée PED_ECOLE. Sinon (responsable pédagogique à portée étroite), l'objet
 * doit être dans sa portée.
 */
export const droitSansPortee = (user, droit) => entreesRemplies(user, droit).some((e) => e !== PED || aPorteeEcole(user));

/** Liste des droits du compte (pour /api/auth/me : affichage seul, le serveur revérifie). */
export const droitsDe = (user) => Object.keys(DROITS).filter((droit) => aDroit(user, droit));

export const rolesDuDroit = (droit) => [...definition(droit).roles];
