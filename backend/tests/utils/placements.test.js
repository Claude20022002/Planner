/** Places d'examen (EDT-06) : ordre, remplissage des salles, refus, stabilité, étudiants sans doublon. */
import { jest } from "@jest/globals";

const appartenances = jest.fn();
const comptes = jest.fn();
const numeros = jest.fn();
jest.unstable_mockModule("../../models/index.js", () => ({
    Appartenir: { findAll: appartenances },
    Users: { findAll: comptes },
    Etudiant: { findAll: numeros },
    PlacementExamen: {},
}));
jest.unstable_mockModule("../../services/planning/groupes.js", () => ({ avecDescendants: async (ids) => [...ids, 99] }));

const { comparerEtudiants, etudiantsConvoques, placer } = await import("../../services/planning/placements.js");

const etudiant = (id_user, nom, prenom = "A", numero = String(id_user)) => ({ id_user, nom, prenom, numero });
const salle = (id_salle, quota, places) => ({ id_salle, quota, places });
const ligne = ({ id_user_etudiant, id_salle, place }) => `${id_user_etudiant}:${id_salle}:${place}`;
const tout = (r) => [...r.gardes, ...r.nouveaux].map(ligne).sort();

describe("ordre des étudiants (question 2)", () => {
    test("nom, puis prénom, puis numéro d'étudiant, sans tenir compte des accents ni de la casse", () => {
        const liste = [etudiant(1, "Martin", "Zoé"), etudiant(2, "martin", "Adam", "20"), etudiant(3, "Élie"), etudiant(4, "Martin", "Adam", "3"), etudiant(5, "Eric")];
        expect(liste.sort(comparerEtudiants).map((e) => e.id_user)).toEqual([3, 5, 4, 2, 1]);
    });

    test("la première salle reçoit les premiers noms, places numérotées à partir de 1", () => {
        const r = placer({ etudiants: [etudiant(1, "Chen"), etudiant(2, "Benali"), etudiant(3, "Ait")], salles: [salle(10, 3, 3)] });
        expect(r.nouveaux).toEqual([
            { id_user_etudiant: 3, id_salle: 10, place: 1 },
            { id_user_etudiant: 2, id_salle: 10, place: 2 },
            { id_user_etudiant: 1, id_salle: 10, place: 3 },
        ]);
        expect(r.manquants).toBe(0);
    });
});

describe("remplissage des salles (question 3)", () => {
    const cinq = ["A", "B", "C", "D", "E"].map((nom, i) => etudiant(i + 1, nom));

    test("d'abord l'effectif prévu de chaque salle, dans l'ordre des salles, puis leurs places d'examen", () => {
        const r = placer({ etudiants: cinq, salles: [salle(20, 2, 2), salle(10, 2, 3)] });
        expect(tout(r)).toEqual(["1:10:1", "2:10:2", "3:20:1", "4:20:2", "5:10:3"].sort());
    });

    test("une salle ne reçoit jamais plus que ses places d'examen, même si son effectif prévu est plus haut", () => {
        const r = placer({ etudiants: cinq, salles: [salle(10, 9, 2), salle(20, 0, 3)] });
        expect(tout(r)).toEqual(["1:10:1", "2:10:2", "3:20:1", "4:20:2", "5:20:3"].sort());
    });

    test("au-delà des places d'examen : le nombre d'étudiants sans place est rendu", () => {
        const r = placer({ etudiants: cinq, salles: [salle(10, 2, 2), salle(20, 1, 1)] });
        expect(r.manquants).toBe(2);
    });
});

describe("nouvelle publication (question 6)", () => {
    const salles = [salle(10, 2, 3)];
    const premiere = placer({ etudiants: [etudiant(1, "B"), etudiant(2, "D")], salles });
    const existants = premiere.nouveaux;

    test("tout le monde garde sa place quand rien ne change", () => {
        const r = placer({ etudiants: [etudiant(2, "D"), etudiant(1, "B")], salles, existants });
        expect(r.nouveaux).toEqual([]);
        expect(r.retires).toEqual([]);
        expect(tout(r)).toEqual(["1:10:1", "2:10:2"]);
    });

    test("un étudiant ajouté reçoit la première place libre, même si son nom vient avant", () => {
        const r = placer({ etudiants: [etudiant(1, "B"), etudiant(2, "D"), etudiant(3, "A")], salles, existants });
        expect(r.gardes.map(ligne)).toEqual(["1:10:1", "2:10:2"]);
        expect(r.nouveaux.map(ligne)).toEqual(["3:10:3"]);
    });

    test("un étudiant parti perd sa place, et les autres ne bougent pas", () => {
        const r = placer({ etudiants: [etudiant(2, "D")], salles, existants });
        expect(r.retires).toEqual([1]);
        expect(tout(r)).toEqual(["2:10:2"]);
    });

    test("la place libérée revient au prochain étudiant ajouté", () => {
        const r = placer({ etudiants: [etudiant(2, "D"), etudiant(3, "A")], salles, existants });
        expect(r.retires).toEqual([1]);
        expect(r.nouveaux.map(ligne)).toEqual(["3:10:1"]);
    });

    test("une salle retirée de l'épreuve : ses étudiants sont replacés ailleurs", () => {
        const r = placer({ etudiants: [etudiant(1, "B"), etudiant(2, "D")], salles: [salle(20, 2, 2)], existants });
        expect(r.retires.sort()).toEqual([1, 2]);
        expect(r.nouveaux.map(ligne)).toEqual(["1:20:1", "2:20:2"]);
    });

    test("une place au-delà des places d'examen de la salle n'est pas gardée", () => {
        const r = placer({ etudiants: [etudiant(1, "B"), etudiant(2, "D")], salles: [salle(10, 1, 1), salle(20, 1, 1)], existants });
        expect(r.gardes.map(ligne)).toEqual(["1:10:1"]);
        expect(r.nouveaux.map(ligne)).toEqual(["2:20:1"]);
    });
});

describe("étudiants convoqués", () => {
    test("un étudiant de deux groupes de l'épreuve n'est compté qu'une fois ; sous-groupes compris ; comptes étudiants actifs", async () => {
        appartenances.mockResolvedValue([{ id_user_etudiant: 1 }, { id_user_etudiant: 1 }, { id_user_etudiant: 2 }]);
        comptes.mockResolvedValue([{ id_user: 1, nom: "B", prenom: "X" }, { id_user: 2, nom: "A", prenom: "Y" }]);
        numeros.mockResolvedValue([{ id_user: 1, numero_etudiant: "E-1" }]);
        const liste = await etudiantsConvoques([5, 6]);
        expect(appartenances.mock.calls[0][0].where).toEqual({ id_groupe: [5, 6, 99] });
        expect(comptes.mock.calls[0][0].where).toEqual({ id_user: [1, 2], actif: true, role: "etudiant" });
        expect(liste).toEqual([
            { id_user: 1, nom: "B", prenom: "X", numero: "E-1" },
            { id_user: 2, nom: "A", prenom: "Y", numero: null },
        ]);
    });
});
