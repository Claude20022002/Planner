// STA-05 : remises, octets privés et fil d’échanges d’une convention signée. Migration additive.
import { QueryTypes } from "sequelize";

const tables = [
    ["RemisesStage", `
        id_remise INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        id_convention INT NOT NULL,
        type ENUM('rapport', 'presentation') NOT NULL,
        echeance_le DATE NULL,
        canal ENUM('numerique', 'papier') NULL,
        version INT UNSIGNED NOT NULL DEFAULT 0,
        confirme_le DATETIME(3) NULL,
        remis_le DATE NULL,
        id_deposant INT NULL,
        id_attestant INT NULL,
        nom_fichier VARCHAR(200) NULL,
        type_mime VARCHAR(100) NULL,
        taille_octets INT UNSIGNED NULL,
        empreinte_sha256 CHAR(64) NULL,
        UNIQUE KEY remise_convention_type (id_convention, type),
        FOREIGN KEY (id_convention) REFERENCES ConventionsStage (id_convention) ON DELETE CASCADE,
        FOREIGN KEY (id_deposant) REFERENCES Users (id_user) ON DELETE SET NULL,
        FOREIGN KEY (id_attestant) REFERENCES Users (id_user) ON DELETE SET NULL`],
    ["FichiersRemiseStage", `
        id_remise INT NOT NULL PRIMARY KEY,
        contenu LONGBLOB NOT NULL,
        FOREIGN KEY (id_remise) REFERENCES RemisesStage (id_remise) ON DELETE CASCADE`],
    ["MessagesStage", `
        id_message INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        id_convention INT NOT NULL,
        id_auteur INT NULL,
        role_auteur ENUM('etudiant', 'referent') NOT NULL,
        cle_client VARCHAR(64) NOT NULL,
        texte VARCHAR(2000) NOT NULL,
        envoye_le DATETIME(3) NOT NULL,
        UNIQUE KEY message_repetition (id_convention, id_auteur, cle_client),
        KEY message_pagination (id_convention, id_message),
        FOREIGN KEY (id_convention) REFERENCES ConventionsStage (id_convention) ON DELETE CASCADE,
        FOREIGN KEY (id_auteur) REFERENCES Users (id_user) ON DELETE SET NULL`],
];

export const up = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    for (const [table, definition] of tables) {
        await sequelize.query(`CREATE TABLE IF NOT EXISTS \`${table}\` (${definition}) ENGINE=InnoDB`);
    }
};

export const down = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    for (const [table] of tables) {
        if (!(await qi.tableExists(table))) continue;
        const [{ present }] = await sequelize.query(
            `SELECT EXISTS (SELECT 1 FROM \`${table}\`) AS present`, { type: QueryTypes.SELECT },
        );
        if (Number(present)) throw new Error("0124 : retour arrière refusé, des remises ou des messages de stage sont encore présents.");
    }
    for (const [table] of [...tables].reverse()) {
        if (await qi.tableExists(table)) await qi.dropTable(table);
    }
};
