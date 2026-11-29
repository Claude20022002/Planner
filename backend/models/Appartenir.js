import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

/**
 * L'appartenance d'un élève à une classe (VSC-01, Q-6 : le groupe ne vit pas dans l'inscription).
 *
 * Deux portes depuis la migration 0065 : le compte (`id_user_etudiant`, l'existant) et la personne
 * (`id_personne`). Un élève sans compte n'a que la seconde ; un élève qui a un compte porte les deux,
 * pour que les lectures par compte (appel, quiz, notes) continuent de le voir.
 */
const Appartenir = sequelize.define(
    "Appartenir",
    {
        id_appartenance: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        id_user_etudiant: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        id_personne: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        id_groupe: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        tableName: "Appartenir",
        freezeTableName: true,
    }
);

export default Appartenir;