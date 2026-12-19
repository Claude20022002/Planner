// VSC-15b : réglages facultatifs, équipes et rendus privés, après la migration 0117.
import { DataTypes, QueryTypes } from "sequelize";

const colonnes = [
    ["ProjetsFiliere", "mode_livrable", DataTypes.ENUM("individuel", "groupe")],
    ["ProjetsFiliere", "taille_equipe", DataTypes.INTEGER.UNSIGNED],
    ["ProjetsFiliere", "date_limite_equipes", DataTypes.DATEONLY],
    ["JalonsProjetFiliere", "type_livrable", DataTypes.ENUM("fichier", "presentation", "lien")],
];
const indexJalon = "jalon_identite_projet";
const tables = [
    ["EquipesProjetFiliere", `
        id_equipe INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        id_projet INT NOT NULL,
        id_responsable INT NOT NULL,
        createdAt DATETIME NOT NULL, updatedAt DATETIME NOT NULL,
        UNIQUE KEY equipe_identite_projet (id_projet, id_equipe),
        FOREIGN KEY (id_projet) REFERENCES ProjetsFiliere (id_projet) ON DELETE CASCADE,
        FOREIGN KEY (id_responsable) REFERENCES Etudiants (id_user)`],
    ["MembresEquipeProjetFiliere", `
        id_projet INT NOT NULL, id_equipe INT NOT NULL, id_etudiant INT NOT NULL,
        PRIMARY KEY (id_projet, id_etudiant),
        FOREIGN KEY (id_projet, id_equipe) REFERENCES EquipesProjetFiliere (id_projet, id_equipe) ON DELETE CASCADE,
        FOREIGN KEY (id_etudiant) REFERENCES Etudiants (id_user)`],
    ["RendusProjetFiliere", `
        id_rendu INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        id_projet INT NOT NULL, id_jalon INT NOT NULL,
        id_etudiant INT NULL, id_equipe INT NULL,
        canal ENUM('numerique', 'papier') NOT NULL,
        id_deposant INT NOT NULL, id_encadrant INT NULL,
        confirme_le DATETIME(3) NOT NULL, remis_le DATE NULL, retard BOOLEAN NOT NULL,
        version CHAR(36) NOT NULL, lien VARCHAR(2048) NULL,
        UNIQUE KEY rendu_etudiant (id_jalon, id_etudiant),
        UNIQUE KEY rendu_equipe (id_jalon, id_equipe),
        CONSTRAINT rendu_proprietaire CHECK ((id_etudiant IS NULL) <> (id_equipe IS NULL)),
        FOREIGN KEY (id_projet, id_jalon) REFERENCES JalonsProjetFiliere (id_projet, id_jalon) ON DELETE CASCADE,
        FOREIGN KEY (id_projet, id_equipe) REFERENCES EquipesProjetFiliere (id_projet, id_equipe),
        FOREIGN KEY (id_etudiant) REFERENCES Etudiants (id_user),
        FOREIGN KEY (id_deposant) REFERENCES Etudiants (id_user),
        FOREIGN KEY (id_encadrant) REFERENCES Enseignants (id_user)`],
    ["FichiersRenduProjetFiliere", `
        id_rendu INT NOT NULL PRIMARY KEY,
        nom VARCHAR(200) NOT NULL, type_mime VARCHAR(100) NOT NULL,
        taille INT UNSIGNED NOT NULL, empreinte CHAR(64) NOT NULL, contenu LONGBLOB NOT NULL,
        FOREIGN KEY (id_rendu) REFERENCES RendusProjetFiliere (id_rendu) ON DELETE CASCADE`],
];

const aIndexJalon = async (qi) => (await qi.showIndex("JalonsProjetFiliere")).some(({ name }) => name === indexJalon);

export const up = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    for (const [table, colonne, type] of colonnes) {
        if (!(await qi.describeTable(table))[colonne]) await qi.addColumn(table, colonne, { type, allowNull: true });
    }
    if (!(await aIndexJalon(qi))) {
        await qi.addIndex("JalonsProjetFiliere", ["id_projet", "id_jalon"], { name: indexJalon, unique: true });
    }
    // MySQL applique chaque CREATE TABLE atomiquement, clés comprises. Une relance reprend à la table suivante.
    for (const [table, definition] of tables) {
        await sequelize.query(`CREATE TABLE IF NOT EXISTS \`${table}\` (${definition}) ENGINE=InnoDB`);
    }
};

export const down = async ({ queryInterface: qi, sequelize = qi.sequelize }) => {
    const verifierVide = async (table, condition = "") => {
        const [{ present }] = await sequelize.query(
            `SELECT EXISTS (SELECT 1 FROM \`${table}\` ${condition}) AS present`, { type: QueryTypes.SELECT },
        );
        if (Number(present)) throw new Error("0118 : retour arrière refusé, des données de livrables sont encore présentes.");
    };
    for (const [table] of tables) {
        if (await qi.tableExists(table)) await verifierVide(table);
    }
    for (const [table, colonne] of colonnes) {
        if (await qi.tableExists(table) && (await qi.describeTable(table))[colonne]) {
            await verifierVide(table, `WHERE \`${colonne}\` IS NOT NULL`);
        }
    }
    for (const [table] of [...tables].reverse()) {
        if (await qi.tableExists(table)) await qi.dropTable(table);
    }
    if (await qi.tableExists("JalonsProjetFiliere") && await aIndexJalon(qi)) await qi.removeIndex("JalonsProjetFiliere", indexJalon);
    for (const [table, colonne] of [...colonnes].reverse()) {
        if (await qi.tableExists(table) && (await qi.describeTable(table))[colonne]) await qi.removeColumn(table, colonne);
    }
};
