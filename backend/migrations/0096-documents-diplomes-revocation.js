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
 * `diplome` n'altèrent aucun ENUM. Un modèle de diplôme neutre est posé, fictif et désactivable ;
 * il ne porte aucun libellé d'État, de ministère ni d'accréditation (plan, Q10 et Q16).
 *
 * Retour arrière : colonnes retirées, modèle de départ effacé ; les documents déjà délivrés gardent
 * leur contenu figé, seule la révocation et l'archive disparaissent.
 */

const MODELE_DIPLOME = `L'établissement {{ecole}} certifie que {{prenom}} {{nom}}, numéro {{numero_etudiant}}, a accompli le parcours « {{titre}} » au titre de l'année {{annee}}.

Le présent diplôme est délivré le {{date_delivrance}}. Son authenticité se vérifie par le code imprimé ci-dessous.`;

const TITRE_DIPLOME = "Diplôme de fin de cycle";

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

    await queryInterface.bulkInsert("ModelesDocuments", [
        {
            code_type: "diplome",
            titre: TITRE_DIPLOME,
            corps_modele: MODELE_DIPLOME,
            demandable: false,
            // Pas d'expiration métier pour un diplôme (plan, Q7)
            validite_jours: null,
            actif: true,
            champs_publics: JSON.stringify(champsImprimes({ corps: MODELE_DIPLOME })),
            createdAt: new Date(),
            updatedAt: new Date(),
        },
    ]);
};

export const down = async ({ queryInterface }) => {
    await queryInterface.bulkDelete("ModelesDocuments", { code_type: "diplome", titre: TITRE_DIPLOME });
    for (const [nom] of [...COLONNES].reverse()) {
        await queryInterface.removeColumn("DocumentsDelivres", nom);
    }
    await queryInterface.removeColumn("ModelesDocuments", "champs_publics");
};
