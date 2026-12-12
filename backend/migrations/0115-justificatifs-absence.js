/**
 * VSC-03a : justificatifs d'absence (plan docs/conception/vie-scolaire/vsc-03a-justificatifs-absence.md,
 * § 6, validé par le chef le 10 déc. 2026 ; numéro 0115 réservé par le coordinateur). Deux tables
 * neuves, rien d'existant n'est modifié :
 *  - JustificatifsAbsence : un dépôt de l'étudiant (un seul fichier, dans MinIO) et sa décision ;
 *  - JustificatifSeances : les absences que le dépôt couvre, chacune acceptée, refusée ou en attente.
 * Aucune colonne de nom de fichier, de commentaire de l'étudiant ni de catégorie : on ne garde pas
 * ce dont on n'a pas besoin (le fichier peut être un certificat médical).
 * Rejouable : chaque table et chaque index n'est créé que s'il manque.
 *
 * Retour arrière : les rattachements d'abord, puis les dépôts. Les objets MinIO sont hors base :
 * lancer la purge (services/absences/conservation.js) avant, sinon des fichiers restent sans ligne.
 */
import { DataTypes } from "sequelize";

const DEPOTS = "JustificatifsAbsence";
const LIGNES = "JustificatifSeances";

const lien = (model, key, onDelete) => ({ references: { model, key }, onDelete, onUpdate: "CASCADE" });

const indexer = async (queryInterface, table, champs, options) => {
    const existants = await queryInterface.showIndex(table);
    if (!existants.some((i) => i.name === options.name)) await queryInterface.addIndex(table, champs, options);
};

export const up = async ({ queryInterface }) => {
    if (!(await queryInterface.tableExists(DEPOTS))) {
        await queryInterface.createTable(DEPOTS, {
            id_justificatif: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
            // L'étudiant : ses dépôts partent avec son compte
            id_user: { type: DataTypes.INTEGER, allowNull: false, ...lien("Users", "id_user", "CASCADE") },
            // L'étudiant lui-même, ou la scolarité au guichet (lot 3) ; vide si ce compte a disparu
            depose_par: { type: DataTypes.INTEGER, allowNull: true, ...lien("Users", "id_user", "SET NULL") },
            // Clé de l'objet dans MinIO ; vide une fois le fichier effacé (fichier_efface_le dit quand)
            cle_objet: { type: DataTypes.STRING(500), allowNull: true },
            type_mime: { type: DataTypes.STRING(100), allowNull: false },
            taille: { type: DataTypes.INTEGER, allowNull: false },
            empreinte: { type: DataTypes.CHAR(64), allowNull: false },
            // en_attente | traite (le retrait d'un dépôt le supprime)
            statut: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "en_attente" },
            // Écrit par la scolarité, lu par l'étudiant seul ; nul si tout est accepté
            motif_refus: { type: DataTypes.STRING(300), allowNull: true },
            decide_par: { type: DataTypes.INTEGER, allowNull: true, ...lien("Users", "id_user", "SET NULL") },
            decide_le: { type: DataTypes.DATE, allowNull: true },
            fichier_efface_le: { type: DataTypes.DATE, allowNull: true },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
        });
    }
    // Les dépôts d'un étudiant par état ; la file de la scolarité, par âge
    await indexer(queryInterface, DEPOTS, ["id_user", "statut"], { name: "justificatif_personne" });
    await indexer(queryInterface, DEPOTS, ["statut", "createdAt"], { name: "justificatif_file" });

    if (!(await queryInterface.tableExists(LIGNES))) {
        await queryInterface.createTable(LIGNES, {
            id_ligne: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
            id_justificatif: { type: DataTypes.INTEGER, allowNull: false, ...lien(DEPOTS, "id_justificatif", "CASCADE") },
            // Une séance supprimée emporte son rattachement
            id_affectation: { type: DataTypes.INTEGER, allowNull: false, ...lien("Affectations", "id_affectation", "CASCADE") },
            id_user: { type: DataTypes.INTEGER, allowNull: false, ...lien("Users", "id_user", "CASCADE") },
            // Nul tant que le dépôt n'est pas traité
            accepte: { type: DataTypes.BOOLEAN, allowNull: true },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
        });
    }
    // Une absence a au plus un rattachement : un redépôt après refus le reprend
    await indexer(queryInterface, LIGNES, ["id_user", "id_affectation"], { name: "justificatif_seance_unique", unique: true });
    await indexer(queryInterface, LIGNES, ["id_affectation", "accepte"], { name: "justificatif_seance_lecture" });
    await indexer(queryInterface, LIGNES, ["id_justificatif"], { name: "justificatif_seance_depot" });
};

/**
 * Retire les rattachements, puis les dépôts (ordre inverse de leurs liens). REFUSE s'il reste un dépôt :
 * effacer les lignes laisserait dans MinIO des fichiers (de santé possibles) que plus aucune purge ne
 * retrouve, et perdrait les décisions. Vider d'abord par la purge et l'effacement des comptes.
 */
export const down = async ({ queryInterface }) => {
    if (await queryInterface.tableExists(DEPOTS)) {
        const [[{ restants }]] = await queryInterface.sequelize.query(`SELECT COUNT(*) AS restants FROM \`${DEPOTS}\``);
        if (Number(restants) > 0) throw new Error(`0115 : la table contient encore ${restants} dépôt${Number(restants) > 1 ? "s" : ""}. Le retour arrière est refusé : il laisserait des fichiers sans ligne dans le stockage.`);
    }
    if (await queryInterface.tableExists(LIGNES)) await queryInterface.dropTable(LIGNES);
    if (await queryInterface.tableExists(DEPOTS)) await queryInterface.dropTable(DEPOTS);
};
