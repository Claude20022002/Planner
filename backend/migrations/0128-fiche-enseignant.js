// Rôle : créer la fiche de contact facultative, une par compte.
export const up = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    await sequelize.query(`CREATE TABLE IF NOT EXISTS FicheEnseignant (
        id_user INT NOT NULL PRIMARY KEY,
        email_contact VARCHAR(254) NULL,
        lien_linkedin VARCHAR(300) NULL,
        lien_site VARCHAR(300) NULL,
        presentation VARCHAR(600) NULL,
        bureau VARCHAR(120) NULL,
        horaires_reception VARCHAR(200) NULL,
        photo_visible BOOLEAN NOT NULL DEFAULT FALSE,
        cv_cle VARCHAR(500) NULL,
        cv_depose_le DATETIME NULL,
        createdAt DATETIME NOT NULL,
        updatedAt DATETIME NOT NULL,
        FOREIGN KEY (id_user) REFERENCES Users (id_user) ON DELETE CASCADE
    ) ENGINE=InnoDB`);
};

export const down = async ({ queryInterface: qi }) => {
    if (await qi.tableExists("FicheEnseignant")) await qi.dropTable("FicheEnseignant");
};
