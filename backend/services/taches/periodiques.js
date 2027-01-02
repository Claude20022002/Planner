/**
 * Tâches périodiques (lot A-7) : avec deux instances de l'API, chacune lance les mêmes minuteries.
 * Un verrou MySQL nommé (GET_LOCK) fait qu'une tâche ne tourne qu'à un endroit à la fois : deux
 * passages simultanés ne font qu'un seul envoi. Chaque passage utile, sauté ou en échec laisse
 * une ligne dans le journal du serveur.
 */

import { QueryTypes } from "sequelize";
import sequelize from "../../config/db.js";
import { dansEtablissement } from "../../contexte/etablissement.js";
import { etablissementsServis } from "../../middleware/etablissementMiddleware.js";
import { purgerLecturesSupports } from "../cours/lecturesSupports.js";
import { purgerQuestionsClasse } from "../cours/questions/purge.js";
import { purgerAvisPerdus } from "../cours/avisPerdus.js";
import { purgerSignaux } from "../cours/signaux.js";
import { purgerJustificatifs } from "../absences/conservation.js";
import { purgerRaisonsIndisponibilite } from "../enseignants/absences.js";
import { purgerProjetsFiliere } from "../vieScolaire/conservationProjetsFiliere.js";
import { purgerRemisesStage } from "../stages/conservation.js";
import { purgerQuestionnaires } from "../studio/conservation.js";

// Un verrou MySQL vaut pour tout le serveur de bases : le nom de la base évite qu'une base de test
// et la production, sur le même serveur, se bloquent l'une l'autre (64 caractères au plus)
const nomDuVerrou = (connexion, nom) => `${connexion.config.database}:${nom}`.slice(0, 64);

/**
 * Lance `tache` si aucune autre instance ne la fait en ce moment.
 * Rend { faite: true, resultat } ; { faite: false } quand le verrou est déjà pris.
 */
export const tacheUnique = (nom, tache, connexion = sequelize) =>
    // Le verrou appartient à une connexion : la transaction garde la même du début à la fin. Elle ne
    // verrouille aucune ligne, la tâche elle-même passe par les autres connexions du pool.
    connexion.transaction(async (transaction) => {
        const verrou = nomDuVerrou(connexion, nom);
        const [{ obtenu }] = await connexion.query("SELECT GET_LOCK(?, 0) AS obtenu", { replacements: [verrou], type: QueryTypes.SELECT, transaction });
        if (Number(obtenu) !== 1) return { faite: false };
        try {
            return { faite: true, resultat: await tache() };
        } finally {
            await connexion.query("SELECT RELEASE_LOCK(?)", { replacements: [verrou], type: QueryTypes.SELECT, transaction });
        }
    });

// Une seule tâche périodique à la fois dans ce processus. Chaque passage garde une connexion pour
// son verrou et sa tâche en demande d'autres : les cinq passages lancés ensemble au démarrage
// prenaient les cinq connexions du pool, et plus rien n'avançait pendant 60 s, pas même la
// connexion d'un utilisateur (constaté le 17 octobre 2026). File chaînée : un échec ne l'arrête pas.
let file = Promise.resolve();
const aSonTour = (travail) => {
    const tour = file.then(travail, travail);
    file = tour.catch(() => {});
    return tour;
};

/** VSC-15 : passage dans chaque école, y compris pour les projets encore en brouillon. */
export const purgerProjetsFiliereDesEcoles = async (maintenant = new Date()) => {
    for (const ecole of etablissementsServis()) {
        await passage("purge-projets-filiere", () => dansEtablissement(ecole, () =>
            purgerProjetsFiliere(maintenant).catch(() => { throw new Error("purge des projets de filière indisponible"); })
        ), (n) => n ? `projets de filière expirés supprimés (${n})` : null, ecole.sequelize);
    }
};

/**
 * Un passage d'une tâche planifiée, sous verrou, sans jamais lever d'erreur, après les passages
 * déjà en file. `bilan(resultat)` rend la ligne du journal, ou rien quand le passage n'a rien
 * fait (une tâche lancée chaque minute ne remplit pas le journal de passages vides).
 * Rend ce que rend `tacheUnique`, ou { faite: false, erreur } en cas d'échec.
 */
export const passage = (nom, tache, bilan = () => null, connexion = sequelize) =>
    aSonTour(() => passageImmediat(nom, tache, bilan, connexion));

const passageImmediat = async (nom, tache, bilan, connexion) => {
    const debut = Date.now();
    try {
        const issue = await tacheUnique(nom, tache, connexion);
        if (!issue.faite) {
            console.log(`--> [${nom}] passage sauté : la tâche tourne déjà sur une autre instance`);
            return issue;
        }
        const ligne = bilan(issue.resultat);
        if (ligne) console.log(`--> [${nom}] ${ligne} (${Date.now() - debut} ms)`);
        return issue;
    } catch (erreur) {
        console.error(`--> [${nom}] échec : ${erreur.message}`);
        return { faite: false, erreur };
    }
};

/** Purge COU-05 : chaque base a son verrou et un échec laisse les autres écoles avancer. */
export const purgerOuverturesDesEcoles = async (maintenant = new Date()) => {
    for (const ecole of etablissementsServis()) {
        await passage("purge-ouvertures-supports", () => dansEtablissement(ecole, () =>
            purgerLecturesSupports(maintenant).catch(() => { throw new Error("purge des ouvertures indisponible"); })
        ), (n) => n ? `ouvertures expirées supprimées (${n})` : null, ecole.sequelize);
    }
};

/** COU-04 : les délais continuent à s'appliquer après fermeture de la fonction. */
export const purgerQuestionsDesEcoles = async (maintenant = new Date()) => {
    for (const ecole of etablissementsServis()) {
        await passage("purge-questions-classe", () => dansEtablissement(ecole, () =>
            purgerQuestionsClasse(maintenant).catch(() => { throw new Error("purge des questions indisponible"); })
        ), ({ fils, signalements }) => fils || signalements ? `fils expirés : ${fils}, signalements expirés : ${signalements}` : null, ecole.sequelize);
    }
};

/** COU-20 : un signal « Je suis perdu » éteint et l'avis d'un cours fini quittent la base, sans ligne de journal. */
export const purgerSignauxDesEcoles = async (maintenant = new Date()) => {
    for (const ecole of etablissementsServis()) {
        await passage("purge-signaux-seance", () => dansEtablissement(ecole, () =>
            Promise.all([purgerSignaux(maintenant), purgerAvisPerdus(maintenant)]).catch(() => { throw new Error("purge des signaux indisponible"); })
        ), () => null, ecole.sequelize);
    }
};

/** STA-05 : fichiers, reçus et fil, 90 jours après la clôture, école par école. */
export const purgerRemisesStageDesEcoles = async (maintenant = new Date()) => {
    for (const ecole of etablissementsServis()) {
        await passage("purge-remises-stage", () => dansEtablissement(ecole, () =>
            purgerRemisesStage(maintenant).catch(() => { throw new Error("purge des remises de stage indisponible"); })
        ), (n) => n ? `remises de stage expirées effacées (${n})` : null, ecole.sequelize);
    }
};

/** QJE-14c : passations de questionnaire et leurs réponses, 12 mois après la fermeture, même fonction éteinte. */
export const purgerQuestionnairesDesEcoles = async (maintenant = new Date()) => {
    for (const ecole of etablissementsServis()) {
        await passage("purge-questionnaires", () => dansEtablissement(ecole, () =>
            purgerQuestionnaires(maintenant).catch(() => { throw new Error("purge des questionnaires indisponible"); })
        ), (n) => n ? `questionnaires expirés effacés (${n})` : null, ecole.sequelize);
    }
};

/** VSC-03a : les fichiers de justificatifs partent 12 mois après la décision, même fonction fermée. */
export const purgerJustificatifsDesEcoles = async (maintenant = new Date()) => {
    for (const ecole of etablissementsServis()) {
        await passage("purge-justificatifs", () => dansEtablissement(ecole, () =>
            purgerJustificatifs(maintenant).catch(() => { throw new Error("purge des justificatifs indisponible"); })
        ), (n) => n ? `fichiers de justificatifs effacés (${n})` : null, ecole.sequelize);
    }
};

/** T-04 : la raison d'une indisponibilité part 12 mois après la fin de la période. */
export const purgerRaisonsDesEcoles = async () => {
    for (const ecole of etablissementsServis()) {
        await passage("purge-raisons-indisponibilite", () => dansEtablissement(ecole, () =>
            purgerRaisonsIndisponibilite().catch(() => { throw new Error("purge des raisons d'indisponibilité indisponible"); })
        ), (n) => n ? `raisons d'indisponibilité effacées (${n})` : null, ecole.sequelize);
    }
};
