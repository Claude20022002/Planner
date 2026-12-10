import { ErreurMetier } from "../planning/enseignements.js";

/**
 * Ce que la délivrance, la révocation, l'archive et les demandes (DOC-03) partagent (DOC-02, plan § 4.5) :
 * les droits, l'erreur d'un document absent, la vue du registre. Un 404 ne distingue jamais
 * « inexistant » de « pas à vous » (plan DOC-01, § 5).
 */

/** L'administration seule délivre, écrit les modèles, révoque et lit l'archive (plan DOC-01 Q4, DOC-02 Q4). */
export const exigerAdmin = (user) => {
    if (user?.role !== "admin") throw new ErreurMetier("Réservé à l'administration", 403);
};

/** 404 d'un document, ou d'une demande (DOC-03) : `quoi` nomme ce qui manque, la réponse ne dit jamais à qui il est. */
export const documentIntrouvable = (quoi = "Document") => new ErreurMetier(`${quoi} introuvable`, 404);

export const enDate = (valeur) => {
    if (!valeur) return null;
    // Une date Sequelize (DATE) s'écrit en ISO ; une DATEONLY arrive déjà sous la forme « 2026-12-06 »
    return valeur instanceof Date ? valeur.toISOString().slice(0, 10) : String(valeur).slice(0, 10);
};

/**
 * Vue du registre : le contenu figé, puis l'état que la base tient à jour. Le motif de révocation
 * et l'archive ne sortent que vers l'administration : le motif peut être sensible et n'apparaît
 * jamais sur la page publique (plan DOC-02, Q4 et Q6).
 */
export const presenterDocument = (document, { admin = false } = {}) => ({
    ...(document.contenu_fige ?? {}),
    id: document.id_document,
    id_modele: document.id_modele,
    statut: document.statut,
    delivre_le: document.contenu_fige?.delivre_le ?? enDate(document.delivre_le),
    expire_le: enDate(document.expire_le),
    revoque_le: enDate(document.revoque_le),
    cree_le: document.createdAt,
    ...(admin
        ? {
              motif_revocation: document.motif_revocation ?? null,
              cle_archive: document.cle_archive ?? null,
              empreinte_archive: document.empreinte_archive ?? null,
          }
        : {}),
});
