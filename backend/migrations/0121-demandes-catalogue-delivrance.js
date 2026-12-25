// DOC-03, avenant 1 : catalogue, PDF privé, guichet et confirmation des frais.
import { DataTypes, QueryTypes } from "sequelize";

const DEMANDES = "DemandesDocuments";
const ETAPES = "EtapesDemandesDocuments";
const REGLAGES = "ReglagesCatalogueDemandesDocuments";
const FICHIERS = "FichiersDemandesDocuments";

const lien = (model, key, onDelete) => ({ references: { model, key }, onDelete, onUpdate: "CASCADE" });
const colonnesDemandes = {
    code_catalogue: { type: DataTypes.STRING(30), allowNull: true },
    libelle_libre: { type: DataTypes.STRING(200), allowNull: true },
    mode_delivrance: { type: DataTypes.STRING(12), allowNull: true },
    pret_guichet_le: { type: DataTypes.DATE, allowNull: true },
};
const colonnesEtapes = {
    frais_confirmes_par: { type: DataTypes.INTEGER, allowNull: true, ...lien("Users", "id_user", "SET NULL") },
    frais_confirmes_le: { type: DataTypes.DATE, allowNull: true },
};

async function ajouter(queryInterface, table, colonnes) {
    const existantes = await queryInterface.describeTable(table);
    for (const [nom, definition] of Object.entries(colonnes)) {
        if (!existantes[nom]) await queryInterface.addColumn(table, nom, definition);
    }
}

export async function up({ queryInterface }) {
    const demandes = await queryInterface.describeTable(DEMANDES);
    if (!demandes.id_modele.allowNull) {
        await queryInterface.changeColumn(DEMANDES, "id_modele", { type: DataTypes.INTEGER, allowNull: true });
    }
    await ajouter(queryInterface, DEMANDES, colonnesDemandes);
    await ajouter(queryInterface, ETAPES, colonnesEtapes);

    if (!(await queryInterface.tableExists(REGLAGES))) {
        await queryInterface.createTable(REGLAGES, {
            code_catalogue: { type: DataTypes.STRING(30), allowNull: false, primaryKey: true },
            exige_reglement_frais: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        });
    }
    if (!(await queryInterface.tableExists(FICHIERS))) {
        await queryInterface.createTable(FICHIERS, {
            id_demande: { type: DataTypes.INTEGER, primaryKey: true, ...lien(DEMANDES, "id_demande", "CASCADE") },
            nom: { type: DataTypes.STRING(200), allowNull: false },
            type_mime: { type: DataTypes.STRING(100), allowNull: false },
            taille: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
            empreinte: { type: DataTypes.CHAR(64), allowNull: false },
            contenu: { type: DataTypes.BLOB("long"), allowNull: false },
            depose_par: { type: DataTypes.INTEGER, allowNull: true, ...lien("Users", "id_user", "SET NULL") },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
        });
    }
}

async function refuserPerte(queryInterface, table, conditions) {
    if (!(await queryInterface.tableExists(table))) return;
    const colonnes = await queryInterface.describeTable(table);
    const filtres = Object.entries(conditions)
        .filter(([colonne]) => colonnes[colonne])
        .map(([colonne, condition]) => `\`${colonne}\` ${condition}`);
    if (!filtres.length) return;
    const lignes = await queryInterface.sequelize.query(
        `SELECT 1 FROM \`${table}\` WHERE ${filtres.join(" OR ")} LIMIT 1`, { type: QueryTypes.SELECT }
    );
    if (lignes.length) throw new Error(`0121 : retour arrière refusé, données à conserver dans ${table}.`);
}

async function retirer(queryInterface, table, colonnes) {
    const existantes = await queryInterface.describeTable(table);
    for (const nom of Object.keys(colonnes)) {
        if (existantes[nom]) await queryInterface.removeColumn(table, nom);
    }
}

export async function down({ queryInterface }) {
    await refuserPerte(queryInterface, FICHIERS, { id_demande: "IS NOT NULL" });
    await refuserPerte(queryInterface, REGLAGES, { exige_reglement_frais: "= TRUE" });
    await refuserPerte(queryInterface, DEMANDES, {
        id_modele: "IS NULL", code_catalogue: "IS NOT NULL", libelle_libre: "IS NOT NULL",
        mode_delivrance: "IS NOT NULL", pret_guichet_le: "IS NOT NULL", motif_code: "= 'frais'",
    });
    await refuserPerte(queryInterface, ETAPES, {
        frais_confirmes_par: "IS NOT NULL", frais_confirmes_le: "IS NOT NULL", motif_code: "= 'frais'",
    });

    if (await queryInterface.tableExists(FICHIERS)) await queryInterface.dropTable(FICHIERS);
    if (await queryInterface.tableExists(REGLAGES)) await queryInterface.dropTable(REGLAGES);
    await retirer(queryInterface, ETAPES, colonnesEtapes);
    await retirer(queryInterface, DEMANDES, colonnesDemandes);
    await queryInterface.changeColumn(DEMANDES, "id_modele", { type: DataTypes.INTEGER, allowNull: false });
}
