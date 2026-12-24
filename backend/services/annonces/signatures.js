// Rôle : gérer les signatures de service et produire la copie publiée dans l'annonce.
import { UniqueConstraintError } from "sequelize";
import { SignatureAnnonce } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";

const CHAMPS = ["id_signature", "service", "texte", "telephone", "email", "active"];
const ORDRE = [["service", "ASC"]];
const COURRIEL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const TELEPHONE = /^\+?[\d ()./-]+$/u;

const saisieInvalide = () => new ErreurMetier(
    "Vérifiez le service, le texte et les coordonnées de la signature.", 400, "SIGNATURE_SAISIE_INVALIDE",
);
const idInvalide = () => new ErreurMetier("Choisissez une signature dans la liste.", 400, "SIGNATURE_ID_INVALIDE");

const verifierId = (id) => {
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) throw idInvalide();
};

const champTexte = (valeur, maximum, obligatoire = false) => {
    if (!obligatoire && valeur == null) return null;
    if (typeof valeur !== "string") throw saisieInvalide();
    const texte = valeur.trim();
    if (texte.length > maximum || (obligatoire && !texte)) throw saisieInvalide();
    return texte || null;
};

const valider = ({ service, texte, telephone, email, active } = {}) => {
    const champs = {
        service: champTexte(service, 150, true),
        texte: champTexte(texte, 2000, true),
        telephone: champTexte(telephone, 40),
        email: champTexte(email, 254),
    };
    if (champs.email && !COURRIEL.test(champs.email)) throw saisieInvalide();
    if (champs.telephone && (!TELEPHONE.test(champs.telephone) || !/\d/u.test(champs.telephone))) throw saisieInvalide();
    if (active !== undefined && typeof active !== "boolean") throw saisieInvalide();
    if (active !== undefined) champs.active = active;
    return champs;
};

const enregistrer = async (action) => {
    try {
        return await action();
    } catch (erreur) {
        if (!(erreur instanceof UniqueConstraintError)) throw erreur;
        throw new ErreurMetier("Ce service a déjà une signature. Modifiez-la dans la liste.", 409, "SIGNATURE_SERVICE_EXISTANT");
    }
};

/** Catalogue d'administration de l'école courante. */
export const signaturesDeLEcole = () => SignatureAnnonce.findAll({ attributes: CHAMPS, order: ORDRE });

/** Choix de rédaction, limité aux libellés actifs dans l'école courante. */
export const signaturesActives = () => SignatureAnnonce.findAll({
    where: { active: true }, attributes: ["id_signature", "service"], order: ORDRE,
});

/** Crée la signature d'un service. */
export const creerSignature = (donnees) => {
    const champs = valider(donnees);
    return enregistrer(() => SignatureAnnonce.create(champs));
};

/** Modifie une signature, y compris son état actif. */
export const modifierSignature = async (id, donnees) => {
    verifierId(id);
    const champs = valider(donnees);
    const signature = await SignatureAnnonce.findByPk(id, { attributes: CHAMPS });
    if (!signature) throw new ErreurMetier("Cette signature a disparu. Rechargez la liste.", 404, "SIGNATURE_INTROUVABLE");
    return enregistrer(() => signature.update(champs));
};

/** Verrouille la ligne active jusqu'à la publication et renvoie uniquement le texte à conserver. */
export const copierSignature = async (idSignature, transaction) => {
    if (idSignature == null) return null;
    verifierId(idSignature);
    const signature = await SignatureAnnonce.findOne({
        where: { id_signature: idSignature, active: true },
        attributes: ["texte", "telephone", "email"],
        transaction,
        lock: transaction.LOCK.UPDATE,
    });
    if (!signature) throw new ErreurMetier(
        "Cette signature n'est plus disponible. Choisissez « Aucune » ou une autre signature.",
        404,
        "SIGNATURE_INDISPONIBLE",
    );
    return [signature.texte, signature.telephone, signature.email].filter(Boolean).join("\n");
};
