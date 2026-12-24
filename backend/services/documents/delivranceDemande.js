// Prépare la délivrance DOC-03 dans la transaction qui verrouille la demande.
import { Users } from "../../models/index.js";
import { modePermis } from "../../../shared/catalogueDemandes.js";
import { aDroit } from "../habilitations/matrice.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { delivrerBulletin } from "./bulletinDemande.js";
import { emettreDocumentDeDemande } from "./delivrance.js";
import { deposerPdfDemande, preparerPdfDemande } from "./fichierDemande.js";
import { BLOCAGE_FRAIS, decisionFrais, exigeReglement, fraisEchusRegles } from "./fraisDemande.js";

async function produireDocument(user, demande, donnees, transaction, le, mode, fichier) {
    if (mode === "guichet") return { pret_guichet_le: le };
    if (mode === "fichier") {
        await deposerPdfDemande(demande, user, fichier, transaction);
        return {};
    }
    const document = demande.code_catalogue === "bulletin"
        ? await delivrerBulletin(user, demande, donnees, transaction)
        : await emettreDocumentDeDemande(user, {
            id_modele: demande.id_modele, id_user: demande.id_user, filiere: donnees.filiere, mention: donnees.mention,
        }, transaction);
    return { id_document: document.id };
}

export async function effectuerDelivranceDemande(user, demande, donnees, transaction, le) {
    const { mode: modeRecu, depot } = donnees;
    const mode = demande.id_modele != null || (demande.code_catalogue === "bulletin" && modeRecu == null)
        ? "genere" : modeRecu;
    if (!modePermis(demande, mode) || (depot && mode !== "fichier")) {
        throw new ErreurMetier("Ce mode de délivrance ne convient pas à la demande.", 400, "MODE_DELIVRANCE_INVALIDE");
    }
    if (demande.code_catalogue === "bulletin" && !aDroit(user, "notes.releve.delivrer")) {
        throw new ErreurMetier("Accès refusé", 403, "DROIT_REQUIS");
    }
    const fichier = mode === "fichier" ? preparerPdfDemande(depot ?? {}) : null;
    const decision = await exigeReglement(demande, transaction)
        ? decisionFrais(await fraisEchusRegles(demande.id_user), donnees.frais_regles)
        : "autorisee";
    if (decision === "bloquee") return { etat: "bloquee", geste: "bloquer", motif: BLOCAGE_FRAIS };
    if (mode !== "genere") {
        const etudiant = await Users.findByPk(demande.id_user, { attributes: ["anonymise_le"], transaction });
        if (etudiant?.anonymise_le) throw new ErreurMetier("Ce compte a été anonymisé.", 409, "COMPTE_ANONYMISE");
    }
    const champs = await produireDocument(user, demande, donnees, transaction, le, mode, fichier);
    return { champs: { ...champs, mode_delivrance: mode }, confirmee: decision === "confirmee" };
}
