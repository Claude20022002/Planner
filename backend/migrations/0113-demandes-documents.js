/**
 * DOC-03 : demandes de documents et leur suivi (plan docs/conception/documents/doc-03-demandes.md,
 * § 6, validé par le chef le 9 déc.). Deux tables neuves et une colonne ajoutée ; aucune colonne
 * existante ne change :
 *  - DemandesDocuments : une demande d'un étudiant pour un modèle `demandable`, et son état ;
 *  - EtapesDemandesDocuments : la frise, une ligne par changement d'état ;
 *  - ModelesDocuments.delai_jours : le délai indicatif affiché à la demande (Q8), vide par défaut.
 * Sur une base qui a déjà des documents, rien ne bouge : aucun modèle ne devient demandable sans
 * que l'administration coche `demandable`.
 *
 * Retour arrière : les deux tables et la colonne se suppriment ; aucun document délivré n'en dépend.
 */
import { DataTypes } from "sequelize";

const DEMANDES = "DemandesDocuments";
const ETAPES = "EtapesDemandesDocuments";
const MODELES = "ModelesDocuments";

const lien = (model, key, onDelete) => ({ references: { model, key }, onDelete, onUpdate: "CASCADE" });

const indexer = async (queryInterface, table, champs, name) => {
    const existants = await queryInterface.showIndex(table);
    if (!existants.some((i) => i.name === name)) await queryInterface.addIndex(table, champs, { name });
};

export const up = async ({ queryInterface }) => {
    if (!(await queryInterface.tableExists(DEMANDES))) {
        await queryInterface.createTable(DEMANDES, {
            id_demande: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
            // L'étudiant : ses demandes partent avec son compte (rien n'y est figé, à la différence d'un document)
            id_user: { type: DataTypes.INTEGER, allowNull: false, ...lien("Users", "id_user", "CASCADE") },
            // Le modèle est une trace : il ne se supprime pas s'il a servi (comme DocumentsDelivres)
            id_modele: { type: DataTypes.INTEGER, allowNull: false, ...lien(MODELES, "id_modele", "RESTRICT") },
            // Usage facultatif écrit par l'étudiant : « stage », « banque »… (Q3)
            usage: { type: DataTypes.STRING(300), allowNull: true },
            // envoyee | en_cours | bloquee | prete | refusee | retiree (shared/documents.js, ETATS_DEMANDE)
            etat: { type: DataTypes.STRING(12), allowNull: false },
            // Dernier blocage ou refus : un code de MOTIFS_BLOCAGE et le texte de la scolarité, jamais un montant (Q7)
            motif_code: { type: DataTypes.STRING(30), allowNull: true },
            motif_texte: { type: DataTypes.STRING(500), allowNull: true },
            // Le document délivré, rempli à « prete »
            id_document: { type: DataTypes.INTEGER, allowNull: true, ...lien("DocumentsDelivres", "id_document", "SET NULL") },
            // L'étudiant, ou l'administration au guichet (Q9)
            creee_par: { type: DataTypes.INTEGER, allowNull: true, ...lien("Users", "id_user", "SET NULL") },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
        });
    }
    // Les demandes d'un étudiant par état ; la file de l'administration, par âge
    await indexer(queryInterface, DEMANDES, ["id_user", "etat"], "demande_document_personne");
    await indexer(queryInterface, DEMANDES, ["etat", "createdAt"], "demande_document_file");

    if (!(await queryInterface.tableExists(ETAPES))) {
        await queryInterface.createTable(ETAPES, {
            id_etape: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
            // La frise disparaît avec sa demande
            id_demande: { type: DataTypes.INTEGER, allowNull: false, ...lien(DEMANDES, "id_demande", "CASCADE") },
            etat: { type: DataTypes.STRING(12), allowNull: false },
            motif_code: { type: DataTypes.STRING(30), allowNull: true },
            motif_texte: { type: DataTypes.STRING(500), allowNull: true },
            // Qui a fait le geste ; vide si le compte a été supprimé
            par: { type: DataTypes.INTEGER, allowNull: true, ...lien("Users", "id_user", "SET NULL") },
            le: { type: DataTypes.DATE, allowNull: false },
        });
    }
    await indexer(queryInterface, ETAPES, ["id_demande", "le"], "etape_demande_document_frise");

    const colonnes = await queryInterface.describeTable(MODELES);
    if (!colonnes.delai_jours) {
        await queryInterface.addColumn(MODELES, "delai_jours", { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true });
    }
};

/** Retire la colonne et les deux tables, dans l'ordre inverse de leurs liens. */
export const down = async ({ queryInterface }) => {
    if (await queryInterface.tableExists(ETAPES)) await queryInterface.dropTable(ETAPES);
    if (await queryInterface.tableExists(DEMANDES)) await queryInterface.dropTable(DEMANDES);
    const colonnes = await queryInterface.describeTable(MODELES);
    if (colonnes.delai_jours) await queryInterface.removeColumn(MODELES, "delai_jours");
};
