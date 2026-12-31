// Rôle : COU-20 (plan validé par le chef le 31 déc.) : signaux « Je suis perdu » d'une séance en cours.
// `jeton` est une empreinte, jamais le numéro de l'étudiant. Une ligne vit cinq minutes au plus : le retour arrière supprime la table sans rien perdre.
import { DataTypes } from "sequelize";

const TABLE = "SignauxSeance";
const INDEX = "signaux_seance_expire_le";

export const up = async ({ queryInterface: qi }) => {
    // createTable ne fait rien si la table existe déjà
    await qi.createTable(TABLE, {
        id_affectation: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false, references: { model: "Affectations", key: "id_affectation" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
        jeton: { type: DataTypes.CHAR(43), primaryKey: true, allowNull: false },
        expire_le: { type: DataTypes.DATE, allowNull: false },
    });
    if (!(await qi.showIndex(TABLE)).some(({ name }) => name === INDEX)) await qi.addIndex(TABLE, ["expire_le"], { name: INDEX });
};

export const down = async ({ queryInterface: qi }) => {
    await qi.dropTable(TABLE);
};
