/** Relevé de première délivrance des supports et conservation pendant 90 jours (COU-05). */
import { Op } from "sequelize";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { LectureSupportCours, SectionCours, SupportCours } from "../../models/index.js";
import { requete } from "../../models/acces.js";
import { lecturesSupportsActives } from "../etablissement/fonctionnalites.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { etudiantsDuReleve, peutVoirLecteurs } from "./droits.js";

const CONSERVATION_MS = 90 * 24 * 60 * 60 * 1000;
const limite = (instant) => new Date(instant.getTime() - CONSERVATION_MS);
// Les remplacements SQL de Sequelize tronquent les objets Date à la seconde.
const dateSqlUtc = (instant) => instant.toISOString().slice(0, -1).replace("T", " ");
const introuvable = () => new ErreurMetier("Support introuvable", 404);

/** L'indication de suivi à présenter avant une ouverture, ou le droit d'ouvrir le relevé. */
export const permissionsLectures = async (user, idCours, idGroupe) => {
    if (!(await lecturesSupportsActives())) return {};
    if (user.role === "enseignant" && await peutVoirLecteurs(user, idCours, idGroupe)) return { peut_voir_ouvertures: true };
    if (user.role === "etudiant" && (await etudiantsDuReleve(idGroupe, user.id_user)).length) return { suivi_ouvertures: true };
    return {};
};

/** Après délivrance, garde la première date de la période même en cas de demandes concurrentes. */
export const enregistrerOuverture = async (user, support, maintenant = new Date()) => {
    if (user.role !== "etudiant" || !(await lecturesSupportsActives())) return;
    if (!(await etudiantsDuReleve(support.section.id_groupe, user.id_user)).length) return;
    const ouvertLe = dateSqlUtc(maintenant);
    // La clé primaire composite arbitre la concurrence. Une trace expirée peut être renouvelée.
    await requete(
        `INSERT INTO LecturesSupportsCours (id_support, id_user_etudiant, ouvert_le)
         SELECT ?, ?, ? FROM ConfigurationEtablissement WHERE id = 1 AND lectures_supports_actives = TRUE
         ON DUPLICATE KEY UPDATE ouvert_le = IF(LecturesSupportsCours.ouvert_le <= ?, ?, LecturesSupportsCours.ouvert_le)`,
        { replacements: [support.id_support, user.id_user, ouvertLe, dateSqlUtc(limite(maintenant)), ouvertLe], logging: false }
    );
};

const lireReleve = async (user, idSupport, maintenant) => {
    if (user.role !== "enseignant" || !(await lecturesSupportsActives())) throw introuvable();
    const support = await SupportCours.findByPk(Number(idSupport) || 0, {
        attributes: ["id_support"], include: [{ model: SectionCours, as: "section", attributes: ["id_cours", "id_groupe"], required: true }],
    });
    if (!support) throw introuvable();
    const { id_cours: idCours, id_groupe: idGroupe } = support.section;
    if (!(await peutVoirLecteurs(user, idCours, idGroupe))) throw introuvable();
    const effectif = await etudiantsDuReleve(idGroupe);
    if (!effectif.length) return [];
    const traces = await LectureSupportCours.findAll({
        where: { id_support: support.id_support, id_user_etudiant: effectif.map((e) => e.id_user), ouvert_le: { [Op.gt]: limite(maintenant) } },
        attributes: ["id_user_etudiant", "ouvert_le"], raw: true,
    });
    const dates = new Map(traces.map((trace) => [trace.id_user_etudiant, trace.ouvert_le]));
    return effectif.map(({ id_user, nom, prenom }) => ({
        id_user, nom, prenom,
        ouvert_le: dates.get(id_user)?.toLocaleDateString("en-CA", { timeZone: FUSEAU_ECOLE }) ?? null,
    }));
};

/** Liste de l'effectif actuel et des jours d'ouverture encore conservés, sans journaliser les lignes. */
export const lecteursDuSupport = async (user, idSupport, maintenant = new Date()) => {
    try {
        return await lireReleve(user, idSupport, maintenant);
    } catch (erreur) {
        if (erreur instanceof ErreurMetier) throw erreur;
        console.error("COU-05 : échec de la consultation des ouvertures");
        throw new ErreurMetier("Le relevé des ouvertures est indisponible", 503);
    }
};

/** Supprime les traces arrivées à échéance dans la base de l'école courante, même après désactivation. */
export const purgerLecturesSupports = (maintenant = new Date()) =>
    LectureSupportCours.destroy({ where: { ouvert_le: { [Op.lte]: limite(maintenant) } } });
