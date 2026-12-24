// Vérifie la migration 0129 et l'installation du modèle réservé sur MySQL.
import { randomUUID } from "node:crypto";
import { jest } from "@jest/globals";
import sequelize from "../../config/db.js";
import { migrator } from "../../migrations/migrator.js";
import { up } from "../../migrations/0129-demandes-documents-enseignants.js";
import { DemandeDocument, ModeleDocument } from "../../models/index.js";
import { assurerModeleTravail } from "../../services/documents/modeleTravail.js";
import { assurerModelesDeDepart, MODELES_DE_DEPART } from "../../services/documents/modelesDeDepart.js";
import { closeDatabase, createUser, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(120000);
const MIGRATION = "0129-demandes-documents-enseignants.js";
const queryInterface = sequelize.getQueryInterface();
const modeleTravail = { code_catalogue_enseignant: "attestation_travail" };
const remonter = () => migrator.up({ migrations: [MIGRATION] });
const descendre = () => migrator.down({ migrations: [MIGRATION] });

beforeAll(() => resetDatabase({ neuve: true }));
afterAll(closeDatabase);

test("base neuve, installation enseignant avant les étudiants et deux ouvertures simultanées", async () => {
    expect(await DemandeDocument.count()).toBe(0);
    expect(await ModeleDocument.count()).toBe(0);
    const [premier, second] = await Promise.all([assurerModeleTravail(), assurerModeleTravail()]);
    expect(premier.id_modele).toBe(second.id_modele);
    await assurerModelesDeDepart();
    expect(await ModeleDocument.count({ where: modeleTravail })).toBe(1);
    expect(await ModeleDocument.count({ where: { code_catalogue_enseignant: null } })).toBe(MODELES_DE_DEPART.length);
    await premier.update({ actif: false });
    expect(await assurerModeleTravail()).toMatchObject({ actif: false, id_modele: premier.id_modele });
});

test("base DOC-03 peuplée, migration rejouable et modèle enseignant installé après les étudiants", async () => {
    const etudiant = await createUser("etudiant");
    const date = new Date();
    await descendre();
    try {
        await queryInterface.bulkInsert("DemandesDocuments", [{
            id_user: etudiant.id_user, code_catalogue: "convention_stage", etat: "envoyee",
            createdAt: date, updatedAt: date,
        }]);
    } finally {
        await remonter();
    }
    await up({ queryInterface });
    const demande = await DemandeDocument.findOne({ where: { id_user: etudiant.id_user } });
    expect(demande).toMatchObject({
        profil_demandeur: "etudiant", code_catalogue: "convention_stage", periode_debut: null,
        periode_fin: null, reference_creation: null,
    });
    expect(await ModeleDocument.count()).toBe(MODELES_DE_DEPART.length);
    expect(await assurerModeleTravail()).toMatchObject({ actif: true, demandable: false });
});

test("la clé de relance est unique par compte et profil, et la descente refuse les données 7a", async () => {
    const premier = await createUser("enseignant");
    const second = await createUser("enseignant");
    const champs = {
        profil_demandeur: "enseignant", code_catalogue: "demande_libre",
        reference_creation: randomUUID(), usage: "Document fictif", etat: "envoyee",
    };
    const demandePremier = await DemandeDocument.create({ ...champs, id_user: premier.id_user });
    await expect(DemandeDocument.create({ ...champs, id_user: premier.id_user })).rejects.toMatchObject({ name: "SequelizeUniqueConstraintError" });
    const demandeSecond = await DemandeDocument.create({ ...champs, id_user: second.id_user });
    await expect(descendre()).rejects.toThrow("La base contient des données MOB-23 7a");
    expect(await DemandeDocument.count({ where: { profil_demandeur: "enseignant" } })).toBe(2);

    await DemandeDocument.destroy({ where: { id_demande: [demandePremier.id_demande, demandeSecond.id_demande] } });
    await descendre();
    try {
        expect(await queryInterface.describeTable("DemandesDocuments")).not.toHaveProperty("profil_demandeur");
    } finally {
        await remonter();
    }
});
