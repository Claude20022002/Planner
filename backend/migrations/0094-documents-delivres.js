/**
 * Documents délivrés et leurs modèles (DOC-01, docs/conception/documents/doc-01-certificats.md, § 4.3).
 * Deux tables neuves, aucune table existante n'est modifiée :
 *  - ModelesDocuments : le texte qu'une école délivre (titre, corps avec {{variables}}, validité) ;
 *  - DocumentsDelivres : le registre. Le contenu y est figé à la délivrance (identité, texte, code),
 *    avec son sceau HMAC ; la vérification publique ne lit que ce registre.
 *
 * Le statut et le type sont des chaînes contrôlées par les règles partagées (shared/documents.js),
 * comme DocumentsBibliotheque (BIB-05) : DOC-02 ajoute `revoque` et le type `diplome` sans altérer
 * un ENUM. Trois modèles de départ, fictifs et désactivables, sont posés ici : une installation
 * neuve peut délivrer sans qu'on ait écrit de modèle.
 *
 * Retour arrière : les deux tables sont retirées, dans l'ordre inverse de leurs liens.
 */

const MODELE_CERTIFICAT = `L'établissement {{ecole}} atteste que {{prenom}} {{nom}}, numéro {{numero_etudiant}}, est inscrit au niveau {{niveau}} pour l'année {{annee}}.

Le présent certificat est délivré à la demande de l'intéressé pour servir et valoir ce que de droit.`;

const MODELE_ASSIDUITÉ = `L'établissement {{ecole}} atteste que {{prenom}} {{nom}}, numéro {{numero_etudiant}}, inscrit au niveau {{niveau}}, a suivi avec assiduité l'enseignement de l'année {{annee}}.

Attestation délivrée le {{date_delivrance}}.`;

const MODELE_RELEVE = `Relevé de l'année {{annee}} — {{prenom}} {{nom}}, numéro {{numero_etudiant}}, niveau {{niveau}}, établissement {{ecole}}.

Ce relevé ne porte pas le détail des notes ; il atteste la période couverte et l'inscription.`;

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

    await queryInterface.bulkInsert("ModelesDocuments", [
        { code_type: "certificat_scolarite", titre: "Certificat de scolarité", corps_modele: MODELE_CERTIFICAT, demandable: false, validite_jours: null, actif: true, createdAt: new Date(), updatedAt: new Date() },
        { code_type: "attestation", titre: "Attestation d'assiduité", corps_modele: MODELE_ASSIDUITÉ, demandable: false, validite_jours: null, actif: true, createdAt: new Date(), updatedAt: new Date() },
        { code_type: "releve", titre: "Relevé d'inscription", corps_modele: MODELE_RELEVE, demandable: false, validite_jours: null, actif: true, createdAt: new Date(), updatedAt: new Date() },
    ]);
};

/** Retire les deux tables, dans l'ordre inverse de leurs liens. */
export const down = async ({ queryInterface }) => {
    await queryInterface.dropTable("DocumentsDelivres");
    await queryInterface.dropTable("ModelesDocuments");
};
