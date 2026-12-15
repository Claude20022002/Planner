/**
 * EDT-06 : place de chaque étudiant à une épreuve d'examen (plan
 * docs/conception/emploi-du-temps/edt-06-convocations.md, § 6, visé par le chef le 7 déc.).
 * Une table neuve, posée à la publication de l'épreuve ; aucune colonne existante ne change.
 * Les épreuves publiées avant EDT-06 reçoivent leurs places à leur prochaine publication.
 *
 * Retour arrière : la table se supprime, et le code d'avant ne la lit pas.
 */
import { DataTypes } from "sequelize";

const table = "PlacementsExamen";

const cle = (model, key, primaryKey) => ({
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey,
    references: { model, key },
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
});

export const up = async ({ queryInterface }) => {
    if (!(await queryInterface.tableExists(table))) {
        await queryInterface.createTable(table, {
            // Les places disparaissent avec l'épreuve, le compte ou la salle (comme SessionExamenSalles)
            id_session: cle("SessionsExamen", "id_session", true),
            id_user_etudiant: cle("Users", "id_user", true),
            id_salle: cle("Salles", "id_salle", false),
            // Numéro de place dans la salle : 1, 2, 3…
            place: { type: DataTypes.INTEGER, allowNull: false },
            // Date du placement, montrée sur le bouton d'impression (plan, § 10)
            attribue_le: { type: DataTypes.DATE, allowNull: false },
        });
    }
    const existants = await queryInterface.showIndex(table);
    // Deux étudiants n'ont jamais la même place dans la même salle d'une épreuve
    if (!existants.some((i) => i.name === "placements_examen_place")) {
        await queryInterface.addIndex(table, ["id_session", "id_salle", "place"], { name: "placements_examen_place", unique: true });
    }
    if (!existants.some((i) => i.name === "placements_examen_etudiant")) {
        await queryInterface.addIndex(table, ["id_user_etudiant"], { name: "placements_examen_etudiant" });
    }
};

export const down = async ({ queryInterface }) => {
    if (await queryInterface.tableExists(table)) await queryInterface.dropTable(table);
};
