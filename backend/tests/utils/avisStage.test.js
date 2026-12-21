import { champsInconnus, filtrerIdees, nomAbrege, verifierAvis, verifierDemandeIdees, verifierIdee } from "../../../shared/avisStage.js";
import { dansEtablissement } from "../../contexte/etablissement.js";
import { cleObjet, estDeLEcole } from "../../services/bibliotheque/stockage.js";

/**
 * Règles partagées des avis de stage et des idées de projet (STA-03, plan § 10) : le serveur, le site
 * et l'application refusent le même avis pour le même motif. Le domaine de stockage « stages » est
 * vérifié ici, à côté de ses règles, pour que la clé d'une photo reste `ecoles/<école>/stages/<uid>`.
 */

const AVIS = {
    company_name: "Société Exemple",
    company_city: "Casablanca",
    position: "Stagiaire data",
    description: "Une équipe accueillante et des projets concrets pendant deux mois.",
    rating: 4,
    is_paid: true,
    year_done: 2025,
    auteur_nomme: false,
    consent: true,
};

const valide = (corps = {}) => verifierAvis({ ...AVIS, ...corps }, { anneeCourante: 2026 });

describe("avis de stage", () => {
    test("un avis complet passe et prend les noms des colonnes", () => {
        expect(valide()).toEqual({
            avis: {
                entreprise: "Société Exemple",
                ville: "Casablanca",
                poste: "Stagiaire data",
                description: "Une équipe accueillante et des projets concrets pendant deux mois.",
                note: 4,
                remunere: true,
                annee: 2025,
                auteur_nomme: false,
            },
        });
    });

    test("le consentement est la seule condition d'existence : faux ou absent, refusé", () => {
        expect(valide({ consent: false })).toEqual({ motif: "consentement" });
        expect(valide({ consent: undefined })).toEqual({ motif: "consentement" });
    });

    test.each([
        ["note nulle", { rating: 0 }, "note"],
        ["note au-delà de 5", { rating: 6 }, "note"],
        ["note décimale", { rating: 3.5 }, "note"],
        ["note absente", { rating: undefined }, "note"],
        ["description trop courte", { description: "Trop court" }, "description"],
        ["année dans le futur", { year_done: 2027 }, "annee"],
        ["année avant 2000", { year_done: 1999 }, "annee"],
        ["entreprise d'un caractère", { company_name: " A " }, "entreprise"],
        ["ville d'un caractère", { company_city: "C" }, "ville"],
        ["texte trop long", { description: "a".repeat(3001) }, "description"],
        ["champ inconnu", { salary: 3000 }, "champ"],
    ])("%s : refusé", (_, corps, motif) => {
        expect(valide(corps)).toEqual({ motif });
    });

    test("une année vide reste nulle : le stage n'est pas daté, l'avis reste valable", () => {
        expect(valide({ year_done: "" }).avis.annee).toBeNull();
    });

    test("un nom abrégé, jamais le nom complet", () => {
        expect(nomAbrege("Amina", "Benali")).toBe("Amina B.");
        expect(nomAbrege(" Amina ", " benali ")).toBe("Amina B.");
        expect(nomAbrege("Amina", null)).toBe("Amina");
        expect(nomAbrege(null, null)).toBeNull();
    });
});

describe("idées de projet", () => {
    const IDEE = { titre: "Assistant de révision", description: "Un outil qui propose des exercices selon les résultats.", niveau: "3A", semaines: 12, difficulte: "moyen" };

    test("une idée complète passe", () => {
        expect(verifierIdee(IDEE)).toEqual({ idee: IDEE });
    });

    test.each([
        ["titre trop court", { titre: "Aba" }, "titre"],
        ["description trop courte", { description: "Trop court" }, "description"],
        ["durée d'une semaine", { semaines: 1 }, "semaines"],
        ["durée au-delà de 52", { semaines: 53 }, "semaines"],
        ["difficulté inconnue", { difficulte: "extreme" }, "difficulte"],
        ["niveau trop long", { niveau: "a".repeat(51) }, "niveau"],
    ])("%s : refusé", (_, corps, motif) => {
        expect(verifierIdee({ ...IDEE, ...corps })).toEqual({ motif });
    });

    test("une durée vide reste nulle : une idée peut ne pas l'estimer", () => {
        expect(verifierIdee({ ...IDEE, semaines: "" }).idee.semaines).toBeNull();
    });

    test("la demande à l'IA borne les centres d'intérêt et le niveau", () => {
        expect(verifierDemandeIdees({ niveau: "3A", centres_interet: "data, robotique" })).toEqual({ demande: { niveau: "3A", centres_interet: "data, robotique" } });
        expect(verifierDemandeIdees({ centres_interet: "a".repeat(501) })).toEqual({ motif: "centres_interet" });
        expect(verifierDemandeIdees({ niveau: "a".repeat(51) })).toEqual({ motif: "niveau" });
    });

    test("la recherche porte sur le titre, le texte et le niveau ; un terme vide ne filtre rien", () => {
        const idees = [
            { titre: "Assistant de révision", description: "Exercices adaptés", niveau: "3A" },
            { titre: "Suivi des stages", description: "Tableau de bord", niveau: "2A" },
        ];
        expect(filtrerIdees(idees, { recherche: "révision" })).toHaveLength(1);
        expect(filtrerIdees(idees, { recherche: "tableau" })).toHaveLength(1);
        expect(filtrerIdees(idees, { recherche: "2a" })).toHaveLength(1);
        expect(filtrerIdees(idees, { recherche: "  " })).toHaveLength(2);
    });
});

test("un champ hors de la liste est signalé, trié", () => {
    expect(champsInconnus({ b: 1, a: 2, consent: true }, ["consent"])).toEqual(["a", "b"]);
    expect(champsInconnus({}, ["consent"])).toEqual([]);
});

describe("domaine de stockage « stages »", () => {
    const UID = "0f8e6f1c-7a3b-4c2d-9e10-123456789abc";
    const dansA = (fn) => dansEtablissement({ nom: "ecole-a", sequelize: null, modeles: {} }, fn);

    test("la clé d'une photo suit l'école : ecoles/<école>/stages/<uid>", () => {
        expect(dansA(() => cleObjet("stages", UID))).toBe(`ecoles/ecole-a/stages/${UID}`);
        expect(dansA(() => estDeLEcole(`ecoles/ecole-a/stages/${UID}`))).toBe(true);
    });

    test("un domaine inconnu reste refusé, et la Bibliothèque garde sa clé", () => {
        expect(() => dansA(() => cleObjet("photos", UID))).toThrow("Domaine de stockage inconnu");
        expect(dansA(() => estDeLEcole(`ecoles/ecole-a/photos/${UID}`))).toBe(false);
        expect(dansA(() => cleObjet("bibliotheque", UID))).toBe(`ecoles/ecole-a/bibliotheque/${UID}`);
    });
});
