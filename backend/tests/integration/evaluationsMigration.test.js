// Vérifie la montée, la descente et les contraintes CHECK de la migration 0119 sur MySQL.
import { jest } from "@jest/globals";
import sequelize from "../../config/db.js";
import { down, up } from "../../migrations/0119-evaluations-superieur.js";
import { down as retirerUnites, up as ajouterUnites } from "../../migrations/0122-evaluations-unites-epreuves.js";
import {
    AnneeUniversitaire, ContexteEvaluation, Cours, EpreuveEvaluation, Filiere,
    InscriptionEvaluation, InscriptionModuleEvaluation, MaquetteEvaluation, ModuleEvaluation, Periode, UniteEvaluation,
} from "../../models/index.js";
import { closeDatabase, createUser, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(400000);

const queryInterface = sequelize.getQueryInterface();
const contexteMigration = { queryInterface };
const tables = [
    "ContextesEvaluation", "MaquettesEvaluation", "ModulesEvaluation", "EpreuvesEvaluation",
    "InscriptionsEvaluation", "InscriptionsModulesEvaluation", "MandatsEvaluation", "MembresJuryEvaluation",
    "NotesEvaluation", "PublicationsEvaluation", "HistoriqueEvaluation", "ResultatsEvaluation", "RelevesEvaluation",
];

const tablesPresentes = async () => {
    const presentes = await Promise.all(tables.map((table) => queryInterface.tableExists(table)));
    return tables.filter((_, index) => presentes[index]);
};

const creerContexte = async (options) => {
    const annee = await AnneeUniversitaire.create({
        libelle: "2030-2031", date_debut: "2030-09-01", date_fin: "2031-08-31",
    }, options);
    const periode = await Periode.create({
        id_annee: annee.id_annee, code: "S1", date_debut: "2030-09-01", date_fin: "2031-01-31", nb_semaines: 15,
    }, options);
    const filiere = await Filiere.create({ code_filiere: "MATH", nom_filiere: "Mathématiques" }, options);
    const contexte = await ContexteEvaluation.create({
        id_annee: annee.id_annee, id_periode: periode.id_periode, id_filiere: filiere.id_filiere,
        niveau: "1A", semestre_cursus: "S1",
    }, options);
    return { annee, periode, filiere, contexte };
};

const preparerNote = async (id_etudiant, options) => {
    const { contexte, filiere } = await creerContexte(options);
    const { id_contexte } = contexte;
    const cours = await Cours.create({
        code_cours: "ALG", nom_cours: "Algèbre", niveau: "1A", volume_horaire: 30,
        type_cours: "CM", semestre: "S1", id_filiere: filiere.id_filiere,
    }, options);
    const maquette = await MaquetteEvaluation.create({ id_contexte, version: 1, echelle: 20, regles: {} }, options);
    const { id_module } = await ModuleEvaluation.create({
        id_contexte, id_maquette: maquette.id_maquette, id_cours: cours.id_cours,
        libelle: "Algèbre", coefficient: 1, credits: 3, ordre: 1,
    }, options);
    const { id_epreuve } = await EpreuveEvaluation.create({
        id_module, libelle: "Écrit", bareme: 20, coefficient: 1, ordre: 1,
    }, options);
    const { id_inscription } = await InscriptionEvaluation.create({ id_contexte, id_etudiant, groupes: [] }, options);
    const { id_inscription_module } = await InscriptionModuleEvaluation.create({
        id_contexte, id_inscription, id_module, groupes: [],
    }, options);
    const date = new Date();
    return { id_module, id_epreuve, id_inscription_module, tentative: 1, revision: 1, createdAt: date, updatedAt: date };
};

beforeAll(() => resetDatabase({ neuve: true }));
afterAll(closeDatabase);

test("la migration crée les 13 tables sur une base neuve", async () => {
    expect(await tablesPresentes()).toEqual(tables);
});

test("une deuxième montée conserve les 13 tables et réussit", async () => {
    await up(contexteMigration);
    expect(await tablesPresentes()).toEqual(tables);
});

test("la descente supprime les 13 tables vides", async () => {
    try {
        await retirerUnites(contexteMigration);
        await down(contexteMigration);
        expect(await tablesPresentes()).toEqual([]);
    } finally {
        await up(contexteMigration);
        await ajouterUnites(contexteMigration);
    }
});

test("0122 préserve l'existant et reprend une montée et une descente interrompues", async () => {
    await retirerUnites(contexteMigration);
    const { contexte, annee, periode, filiere } = await creerContexte();
    const date = new Date();
    await queryInterface.bulkInsert("MaquettesEvaluation", [{
        id_contexte: contexte.id_contexte, version: 1, echelle: 20, regles: '{"seuil_module":10}',
        createdAt: date, updatedAt: date,
    }]);
    try {
        await ajouterUnites(contexteMigration);
        await queryInterface.removeConstraint("ModulesEvaluation", "vsc08_0122_fk_unite");
        await queryInterface.removeIndex("EpreuvesPublieesEvaluation", "vsc08_0122_date");
        await queryInterface.removeColumn("EpreuvesEvaluation", "date_rattrapage");
        await ajouterUnites(contexteMigration);
        expect((await MaquetteEvaluation.findOne({ where: { id_contexte: contexte.id_contexte } })).mode_unites).toBe(false);
        expect((await queryInterface.showIndex("EpreuvesPublieesEvaluation")).map(({ name }) => name)).toContain("vsc08_0122_date");
        await queryInterface.removeColumn("EpreuvesEvaluation", "date_rattrapage");
        await retirerUnites(contexteMigration);
        await retirerUnites(contexteMigration);
        expect(await queryInterface.tableExists("UnitesEvaluation")).toBe(false);
    } finally {
        await ajouterUnites(contexteMigration);
        await MaquetteEvaluation.destroy({ where: { id_contexte: contexte.id_contexte } });
        await contexte.destroy();
        await periode.destroy();
        await annee.destroy();
        await filiere.destroy();
    }
});

test("0122 refuse une unité d'une autre version et protège les données avant toute descente", async () => {
    const { contexte, annee, periode, filiere } = await creerContexte();
    const id_contexte = contexte.id_contexte;
    const cours = await Cours.create({
        code_cours: "ALG", nom_cours: "Algèbre", niveau: "1A", volume_horaire: 30,
        type_cours: "CM", semestre: "S1", id_filiere: filiere.id_filiere,
    });
    try {
        const ancienne = await MaquetteEvaluation.create({ id_contexte, version: 1, echelle: 20, regles: {} });
        const nouvelle = await MaquetteEvaluation.create({ id_contexte, version: 2, echelle: 20, regles: {}, mode_unites: true });
        const unite = await UniteEvaluation.create({
            id_contexte, id_maquette: nouvelle.id_maquette, libelle: "Méthodes", coefficient: 1, credits: 3, ordre: 0,
        });
        await expect(ModuleEvaluation.create({
            id_contexte, id_maquette: ancienne.id_maquette, id_cours: cours.id_cours, id_unite: unite.id_unite,
            libelle: "Algèbre", coefficient: 1, credits: 0, ordre: 0,
        })).rejects.toMatchObject({ parent: { code: "ER_NO_REFERENCED_ROW_2" } });
        await expect(retirerUnites(contexteMigration)).rejects.toThrow(/0122.*UnitesEvaluation/);
        expect(await queryInterface.tableExists("TypesEpreuveEvaluation")).toBe(true);
        await unite.destroy();
        await expect(retirerUnites(contexteMigration)).rejects.toThrow(/0122.*MaquettesEvaluation/);
    } finally {
        await ModuleEvaluation.destroy({ where: { id_contexte } });
        await UniteEvaluation.destroy({ where: { id_contexte } });
        await MaquetteEvaluation.destroy({ where: { id_contexte } });
        await contexte.destroy();
        await cours.destroy();
        await periode.destroy();
        await annee.destroy();
        await filiere.destroy();
    }
});

test("la descente refuse de supprimer les tables lorsqu'un contexte existe", async () => {
    const { annee, periode, filiere, contexte } = await creerContexte();
    try {
        await expect(down(contexteMigration)).rejects.toThrow(/retour arrière refusé.*ContextesEvaluation/);
        expect(await tablesPresentes()).toEqual(tables);
        expect(await ContexteEvaluation.findByPk(contexte.id_contexte)).not.toBeNull();
    } finally {
        await contexte.destroy();
        await periode.destroy();
        await annee.destroy();
        await filiere.destroy();
    }
});

test.each([
    ["note", null],
    ["absent", 12],
])("le CHECK refuse une ligne d'état %s dont la valeur est %s", async (etat, valeur) => {
    const etudiant = await createUser("etudiant");
    const transaction = await sequelize.transaction();
    try {
        const note = await preparerNote(etudiant.id_user, { transaction });
        await expect(queryInterface.bulkInsert("NotesEvaluation", [{ ...note, etat, valeur }], { transaction }))
            .rejects.toMatchObject({
                parent: { code: "ER_CHECK_CONSTRAINT_VIOLATED", sqlMessage: expect.stringContaining("vsc08_note_valeur") },
            });
        await queryInterface.bulkInsert("NotesEvaluation", [{ ...note, etat: "note", valeur: 0 }], { transaction });
    } finally {
        await transaction.rollback();
    }
});
