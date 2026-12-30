/**
 * Traiter les copies d'un devoir fichier : les noter, ou les valider sans note (COU-18), une par une ou en groupe.
 * Une copie est traitée si elle a une note ou une date de note ; « sans note » : la date seule.
 * Une copie traitée ne se remplace plus. Dépôt, note, validation et délai prennent le même verrou, celui du devoir.
 */
import { Op } from "sequelize";
import { enTransaction } from "../../models/acces.js";
import { Devoir, DevoirRendu, FichierDevoir } from "../../models/index.js";
import { lireNotation } from "../../utils/lectureNote.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { etudiantsVises, exigerGestion } from "./accesDevoir.js";
import { notifierCopiesValidees, notifierDevoirCorrige } from "./notificationsFichier.js";

const COPIES_MAX = 500;

/** D'anciennes lignes ont une note sans date : les deux comptent. */
export const estTraitee = (rendu) => (rendu?.note ?? rendu?.note_le ?? null) !== null;

export const refuserSiTraitee = (rendu) => {
    if (estTraitee(rendu)) throw new ErreurMetier(rendu.note === null ? "La copie est déjà validée" : "La copie est déjà notée", 409);
};

/** À appeler avant toute autre lecture de la transaction : MySQL fige ce qu'elle voit à la première lecture. */
export const verrouillerDevoir = (devoir, transaction) => Devoir.findByPk(devoir.id_devoir, { transaction, lock: transaction.LOCK.UPDATE });

/**
 * Noter sur 20, ou valider sans note (`note: null`), avec ou sans fichier déposé (rendu papier, EP-18).
 * Une notification à la première validation, une autre à la première note. Une note publiée se corrige, elle ne se retire pas.
 */
export const noterCopie = async (user, id, idUser, donnees) => {
    const devoir = await exigerGestion(user, id);
    const idCible = Number(idUser);
    if (!Number.isInteger(idCible) || !(await etudiantsVises(devoir)).includes(idCible)) throw new ErreurMetier("Devoir introuvable", 404);
    const { note, commentaire: remarque } = lireNotation(donnees, { champ: "note", max: 20, message: "La note est un nombre entre 0 et 20", sansNote: true });
    const commentaire = remarque.trim().slice(0, 2000) || null;
    const copie = { id_devoir: devoir.id_devoir, id_user: idCible };

    const { rendu, aPrevenir } = await enTransaction(async (transaction) => {
        await verrouillerDevoir(devoir, transaction);
        const fichier = await FichierDevoir.findOne({ where: copie, attributes: ["cle_objet"], transaction });
        const existant = await DevoirRendu.findOne({ where: copie, transaction });
        const dejaNotee = Boolean(existant) && existant.note !== null;
        if (note === null && dejaNotee) throw new ErreurMetier("La note est déjà publiée : vous pouvez la corriger, pas la retirer", 409, "NOTE_DEJA_PUBLIEE");
        const premiere = note === null ? !estTraitee(existant) : !dejaNotee;
        const champs = { note, commentaire, note_le: new Date(), mode_rendu: fichier?.cle_objet ? "fichier" : "papier" };
        const ligne = existant
            ? await existant.update(champs, { transaction })
            : await DevoirRendu.create({ ...copie, reponses: null, en_retard: false, rendu_le: new Date(), ...champs }, { transaction });
        return { rendu: ligne, aPrevenir: premiere };
    });

    if (aPrevenir) await (note === null ? notifierCopiesValidees(devoir, [idCible]) : notifierDevoirCorrige(devoir, idCible, note));
    return { id_user: idCible, note, commentaire, mode_rendu: rendu.mode_rendu, en_retard: Boolean(rendu.en_retard), traite: true };
};

/** Corps `{ etudiants: [id, …] }` : de 1 à 500 entiers positifs, sans doublon. */
const lireEtudiants = (corps) => {
    const refuser = (message) => {
        throw new ErreurMetier(message, 400);
    };
    if (!corps || typeof corps !== "object" || Array.isArray(corps)) refuser("Indiquez les étudiants dont la copie est à valider");
    if (Object.keys(corps).some((cle) => cle !== "etudiants")) refuser("La demande contient un champ inconnu");
    const { etudiants } = corps;
    if (!Array.isArray(etudiants) || !etudiants.length || etudiants.length > COPIES_MAX) refuser(`Indiquez de 1 à ${COPIES_MAX} étudiants`);
    if (!etudiants.every((idUser) => Number.isSafeInteger(idUser) && idUser > 0)) refuser("Un étudiant est désigné par un nombre entier positif");
    if (new Set(etudiants).size !== etudiants.length) refuser("Un étudiant est indiqué deux fois");
    return etudiants;
};

/**
 * Valide sans note les copies restantes parmi les étudiants reçus : ceux de la classe qui ont un fichier et dont la
 * copie n'est pas traitée. Les autres sont ignorés. L'écran envoie les étudiants qu'il affiche : un premier dépôt
 * arrivé après l'affichage n'est donc pas validé.
 */
export const validerCopies = async (user, id, corps) => {
    const devoir = await exigerGestion(user, id);
    const demandes = new Set(lireEtudiants(corps));
    const cibles = (await etudiantsVises(devoir)).filter((idUser) => demandes.has(idUser));
    if (!cibles.length) return { valides: 0 };

    const valides = await enTransaction(async (transaction) => {
        await verrouillerDevoir(devoir, transaction);
        const deLaListe = { id_devoir: devoir.id_devoir, id_user: cibles };
        const fichiers = await FichierDevoir.findAll({ where: { ...deLaListe, cle_objet: { [Op.ne]: null } }, attributes: ["id_user"], transaction });
        const rendus = await DevoirRendu.findAll({ where: deLaListe, transaction });
        const parEtudiant = new Map(rendus.map((r) => [r.id_user, r]));
        const aValider = fichiers.map((f) => f.id_user).filter((idUser) => !estTraitee(parEtudiant.get(idUser)));
        const maintenant = new Date();
        await DevoirRendu.update({ note_le: maintenant }, { where: { id_devoir: devoir.id_devoir, id_user: aValider.filter((idUser) => parEtudiant.has(idUser)) }, transaction });
        // Un dépôt interrompu a pu laisser un fichier sans sa ligne de rendu
        const sansLigne = aValider.filter((idUser) => !parEtudiant.has(idUser));
        await DevoirRendu.bulkCreate(
            sansLigne.map((idUser) => ({ id_devoir: devoir.id_devoir, id_user: idUser, reponses: null, note: null, note_le: maintenant, en_retard: false, rendu_le: maintenant, mode_rendu: "fichier" })),
            { transaction }
        );
        return aValider;
    });

    await notifierCopiesValidees(devoir, valides);
    return { valides: valides.length };
};
