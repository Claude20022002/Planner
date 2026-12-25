// VSC-15 : projets de filière et dépendances privées dans la base de chaque école.
import { DataTypes, Op, QueryTypes } from "sequelize";

const PROJETS = "ProjetsFiliere";
const JALONS = "JalonsProjetFiliere";
const CIBLES = "CiblesProjetFiliere";
const FICHIERS = "FichiersProjetFiliere";
const cle = { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true };
const entierRequis = { type: DataTypes.INTEGER, allowNull: false };
const reference = (model, key, options = {}) => ({
    ...entierRequis, references: { model, key }, onDelete: "RESTRICT", ...options,
});
const projet = (options) => reference(PROJETS, "id_projet", { onDelete: "CASCADE", ...options });
const dates = {
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
};

const tables = [
    [PROJETS, {
        id_projet: cle,
        // La table des filières garde son nom historique, au singulier.
        id_filiere: reference("Filiere", "id_filiere"),
        id_annee: reference("AnneesUniversitaires", "id_annee"),
        // MySQL interdit une action référentielle explicite sur la colonne du CHECK.
        id_cours: reference("Cours", "id_cours", { allowNull: true, onDelete: undefined }),
        nom_projet_annuel: DataTypes.STRING,
        id_encadrant_principal: reference("Enseignants", "id_user", { allowNull: true }),
        titre: { type: DataTypes.STRING, allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: false },
        etat: { type: DataTypes.ENUM("brouillon", "publie"), allowNull: false, defaultValue: "brouillon" },
        garder: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        ...dates,
    }],
    [JALONS, {
        id_jalon: cle, id_projet: projet(),
        titre: { type: DataTypes.STRING, allowNull: false },
        description: DataTypes.TEXT,
        date_jalon: { type: DataTypes.DATEONLY, allowNull: false },
    }],
    [CIBLES, { id_projet: projet({ primaryKey: true }), id_groupe: reference("Groupes", "id_groupe", { primaryKey: true }) }],
    [FICHIERS, {
        id_projet: projet({ primaryKey: true }),
        rang: { type: DataTypes.TINYINT.UNSIGNED, primaryKey: true, allowNull: false },
        nom: { type: DataTypes.STRING(200), allowNull: false },
        type_mime: { type: DataTypes.STRING(100), allowNull: false },
        taille: entierRequis,
        empreinte: { type: DataTypes.CHAR(64), allowNull: false },
        contenu: { type: DataTypes.BLOB("medium"), allowNull: false },
        ...dates,
    }],
];

const index = [
    [PROJETS, "projets_filiere_annee_etat", ["id_filiere", "id_annee", "etat"]],
    [JALONS, "jalons_projet_date", ["id_projet", "date_jalon", "id_jalon"]],
    [CIBLES, "cibles_groupe_projet", ["id_groupe", "id_projet"]],
];

const contraintes = [
    [PROJETS, "projets_rattachement_unique", ["id_cours", "nom_projet_annuel"], {
        [Op.or]: [
            { id_cours: { [Op.ne]: null }, nom_projet_annuel: null },
            { id_cours: null, nom_projet_annuel: { [Op.ne]: null } },
        ],
    }],
    [FICHIERS, "fichiers_projet_rang", ["rang"], { rang: { [Op.between]: [1, 5] } }],
];

export const up = async ({ queryInterface, sequelize = queryInterface.sequelize }) => {
    for (const [table, colonnes] of tables) {
        if (!(await queryInterface.tableExists(table))) await queryInterface.createTable(table, colonnes);
    }
    for (const [table, name, champs] of index) {
        if (!(await queryInterface.showIndex(table)).some((i) => i.name === name)) await queryInterface.addIndex(table, champs, { name });
    }
    for (const [table, name, fields, where] of contraintes) {
        const presentes = await sequelize.query(
            "SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = ? AND CONSTRAINT_NAME = ?",
            { replacements: [table, name], type: QueryTypes.SELECT },
        );
        if (!presentes.length) await queryInterface.addConstraint(table, { name, fields, type: "check", where });
    }
};

export const down = async ({ queryInterface, sequelize = queryInterface.sequelize }) => {
    if (await queryInterface.tableExists(PROJETS)) {
        const [{ present }] = await sequelize.query("SELECT EXISTS (SELECT 1 FROM ProjetsFiliere) AS present", { type: QueryTypes.SELECT });
        if (Number(present)) throw new Error("0117 : retour arrière refusé, des projets de filière sont encore présents.");
    }
    for (const [table] of [...tables].reverse()) {
        if (await queryInterface.tableExists(table)) await queryInterface.dropTable(table);
    }
};
