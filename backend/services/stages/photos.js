import crypto from "node:crypto";
import { AvisStage } from "../../models/index.js";
import { DUREE_LIEN_SECONDES, deposerObjet, lienSigne } from "../bibliotheque/stockage.js";
import { empreinte } from "../bibliotheque/fichiers.js";
import { verifierFichier } from "../../utils/fichiers.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { avisModifiable } from "./avis.js";

/**
 * Photo d'un avis de stage (STA-03, plan § 6.5). Elle arrive en corps brut, à part du JSON, comme
 * les pièces jointes d'annonces : le type annoncé doit correspondre à la signature du contenu.
 *
 * Le fichier est déposé dans MinIO sous `ecoles/<école>/stages/<uuid>` (domaine « stages », ajouté
 * à DOMAINES par ce lot) ; la base n'en garde que la clé, le type et le poids. Il se lit par un lien
 * signé de 5 minutes, jamais par une adresse publique ; une clé d'une autre école répond 404.
 */

/** La limite du téléphone, et les trois types qu'une photo d'avis accepte. */
export const TAILLE_MAX_PHOTO = 2 * 1024 * 1024;
export const TYPES_PHOTO = ["image/png", "image/jpeg", "image/webp"];

const EXTENSIONS = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const introuvable = () => new ErreurMetier("Photo introuvable", 404);

/**
 * Dépose ou remplace la photo d'un avis. L'ancien objet reste dans MinIO : un remplacement n'efface
 * rien, comme le retrait d'un avis (la purge du domaine « stages » est hors de ce lot).
 */
export const deposerPhoto = async (user, id, { contenu, type, nom } = {}) => {
    const avis = await avisModifiable(user, id);
    const fichier = verifierFichier({ contenu, type, nom }, { types: TYPES_PHOTO, tailleMax: TAILLE_MAX_PHOTO, libelleTypes: "image PNG, JPEG ou WebP" });
    const cle = await deposerObjet("stages", crypto.randomUUID(), {
        contenu: fichier.contenu,
        type_mime: fichier.type_mime,
        empreinte: empreinte(fichier.contenu),
    });
    await avis.update({ cle_photo: cle, photo_type_mime: fichier.type_mime, photo_taille: fichier.taille });
    return { has_photo: true };
};

/** Lien signé de la photo d'un avis publié, ou 404 : sans photo, retiré, ou clé d'une autre école. */
export const lienPhoto = async (id) => {
    const avis = await AvisStage.findOne({ where: { id_avis_stage: id, retire_le: null } });
    if (!avis) throw introuvable();
    if (!avis.cle_photo) throw introuvable();
    const nom = `avis-${avis.id_avis_stage}.${EXTENSIONS[avis.photo_type_mime] ?? "jpg"}`;
    const url = await lienSigne(avis.cle_photo, { nom, type_mime: avis.photo_type_mime });
    return { url, expire_secondes: DUREE_LIEN_SECONDES };
};
