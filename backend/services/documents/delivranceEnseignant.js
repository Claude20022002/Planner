// Prépare la remise manuelle ou l'attestation figée dans la transaction de la demande.
import { ConfigurationEtablissement } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { TYPE_ATTESTATION_TRAVAIL } from "../../../shared/documents.js";
import { jourCivilEcole } from "./demandesEnseignants.js";
import { inscrireDocumentScelle } from "./emission.js";
import { deposerPdfDemande, preparerPdfDemande } from "./fichierDemande.js";
import { assurerModeleTravail, CHAMPS_PUBLICS_TRAVAIL, TEXTES_ATTESTATION_TRAVAIL } from "./modeleTravail.js";

function contenuTravail(demande, compte, ecole, langue, le, code) {
    const modele = TEXTES_ATTESTATION_TRAVAIL[langue];
    const format = new Intl.DateTimeFormat(langue, { dateStyle: "long", timeZone: "UTC" });
    const valeurs = {
        prenom: compte.prenom, nom: compte.nom, ecole: ecole.nom,
        debut: format.format(new Date(demande.periode_debut)),
        fin: format.format(new Date(demande.periode_fin)),
    };
    return {
        type: TYPE_ATTESTATION_TRAVAIL,
        titre: modele.titre,
        texte: modele.corps.replace(/\{\{(\w+)\}\}/g, (_, cle) => valeurs[cle]),
        personne: { nom: compte.nom, prenom: compte.prenom },
        ecole,
        periode_debut: demande.periode_debut,
        periode_fin: demande.periode_fin,
        delivre_le: jourCivilEcole(le),
        langue,
        code,
        champs: CHAMPS_PUBLICS_TRAVAIL,
    };
}

const modeInvalide = () => new ErreurMetier("Ce mode de délivrance ne convient pas à la demande.", 400, "MODE_DELIVRANCE_INVALIDE");

/** Valide les seules formes de délivrance autorisées pour le catalogue enseignant. */
export async function effectuerDelivranceEnseignant(user, demande, donnees, transaction, le, compte) {
    const { mode, depot, langue } = donnees;
    const travail = demande.code_catalogue === TYPE_ATTESTATION_TRAVAIL;
    const champs = ["mode", ...(travail ? ["periode_confirmee", "langue"] : mode === "fichier" ? ["depot"] : [])];
    if (Object.keys(donnees).some((cle) => !champs.includes(cle))) throw modeInvalide();
    if (!travail) {
        if (mode === "guichet") return { champs: { mode_delivrance: mode, pret_guichet_le: le } };
        if (mode !== "fichier" || !Buffer.isBuffer(depot?.contenu)) throw modeInvalide();
        await deposerPdfDemande(demande, user, preparerPdfDemande(depot), transaction);
        return { champs: { mode_delivrance: mode } };
    }
    if (mode !== "genere") throw modeInvalide();
    if (donnees.periode_confirmee !== true || !["fr", "en"].includes(langue)) {
        throw new ErreurMetier("Confirmez la période et choisissez le français ou l'anglais.", 400, "DEMANDE_INVALIDE");
    }
    const modele = await assurerModeleTravail(transaction);
    if (!modele.actif) throw new ErreurMetier("Le modèle d'attestation de travail est désactivé.", 409, "MODELE_INACTIF");
    const identite = await ConfigurationEtablissement.findByPk(1, { attributes: ["nom", "nom_court"], transaction, raw: true });
    const ecole = identite ?? { nom: "Planner", nom_court: "Planner" };
    const document = await inscrireDocumentScelle(
        user, modele, compte, le, (code) => contenuTravail(demande, compte, ecole, langue, le, code), { transaction },
    );
    return { champs: { mode_delivrance: mode, id_document: document.id_document } };
}
