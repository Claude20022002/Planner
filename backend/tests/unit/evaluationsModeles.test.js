// Compare les attributs des modèles et les colonnes déclarées par 0119 sans ouvrir de base.
import { Sequelize } from "sequelize";
import { definirModelesEvaluation } from "../../models/evaluations/definitions.js";
import { up } from "../../migrations/0119-evaluations-superieur.js";

test("les 13 modèles concordent avec les tables, les colonnes et les types de la migration 0119", async () => {
    const connexion = new Sequelize({ dialect: "mysql", logging: false });
    try {
        const tablesMigration = {};
        await up({
            queryInterface: {
                tableExists: async () => false,
                createTable: async (table, colonnes) => { tablesMigration[table] = colonnes; },
                showIndex: async () => [],
                addIndex: async () => {},
                addConstraint: async () => {},
            },
            sequelize: { query: async () => [] },
        });

        const typeSql = (type) => connexion.normalizeDataType(type).toSql({
            escape: (valeur) => connexion.escape(valeur),
        });
        const tablesModeles = Object.fromEntries(Object.values(definirModelesEvaluation(connexion)).map((modele) => [
            modele.getTableName(),
            Object.fromEntries(Object.values(modele.getAttributes()).map((attribut) => [
                attribut.field, typeSql(attribut.type),
            ])),
        ]));
        const typesMigration = Object.fromEntries(Object.entries(tablesMigration).map(([table, colonnes]) => [
            table,
            Object.fromEntries(Object.entries(colonnes).map(([nom, attribut]) => [
                nom, typeSql(attribut.type ?? attribut),
            ])),
        ]));

        expect(Object.keys(typesMigration)).toHaveLength(13);
        expect(tablesModeles).toEqual(typesMigration);
    } finally {
        await connexion.close();
    }
});
