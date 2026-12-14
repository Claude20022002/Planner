// Métadonnées et octets privés, lus après le contrôle de cible et écrits sous verrou.
import { Transaction } from "sequelize";
import { Evenement, EvenementFichier, Users } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { TYPES_IMAGES } from "../../utils/fichiers.js";
import { ATTRIBUTS_PIECE_JOINTE, REGLES_PIECE_JOINTE, metadonneesPieceJointe, preparerPieceJointe } from "../../utils/piecesJointesPrivees.js";
import { inclureHabilitations } from "../habilitations/roles.js";
import { journaliser } from "../journalSecurite.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { peutGererFichiers, peutLireFichiers } from "./droitsFichiersEvenement.js";

const absent = () => new ErreurMetier("Événement ou fichier introuvable", 404);
const interdit = () => new ErreurMetier("Seule l’administration habilitée pour cet événement peut gérer ses fichiers.", 403);

export const reglesDepot = (rang) => ({
    ...REGLES_PIECE_JOINTE,
    ...(rang === 0 && { types: TYPES_IMAGES, libelleTypes: "PNG, JPEG ou WebP" }),
});

const trouverEvenement = async (id, options) => {
    const evenement = await Evenement.findByPk(id, options);
    if (!evenement) throw absent();
    return evenement;
};

export const autoriserDepot = async (user, id) => {
    const evenement = await trouverEvenement(id);
    if (!(await peutGererFichiers(user, evenement))) throw interdit();
};

const lire = (user, id, operation) =>
    enTransaction({ isolationLevel: Transaction.ISOLATION_LEVELS.REPEATABLE_READ }, async (transaction) => {
        const evenement = await trouverEvenement(id, { transaction });
        if (!(await peutLireFichiers(user, evenement, transaction))) throw absent();
        return operation(transaction);
    });

export const fichiersDeLEvenement = (user, id) => lire(user, id, async (transaction) => {
    const lignes = await EvenementFichier.findAll({
        where: { id_evenement: id }, attributes: ATTRIBUTS_PIECE_JOINTE, order: [["rang", "ASC"]], transaction,
    });
    return {
        affiche: lignes[0]?.rang === 0 ? metadonneesPieceJointe(lignes[0]) : null,
        pieces_jointes: lignes.filter((f) => f.rang > 0).map(metadonneesPieceJointe),
    };
});

export const lireFichierEvenement = (user, id, rang) => lire(user, id, async (transaction) => {
    const fichier = await EvenementFichier.findOne({ where: { id_evenement: id, rang }, transaction });
    if (!fichier) throw absent();
    return fichier;
});

const ecrire = (user, id, operation) => enTransaction(async (transaction) => {
    const evenement = await trouverEvenement(id, { transaction, lock: transaction.LOCK.UPDATE });
    const actuel = await Users.findByPk(user.id_user, { include: inclureHabilitations(), transaction });
    if (!(await peutGererFichiers(actuel, evenement, transaction))) throw interdit();
    return operation(transaction);
});

const consigner = (contexte, evenement, user, id, rang, transaction) =>
    journaliser(contexte, { evenement, id_user: user.id_user, details: { id_evenement: id, rang } }, { transaction });

export const deposerFichierEvenement = async (user, id, rang, depot, contexte) => {
    if (!Number.isInteger(rang) || rang < 0 || rang > 5) throw new ErreurMetier("Choisissez le rang de l’affiche ou d’une des cinq pièces.", 400);
    const fichier = preparerPieceJointe(depot, reglesDepot(rang));
    return ecrire(user, id, async (transaction) => {
        await EvenementFichier.upsert({ id_evenement: id, rang, ...fichier }, { transaction });
        await consigner(contexte, "evenement_fichier_depose", user, id, rang, transaction);
        return metadonneesPieceJointe({ rang, ...fichier });
    });
};

export const retirerFichierEvenement = (user, id, rang, contexte) => ecrire(user, id, async (transaction) => {
    const retire = await EvenementFichier.destroy({ where: { id_evenement: id, rang }, transaction });
    if (retire) await consigner(contexte, "evenement_fichier_retire", user, id, rang, transaction);
});
