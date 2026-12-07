/**
 * Annuaire des anciens élèves (STA-04, docs/conception/stages/sta-04-anciens-eleves.md, § 4.1).
 * Une seule table neuve, aucune table existante n'est modifiée :
 *  - AnciensEleves : la fiche qu'une personne assume, avec la date de son consentement posée par
 *    le serveur, son année de sortie et ce qu'elle veut bien dire de sa situation.
 *
 * Aucune colonne de contact : l'annuaire ne doit jamais devenir un fichier de prospection. Le
 * retrait pose `retire_le` et la ligne reste, pour l'audit.
 * Retour arrière : la table est retirée, sans dépendance extérieure.
 */
export const up = async ({ queryInterface }) => {
    const { DataTypes } = await import("sequelize");
    const lien = (model, key, onDelete) => ({ references: { model, key }, onDelete, onUpdate: "CASCADE" });
    const dates = { createdAt: { type: DataTypes.DATE, allowNull: false }, updatedAt: { type: DataTypes.DATE, allowNull: false } };

    await queryInterface.createTable("AnciensEleves", {
        // Un ancien est un compte : la fiche disparaît avec lui
        id_user: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false, ...lien("Users", "id_user", "CASCADE") },
        promotion: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false },
        id_filiere: { type: DataTypes.INTEGER, allowNull: true, ...lien("Filiere", "id_filiere", "SET NULL") },
        // Texte libre : aucun libellé d'État, de ministère ni de pays en dur (EP-5)
        niveau_atteint: { type: DataTypes.STRING(50), allowNull: true },
        situation: { type: DataTypes.ENUM("poursuite_etudes", "en_poste", "en_recherche", "autre"), allowNull: false },
        entreprise: { type: DataTypes.STRING(150), allowNull: true },
        ville: { type: DataTypes.STRING(100), allowNull: true },
        secteur: { type: DataTypes.STRING(100), allowNull: true },
        presentation: { type: DataTypes.TEXT, allowNull: true },
        // Adresse web complète seulement, et telle que la personne l'a fournie
        lien_externe: { type: DataTypes.STRING(500), allowNull: true },
        nom_complet: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        // Posé par le serveur ; une fiche sans consentement ne peut pas exister
        consentement_le: { type: DataTypes.DATE, allowNull: false },
        retire_le: { type: DataTypes.DATE, allowNull: true },
        ...dates,
    });
    // L'annuaire ne lit que les fiches vivantes, filtrées par promotion ou par filière
    await queryInterface.addIndex("AnciensEleves", ["retire_le"], { name: "ancien_eleve_retrait" });
    await queryInterface.addIndex("AnciensEleves", ["promotion"], { name: "ancien_eleve_promotion" });
    await queryInterface.addIndex("AnciensEleves", ["id_filiere"], { name: "ancien_eleve_filiere" });
};

/** Retire la table : aucune autre table n'est touchée. */
export const down = async ({ queryInterface }) => {
    await queryInterface.dropTable("AnciensEleves");
};
