import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

/**
 * Justificatifs d'absence (migration 0115, VSC-03a ; docs/conception/vie-scolaire/vsc-03a-justificatifs-absence.md, § 6).
 * Une absence n'a pas de ligne de présence : le justificatif s'attache au couple (séance, étudiant).
 * Un dépôt porte un seul fichier (dans MinIO, `cle_objet`) ; ses rattachements portent la décision,
 * séance par séance. « Justifiée » est un état lu (un rattachement accepté), jamais un statut de l'appel.
 * Aucun nom de fichier ni texte de l'étudiant n'est gardé : le fichier peut être un certificat médical.
 */

const options = (tableName) => ({ tableName, freezeTableName: true });

/** Un dépôt de l'étudiant (ou de la scolarité à sa place) et la décision qui le clôt. */
export const JustificatifAbsence = sequelize.define(
    "JustificatifAbsence",
    {
        id_justificatif: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        depose_par: { type: DataTypes.INTEGER, allowNull: true },
        cle_objet: { type: DataTypes.STRING(500), allowNull: true },
        type_mime: { type: DataTypes.STRING(100), allowNull: false },
        taille: { type: DataTypes.INTEGER, allowNull: false },
        empreinte: { type: DataTypes.CHAR(64), allowNull: false },
        statut: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "en_attente", validate: { isIn: [["en_attente", "traite"]] } },
        motif_refus: { type: DataTypes.STRING(300), allowNull: true },
        decide_par: { type: DataTypes.INTEGER, allowNull: true },
        decide_le: { type: DataTypes.DATE, allowNull: true },
        fichier_efface_le: { type: DataTypes.DATE, allowNull: true },
    },
    options("JustificatifsAbsence")
);

/** Une absence couverte par un dépôt : acceptée, refusée, ou en attente (null). */
export const JustificatifSeance = sequelize.define(
    "JustificatifSeance",
    {
        id_ligne: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        id_justificatif: { type: DataTypes.INTEGER, allowNull: false },
        id_affectation: { type: DataTypes.INTEGER, allowNull: false },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        accepte: { type: DataTypes.BOOLEAN, allowNull: true },
    },
    options("JustificatifSeances")
);

/** Relations des justificatifs, appelées par models/definitions.js. */
export const relierJustificatifs = ({ Users, Affectation }) => {
    JustificatifAbsence.belongsTo(Users, { foreignKey: "id_user", as: "etudiant", targetKey: "id_user" });
    JustificatifAbsence.hasMany(JustificatifSeance, { foreignKey: "id_justificatif", as: "lignes", sourceKey: "id_justificatif" });
    JustificatifSeance.belongsTo(JustificatifAbsence, { foreignKey: "id_justificatif", as: "depot", targetKey: "id_justificatif" });
    JustificatifSeance.belongsTo(Affectation, { foreignKey: "id_affectation", as: "seance", targetKey: "id_affectation" });
};
