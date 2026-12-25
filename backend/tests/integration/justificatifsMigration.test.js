// Montée et retour arrière de la migration des justificatifs.
import { jest } from "@jest/globals";
import sequelize from "../../config/db.js";
import { closeDatabase, createUser, resetDatabase } from "./helpers/testApp.js";
import { JustificatifAbsence } from "../../models/index.js";
import { down, up } from "../../migrations/0115-justificatifs-absence.js";

/**
 * Migration 0115 (VSC-03a) : additive, rejouable, réversible. Deux tables, aucune colonne de nom de
 * fichier ni de commentaire (le fichier peut être un certificat médical).
 */

jest.setTimeout(400000);

const interface_ = () => sequelize.getQueryInterface();
const contexte = () => ({ queryInterface: interface_() });

beforeAll(() => resetDatabase({ reconstruire: true }));
afterAll(closeDatabase);

test("elle crée deux tables sans nom de fichier, et se rejoue sans erreur", async () => {
    await down(contexte());
    expect(await interface_().tableExists("JustificatifsAbsence")).toBe(false);
    await up(contexte());
    await up(contexte());
    const depots = await interface_().describeTable("JustificatifsAbsence");
    expect(Object.keys(depots)).toEqual(expect.arrayContaining(["id_justificatif", "id_user", "statut", "cle_objet", "type_mime", "taille", "empreinte", "decide_par", "decide_le", "motif_refus", "fichier_efface_le"]));
    expect(Object.keys(depots).filter((c) => /nom|libelle|commentaire|categorie/i.test(c))).toEqual([]);
    const lignes = await interface_().describeTable("JustificatifSeances");
    expect(Object.keys(lignes)).toEqual(expect.arrayContaining(["id_justificatif", "id_user", "id_affectation", "accepte"]));
    const index = (await interface_().showIndex("JustificatifSeances")).filter((i) => i.name === "justificatif_seance_unique");
    expect(index.length).toBeGreaterThan(0);
    expect(index.every((i) => i.unique)).toBe(true);
});

test("le retour arrière retire les deux tables, et la remontée les recrée", async () => {
    await down(contexte());
    expect(await interface_().tableExists("JustificatifSeances")).toBe(false);
    expect(await interface_().tableExists("JustificatifsAbsence")).toBe(false);
    await up(contexte());
    expect(await interface_().tableExists("JustificatifSeances")).toBe(true);
});

test("le retour arrière REFUSE s'il reste un dépôt : rien n'est effacé, des fichiers resteraient sans ligne", async () => {
    const etudiant = await createUser("etudiant");
    const depot = await JustificatifAbsence.create({
        id_user: etudiant.id_user,
        statut: "en_attente",
        cle_objet: "ecoles/defaut/justificatifs/00000000-0000-4000-8000-000000000001",
        type_mime: "application/pdf",
        taille: 10,
        empreinte: "ab".repeat(32),
    });
    await expect(down(contexte())).rejects.toThrow(/refusé/);
    expect(await interface_().tableExists("JustificatifsAbsence")).toBe(true);
    expect(await interface_().tableExists("JustificatifSeances")).toBe(true);
    expect(await JustificatifAbsence.count()).toBe(1);
    // Une fois la table vidée (purge, effacement des comptes), la descente passe
    await depot.destroy();
    await down(contexte());
    expect(await interface_().tableExists("JustificatifsAbsence")).toBe(false);
    await up(contexte());
});
