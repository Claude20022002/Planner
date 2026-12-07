import { champsImprimes } from "../../shared/documents.js";

/**
 * Diplômes, révocation et archive (DOC-02, docs/conception/documents/doc-02-diplomes.md, § 4.3, Q15).
 * Rien n'est retiré du schéma DOC-01 ; seules des colonnes et un modèle arrivent :
 *  - ModelesDocuments.champs_publics : la liste blanche de la page publique (Q6). Les modèles déjà
 *    écrits reçoivent les clés que leur papier imprime déjà — rien de neuf ne se publie ;
 *  - DocumentsDelivres.revoque_le, revoque_par, motif_revocation : la révocation (Q4), hors du sceau
 *    (Q18), le motif restant interne à l'école ;
 *  - DocumentsDelivres.cle_archive, empreinte_archive : l'archive HTML du papier dans MinIO (Q8),
 *    vides tant qu'aucun dépôt n'a réussi (« archiver à nouveau »).
 *
 * Le statut et le type restent des chaînes contrôlées par shared/documents.js : `revoque` et
 * `diplome` n'altèrent aucun ENUM. Le modèle de diplôme neutre (fictif, désactivable, sans libellé
 * d'État ni d'accréditation — plan Q10 et Q16) fait partie du jeu de départ créé à la première
 * lecture de l'administration : cette migration ne sème aucune ligne
 * (services/documents/modelesDeDepart.js, plan DOC-01 § 6).
 *
 * Retour arrière : colonnes retirées ; les documents déjà délivrés gardent leur contenu figé, seule
 * la révocation et l'archive disparaissent.
 */

const COLONNES = [
    ["revoque_le", "DATE", {}],
    ["revoque_par", "INTEGER", {}],
    ["motif_revocation", "STRING", { length: 500 }],
    ["cle_archive", "STRING", { length: 255 }],
    ["empreinte_archive", "STRING", { length: 80 }],
];

export const up = async ({ queryInterface }) => {
    const { DataTypes } = await import("sequelize");

    await queryInterface.addColumn("ModelesDocuments", "champs_publics", { type: DataTypes.JSON, allowNull: true });

    for (const [nom, type, options] of COLONNES) {
        await queryInterface.addColumn("DocumentsDelivres", nom, { type: DataTypes[type], allowNull: true, ...options });
    }

    // Les modèles existants autorisent exactement ce que leur papier montre déjà
    const [modeles] = await queryInterface.sequelize.query("SELECT id_modele, corps_modele FROM `ModelesDocuments`");
    for (const modele of modeles) {
        await queryInterface.sequelize.query("UPDATE `ModelesDocuments` SET champs_publics = ? WHERE id_modele = ?", {
            replacements: [JSON.stringify(champsImprimes({ corps: modele.corps_modele })), modele.id_modele],
        });
    }
};

export const down = async ({ queryInterface }) => {
    for (const [nom] of [...COLONNES].reverse()) {
        await queryInterface.removeColumn("DocumentsDelivres", nom);
    }
    await queryInterface.removeColumn("ModelesDocuments", "champs_publics");
};
