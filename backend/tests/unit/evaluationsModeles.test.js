// Compare les attributs des modèles et les colonnes déclarées par 0119 et 0122 sans ouvrir de base.
import { Sequelize } from "sequelize";
import { definirModelesEvaluation } from "../../models/evaluations/definitions.js";
import { up } from "../../migrations/0119-evaluations-superieur.js";
import { up as ajouterUnites } from "../../migrations/0122-evaluations-unites-epreuves.js";

test("les 16 modèles concordent avec les tables, colonnes et types de 0119 et 0122", async () => {
    const connexion = new Sequelize({ dialect: "mysql", logging: false });
    try {
        const tablesMigration = {};
        const migration = {
            queryInterface: {
                tableExists: async (table) => !!tablesMigration[table],
                createTable: async (table, colonnes) => { tablesMigration[table] = colonnes; },
                describeTable: async (table) => tablesMigration[table],
                addColumn: async (table, champ, attribut) => { tablesMigration[table][champ] = attribut; },
                showIndex: async () => [],
                addIndex: async () => {},
                addConstraint: async () => {},
            },
            sequelize: { query: async () => [] },
        };
        await up(migration);
        expect(Object.keys(tablesMigration)).toHaveLength(13);
        await ajouterUnites(migration);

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

        expect(Object.keys(typesMigration)).toHaveLength(16);
        expect(tablesModeles).toEqual(typesMigration);
    } finally {
        await connexion.close();
    }
});
