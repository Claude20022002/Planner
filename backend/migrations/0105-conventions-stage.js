/**
 * Conventions de stage et tuteur d'entreprise (STA-02, lot 1,
 * docs/conception/stages/sta-02-conventions.md, § 4). Deux tables neuves, aucune table existante
 * n'est modifiée :
 *  - TuteursStage : le tuteur d'entreprise, une ligne par convention, avec des coordonnées
 *    facultatives qui ne sortent jamais d'ici ;
 *  - ConventionsStage : le contrat tripartite (école, entreprise, apprenant), ses dates, ses
 *    missions et son état. Une convention signée ne se modifie plus ; le service le garantit et la
 *    table garde la date de signature posée par le serveur.
 *
 * Retour arrière : les deux tables sont retirées, dans l'ordre inverse de leurs liens.
 */
export const up = async ({ queryInterface }) => {
    const { DataTypes } = await import("sequelize");
    const lien = (model, key, onDelete) => ({ references: { model, key }, onDelete, onUpdate: "CASCADE" });
    const dates = { createdAt: { type: DataTypes.DATE, allowNull: false }, updatedAt: { type: DataTypes.DATE, allowNull: false } };

    await queryInterface.createTable("TuteursStage", {
        id_tuteur: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        nom: { type: DataTypes.STRING(100), allowNull: false },
        fonction: { type: DataTypes.STRING(100), allowNull: true },
        // Coordonnées facultatives, lues seulement par la convention
        email: { type: DataTypes.STRING(190), allowNull: true },
        telephone: { type: DataTypes.STRING(30), allowNull: true },
        ...dates,
    });

    await queryInterface.createTable("ConventionsStage", {
        id_convention: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        // L'apprenant : la convention disparaît avec son compte, comme la fiche d'un ancien
        id_user_etudiant: { type: DataTypes.INTEGER, allowNull: false, ...lien("Users", "id_user", "CASCADE") },
        // Filière figée à la création : un stage garde la filière de son époque
        id_filiere: { type: DataTypes.INTEGER, allowNull: true, ...lien("Filiere", "id_filiere", "SET NULL") },
        // Rapprochement facultatif avec une offre publiée : la convention tient sans elle
        id_offre_stage: { type: DataTypes.INTEGER, allowNull: true, ...lien("OffresStage", "id_offre_stage", "SET NULL") },
        id_tuteur: { type: DataTypes.INTEGER, allowNull: false, ...lien("TuteursStage", "id_tuteur", "CASCADE") },
        entreprise: { type: DataTypes.STRING(150), allowNull: false },
        ville: { type: DataTypes.STRING(100), allowNull: false },
        poste: { type: DataTypes.STRING(150), allowNull: false },
        missions: { type: DataTypes.TEXT, allowNull: false },
        date_debut: { type: DataTypes.DATEONLY, allowNull: false },
        date_fin: { type: DataTypes.DATEONLY, allowNull: false },
        statut: { type: DataTypes.ENUM("brouillon", "deposee", "signee", "refusee"), allowNull: false, defaultValue: "brouillon" },
        // Renseigné au refus seulement ; effacé quand la convention repart en brouillon
        motif_refus: { type: DataTypes.STRING(300), allowNull: true },
        deposee_le: { type: DataTypes.DATE, allowNull: true },
        signee_le: { type: DataTypes.DATE, allowNull: true },
        refusee_le: { type: DataTypes.DATE, allowNull: true },
        ...dates,
    });
    // La liste d'un étudiant, la revue de l'administration, le filtre d'un responsable de filière
    await queryInterface.addIndex("ConventionsStage", ["id_user_etudiant"], { name: "convention_etudiant" });
    await queryInterface.addIndex("ConventionsStage", ["statut"], { name: "convention_statut" });
    await queryInterface.addIndex("ConventionsStage", ["id_filiere"], { name: "convention_filiere" });
};

/** Retire les deux tables, dans l'ordre inverse de leurs liens. */
export const down = async ({ queryInterface }) => {
    await queryInterface.dropTable("ConventionsStage");
    await queryInterface.dropTable("TuteursStage");
};
