/**
 * IAG-02, étape 4 (avenant, questions 1 à 4 et 16) : la résolution d'un report et les options comparées,
 * sur le jeu fictif de l'étape 2. La séance 4217 (mardi 8 h 30, salle 101, groupe 21) est reportée au
 * jeudi : la salle 101 est prise à 14 h 30 et le groupe 21 est occupé à 16 h 30. Données inventées.
 */
import { JOURS_AVANT, JOURS_PROCHES, NOMBRE_DATES_PROCHES } from "../../services/planning/reports.js";
import { MAX_OPTIONS, datesProches, optionsDuJour } from "../../services/assistantPlanification/comparer.js";
import { fenetreDe, resoudreReport } from "../../services/assistantPlanification/resoudre.js";
import { JEUDI, LUNDI, SEANCE, jeuFictif } from "./jeu-fictif.js";

const MERCREDI = "2035-01-10"; // aucun créneau ce jour-là dans la grille fictive
const bornes = { aujourdhui: LUNDI, annee: { debut: "2034-09-01", fin: "2035-07-31" } };
const demande = (statut, nouvelle_date = JEUDI) => ({ id: 311, statut, nouvelle_date });
const options = (jeu = jeuFictif(), date = JEUDI) => optionsDuJour({ jeu, seance: SEANCE, date, regime: "initiale" });

describe("résoudre un report", () => {
    test("une demande en attente donne un report à sa date, et la garde « report en cours » ne la bloque pas", () => {
        const r = resoudreReport({ seance: "SEA-1" }, { garde: "report_en_cours", demande: demande("en_attente") }, bornes);
        expect(r).toMatchObject({ mode: "report", date: JEUDI, demande: { id: 311 } });
    });

    test("la date de la phrase l'emporte sur celle de la demande", () => {
        const r = resoudreReport({ seance: "SEA-1", date: "2035-01-16" }, { garde: "report_en_cours", demande: demande("en_attente") }, bornes);
        expect(r.date).toBe("2035-01-16");
    });

    test("une demande proposée à l'enseignant ou mise à « plus tard » donne sa raison, sans option", () => {
        expect(resoudreReport({ seance: "SEA-1" }, { garde: "report_en_cours", demande: demande("a_confirmer") }, bornes))
            .toEqual({ garde: "report_attend_enseignant" });
        expect(resoudreReport({ seance: "SEA-1" }, { garde: "statut", demande: demande("a_reprogrammer") }, bornes))
            .toEqual({ garde: "report_plus_tard" });
    });

    test("les autres gardes de l'étape 2 tiennent, même avec une demande en attente", () => {
        for (const garde of ["statut", "passee_ou_du_jour", "appel_commence"]) {
            expect(resoudreReport({ seance: "SEA-1" }, { garde, demande: demande("en_attente") }, bornes)).toEqual({ garde });
        }
    });

    test("sans demande, c'est un déplacement, et il faut une date (q. 1, réponse A)", () => {
        expect(resoudreReport({ seance: "SEA-1", date: JEUDI }, { garde: null, demande: null }, bornes)).toMatchObject({ mode: "deplacement", demande: null });
        expect(resoudreReport({ seance: "SEA-1" }, { garde: null, demande: null }, bornes)).toEqual({ question: "date_absente" });
    });

    test("une date passée, du jour ou hors de l'année donne une question", () => {
        expect(resoudreReport({ seance: "SEA-1", date: LUNDI }, { garde: null, demande: null }, bornes)).toEqual({ question: "date_passee" });
        expect(resoudreReport({ seance: "SEA-1", date: "2035-09-03" }, { garde: null, demande: null }, bornes)).toEqual({ question: "date_hors_annee" });
    });

    test("la fenêtre est celle du report qui existe : à venir, dans l'année, sans la date demandée", () => {
        const fenetre = fenetreDe(JEUDI, bornes);
        expect(fenetre).not.toContain(JEUDI);
        expect(fenetre.every((d) => d > LUNDI)).toBe(true);
        expect(fenetre[0]).toBe("2035-01-09"); // J−7 tomberait avant aujourd'hui
        expect(fenetre.at(-1)).toBe("2035-02-01"); // J+21
        expect(fenetreDe("2035-02-15", bornes)).toHaveLength(JOURS_AVANT + JOURS_PROCHES);
        expect(fenetreDe("2035-07-25", bornes).at(-1)).toBe("2035-07-31");
    });
});

describe("les options comparées", () => {
    test("à la date demandée : sans règle bloquante, classées par même heure, même salle, écart d'heure", () => {
        const r = options();
        expect(r.options.map((o) => o.place)).toEqual([
            { date: JEUDI, id_creneau: 1, id_salle: 101 },
            { date: JEUDI, id_creneau: 2, id_salle: 101 },
            { date: JEUDI, id_creneau: 3, id_salle: 101 },
            { date: JEUDI, id_creneau: 4, id_salle: 102 }, // la 101 est prise : la salle suivante, sur le même campus
        ]);
        expect(r.options.every((o) => o.violations.every((v) => !v.bloquant))).toBe(true);
        expect(r.ecartees).toEqual([{ code: "conflit_groupe", nombre: 1 }]); // 16 h 30 : le groupe 21 est occupé
    });

    test("la première est recommandée, avec sa raison ; les critères viennent du serveur", () => {
        const [premiere, , , derniere] = options().options;
        expect(premiere).toMatchObject({ rang: 1, recommandee: true, raison: "meme_jour_meme_heure_meme_salle" });
        expect(premiere.criteres).toEqual({ ecart_jours: 0, meme_heure: true, meme_salle: true, ecart_minutes: 0, places_libres: 10, voeu_contrarie: false });
        expect(derniere.criteres).toMatchObject({ meme_salle: false, ecart_minutes: 360, places_libres: 5 });
        expect(derniere.raison).toBeUndefined();
    });

    test("une option qui contrarie un vœu « à éviter » passe après les autres, et la recommandée le dit", () => {
        const jeu = jeuFictif();
        jeu.declarations.push({ id_user: 11, id_creneau: 1, date_debut: "2034-09-01", date_fin: "2035-07-31", disponible: true, preference: "eviter" });
        const r = options(jeu);
        expect(r.options.map((o) => o.place.id_creneau)).toEqual([2, 3, 4, 1]);
        expect(r.options[0].raison).toBe("voeu_tenu");
        expect(r.options[3].criteres.voeu_contrarie).toBe(true);
    });

    test(`au plus ${MAX_OPTIONS} options`, () => {
        const jeu = jeuFictif();
        for (const [id, h] of [[6, "19:00"], [7, "20:00"]]) jeu.creneaux.push({ id_creneau: id, jour_semaine: "jeudi", heure_debut: h, heure_fin: `${h.slice(0, 2)}:50`, regime: "initiale" });
        expect(options(jeu).options).toHaveLength(MAX_OPTIONS);
    });

    test("sans place à la date demandée : la meilleure des dates les plus proches, jamais la place actuelle", () => {
        const sansRien = options(jeuFictif(), MERCREDI);
        expect(sansRien).toEqual({ options: [], ecartees: [] });
        const proches = datesProches({ jeuDe: () => jeuFictif(), seance: SEANCE, date: MERCREDI, fenetre: fenetreDe(MERCREDI, bornes), regime: "initiale" });
        expect(proches).toHaveLength(NOMBRE_DATES_PROCHES);
        // le 9 n'offre que la place actuelle de la séance ; puis les jeudis et mardis, du plus proche au plus loin
        expect(proches.map((o) => o.place.date)).toEqual(["2035-01-11", "2035-01-16", "2035-01-18", "2035-01-23"]);
        expect(proches[0]).toMatchObject({ recommandee: true, raison: "jour_le_plus_proche", criteres: { ecart_jours: 1 } });
        expect(proches.some((o) => o.place.date === SEANCE.date_seance && o.place.id_creneau === SEANCE.id_creneau)).toBe(false);
    });
});
