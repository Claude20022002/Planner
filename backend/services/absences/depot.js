import { JustificatifAbsence, JustificatifSeance, Users } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { aujourdhui } from "../planning/affectationRules.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { journaliser } from "../journalSecurite.js";
import { deposerJustificatif, effacerJustificatif, verifierJustificatif } from "./fichier.js";
import { DEPOTS_EN_ATTENTE_MAX, SEANCES_MAX_PAR_DEPOT, jourDe } from "./regles.js";
import { absencesDe, etatAbsence, seancesDeLEtudiant } from "./etatAbsence.js";
import { inclureLignes, presenterDepot } from "./vues.js";

/**
 * Dépôt d'un justificatif par l'étudiant (VSC-03a, plan § 4) : il voit ses absences, dépose un
 * fichier pour une ou plusieurs d'entre elles, le retire tant qu'il n'est pas traité. Le serveur ne
 * croit rien du client : les absences sont relues, le délai calculé, le fichier vérifié par son contenu.
 */

const introuvable = () => new ErreurMetier("Absence introuvable", 404, "ABSENCE_INTROUVABLE");

/** « 12,13,14 » → [12, 13, 14] ; au moins une, trente au plus, sans doublon. */
export const lireSeances = (valeur) => {
    const ids = String(valeur ?? "").split(",").map((t) => t.trim()).filter(Boolean).map(Number);
    if (!ids.length || ids.some((n) => !Number.isInteger(n) || n <= 0)) throw new ErreurMetier("Choisissez les absences que ce justificatif couvre", 400, "SEANCES_INVALIDES");
    const uniques = [...new Set(ids)];
    if (uniques.length > SEANCES_MAX_PAR_DEPOT) throw new ErreurMetier(`Un justificatif couvre ${SEANCES_MAX_PAR_DEPOT} absences au plus`, 400, "SEANCES_TROP_NOMBREUSES");
    return uniques;
};

/** Mes absences et leur état (étudiant). */
export const mesAbsences = (user, periode) => absencesDe(user.id_user, periode);

/** Mes dépôts, les plus récents d'abord. */
export const mesDepots = async (user) => {
    const depots = await JustificatifAbsence.findAll({ where: { id_user: user.id_user }, include: inclureLignes(), order: [["createdAt", "DESC"], ["id_justificatif", "DESC"]], limit: 100 });
    return depots.map(presenterDepot);
};

/**
 * Contrôle de chaque absence demandée, sous le verrou de l'étudiant : une absence déjà justifiée ou
 * en attente donne 409 ; hors délai, 400. Rend les rattachements refusés à reprendre.
 */
const controlerAbsences = async (idUser, ids, transaction, { sansDelai = false } = {}) => {
    const { attendues, absentes } = await seancesDeLEtudiant(idUser, ids);
    if (attendues.length !== ids.length) throw introuvable();
    const dates = new Map(absentes.map((s) => [s.id_affectation, String(s.date_seance).slice(0, 10)]));
    if (absentes.length !== ids.length) throw new ErreurMetier("Seules les absences constatées à l'appel se justifient", 400, "ABSENCE_NON_JUSTIFIABLE");
    const lignes = await JustificatifSeance.findAll({ where: { id_user: idUser, id_affectation: ids }, include: [{ model: JustificatifAbsence, as: "depot", attributes: ["decide_le"] }], transaction });
    const parSeance = new Map(lignes.map((l) => [l.id_affectation, l]));
    const jour = aujourdhui();
    for (const id of ids) {
        const ligne = parSeance.get(id) ?? null;
        const decideLe = ligne?.depot?.decide_le ? jourDe(ligne.depot.decide_le, FUSEAU_ECOLE) : null;
        const { etat, peut_deposer: peut } = etatAbsence({ date: dates.get(id), ligne, decideLe }, jour);
        if (etat === "justifiee" || etat === "en_attente") throw new ErreurMetier("Cette absence a déjà un justificatif", 409, "ABSENCE_DEJA_JUSTIFIEE");
        if (!peut && !sansDelai) throw new ErreurMetier("Le délai pour justifier cette absence est dépassé : voyez la scolarité", 400, "DELAI_DEPASSE");
    }
    return lignes.filter((l) => l.accepte === false);
};

/** Retire un dépôt qui n'a plus aucun rattachement (il vient d'être repris par un nouveau) : fichier d'abord, ligne ensuite. */
const retirerSiVide = async (idsDepots) => {
    for (const id of idsDepots) {
        try {
            if (await JustificatifSeance.count({ where: { id_justificatif: id } })) continue;
            const ancien = await JustificatifAbsence.findByPk(id);
            if (ancien?.cle_objet) await effacerJustificatif(ancien.cle_objet);
            await ancien?.destroy();
        } catch {
            // Le fichier reste : la purge de conservation le reprendra
        }
    }
};

/**
 * Dépose un justificatif pour des absences d'un étudiant. `par` est le compte qui dépose : l'étudiant
 * lui-même, ou la scolarité au guichet (lot 3 : `sansDelai`, car seule la scolarité peut encore justifier
 * une absence passé le délai). Mêmes contrôles de fichier et mêmes plafonds dans les deux cas.
 * @param {number} idEtudiant l'étudiant dont les absences sont justifiées
 * @param {object} par compte connecté qui dépose
 * @param {{ seances: string, fichier: { contenu: Buffer, type: string } }} demande
 */
export const deposerPour = async (idEtudiant, par, { seances, fichier }, contexte = null, { sansDelai = false } = {}) => {
    const ids = lireSeances(seances);
    const verifie = verifierJustificatif(fichier);
    let cle = null;
    let enregistre = false;
    try {
        const { depot, anciens } = await enTransaction(async (transaction) => {
            // Un dépôt à la fois par étudiant : le plafond et l'unicité des rattachements se lisent sans concurrence
            await Users.findByPk(idEtudiant, { attributes: ["id_user"], lock: transaction.LOCK.UPDATE, transaction });
            if ((await JustificatifAbsence.count({ where: { id_user: idEtudiant, statut: "en_attente" }, transaction })) >= DEPOTS_EN_ATTENTE_MAX) {
                throw new ErreurMetier(`${par.id_user === idEtudiant ? "Vous avez" : "Cet étudiant a"} déjà ${DEPOTS_EN_ATTENTE_MAX} justificatifs en attente : attendez leur traitement ou retirez-en un`, 409, "TROP_DE_DEPOTS");
            }
            const refusees = await controlerAbsences(idEtudiant, ids, transaction, { sansDelai });
            cle = await deposerJustificatif(verifie);
            const nouveau = await JustificatifAbsence.create(
                { id_user: idEtudiant, depose_par: par.id_user, cle_objet: cle, type_mime: verifie.type_mime, taille: verifie.taille, empreinte: verifie.empreinte, statut: "en_attente" },
                { transaction }
            );
            const reprises = new Set(refusees.map((l) => l.id_affectation));
            const anciens = [...new Set(refusees.map((l) => l.id_justificatif))];
            for (const ligne of refusees) await ligne.update({ id_justificatif: nouveau.id_justificatif, accepte: null }, { transaction });
            const neuves = ids.filter((id) => !reprises.has(id)).map((id) => ({ id_justificatif: nouveau.id_justificatif, id_affectation: id, id_user: idEtudiant, accepte: null }));
            if (neuves.length) await JustificatifSeance.bulkCreate(neuves, { transaction });
            return { depot: nouveau, anciens };
        });
        enregistre = true;
        await retirerSiVide(anciens);
        // Numéros et nombres seulement ; au guichet, le journal dit pour quel étudiant la scolarité a déposé
        const details = { id_justificatif: depot.id_justificatif, seances: ids.length, ...(par.id_user !== idEtudiant ? { etudiant: idEtudiant, guichet: true } : {}) };
        await journaliser(contexte, { evenement: "justificatif_depose", user: par, details });
        return presenterDepot(await JustificatifAbsence.findByPk(depot.id_justificatif, { include: inclureLignes() }));
    } catch (erreur) {
        // Refusé ou défait avant la validation, mais après le dépôt de l'objet : il ne reste pas sans ligne
        if (cle && !enregistre) await effacerJustificatif(cle).catch(() => {});
        throw erreur;
    }
};

/** Dépose un justificatif pour ses propres absences (étudiant). */
export const deposer = (user, demande, contexte = null) => deposerPour(user.id_user, user, demande, contexte);

/** Retire un dépôt en attente : le fichier part d'abord, puis la ligne et ses rattachements. */
export const retirer = async (user, id, contexte = null) => {
    await enTransaction(async (transaction) => {
        const depot = await JustificatifAbsence.findOne({ where: { id_justificatif: id, id_user: user.id_user }, lock: transaction.LOCK.UPDATE, transaction });
        if (!depot) throw new ErreurMetier("Justificatif introuvable", 404, "JUSTIFICATIF_INTROUVABLE");
        if (depot.statut !== "en_attente") throw new ErreurMetier("Ce justificatif est déjà traité : il ne se retire plus", 409, "DEJA_TRAITE");
        if (depot.cle_objet) await effacerJustificatif(depot.cle_objet);
        await JustificatifSeance.destroy({ where: { id_justificatif: depot.id_justificatif }, transaction });
        await depot.destroy({ transaction });
    });
    await journaliser(contexte, { evenement: "justificatif_retire", user, details: { id_justificatif: id } });
    return { retire: true };
};
