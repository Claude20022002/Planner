import { DocumentBibliotheque } from "../../models/index.js";
import { createPaginationResponse } from "../../utils/paginationHelper.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { pages } from "./filtres.js";
import { documentParUid, estModerateur, inclusions, introuvable, mesNotes, presenter, vueDe } from "./visibilite.js";

/**
 * Modération des dépôts d'étudiants (BIB-06, contrat docs/api/bibliotheque.md, § 10) : la file des
 * documents en attente, du plus ancien au plus récent (une file se traite dans l'ordre d'arrivée),
 * et la décision. Réservée à l'administration et aux enseignants ; l'étudiant reçoit un 403 sur le
 * rôle, qui ne lui apprend rien d'un document précis.
 */

const DECISIONS = { publier: "publie", refuser: "refuse" };
const MOTIF_MIN = 3;
const MOTIF_MAX = 500;

const reserverAuxModerateurs = (user) => {
    if (!estModerateur(user)) throw new ErreurMetier("La modération est réservée à l'administration et aux enseignants", 403);
};

/** La file : les dépôts en attente de l'école, du plus ancien au plus récent. */
export const fileDeModeration = async (user, filtres = {}) => {
    reserverAuxModerateurs(user);
    const { page, limit, offset } = pages(filtres);
    const { rows, count } = await DocumentBibliotheque.findAndCountAll({
        where: { portee: "ecole", statut: "en_attente" },
        include: inclusions(),
        order: [["createdAt", "ASC"], ["id_document", "ASC"]],
        limit,
        offset,
        subQuery: false,
        distinct: true,
    });
    const notes = await mesNotes(user, rows);
    return createPaginationResponse(rows.map((document) => presenter(document, user, notes.get(document.id_document) ?? null)), count, page, limit);
};

/**
 * Décision sur un dépôt : `publier` ou `refuser` (le refus exige un motif, que l'auteur lira).
 * Un document qui n'attend plus de décision répond 409 : la file a pu être traitée entre-temps.
 */
export const modererDocument = async (user, uid, { decision, motif } = {}) => {
    reserverAuxModerateurs(user);
    const statut = DECISIONS[decision];
    if (!statut) throw new ErreurMetier("Décision : publier ou refuser", 400);
    const motifSur = typeof motif === "string" ? motif.trim() : "";
    if (decision === "refuser" && (motifSur.length < MOTIF_MIN || motifSur.length > MOTIF_MAX)) {
        throw new ErreurMetier(`Le motif du refus : de ${MOTIF_MIN} à ${MOTIF_MAX} caractères`, 400);
    }

    const document = await documentParUid(uid);
    if (!document || document.portee !== "ecole") throw introuvable();
    if (document.statut !== "en_attente") throw new ErreurMetier("Ce document n'attend pas de décision", 409);

    await document.update({ statut, id_user_moderateur: user.id_user, modere_le: new Date(), motif_refus: decision === "refuser" ? motifSur : null });
    return vueDe(document, user);
};
