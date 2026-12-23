/**
 * Présence en entreprise et jalons de stage (STA-02, lot 2 ;
 * docs/conception/stages/sta-02-presence-jalons.md, § 4). Deux tables neuves et trois colonnes
 * ajoutées à `ConventionsStage`, rien d'autre n'est touché :
 *  - PresencesStage : une demi-journée déclarée, matin ou après-midi, avec son auteur et sa source.
 *    L'unicité (convention, date, demi-journée) fait la règle « une seule fois » — le code ne peut pas
 *    la perdre ;
 *  - JalonsStage : démarrage, mi-parcours, bilan — un de chaque par convention ;
 *  - ConventionsStage gagne le référent enseignant, le jeton de suivi du tuteur et sa date de
 *    révocation. Additif : aucune colonne existante ne change de sens.
 *
 * Retour arrière : les trois colonnes d'abord, puis les jalons, puis les présences.
 */
export const up = async ({ queryInterface }) => {
    const { DataTypes } = await import("sequelize");
    const lien = (model, key, onDelete) => ({ references: { model, key }, onDelete, onUpdate: "CASCADE" });
    const dates = { createdAt: { type: DataTypes.DATE, allowNull: false }, updatedAt: { type: DataTypes.DATE, allowNull: false } };

    await queryInterface.createTable("PresencesStage", {
        id_presence_stage: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        // La présence appartient au stage : elle disparaît avec la convention
        id_convention: { type: DataTypes.INTEGER, allowNull: false, ...lien("ConventionsStage", "id_convention", "CASCADE") },
        date: { type: DataTypes.DATEONLY, allowNull: false },
        demi_journee: { type: DataTypes.ENUM("matin", "apres_midi"), allowNull: false },
        statut: { type: DataTypes.ENUM("present", "absent", "justifie"), allowNull: false },
        // Obligatoire pour « justifie », refusé ailleurs par le service
        motif: { type: DataTypes.STRING(200), allowNull: true },
        // Qui a déclaré : le tuteur par son lien, le référent ou l'administration
        source: { type: DataTypes.ENUM("tuteur", "referent", "admin"), allowNull: false, defaultValue: "tuteur" },
        // Le compte quand il y en a un ; nul pour une déclaration du tuteur par lien
        saisi_par: { type: DataTypes.INTEGER, allowNull: true },
        ...dates,
    });
    // La règle du lot : une demi-journée n'existe qu'une fois, et se corrige au lieu de doubler
    await queryInterface.addIndex("PresencesStage", ["id_convention", "date", "demi_journee"], {
        name: "presence_stage_unique",
        unique: true,
    });
    await queryInterface.addIndex("PresencesStage", ["date"], { name: "presence_stage_date" });
    await queryInterface.addIndex("PresencesStage", ["statut"], { name: "presence_stage_statut" });

    await queryInterface.createTable("JalonsStage", {
        id_jalon: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_convention: { type: DataTypes.INTEGER, allowNull: false, ...lien("ConventionsStage", "id_convention", "CASCADE") },
        type: { type: DataTypes.ENUM("demarrage", "mi_parcours", "bilan"), allowNull: false },
        // Prévision facultative : l'école peut valider un jalon qui n'était pas daté
        prevu_le: { type: DataTypes.DATEONLY, allowNull: true },
        // Posé par le serveur au moment de la validation
        fait_le: { type: DataTypes.DATE, allowNull: true },
        commentaire: { type: DataTypes.STRING(500), allowNull: true },
        valide_par: { type: DataTypes.INTEGER, allowNull: true },
        ...dates,
    });
    // Un jalon de chaque type par convention : « le bilan » ne se valide pas deux fois
    await queryInterface.addIndex("JalonsStage", ["id_convention", "type"], { name: "jalon_stage_unique", unique: true });

    // Le référent est posé à la signature par l'administration (décision du 6 décembre 2026).
    // La clé étrangère porte un nom explicite : le retour arrière doit la retirer avant son index,
    // sinon MySQL refuse (`Cannot drop index ... needed in a foreign key constraint`).
    await queryInterface.addColumn("ConventionsStage", "referent_id_user", {
        type: DataTypes.INTEGER,
        allowNull: true,
    });
    await queryInterface.addConstraint("ConventionsStage", {
        fields: ["referent_id_user"],
        type: "foreign key",
        name: "convention_referent_fk",
        references: { table: "Users", field: "id_user" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
    });
    // Jeton de suivi du tuteur : 128 bits en hexadécimal, révocable, une seule convention
    await queryInterface.addColumn("ConventionsStage", "jeton_suivi", { type: DataTypes.CHAR(32), allowNull: true });
    await queryInterface.addColumn("ConventionsStage", "jeton_revoque_le", { type: DataTypes.DATE, allowNull: true });
    await queryInterface.addIndex("ConventionsStage", ["referent_id_user"], { name: "convention_referent" });
    await queryInterface.addIndex("ConventionsStage", ["jeton_suivi"], { name: "convention_jeton_suivi", unique: true });
};

/**
 * Retire les trois colonnes, puis les jalons, puis les présences.
 * Ordre imposé par MySQL : la clé étrangère du référent d'abord, puis son index — un index
 * encore réclamé par une clé étrangère ne peut pas être supprimé.
 */
export const down = async ({ queryInterface }) => {
    await queryInterface.removeConstraint("ConventionsStage", "convention_referent_fk");
    await queryInterface.removeIndex("ConventionsStage", "convention_jeton_suivi");
    await queryInterface.removeIndex("ConventionsStage", "convention_referent");
    await queryInterface.removeColumn("ConventionsStage", "jeton_revoque_le");
    await queryInterface.removeColumn("ConventionsStage", "jeton_suivi");
    await queryInterface.removeColumn("ConventionsStage", "referent_id_user");
    await queryInterface.dropTable("JalonsStage");
    await queryInterface.dropTable("PresencesStage");
};
