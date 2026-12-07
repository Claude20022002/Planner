/**
 * COU-02, lot a : étend les devoirs fichier vers MinIO (plan visé le 5 déc.).
 * Étendre, puis contracter : aucune colonne ni table existante n'est retirée.
 * Le BLOB `contenu` devient facultatif ; les nouveaux fichiers n'y écrivent plus.
 * La contraction (retrait du BLOB, après le comptage du plan, question 8) est un lot ultérieur.
 *  - FichiersDevoirs : cle_objet, empreinte.
 *  - DevoirsRendus : mode_rendu (`fichier` ou `papier`), nul pour les quiz.
 */
import { DataTypes } from "sequelize";

export const up = async ({ queryInterface }) => {
    const fichiers = await queryInterface.describeTable("FichiersDevoirs");
    if (!fichiers.cle_objet) {
        await queryInterface.addColumn("FichiersDevoirs", "cle_objet", { type: DataTypes.STRING(500), allowNull: true });
    }
    if (!fichiers.empreinte) {
        await queryInterface.addColumn("FichiersDevoirs", "empreinte", { type: DataTypes.CHAR(64), allowNull: true });
    }
    if (!fichiers.contenu.allowNull) {
        await queryInterface.changeColumn("FichiersDevoirs", "contenu", { type: DataTypes.BLOB("medium"), allowNull: true });
    }
    const rendus = await queryInterface.describeTable("DevoirsRendus");
    if (!rendus.mode_rendu) {
        await queryInterface.addColumn("DevoirsRendus", "mode_rendu", { type: DataTypes.STRING(16), allowNull: true });
    }
};

export const down = async ({ queryInterface }) => {
    const [[{ fichiers }]] = await queryInterface.sequelize.query(
        "SELECT COUNT(*) AS fichiers FROM FichiersDevoirs WHERE cle_objet IS NOT NULL OR contenu IS NULL"
    );
    const [[{ rendus }]] = await queryInterface.sequelize.query(
        "SELECT COUNT(*) AS rendus FROM DevoirsRendus WHERE mode_rendu IS NOT NULL"
    );
    if (Number(fichiers) > 0 || Number(rendus) > 0) {
        throw new Error("0101 (descente) : des fichiers sont déjà dans MinIO ou des rendus ont un mode ; retirez-les avant");
    }
    await queryInterface.removeColumn("DevoirsRendus", "mode_rendu");
    await queryInterface.removeColumn("FichiersDevoirs", "empreinte");
    await queryInterface.removeColumn("FichiersDevoirs", "cle_objet");
    await queryInterface.changeColumn("FichiersDevoirs", "contenu", { type: DataTypes.BLOB("medium"), allowNull: false });
};
