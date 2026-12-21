import { col, fn } from "sequelize";
import { DocumentBibliotheque, NoteDocument } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { documentLisible } from "./visibilite.js";

/**
 * La note d'un compte sur un document (BIB-06, contrat docs/api/bibliotheque.md, § 11) : un entier
 * de 1 à 5, une seule note par compte et par document — un second envoi remplace la sienne. La
 * moyenne et le nombre de notes du document sont recalculés dans la même transaction que la note.
 * On ne note ni son propre document, ni un document qui n'est pas publié.
 */

const NOTE_MIN = 1;
const NOTE_MAX = 5;

export const noterDocument = async (user, uid, valeur) => {
    const note = typeof valeur === "number" || typeof valeur === "string" ? Number(valeur) : Number.NaN;
    if (!Number.isInteger(note) || note < NOTE_MIN || note > NOTE_MAX) throw new ErreurMetier(`La note : un entier de ${NOTE_MIN} à ${NOTE_MAX}`, 400);

    const document = await documentLisible(user, uid);
    if (document.statut !== "publie") throw new ErreurMetier("Seul un document publié se note", 409);
    if (document.id_user_auteur === user.id_user) throw new ErreurMetier("Vous ne pouvez pas noter votre propre document", 409);

    return enTransaction(async (transaction) => {
        await NoteDocument.upsert({ id_document: document.id_document, id_user: user.id_user, note }, { transaction });
        const { moyenne, nombre } = await moyenneEtNombre(document.id_document, transaction);
        await DocumentBibliotheque.update({ note_moyenne: moyenne, nombre_notes: nombre }, { where: { id_document: document.id_document }, transaction });
        return { note: { moyenne, nombre, ma_note: note } };
    });
};

/** Moyenne arrondie au dixième (la colonne est DECIMAL(2,1)) et nombre de notes d'un document. */
const moyenneEtNombre = async (idDocument, transaction) => {
    const stats = await NoteDocument.findOne({
        attributes: [[fn("AVG", col("note")), "moyenne"], [fn("COUNT", col("id_note")), "nombre"]],
        where: { id_document: idDocument },
        raw: true,
        transaction,
    });
    return { moyenne: Math.round(Number(stats?.moyenne ?? 0) * 10) / 10, nombre: Number(stats?.nombre ?? 0) };
};
