import { codesRoles, porteesDe } from "./roles.js";

/**
 * Droits nommés → rôles (ADM-01, § 4.2 du plan et annexe adm-01-routes.md) : seule source. Une
 * route exige un droit (middleware/habilitationMiddleware.js), jamais un rôle écrit en dur.
 *
 * SYS, DIR, SCO, PED (4), PLN (9), ENS, INT (10), OBS (11), VIE (12), SAL, CPT, ETU.
 * `role:ecole` : le rôle dans sa portée « école » seulement (une portée plus étroite : 403).
 * ENS, INT, ETU, VIE : le contrôle « ses séances, ses classes, soi » reste dans le contrôleur ou
 * le service. ecriture : le droit crée, modifie ou supprime (contrôlé par le test de la matrice).
 *
 * Avenant des douze rôles : `planning.proposer` (A4), `presences.telephone` (A13, séparé des
 * signalements) et `observation.lire` (A9) ; les rôles 9 à 12 entrent dans la matrice selon le
 * tableau du § 4.2. Les routes qui s'en servent viennent avec les lots c : ce fichier dit le droit, il
 * ne branche rien.
 */
import { DROITS_EVALUATIONS } from "./droitsEvaluations.js";
import { DROITS_DOCUMENTS } from "./droitsDocuments.js";

const SYS = "admin_systeme";
const DIR = "direction";
const SCO = "scolarite";
const PED = "resp_pedagogique";
export const PED_ECOLE = "resp_pedagogique:ecole";
const PLN = "resp_planification";
export const PLN_ECOLE = "resp_planification:ecole";
const INT = "intervenant";
const OBS = "observateur";
export const OBS_ECOLE = "observateur:ecole";
const VIE = "vie_scolaire";
const ENS = "enseignant";
const SAL = "resp_salles";
const CPT = "comptabilite";
const ETU = "etudiant";
const TOUS = [SYS, DIR, SCO, PED, PLN, ENS, INT, SAL, CPT, VIE, OBS, ETU];

/** Rôles qui n'agissent que dans leur portée : entrée nue = portée limitée, `:ecole` = toute l'école. */
const ROLES_A_PORTEE = [PED, PLN, OBS];

const lire = (...roles) => ({ roles, ecriture: false });
const ecrire = (...roles) => ({ roles, ecriture: true });

export const DROITS = Object.freeze({
    ...DROITS_DOCUMENTS,
    ...DROITS_EVALUATIONS,
    // Tout compte connecté, sur lui-même (profil, notifications, agenda, appareils)
    "compte.soi": lire(...TOUS),
    "notifications.soi": ecrire(...TOUS),
    "annonces.lire": lire(...TOUS),

    // Comptes, rôles, sécurité, journal (SYS seul)
    "comptes.lire": lire(SYS),
    "comptes.ecrire": ecrire(SYS),
    "comptes.roles": ecrire(SYS),
    "journal.lire": lire(SYS),

    // Identité de l'école ; contraintes générales et réglages du moteur (réponse 6c, V12 : le rôle 9
    // à portée école les lit et les vérifie à blanc, à la place du rôle 4)
    "etablissement.lire": lire(SYS, DIR),
    "etablissement.ecrire": ecrire(SYS),
    "bibliotheque.liens.ecrire": ecrire(SYS, DIR),
    "moteur.lire": lire(DIR, PLN_ECOLE),
    "moteur.verifier": lire(DIR, PLN_ECOLE),
    "moteur.appliquer": ecrire(DIR),
    "parametres.lire": lire(DIR, PLN_ECOLE),
    "parametres.modifier": ecrire(DIR),

    // Statistiques (V15 : l'observateur ne voit l'école que dans sa portée « école », sans nominatif)
    "statistiques.ecole": lire(DIR, OBS_ECOLE),
    "statistiques.salles": lire(DIR, SAL),
    "statistiques.charges": lire(DIR, PED),
    "statistiques.usage": lire(DIR, SYS),

    // Référentiel et préparation
    "filieres.ecrire": ecrire(PED_ECOLE),
    "filieres.responsables": ecrire(SYS),
    "referentiel.ecrire": ecrire(PED, SCO),
    "enseignements.lire": lire(PED, DIR, OBS),
    "preparation.lire": lire(PED, DIR, SCO, PLN, OBS),
    "preparation.ecrire": ecrire(PED),

    // Enseignants, étudiants
    "enseignants.lire": lire(ENS, DIR, SCO, PED, PLN, INT, SAL),
    "enseignants.ecrire": ecrire(PED_ECOLE),
    "enseignants.charges": lire(PED, DIR),
    "enseignants.fiche": lire(DIR, SCO, PED),
    "enseignants.competences.lire": lire(ENS, DIR, PED),
    "enseignants.disponibilite": lire(PLN, PED),
    "etudiants.lire": lire(SCO, DIR, PED, VIE),
    "etudiants.ecrire": ecrire(SCO),
    "appartenances.ecrire": ecrire(SCO),

    // Calendrier, créneaux, événements (V4 : le rôle 4 lit, le rôle 9 écrit à portée école)
    "calendrier.ecrire": ecrire(PLN_ECOLE),

    // Salles, campus, réservations
    "salles.ecrire": ecrire(SAL),
    "reservations.lire": lire(SAL, DIR, PLN),
    "reservations.consulter": lire(SAL, DIR),
    "reservations.gerer": ecrire(SAL),
    "reservations.examens": ecrire(SAL, PED_ECOLE),

    // Planification : le rôle 4 lit sa portée et envoie le mois (V13, A3) ; le rôle 9 écrit, génère
    // et publie dans sa portée ; la direction valide (EDT-10, A4)
    "planning.lire": lire(PED, DIR, SCO, PLN, INT, SAL, VIE, OBS),
    "planning.ecrire": ecrire(PLN),
    "planning.proposer": ecrire(PLN_ECOLE),
    "planning.forcer": ecrire(PLN_ECOLE),
    "planning.generer": ecrire(PLN_ECOLE),
    "planning.generation_lire": lire(DIR, PLN_ECOLE),
    "planning.publier": ecrire(PLN_ECOLE),
    "planning.valider": ecrire(DIR),
    "edt_mensuel.publier": ecrire(PED, PLN_ECOLE),
    "edt_mensuel.etat": lire(PED, DIR, PLN),
    "conflits.lire": lire(PED_ECOLE, DIR, PLN_ECOLE),
    "conflits.consulter": lire(DIR, PLN_ECOLE),
    "conflits.gerer": ecrire(PLN_ECOLE),
    "examens.lire": lire(DIR, SCO, PLN_ECOLE, INT),
    "examens.consulter": lire(DIR, SCO, PLN_ECOLE),
    "examens.gerer": ecrire(PLN_ECOLE),

    // Changements : reports, imprévus, disponibilités (V11 : la part du rôle 4 passe au rôle 9)
    "changements.traiter": ecrire(SCO, PLN_ECOLE),
    "changements.demander": ecrire(ENS, INT),
    "changements.demandes_autrui": ecrire(SCO),
    "imprevus.salles": ecrire(SCO, SAL),
    // V13 : le responsable pédagogique lit les disponibilités pour répartir les cours, le rôle 9 les gère
    "disponibilites.lire": lire(PED, PLN_ECOLE),
    "disponibilites.gerer": ecrire(PLN_ECOLE),
    "disponibilites.saisir": ecrire(ENS, INT),

    // Suivi, visa, vacataires
    "suivi.gerer": ecrire(PED),
    "seances.viser": ecrire(ENS, INT),
    "vacataires.exporter": lire(CPT, PED_ECOLE),

    // Présences (A13 : le secrétariat perd les signalements, la vie scolaire prend les corrections et
    // le téléphone)
    "presences.saisir": ecrire(ENS, INT),
    "presences.corriger": ecrire(PED, VIE),
    "presences.signalements": ecrire(VIE),
    "presences.telephone": ecrire(VIE),
    "presences.scanner": ecrire(ETU),

    // Justificatifs d'absence (VSC-03a) : fichiers parfois médicaux, deux rôles seulement ; ni la direction,
    // ni l'administrateur système, ni le responsable pédagogique, ni l'enseignant n'y ont accès
    "justificatifs.deposer": ecrire(ETU),
    "justificatifs.traiter": ecrire(SCO),

    // Annonces (réponse 11)
    "annonces.ecole": ecrire(DIR, SCO),
    "annonces.portee": ecrire(PED),
    "annonces.groupes": ecrire(ENS),
    "annonces.toutes": ecrire(DIR, SCO),

    // Espace de cours, sondages, devoirs (A6 : l'intervenant lit, sans modifier)
    "espace_cours.lire": lire(ENS, PED, DIR, INT, VIE, OBS, ETU),
    "espace_cours.ecrire": ecrire(ENS, PED),
    "devoirs.lire": lire(ENS, PED),
    // R87 et R91 : donner un devoir et le supprimer restent à l'enseignant seul (le rôle 4 lit)
    "devoirs.ecrire": ecrire(ENS),
    "devoirs.rendre": ecrire(ETU),
    "sondages.repondre": ecrire(ETU),

    // Studio quiz, IA, jeux, services de l'enseignant (A6, V14 : l'intervenant, sans les services à quota)
    "quiz.creer": ecrire(ENS, INT),
    "jeux.jouer": ecrire(ENS, INT, ETU),
    "activites.lire": lire(ENS, INT, ETU),
    "services.repondre": ecrire(ENS, INT),
    "stages.offres.lire": lire(SYS, SCO, ENS, ETU),

    // Observateur (A9) : lecture seule, dans sa portée, jamais de donnée nominative d'étudiant
    "observation.lire": lire(OBS_ECOLE),
});

const definition = (droit) => {
    const d = DROITS[droit];
    if (!d) throw new Error(`Droit inconnu : ${droit}`);
    return d;
};

/** Le rôle d'une entrée de la matrice, sans son suffixe de portée (« resp_pedagogique:ecole » → 4). */
const roleDeLEntree = (entree) => entree.split(":")[0];

const aPorteeEcole = (user, role) => porteesDe(user, role).some((p) => p.type === "ecole");

/** Entrées de la matrice qu'un compte remplit (« resp_pedagogique:ecole » exige la portée école). */
const entreesRemplies = (user, droit) => {
    const roles = codesRoles(user);
    return definition(droit).roles.filter((entree) => {
        const role = roleDeLEntree(entree);
        if (!roles.includes(role)) return false;
        return entree.includes(":") ? aPorteeEcole(user, role) : true;
    });
};

/** Un des rôles du compte a ce droit. */
export const aDroit = (user, droit) => entreesRemplies(user, droit).length > 0;

/**
 * Le compte a ce droit sans limite de portée : par un rôle sans portée (SCO, DIR…), par la portée
 * école, ou par une entrée `:ecole`. Sinon (rôle à portée étroite), l'objet doit être dans sa portée.
 */
export const droitSansPortee = (user, droit) =>
    entreesRemplies(user, droit).some((entree) => {
        const role = roleDeLEntree(entree);
        return !ROLES_A_PORTEE.includes(role) || aPorteeEcole(user, role);
    });

/**
 * Portées qui comptent pour ce droit (§ 4.3 : « chaque rôle a ses propres portées ») : celles des
 * rôles en cours du compte qui donnent le droit. Une entrée nue (`resp_planification`) compte toutes
 * les portées du rôle ; une entrée réservée à la portée école (`resp_planification:ecole`) ne compte
 * que ses portées école. Un compte responsable pédagogique d'une filière et responsable de
 * planification d'une autre n'agit sur les séances que de la seconde, alors que la lecture réunit
 * les portées des deux.
 */
export const porteesDuDroit = (user, droit) => {
    const roles = codesRoles(user);
    const entrees = definition(droit).roles;
    return [...new Set(entrees.map(roleDeLEntree))]
        .filter((role) => ROLES_A_PORTEE.includes(role) && roles.includes(role))
        .flatMap((role) => {
            const nue = entrees.includes(role);
            return porteesDe(user, role).filter((p) => nue || p.type === "ecole");
        });
};

/** Liste des droits du compte (pour /api/auth/me : affichage seul, le serveur revérifie). */
export const droitsDe = (user) => Object.keys(DROITS).filter((droit) => aDroit(user, droit));

export const rolesDuDroit = (droit) => [...definition(droit).roles];
