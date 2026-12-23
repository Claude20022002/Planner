/**
 * Caractérisation de `validerAffectation` (EDT-09, étape 1) : ce qu'elle rend aujourd'hui pour les
 * trois conflits que le studio réajuste (salle, enseignant, groupe). Chaque code a un cas qui le
 * déclenche et un cas voisin qui ne le déclenche pas. La liste des violations est figée en entier :
 * la refonte qui fera appeler le module partagé par `validerAffectation` doit la laisser verte.
 * Aucune base : toutes les lectures sont dans le cache prérempli (scenarios-conflits.js).
 */
import { validerAffectation } from "../../services/planning/affectationRules.js";
import { SCENARIOS, cachePour, seancePour } from "./scenarios-conflits.js";

const valider = (nom) => validerAffectation(seancePour(SCENARIOS[nom]), { cache: cachePour(SCENARIOS[nom]) });

const MSG_GROUPE = "Le groupe (ou un groupe qui le contient ou qu'il contient) a déjà cours";
const salle = (id, heures = "09:00-10:00") => ({
    code: "conflit_salle",
    bloquant: true,
    message: `Salle B3 est déjà occupée : Module ${id} (${heures})`,
    id_affectation: id,
    type_conflit: "salle",
});
const enseignant = (id, idUser = 5, nom = "Ens Cinq", heures = "09:00-10:00") => ({
    code: "conflit_enseignant",
    bloquant: true,
    message: `${nom} a déjà cours : Module ${id} (${heures})`,
    id_affectation: id,
    type_conflit: "enseignant",
    id_user: idUser,
});
const groupe = (id) => ({
    code: "conflit_groupe",
    bloquant: true,
    message: `${MSG_GROUPE} : Module ${id} (09:00-10:00)`,
    id_affectation: id,
    type_conflit: "groupe",
});

describe("conflit_salle", () => {
    test("une séance dans la même salle au même créneau le déclenche", async () => {
        expect(await valider("salle_occupee")).toEqual({ violations: [salle(101)], bloquant: true });
    });
    test("la même salle juste après (10 h - 11 h) ne le déclenche pas", async () => {
        expect(await valider("salle_libre_a_la_suite")).toEqual({ violations: [], bloquant: false });
    });
    test("une réservation qui chevauche le créneau le déclenche, avec sa source", async () => {
        expect((await valider("salle_reservee")).violations).toEqual([
            { code: "conflit_salle", bloquant: true, message: "Salle B3 est réservée : Réunion fictive", source: "reservation", id_occupation: 501 },
        ]);
    });
});

describe("conflit_enseignant", () => {
    test("l'enseignant déjà en cours au même créneau le déclenche", async () => {
        expect(await valider("enseignant_pris")).toEqual({ violations: [enseignant(102)], bloquant: true });
    });
    test("le même enseignant juste avant (8 h - 9 h) ne le déclenche pas", async () => {
        expect(await valider("enseignant_libre_avant")).toEqual({ violations: [], bloquant: false });
    });
    test("l'enseignant co-enseignant d'une autre séance au même créneau le déclenche", async () => {
        expect((await valider("co_enseignant_pris")).violations).toEqual([enseignant(103)]);
    });
    test("le co-enseignant de la séance posée, pris ailleurs, le déclenche à son nom", async () => {
        expect((await valider("candidat_co_enseigne")).violations).toEqual([enseignant(104, 11, "Ens Onze")]);
    });
    test("une surveillance d'examen qui chevauche le créneau le déclenche, avec sa source", async () => {
        expect((await valider("enseignant_pris_hors_cours")).violations).toEqual([
            {
                code: "conflit_enseignant",
                bloquant: true,
                message: "Ens Cinq est pris : Surveillance fictive",
                source: "examen",
                id_occupation: 502,
                id_user: 5,
            },
        ]);
    });
});

describe("conflit_groupe", () => {
    test("le même groupe au même créneau le déclenche", async () => {
        expect(await valider("groupe_pris")).toEqual({ violations: [groupe(105)], bloquant: true });
    });
    test("la promotion qui contient le groupe le déclenche", async () => {
        expect((await valider("promotion_prise")).violations).toEqual([groupe(106)]);
    });
    test("un TP contenu dans le groupe le déclenche", async () => {
        expect((await valider("tp_pris")).violations).toEqual([groupe(107)]);
    });
    test("un TD voisin de la même promotion ne le déclenche pas", async () => {
        expect(await valider("td_voisin_libre")).toEqual({ violations: [], bloquant: false });
    });
    test("un groupe réuni par l'enseignement (mutualisation) le déclenche", async () => {
        expect((await valider("groupe_mutualise_pris")).violations).toEqual([groupe(109)]);
    });
});

describe("plusieurs conflits et séances écartées", () => {
    test("un créneau qui touche deux séances donne deux violations, pas une", async () => {
        expect((await valider("deux_seances_deux_violations")).violations).toEqual([
            salle(110),
            enseignant(111, 5, "Ens Cinq", "09:30-10:30"),
        ]);
    });
    test("une séance qui partage salle, enseignant et groupe donne trois violations, dans cet ordre", async () => {
        expect((await valider("une_seance_trois_violations")).violations).toEqual([salle(112), enseignant(112), groupe(112)]);
    });
    test("la séance validée ne se gêne pas elle-même", async () => {
        expect(await valider("elle_meme_ignoree")).toEqual({ violations: [], bloquant: false });
    });
    test("une séance annulée n'occupe pas son créneau ; une séance reportée l'occupe", async () => {
        expect((await valider("seance_annulee_ignoree")).violations).toEqual([]);
        expect((await valider("seance_reportee_compte")).violations).toEqual([salle(115)]);
    });
});
