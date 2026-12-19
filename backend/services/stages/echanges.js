// Fil texte entre l’étudiant et le référent d’une convention signée.
import { MessageStage, RemiseStage } from "../../models/index.js";
import { journaliser } from "../journalSecurite.js";
import { ErreurMetier } from "../planning/enseignements.js";
import {
    TAILLE_TEXTE_MESSAGE, TYPES_REMISE, contenusConserves, dateClotureRemises, datePurgeRemises, depotsOuverts, echeanceEffective,
} from "./conservation.js";
import { avecMonStage } from "./remises.js";

const interdit = (message) => new ErreurMetier(message, 403);
const conflit = (message, code) => new ErreurMetier(message, 409, code);
const invalide = (message) => new ErreurMetier(message, 400);

const presenter = (message) => ({
    id: message.id_message,
    role_auteur: message.role_auteur,
    texte: message.texte,
    envoye_le: message.envoye_le,
    cle_client: message.cle_client,
});

const fenetre = async (convention, transaction) => {
    const lignes = await RemiseStage.findAll({ where: { id_convention: convention.id_convention }, transaction });
    const cloture = dateClotureRemises(TYPES_REMISE.map((type) =>
        echeanceEffective(lignes.find((l) => l.type === type), convention.date_fin)));
    const purge = datePurgeRemises(cloture);
    return { ouvert: depotsOuverts(cloture), conserve: contenusConserves(purge) };
};

const exigerFil = (acces) => {
    if (acces.convention.statut !== "signee") throw conflit("La convention doit être signée avant les échanges.", "CONVENTION_NON_SIGNEE");
    if (!acces.droits.etudiant && !acces.droits.referent) throw interdit("Le fil appartient à l’étudiant et au référent.");
};

export const listerMessages = (user, id, { page, limite }) => avecMonStage(user, id, false, async (acces) => {
    exigerFil(acces);
    const { conserve } = await fenetre(acces.convention, acces.transaction);
    if (!conserve) return { page, limite, total: 0, messages: [], lecture_seule: true };
    const { count, rows } = await MessageStage.findAndCountAll({
        where: { id_convention: id }, order: [["id_message", "ASC"]],
        limit: limite, offset: (page - 1) * limite, transaction: acces.transaction,
    });
    const { ouvert } = await fenetre(acces.convention, acces.transaction);
    return { page, limite, total: count, messages: rows.map(presenter), lecture_seule: !ouvert };
});

export const ajouterMessage = (user, id, corps, contexte) => avecMonStage(user, id, true, async (acces) => {
    exigerFil(acces);
    const { ouvert, conserve } = await fenetre(acces.convention, acces.transaction);
    if (!conserve || !ouvert) throw conflit("Les échanges de ce stage sont clos.", "ECHANGES_CLOS");
    const texte = typeof corps?.texte === "string" ? corps.texte.trim() : "";
    const cle = typeof corps?.cle_client === "string" ? corps.cle_client.trim() : "";
    if (!texte || texte.length > TAILLE_TEXTE_MESSAGE || !texte.isWellFormed()) throw invalide("Le message fait 1 à 2 000 caractères.");
    if (!/^[A-Za-z0-9._-]{8,64}$/.test(cle)) throw invalide("La clé de répétition est invalide.");
    const role_auteur = acces.droits.etudiant ? "etudiant" : "referent";
    const [message, cree] = await MessageStage.findOrCreate({
        where: { id_convention: id, id_auteur: acces.user.id_user, cle_client: cle },
        defaults: { id_convention: id, id_auteur: acces.user.id_user, role_auteur, cle_client: cle, texte, envoye_le: new Date() },
        transaction: acces.transaction,
    });
    if (cree) {
        await journaliser(contexte, {
            evenement: "stage_message_envoye", id_user: acces.user.id_user, details: { id_convention: id, id_message: message.id_message },
        }, { transaction: acces.transaction });
    }
    return presenter(message);
});
