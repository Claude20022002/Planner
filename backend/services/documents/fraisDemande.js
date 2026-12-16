// Réglages DOC-03 par école et décision de délivrance avant le raccord FIN-01.
import { CODES_CATALOGUE, MOTIF_FRAIS } from "../../../shared/catalogueDemandes.js";
import { ReglageCatalogueDemandeDocument } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { exigerAdmin } from "./commun.js";

export const BLOCAGE_FRAIS = Object.freeze({ motif_code: MOTIF_FRAIS, motif_texte: null });

export async function reglagesCatalogue(user) {
    exigerAdmin(user);
    const lignes = await ReglageCatalogueDemandeDocument.findAll();
    const parCode = new Map(lignes.map(({ code_catalogue, exige_reglement_frais }) => [code_catalogue, exige_reglement_frais]));
    return CODES_CATALOGUE.map((code_catalogue) => ({
        code_catalogue,
        exige_reglement_frais: parCode.get(code_catalogue) ?? false,
    }));
}

export async function modifierReglageCatalogue(user, code_catalogue, donnees) {
    exigerAdmin(user);
    const exige_reglement_frais = donnees?.exige_reglement_frais;
    if (!CODES_CATALOGUE.includes(code_catalogue) || typeof exige_reglement_frais !== "boolean") {
        throw new ErreurMetier("Indiquez un code du catalogue et un réglage booléen.", 400, "REGLAGE_INVALIDE");
    }
    const reglage = { code_catalogue, exige_reglement_frais };
    await ReglageCatalogueDemandeDocument.upsert(reglage, { logging: false });
    return reglage;
}

export async function exigeReglement(demande, transaction) {
    if (!demande.code_catalogue) return false;
    const ligne = await ReglageCatalogueDemandeDocument.findByPk(demande.code_catalogue, {
        transaction, lock: transaction.LOCK.SHARE,
    });
    return ligne?.exige_reglement_frais === true;
}

/** FIN-01 lira les échéances de cet étudiant dans la base de l'école. */
export function fraisEchusRegles(_idEtudiant) {
    return "inconnu";
}

export function decisionFrais(solde, confirmation) {
    if (solde === "regles") return "autorisee";
    if (solde === "inconnu" && confirmation === true) return "confirmee";
    return "bloquee";
}
