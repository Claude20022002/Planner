// Ajoute le profil, les dates et la référence des demandes du personnel.
import { DataTypes, QueryTypes } from "sequelize";

const DEMANDES = "DemandesDocuments";
const MODELES = "ModelesDocuments";
const INDEX_REFERENCE = "demande_document_reference_creation";
const INDEX_MODELE = "modele_document_catalogue_enseignant";
const COLONNES = {
    profil_demandeur: { type: DataTypes.STRING(12), allowNull: false, defaultValue: "etudiant" },
    periode_debut: { type: DataTypes.DATEONLY, allowNull: true },
    periode_fin: { type: DataTypes.DATEONLY, allowNull: true },
    reference_creation: { type: DataTypes.CHAR(36), allowNull: true },
};

async function poserIndex(interfaceSql, table, nom, champs) {
    if (!(await interfaceSql.showIndex(table)).some((index) => index.name === nom)) {
        await interfaceSql.addIndex(table, champs, { name: nom, unique: true });
    }
}

/** Étend les tables DOC et conserve les lignes étudiantes existantes. */
export async function up({ queryInterface }) {
    const demandes = await queryInterface.describeTable(DEMANDES);
    for (const [nom, colonne] of Object.entries(COLONNES)) {
        if (!demandes[nom]) await queryInterface.addColumn(DEMANDES, nom, colonne);
    }
    const modeles = await queryInterface.describeTable(MODELES);
    if (!modeles.code_catalogue_enseignant) {
        await queryInterface.addColumn(MODELES, "code_catalogue_enseignant", { type: DataTypes.STRING(30), allowNull: true });
    }
    await poserIndex(queryInterface, DEMANDES, INDEX_REFERENCE, ["id_user", "profil_demandeur", "reference_creation"]);
    await poserIndex(queryInterface, MODELES, INDEX_MODELE, ["code_catalogue_enseignant"]);
}

/** Refuse la descente tant qu'il existe des demandes ou des attestations 7a. */
export async function down({ queryInterface, sequelize }) {
    const demandes = await queryInterface.describeTable(DEMANDES);
    const [utilisation] = await sequelize.query(
        `SELECT EXISTS (
            SELECT 1 FROM DocumentsDelivres
            WHERE JSON_UNQUOTE(JSON_EXTRACT(contenu_fige, '$.type')) = 'attestation_travail'
        ) AS documents${demandes.profil_demandeur
            ? ", EXISTS (SELECT 1 FROM DemandesDocuments WHERE profil_demandeur = 'enseignant') AS demandes"
            : ""}`,
        { type: QueryTypes.SELECT },
    );
    if (utilisation.documents || utilisation.demandes) throw new Error("La base contient des données MOB-23 7a.");
    const modeles = await queryInterface.describeTable(MODELES);
    if (modeles.code_catalogue_enseignant) {
        await sequelize.query("DELETE FROM ModelesDocuments WHERE code_catalogue_enseignant IS NOT NULL");
        await queryInterface.removeColumn(MODELES, "code_catalogue_enseignant");
    }
    if ((await queryInterface.showIndex(DEMANDES)).some((index) => index.name === INDEX_REFERENCE)) {
        await queryInterface.removeIndex(DEMANDES, INDEX_REFERENCE);
    }
    for (const nom of Object.keys(COLONNES).reverse()) {
        if (demandes[nom]) await queryInterface.removeColumn(DEMANDES, nom);
    }
}
