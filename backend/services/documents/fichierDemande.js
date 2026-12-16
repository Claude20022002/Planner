// PDF privé d'une demande DOC-03, conservé dans sa base d'école.
import { DemandeDocument, FichierDemandeDocument } from "../../models/index.js";
import { aDroit } from "../habilitations/matrice.js";
import { DROIT_TRAITER_DEMANDES } from "../habilitations/droitsDocuments.js";
import { preparerPieceJointe } from "../../utils/piecesJointesPrivees.js";
import { documentIntrouvable } from "./commun.js";

export const REGLES_PDF_DEMANDE = {
    types: ["application/pdf"],
    tailleMax: 20 * 1024 * 1024,
    libelle: "PDF de 20 Mio au plus",
    libelleTypes: "PDF",
    tailleLisible: "20 Mio",
};

export const preparerPdfDemande = (depot) => preparerPieceJointe(depot, REGLES_PDF_DEMANDE);

export async function deposerPdfDemande(demande, user, fichier, transaction) {
    await FichierDemandeDocument.create({
        ...fichier, id_demande: demande.id_demande, depose_par: user.id_user,
    }, { transaction, logging: false });
}

export function retirerPdfDemande(id_demande, transaction) {
    return FichierDemandeDocument.destroy({ where: { id_demande }, transaction });
}

export async function lirePdfDemande(user, id) {
    const gestion = aDroit(user, DROIT_TRAITER_DEMANDES);
    if (!gestion && user?.role !== "etudiant") throw documentIntrouvable("Demande");
    const fichier = await FichierDemandeDocument.findByPk(id, {
        include: [{
            model: DemandeDocument, as: "demande", attributes: [], required: true,
            where: { etat: "prete", mode_delivrance: "fichier", ...(!gestion && { id_user: user.id_user }) },
        }],
        logging: false,
    });
    if (!fichier) throw documentIntrouvable("Demande");
    return { nom: fichier.nom, contenu: fichier.contenu, type_mime: "application/pdf", taille: fichier.taille, empreinte: fichier.empreinte };
}
