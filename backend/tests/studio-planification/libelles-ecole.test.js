/**
 * Libellés de la vue de l'école (EDT-09 P1-0, décision du chef du 25 déc.) : toutes les salles, même vides ; les
 * groupes de la portée et leurs ancêtres de la portée ; les enseignants (avec leur département) et les cours des
 * seules séances de ces groupes. Les modèles et la portée sont simulés : aucune base.
 */
import { jest } from "@jest/globals";

const ligne = (objet) => ({ ...objet, get: () => objet });
const Groupe = { findAll: jest.fn() };
const Salle = { findAll: jest.fn(async ({ where }) => where.id_salle.map((id) => ligne({ id_salle: id, nom_salle: `S${id}`, id_campus: 1 }))) };
const Users = { findAll: jest.fn(async ({ where }) => where.id_user.map((id) => ligne({ id_user: id, prenom: "P", nom: `N${id}` }))) };
const Enseignant = { findAll: jest.fn(async ({ where }) => where.id_user.map((id) => ligne({ id_user: id, departement: id === 7 ? "Informatique" : null }))) };
const Cours = { findAll: jest.fn(async ({ where }) => where.id_cours.map((id) => ligne({ id_cours: id, code_cours: `C${id}`, nom_cours: `Cours ${id}` }))) };
const Campus = { findAll: jest.fn(async () => [ligne({ id_campus: 1, nom: "Nord" })]) };
const conditionPortee = jest.fn();
jest.unstable_mockModule("../../models/index.js", () => ({ Campus, Cours, Enseignant, Groupe, Salle, Users }));
jest.unstable_mockModule("../../services/habilitations/portee.js", () => ({ conditionPortee }));

const { entitesDeLEcole, libellesDeLEcole } = await import("../../services/planning/studio/libelles.js");

// Filière 1 : promotion 1, TD 2 (sous 1), TP 4 (sous 2). Filière 2 : groupe 5. Salles 10 et 11 ; la 12 est vide.
const jeu = {
    groupes: [
        { id_groupe: 1, id_groupe_parent: null }, { id_groupe: 2, id_groupe_parent: 1 }, { id_groupe: 4, id_groupe_parent: 2 },
        { id_groupe: 5, id_groupe_parent: null },
    ],
    salles: [{ id_salle: 10 }, { id_salle: 11 }, { id_salle: 12 }],
    enseignements: [{ id_enseignement: 50, groupes: [1], co_enseignants: [9] }, { id_enseignement: 52, groupes: [5], co_enseignants: [8] }],
    seances: [
        { id_affectation: 100, id_groupe: 4, id_salle: 10, id_user_enseignant: 7, id_enseignement: null, id_cours: 30 },
        { id_affectation: 101, id_groupe: 1, id_salle: 11, id_user_enseignant: 7, id_enseignement: 50, id_cours: 31 },
        { id_affectation: 102, id_groupe: 5, id_salle: 11, id_user_enseignant: 6, id_enseignement: 52, id_cours: 32 },
    ],
};

test("toutes les salles, même vides ; les groupes de la portée et leurs ancêtres ; enseignants et cours de leurs séances", () => {
    const a = entitesDeLEcole(jeu, new Set([1, 2, 4]));
    expect(a.salles).toEqual([10, 11, 12]);
    expect(a.groupes.sort()).toEqual([1, 2, 4]);
    expect(a.enseignants.sort()).toEqual([7, 9]);
    expect(a.cours.sort()).toEqual([30, 31]);
});

test("un ancêtre hors de la portée n'est pas nommé, et la remontée s'arrête à lui", () => {
    const a = entitesDeLEcole(jeu, new Set([4]));
    expect(a.groupes).toEqual([4]);
    expect(a.enseignants).toEqual([7]);
});

test("portée école : tout le jeu ; les enseignants ont leur département", async () => {
    conditionPortee.mockResolvedValueOnce(null);
    Groupe.findAll.mockImplementation(async ({ where }) => (where.id_groupe ?? [1, 2, 4, 5]).map((id) => ligne({ id_groupe: id, nom_groupe: `G${id}` })));
    const libelles = await libellesDeLEcole(jeu, { rolesComptes: [] }, { droit: "planning.lire" });
    expect(conditionPortee).toHaveBeenCalledWith({ rolesComptes: [] }, { droit: "planning.lire" });
    expect(Object.keys(libelles.groupes).map(Number).sort()).toEqual([1, 2, 4, 5]);
    expect(Object.keys(libelles.salles).map(Number)).toEqual([10, 11, 12]);
    expect(libelles.enseignants[7]).toEqual({ prenom: "P", nom: "N7", departement: "Informatique" });
    expect(libelles.enseignants[8]).toEqual({ prenom: "P", nom: "N8", departement: null });
    expect(Object.keys(libelles.cours).map(Number).sort()).toEqual([30, 31, 32]);
});

test("compte limité : la condition de portée filtre les groupes, et rien d'autre filière n'est nommé", async () => {
    const condition = { id_filiere: [1] };
    conditionPortee.mockResolvedValueOnce(condition);
    Groupe.findAll.mockReset();
    Groupe.findAll
        .mockImplementationOnce(async () => [1, 2, 4].map((id) => ligne({ id_groupe: id })))
        .mockImplementation(async ({ where }) => where.id_groupe.map((id) => ligne({ id_groupe: id, nom_groupe: `G${id}` })));
    const libelles = await libellesDeLEcole(jeu, {}, { droit: "planning.lire" });
    const [premier] = Groupe.findAll.mock.calls[0];
    expect(JSON.stringify(Object.getOwnPropertySymbols(premier.where).map((s) => premier.where[s]))).toContain("id_filiere");
    expect(Object.keys(libelles.groupes).map(Number).sort()).toEqual([1, 2, 4]);
    expect(Object.keys(libelles.enseignants).map(Number).sort()).toEqual([7, 9]);
    expect(libelles.cours[32]).toBeUndefined();
    expect(Object.keys(libelles.salles).map(Number)).toEqual([10, 11, 12]);
});

test("sans le droit, la portée refuse : l'erreur de conditionPortee remonte", async () => {
    conditionPortee.mockRejectedValueOnce(new Error("conditionPortee exige le droit"));
    await expect(libellesDeLEcole(jeu, {}, {})).rejects.toThrow("exige le droit");
});
