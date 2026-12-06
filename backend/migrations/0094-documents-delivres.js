/**
 * Documents délivrés et leurs modèles (DOC-01, docs/conception/documents/doc-01-certificats.md, § 4.3).
 * Deux tables neuves, aucune table existante n'est modifiée :
 *  - ModelesDocuments : le texte qu'une école délivre (titre, corps avec {{variables}}, validité) ;
 *  - DocumentsDelivres : le registre. Le contenu y est figé à la délivrance (identité, texte, code),
 *    avec son sceau HMAC ; la vérification publique ne lit que ce registre.
 *
 * Le statut et le type sont des chaînes contrôlées par les règles partagées (shared/documents.js),
 * comme DocumentsBibliotheque (BIB-05) : DOC-02 ajoute `revoque` et le type `diplome` sans altérer
 * un ENUM. Aucune ligne n'est écrite ici : une base neuve reste vide de données, et le jeu de modèles
 * de départ s'installe à la première lecture de l'administration
 * (services/documents/modelesDeDepart.js, plan DOC-01 § 6).
 *
 * Retour arrière : les deux tables sont retirées, dans l'ordre inverse de leurs liens.
 */


export const up = async ({ queryInterface }) => {
    const { DataTypes } = await import("sequelize");
    const lien = (model, key, onDelete) => ({ references: { model, key }, onDelete, onUpdate: "CASCADE" });
    const dates = { createdAt: { type: DataTypes.DATE, allowNull: false }, updatedAt: { type: DataTypes.DATE, allowNull: false } };

    await queryInterface.createTable("ModelesDocuments", {
        id_modele: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        // certificat_scolarite | attestation | releve (diplome : DOC-02)
        code_type: { type: DataTypes.STRING(30), allowNull: false },
        titre: { type: DataTypes.STRING(150), allowNull: false },
        // Texte du document, avec {{nom}}, {{prenom}}, {{annee}}… (shared/documents.js)
        corps_modele: { type: DataTypes.TEXT, allowNull: false },
        // Demande étudiante : non livrée en DOC-01, le drapeau reste posé pour elle
        demandable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        // Durée de validité affichée ; vide : aucune expiration
        validite_jours: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true },
        actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
        ...dates,
    });

    await queryInterface.createTable("DocumentsDelivres", {
        id_document: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        // Le modèle est une trace : il ne se supprime pas s'il a servi
        id_modele: { type: DataTypes.INTEGER, allowNull: false, ...lien("ModelesDocuments", "id_modele", "RESTRICT") },
        // L'étudiant ; son compte peut partir, le document figé reste vérifiable (plan, Q14)
        id_user: { type: DataTypes.INTEGER, allowNull: true, ...lien("Users", "id_user", "SET NULL") },
        // Code opaque de 12 caractères, unique dans la base de l'école (plan, Q6)
        code_verification: { type: DataTypes.CHAR(14), allowNull: false, unique: true },
        // Contenu figé à la délivrance : type, école, personne, titre, texte, dates, code
        contenu_fige: { type: DataTypes.JSON, allowNull: false },
        // Sceau du contenu, hors statut : « version:hex » (services/documents/empreinte.js)
        empreinte: { type: DataTypes.STRING(80), allowNull: false },
        delivre_le: { type: DataTypes.DATE, allowNull: false },
        delivre_par: { type: DataTypes.INTEGER, allowNull: true, ...lien("Users", "id_user", "SET NULL") },
        // delivre | remplace ; revoque arrive avec DOC-02
        statut: { type: DataTypes.STRING(12), allowNull: false, defaultValue: "delivre" },
        // Le document que celui-ci corrige, s'il y en a un
        id_remplace: { type: DataTypes.INTEGER, allowNull: true },
        expire_le: { type: DataTypes.DATEONLY, allowNull: true },
        ...dates,
    });
    // La liste d'une personne, la revue de l'administration, le lien de remplacement
    await queryInterface.addIndex("DocumentsDelivres", ["id_user"], { name: "document_personne" });
    await queryInterface.addIndex("DocumentsDelivres", ["statut"], { name: "document_statut" });
    await queryInterface.addIndex("DocumentsDelivres", ["id_modele"], { name: "document_modele" });
};

/** Retire les deux tables, dans l'ordre inverse de leurs liens. */
export const down = async ({ queryInterface }) => {
    await queryInterface.dropTable("DocumentsDelivres");
    await queryInterface.dropTable("ModelesDocuments");
};
