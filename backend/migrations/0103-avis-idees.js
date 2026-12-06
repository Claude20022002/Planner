/**
 * Avis de stage et idées de projet (STA-03, docs/conception/stages/sta-03-avis-idees.md, § 6.1).
 * Trois tables neuves, aucune table existante n'est modifiée :
 *  - AvisStage : un avis d'étudiant sur un stage, sa note de 1 à 5, son consentement daté par le
 *    serveur et, facultativement, la clé de sa photo dans MinIO (domaine « stages ») ;
 *  - DemandeIdeeProjet : la trace d'une demande d'idées à l'IA (EP-13) et le compteur du quota ;
 *  - IdeeProjet : une idée proposée par un étudiant ou par l'IA, retirable mais jamais effacée.
 * Retour arrière : les trois tables sont retirées, sans dépendance extérieure.
 */
export const up = async ({ queryInterface }) => {
    const { DataTypes } = await import("sequelize");
    const lien = (model, key, onDelete) => ({ references: { model, key }, onDelete, onUpdate: "CASCADE" });
    const dates = { createdAt: { type: DataTypes.DATE, allowNull: false }, updatedAt: { type: DataTypes.DATE, allowNull: false } };

    await queryInterface.createTable("AvisStage", {
        id_avis_stage: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user_auteur: { type: DataTypes.INTEGER, allowNull: false, ...lien("Users", "id_user", "CASCADE") },
        entreprise: { type: DataTypes.STRING(150), allowNull: false },
        ville: { type: DataTypes.STRING(100), allowNull: true },
        poste: { type: DataTypes.STRING(150), allowNull: true },
        description: { type: DataTypes.TEXT, allowNull: false },
        note: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
        remunere: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        annee: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true },
        // Figée au dépôt : la filière de l'époque du stage, jamais recalculée
        id_filiere: { type: DataTypes.INTEGER, allowNull: true, ...lien("Filiere", "id_filiere", "SET NULL") },
        consentement_le: { type: DataTypes.DATE, allowNull: false },
        auteur_nomme: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        cle_photo: { type: DataTypes.STRING(191), allowNull: true },
        photo_type_mime: { type: DataTypes.STRING(100), allowNull: true },
        photo_taille: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
        publie_le: { type: DataTypes.DATE, allowNull: false },
        retire_le: { type: DataTypes.DATE, allowNull: true },
        ...dates,
    });
    await queryInterface.addIndex("AvisStage", ["publie_le"], { name: "avis_stage_publication" });
    await queryInterface.addIndex("AvisStage", ["id_filiere"], { name: "avis_stage_filiere" });
    // Un avis par auteur : le service réutilise la ligne, l'index sert la recherche « le mien »
    await queryInterface.addIndex("AvisStage", ["id_user_auteur"], { name: "avis_stage_auteur" });

    await queryInterface.createTable("DemandeIdeeProjet", {
        id_demande: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user_demandeur: { type: DataTypes.INTEGER, allowNull: false, ...lien("Users", "id_user", "CASCADE") },
        id_filiere: { type: DataTypes.INTEGER, allowNull: true, ...lien("Filiere", "id_filiere", "SET NULL") },
        niveau: { type: DataTypes.STRING(50), allowNull: true },
        centres_interet: { type: DataTypes.STRING(500), allowNull: true },
        demandee_le: { type: DataTypes.DATE, allowNull: false },
        idees_recues: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, defaultValue: 0 },
        // Le modèle réglé, jamais la clé ni l'adresse
        modele: { type: DataTypes.STRING(100), allowNull: true },
        motif_echec: { type: DataTypes.STRING(191), allowNull: true },
        ...dates,
    });
    // Quota : trois générations par demandeur et par jour
    await queryInterface.addIndex("DemandeIdeeProjet", ["id_user_demandeur", "demandee_le"], { name: "demande_idee_quota" });

    await queryInterface.createTable("IdeeProjet", {
        id_idee_projet: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        titre: { type: DataTypes.STRING(150), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: false },
        id_filiere: { type: DataTypes.INTEGER, allowNull: true, ...lien("Filiere", "id_filiere", "SET NULL") },
        niveau: { type: DataTypes.STRING(50), allowNull: true },
        semaines: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true },
        difficulte: { type: DataTypes.ENUM("facile", "moyen", "difficile"), allowNull: true },
        origine: { type: DataTypes.ENUM("etudiant", "ia"), allowNull: false, defaultValue: "etudiant" },
        id_user_auteur: { type: DataTypes.INTEGER, allowNull: true, ...lien("Users", "id_user", "SET NULL") },
        id_demande: { type: DataTypes.INTEGER, allowNull: true, ...lien("DemandeIdeeProjet", "id_demande", "SET NULL") },
        publiee_le: { type: DataTypes.DATE, allowNull: false },
        retire_le: { type: DataTypes.DATE, allowNull: true },
        ...dates,
    });
    await queryInterface.addIndex("IdeeProjet", ["publiee_le"], { name: "idee_projet_publication" });
    await queryInterface.addIndex("IdeeProjet", ["id_filiere"], { name: "idee_projet_filiere" });
    await queryInterface.addIndex("IdeeProjet", ["id_demande"], { name: "idee_projet_demande" });
};

/** Retire les trois tables, dans l'ordre inverse de leurs liens. */
export const down = async ({ queryInterface }) => {
    await queryInterface.dropTable("IdeeProjet");
    await queryInterface.dropTable("DemandeIdeeProjet");
    await queryInterface.dropTable("AvisStage");
};
