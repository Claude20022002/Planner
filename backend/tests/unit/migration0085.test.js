// QJE-14c : la 0085 refuse de descendre sur des réponses, et une montée arrêtée se rejoue. Base simulée : l'ordre des étapes seulement.
import { expect, test } from "@jest/globals";
import { down, up } from "../../migrations/0085-reponses-questionnaires.js";

/** Une école en mémoire : les étapes déjà posées, les lignes par table, et `panne`, l'étape où la montée s'arrête. */
const fausseBase = ({ posees = [], lignes = {}, panne = null } = {}) => {
    const la = new Set(posees);
    const faits = [];
    const poser = (nom) => {
        if (nom === panne) throw new Error("coupure");
        if (la.has(nom)) throw new Error(`${nom} existe déjà`);
        la.add(nom);
        faits.push(`+${nom}`);
    };
    const oter = (nom) => {
        la.delete(nom);
        faits.push(`-${nom}`);
    };
    const sequelize = {
        query: async (sql) => {
            if (sql.includes("TABLE_CONSTRAINTS")) return [{ total: la.has("cle") ? 1 : 0 }];
            const table = /FROM (\w+)\) AS present/.exec(sql)[1];
            return [{ present: lignes[table] ? 1 : 0 }];
        },
    };
    const queryInterface = {
        sequelize,
        // Comme Sequelize : CREATE TABLE IF NOT EXISTS
        createTable: async (table) => la.has(table) || poser(table),
        showIndex: async () => (la.has("index") ? [{ name: "reponses_anonymes_session" }] : [{ name: "PRIMARY" }]),
        addIndex: async () => poser("index"),
        describeTable: async () => (la.has("colonne") ? { id_cours: {} } : {}),
        addColumn: async () => poser("colonne"),
        addConstraint: async () => poser("cle"),
        tableExists: async (table) => la.has(table),
        removeConstraint: async () => oter("cle"),
        removeColumn: async () => oter("colonne"),
        dropTable: async (table) => oter(table),
    };
    return { queryInterface, faits, la };
};

const ETAPES = ["ReponsesAnonymes", "index", "ParticipationsAnonymes", "colonne", "cle"];

test("la montée pose tout, dans l'ordre", async () => {
    const base = fausseBase();
    await up(base);
    expect(base.faits).toEqual(ETAPES.map((e) => `+${e}`));
});

test.each(ETAPES)("arrêtée à l'étape « %s », elle se rejoue et ne pose que le reste", async (panne) => {
    const arretee = fausseBase({ panne });
    await expect(up(arretee)).rejects.toThrow("coupure");
    const reprise = fausseBase({ posees: [...arretee.la] });
    await up(reprise);
    expect(reprise.faits).toEqual(ETAPES.slice(ETAPES.indexOf(panne)).map((e) => `+${e}`));
    expect([...reprise.la].sort()).toEqual([...ETAPES].sort());
});

test("vide, elle descend entièrement", async () => {
    const base = fausseBase({ posees: ETAPES });
    await down(base);
    expect(base.faits.slice(0, 2)).toEqual(["-cle", "-colonne"]);
    expect(base.la.has("ReponsesAnonymes") || base.la.has("ParticipationsAnonymes")).toBe(false);
});

test.each(["ReponsesAnonymes", "ParticipationsAnonymes"])("avec une ligne dans %s, elle refuse avant de toucher à quoi que ce soit", async (table) => {
    const base = fausseBase({ posees: ETAPES, lignes: { [table]: 1 } });
    await expect(down(base)).rejects.toThrow(`0085 : retour arrière refusé, ${table} contient encore des lignes`);
    expect(base.faits).toEqual([]);
});
