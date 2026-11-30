/** Révision, provenance, préparations et traces à durée bornée du lot MOB-08. */
import { DataTypes as T } from "sequelize";

const id = { type: T.INTEGER, allowNull: false };
const date = { type: T.DATE(3), allowNull: false };
const uuid = { type: T.STRING(36), allowNull: false };

export const up = async ({ queryInterface: qi }) => {
    const affectations = await qi.describeTable("Affectations");
    if (!affectations.revision_appel) {
        await qi.addColumn("Affectations", "revision_appel", { type: T.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 });
    }
    const appels = await qi.describeTable("AppelsSeance");
    if (!appels.provenance) await qi.addColumn("AppelsSeance", "provenance", { type: T.STRING(32), allowNull: true });
    if (!appels.hors_ligne_recu_le) await qi.addColumn("AppelsSeance", "hors_ligne_recu_le", { type: T.DATE(3), allowNull: true });
    await qi.createTable("PreparationsAppel", {
        id_user: { ...id, primaryKey: true, references: { model: "Users", key: "id_user" }, onDelete: "CASCADE" },
        id_affectation: { ...id, primaryKey: true, references: { model: "Affectations", key: "id_affectation" }, onDelete: "CASCADE" },
        expire_le: { ...date },
    });
    await qi.createTable("RecusAppelHorsLigne", {
        lot: { ...uuid, primaryKey: true },
        id_user: { ...id },
        id_affectation: { ...id },
        revision: { type: T.INTEGER.UNSIGNED, allowNull: false },
        empreinte: { type: T.STRING(64), allowNull: false },
        recu_le: { ...date },
        resultat: { type: T.JSON, allowNull: false },
    });
    await qi.createTable("ChoixAppelHorsLigne", {
        lot: { ...uuid, primaryKey: true, references: { model: "RecusAppelHorsLigne", key: "lot" }, onDelete: "CASCADE" },
        id_user: { ...id, primaryKey: true },
        statut: { type: T.STRING(10), allowNull: false },
        declare_le: { ...date },
    });
    const index = await qi.showIndex("RecusAppelHorsLigne");
    if (!index.some((i) => i.name === "recus_appel_recu_le")) {
        await qi.addIndex("RecusAppelHorsLigne", ["recu_le"], { name: "recus_appel_recu_le" });
    }
};

export const down = async ({ queryInterface: qi }) => {
    await qi.dropTable("ChoixAppelHorsLigne");
    await qi.dropTable("RecusAppelHorsLigne");
    await qi.dropTable("PreparationsAppel");
    await qi.removeColumn("AppelsSeance", "hors_ligne_recu_le");
    await qi.removeColumn("AppelsSeance", "provenance");
    await qi.removeColumn("Affectations", "revision_appel");
};
