// Rôle : absence d'un enseignant : contrôler la saisie, écrire l'indisponibilité, effacer les raisons anciennes.
import { Op } from "sequelize";
import { enTransaction } from "../../models/acces.js";
import { Creneau, Disponibilite, Users } from "../../models/index.js";
import {
    JOURS_AVANT_MAX_POUR_SOI, JOURS_MAX_POUR_AUTRUI, JOURS_MAX_POUR_SOI, MOTIF_ABSENCE_MAX, refusDates,
} from "../../../shared/absences.js";
import { aDroit } from "../habilitations/matrice.js";
import { journaliser } from "../journalSecurite.js";
import { aujourdhui } from "../planning/affectationRules.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { PREFIXE_ABSENCE } from "./raisonIndisponibilite.js";

const ID_MAX = 2147483647;

const MESSAGES = {
    DATES_INVALIDES: () => "Dates de début et de fin requises (AAAA-MM-JJ)",
    FIN_AVANT_DEBUT: () => "La date de fin précède la date de début",
    DEBUT_TROP_ANCIEN: () => `Une absence se déclare au plus tard ${JOURS_AVANT_MAX_POUR_SOI} jours après son début. Adressez-vous à l'administration.`,
    ABSENCE_TROP_LONGUE: (pourSoi) => pourSoi
        ? `Une absence dure ${JOURS_MAX_POUR_SOI} jours au plus. Au-delà, adressez-vous à l'administration.`
        : `Une absence dure ${JOURS_MAX_POUR_AUTRUI} jours au plus.`,
};
const refuser = (message, code) => {
    throw new ErreurMetier(message, 400, code);
};

/** Contrôle une déclaration reçue et n'en garde que les champs connus. L'enseignant vient de la session, sauf pour qui traite les changements. */
export const lireAbsence = (user, corps, jour = aujourdhui()) => {
    const { date_debut, date_fin, motif, id_user } = corps ?? {};
    const idUser = aDroit(user, "changements.traiter") ? id_user : user.id_user;
    if (!Number.isInteger(idUser) || idUser < 1 || idUser > ID_MAX) refuser("Enseignant requis", "ENSEIGNANT_REQUIS");
    const pourSoi = idUser === user.id_user;
    const refus = refusDates({ date_debut, date_fin }, { pourSoi, jour });
    if (refus) refuser(MESSAGES[refus](pourSoi), refus);
    if (typeof motif !== "string" || !motif.trim()) refuser("Indiquez le motif de l'absence", "MOTIF_REQUIS");
    if (motif.trim().length > MOTIF_ABSENCE_MAX) refuser(`Le motif compte ${MOTIF_ABSENCE_MAX} caractères au plus`, "MOTIF_TROP_LONG");
    return { id_user: idUser, date_debut, date_fin, motif: motif.trim() };
};

/**
 * Bloque tous les créneaux de la période. Deux absences d'une même personne ne se recouvrent pas.
 * Qui traite l'absence d'un enseignant peut redonner une période déjà déclarée, pour en retrouver les séances : rien ne s'écrit.
 */
export const ecrireAbsence = ({ id_user, date_debut, date_fin, motif }, { pourSoi }) =>
    enTransaction(async (transaction) => {
        // Le verrou sur le compte met en file deux envois simultanés.
        await Users.findByPk(id_user, { attributes: ["id_user"], transaction, lock: transaction.LOCK.UPDATE });
        const existantes = await Disponibilite.findAll({
            where: {
                id_user_enseignant: id_user,
                disponible: false,
                raison_indisponibilite: { [Op.startsWith]: PREFIXE_ABSENCE },
                date_debut: { [Op.lte]: date_fin },
                date_fin: { [Op.gte]: date_debut },
            },
            transaction,
        });
        if (!pourSoi && existantes.some((e) => e.date_debut <= date_debut && e.date_fin >= date_fin)) return;
        const [existante] = existantes;
        // 400 et non 409 : les téléphones déjà installés disent alors de vérifier les champs, et non de réessayer.
        if (existante) refuser(`Une absence est déjà déclarée du ${existante.date_debut} au ${existante.date_fin}. Choisissez d'autres dates.`, "ABSENCE_DEJA_DECLAREE");
        const creneaux = await Creneau.findAll({ attributes: ["id_creneau"], transaction });
        await Disponibilite.bulkCreate(
            creneaux.map(({ id_creneau }) => ({
                id_user_enseignant: id_user, id_creneau, date_debut, date_fin, disponible: false, raison_indisponibilite: `${PREFIXE_ABSENCE}${motif}`,
            })),
            { transaction }
        );
    });

/** Le même jour un an plus tôt ; le 29 février donne le 28. */
export const unAnAvant = (jour) => `${Number(jour.slice(0, 4)) - 1}${jour.slice(4) === "-02-29" ? "-02-28" : jour.slice(4)}`;

/** Passage quotidien : efface la raison 12 mois après la fin de la période. La ligne reste. */
export const purgerRaisonsIndisponibilite = async (jour = aujourdhui()) => {
    const [nombre] = await Disponibilite.update(
        { raison_indisponibilite: null },
        { where: { raison_indisponibilite: { [Op.ne]: null }, date_fin: { [Op.lte]: unAnAvant(jour) } } }
    );
    if (nombre) await journaliser(null, { evenement: "raisons_indisponibilite_purgees", details: { nombre } });
    return nombre;
};

/** Anonymisation : les raisons de cette personne partent, ses périodes restent. */
export const effacerRaisonsDe = (idUser, { transaction }) =>
    Disponibilite.update({ raison_indisponibilite: null }, { where: { id_user_enseignant: idUser }, transaction });
