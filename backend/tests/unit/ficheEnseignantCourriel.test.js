// Rôle : figer le refus des adresses de contact qui injecteraient un champ dans un lien mailto.
import { jest } from "@jest/globals";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { ecrireMaFiche } from "../../services/enseignants/fiche.js";

const { modeles, sequelize } = etablissementParDefaut();
const prof = { id_user: 7, actif: true, rolesComptes: [{ role: "enseignant" }], porteesRoles: [] };
const verrou = Symbol("UPDATE");
const pieges = [
    "a@b.fr&body=x",
    "a&cc=x@b.fr",
    "a,b@c.fr",
    "a;b@c.fr",
    "a'b@c.fr",
    'a"b@c.fr',
    "a/b@c.fr",
    "a\\b@c.fr",
];
let transaction, fiche;

beforeEach(() => {
    transaction = { LOCK: { UPDATE: verrou }, rollback: jest.fn(), commit: jest.fn() };
    fiche = null;
    jest.spyOn(sequelize, "transaction").mockImplementation(async (operation) => operation ? operation(transaction) : transaction);
    jest.spyOn(modeles.Users, "findByPk").mockResolvedValue(prof);
    jest.spyOn(modeles.FicheEnseignant, "findByPk").mockImplementation(async () => fiche);
    jest.spyOn(modeles.FicheEnseignant, "create").mockImplementation(async (champs) => {
        fiche = { ...champs, update: jest.fn(async (suite) => Object.assign(fiche, suite)) };
        return fiche;
    });
});

afterEach(() => jest.restoreAllMocks());

test.each(pieges)("l'adresse de contact %s est refusée", async (email) => {
    await expect(ecrireMaFiche(prof, { email_contact: email })).rejects.toMatchObject({
        status: 400, code: "FICHE_ENSEIGNANT_INVALIDE", message: "Saisissez une adresse e-mail valide.",
    });
    expect(modeles.FicheEnseignant.create).not.toHaveBeenCalled();
});

test("ada@example.test est acceptée comme adresse de contact", async () => {
    await expect(ecrireMaFiche(prof, { email_contact: "ada@example.test" })).resolves.toMatchObject({
        email_contact: "ada@example.test",
    });
});
