/**
 * La Bibliothèque s'ouvre école par école (décision du chef du 29 nov. : colonne
 * `bibliotheque_active` de `ConfigurationEtablissement`, défaut faux, comme `classquiz_actif`).
 * Une colonne de la ligne de l'école, dans sa propre base : avec plusieurs écoles, chacune a la
 * sienne.
 *
 * Éteinte par défaut, y compris pour une base qui a déjà des comptes : l'ouverture est un geste
 * d'exploitation, il n'y a pas de route pour l'allumer dans BIB-06. Ouvrir :
 * UPDATE ConfigurationEtablissement SET bibliotheque_active = 1 WHERE id = 1 (DEPLOIEMENT.md).
 */
export const up = async ({ queryInterface }) => {
    const { DataTypes } = await import("sequelize");
    await queryInterface.addColumn("ConfigurationEtablissement", "bibliotheque_active", { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false });
};

export const down = async ({ queryInterface }) => {
    await queryInterface.removeColumn("ConfigurationEtablissement", "bibliotheque_active");
};
