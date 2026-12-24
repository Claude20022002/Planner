// Rôle : vérifier les chemins de montée et de descente de la migration 0126.
import { jest } from "@jest/globals";
import { up, down } from "../../migrations/0126-signatures-annonces.js";

function interfaceFictive({ colonne = false, catalogue = false, lignes = [0, 0] } = {}) {
    const sequelize = {
        query: jest.fn(async (sql) => sql.startsWith("SELECT") ? [{ present: lignes.shift() }] : null),
    };
    const queryInterface = {
        sequelize,
        tableExists: jest.fn(async () => catalogue),
        describeTable: jest.fn(async () => colonne ? { signature: {} } : {}),
        addColumn: jest.fn(),
        removeColumn: jest.fn(),
        dropTable: jest.fn(),
    };
    return { queryInterface, sequelize };
}

test("la montée est additive et se rejoue après création de la colonne", async () => {
    const contexte = interfaceFictive();
    await up(contexte);
    expect(contexte.sequelize.query).toHaveBeenCalledWith(expect.stringContaining("CREATE TABLE IF NOT EXISTS"));
    expect(contexte.queryInterface.addColumn).toHaveBeenCalledWith(
        "Annonces", "signature", expect.objectContaining({ allowNull: true }),
    );
    const dejaMigree = interfaceFictive({ colonne: true, catalogue: true });
    await up(dejaMigree);
    expect(dejaMigree.queryInterface.addColumn).not.toHaveBeenCalled();
});

test("la descente ramène un schéma vide à l'état précédent", async () => {
    const contexte = interfaceFictive({ colonne: true, catalogue: true });
    await down(contexte);
    expect(contexte.queryInterface.removeColumn).toHaveBeenCalledWith("Annonces", "signature");
    expect(contexte.queryInterface.dropTable).toHaveBeenCalledWith("SignaturesAnnonces");
    const dejaDescendue = interfaceFictive();
    await down(dejaDescendue);
    expect(dejaDescendue.sequelize.query).not.toHaveBeenCalled();
});

test.each([[1, 0], [0, 1]])("la descente préserve les signatures enregistrées (%i, %i)", async (catalogue, publiees) => {
    const contexte = interfaceFictive({ colonne: true, catalogue: true, lignes: [catalogue, publiees] });
    await expect(down(contexte)).rejects.toThrow("retour arrière refusé");
    expect(contexte.queryInterface.removeColumn).not.toHaveBeenCalled();
    expect(contexte.queryInterface.dropTable).not.toHaveBeenCalled();
});
