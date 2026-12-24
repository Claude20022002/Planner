// Valide et enregistre les dépôts du personnel sous le verrou de son compte.
import { DemandeDocument, EtapeDemandeDocument, Users } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { avecRoles } from "../habilitations/roles.js";
import { CODES_CATALOGUE_ENSEIGNANT } from "../../../shared/catalogueDemandes.js";
import { ETATS_DEMANDE_OUVERTS, LIMITES_DEMANDE, TYPE_ATTESTATION_TRAVAIL } from "../../../shared/documents.js";
import { assurerModeleTravail } from "./modeleTravail.js";
import { estEnseignant, litFileEnseignants } from "./porteeDemandes.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const JOUR_MS = 86_400_000;
const dateValide = (date) => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && date >= "1000-01-01" && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
export const jourCivilEcole = (date = new Date()) => date.toLocaleDateString("en-CA", { timeZone: FUSEAU_ECOLE });
const creationActive = () => process.env.DEMANDES_DOCUMENTS_ENSEIGNANTS_ACTIVES === "true";
const invalide = (message) => new ErreurMetier(message, 400, "DEMANDE_INVALIDE");

/** Retourne uniquement des codes et des délais pour le catalogue du personnel. */
export async function catalogueEnseignant(user) {
    if (!estEnseignant(user) && !litFileEnseignants(user)) throw new ErreurMetier("Accès refusé", 403, "DROIT_REQUIS");
    const modele = await assurerModeleTravail();
    return {
        data: CODES_CATALOGUE_ENSEIGNANT.map((code) => ({ code, delai_jours: code === TYPE_ATTESTATION_TRAVAIL ? modele.delai_jours ?? null : null })),
        creation_active: creationActive(),
    };
}

/** Valide la forme et normalise les contenus utilisés pour les comparaisons. */
export function lireDepotEnseignant(donnees) {
    const { code_catalogue, reference_creation } = donnees;
    const travail = code_catalogue === TYPE_ATTESTATION_TRAVAIL;
    const champs = ["code_catalogue", "reference_creation", ...(travail ? ["periode_debut", "periode_fin"] : ["texte"])];
    if (!CODES_CATALOGUE_ENSEIGNANT.includes(code_catalogue) || Object.keys(donnees).some((cle) => !champs.includes(cle))) {
        throw invalide("Vérifiez le type de demande et les champs transmis.");
    }
    if (typeof reference_creation !== "string" || !UUID.test(reference_creation)) throw invalide("La référence du dépôt est invalide.");
    const reference = { code_catalogue, reference_creation: reference_creation.toLowerCase() };
    if (!travail) {
        const usage = typeof donnees.texte === "string" ? donnees.texte.normalize("NFC").replace(/\s+/g, " ").trim() : "";
        if (!usage || usage.length > LIMITES_DEMANDE.usageMax) throw invalide("Décrivez votre demande en 1 à 300 caractères.");
        return { ...reference, usage, periode_debut: null, periode_fin: null };
    }
    const { periode_debut, periode_fin } = donnees;
    if (!dateValide(periode_debut) || !dateValide(periode_fin) || periode_debut > periode_fin
        || Date.parse(periode_fin) - Date.parse(periode_debut) >= 366 * JOUR_MS) {
        throw invalide("Indiquez une période valide de 366 jours au plus.");
    }
    return { ...reference, usage: null, periode_debut, periode_fin };
}

const memeContenu = (demande, contenu) => demande.code_catalogue === contenu.code_catalogue
    && demande.usage === contenu.usage && demande.periode_debut === contenu.periode_debut && demande.periode_fin === contenu.periode_fin;

/** Verrouille le compte avant de traiter une relance, le plafond ou les doublons. */
export async function creerDepotEnseignant(user, donnees) {
    if (!estEnseignant(user)) throw new ErreurMetier("Accès refusé", 403, "DROIT_REQUIS");
    const contenu = lireDepotEnseignant(donnees);
    const titulaire = { id_user: user.id_user, profil_demandeur: "enseignant" };
    return enTransaction(async (transaction) => {
        const compte = await Users.findByPk(user.id_user, { transaction, lock: transaction.LOCK.UPDATE });
        if (!compte?.actif || compte.anonymise_le || !estEnseignant(await avecRoles(compte, { transaction }))) {
            throw new ErreurMetier("Accès refusé", 403, "DROIT_REQUIS");
        }
        const existante = await DemandeDocument.findOne({
            where: { ...titulaire, reference_creation: contenu.reference_creation }, transaction, logging: false,
        });
        if (existante) {
            if (!memeContenu(existante, contenu)) throw new ErreurMetier("Cette référence correspond à une autre demande.", 409, "REFERENCE_CREATION_REUTILISEE");
            return { id: existante.id_demande, nouvelle: false };
        }
        if (!creationActive()) throw new ErreurMetier("Les nouveaux dépôts sont fermés. Vous pouvez suivre vos demandes en cours.", 403, "FONCTION_INACTIVE");
        if (contenu.periode_fin && contenu.periode_fin >= jourCivilEcole()) throw invalide("La période doit se terminer au plus tard hier.");
        const ouvertes = await DemandeDocument.findAll({
            where: { ...titulaire, etat: ETATS_DEMANDE_OUVERTS },
            attributes: ["code_catalogue", "usage", "periode_debut", "periode_fin"], transaction, logging: false,
        });
        if (ouvertes.length >= LIMITES_DEMANDE.ouvertesMax) {
            throw new ErreurMetier("Vous avez déjà cinq demandes ouvertes. Attendez une réponse ou retirez une demande.", 409, "DEMANDES_TROP_NOMBREUSES");
        }
        if (ouvertes.some((demande) => memeContenu(demande, contenu))) {
            throw new ErreurMetier("Une demande identique est déjà en cours.", 409, "DEMANDE_EN_DOUBLE");
        }
        const demande = await DemandeDocument.create({
            ...titulaire, ...contenu, etat: "envoyee", creee_par: user.id_user,
        }, { transaction, logging: false });
        await EtapeDemandeDocument.create({ id_demande: demande.id_demande, etat: "envoyee", par: user.id_user, le: new Date() }, { transaction });
        return { id: demande.id_demande, nouvelle: true };
    });
}
