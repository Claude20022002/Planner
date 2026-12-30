import { analyserVacataire, creneauxEcartes, fermerCreneauxTropCourts } from "../../services/generation/timefold/vacataires.js";
import { avertissementsAvantGeneration } from "../../services/generation/timefold/avertissements.js";
import { aCorriger } from "../../services/generation/timefold/rapport.js";
import { voeuxDeLaSemaineType } from "../../services/generation/timefold/voeux.js";

// Vacataire disponible sur une partie de la période : ses créneaux trop courts ne prennent pas la semaine type

// Du mardi 1er septembre au 21 décembre 2026, 16 semaines. Créneaux de 1 h 30, deux qui se suivent chaque jour
const periode = { date_debut: "2026-09-01", date_fin: "2026-12-21", nb_semaines: 16 };
const debut = periode.date_debut;
const creneau = (id, jour, rang, suivantId = null) => ({ id, jour, rang, suivantId, debut: rang === 1 ? 540 : 660, fin: rang === 1 ? 630 : 750, regime: "initiale" });
const creneaux = [creneau(1, 2, 1, 2), creneau(2, 2, 2), creneau(3, 4, 1, 4), creneau(4, 4, 2)];
const dispo = (id_creneau, date_fin = periode.date_fin, plus = {}) => ({ id_user_enseignant: 10, id_creneau, disponible: true, date_debut: periode.date_debut, date_fin, ...plus });
const seance = (plus = {}) => ({ regime: "initiale", longueur: 1, heures: 18, parSemaine: 1, semaineDebut: null, semaineFin: null, ...plus });
const analyser = (declarations, seances = [seance()], plus = {}) => analyserVacataire({ seances, creneaux, declarations, periode, debut, ...plus });
const SEPTEMBRE = "2026-09-30";

describe("analyserVacataire", () => {
    test("régression : libre en septembre seulement, avec un autre créneau complet, le créneau court se ferme", () => {
        expect(analyser([dispo(1, SEPTEMBRE), dispo(3)])).toEqual({ aFermer: [1], manque: null });
    });

    test("sans autre créneau : il reste ouvert et le manque est annoncé", () => {
        expect(analyser([dispo(1, SEPTEMBRE)])).toEqual({ aFermer: [], manque: { seances: 1, creneaux_libres: 0 } });
    });

    test("assez de dates pour un cours court : rien ne change, une date de moins ne suffit plus", () => {
        // 1, 8, 15, 22 et 29 septembre : 5 dates de 1 h 30, donc 7 h 30
        expect(analyser([dispo(1, SEPTEMBRE)], [seance({ heures: 7.5 })])).toEqual({ aFermer: [], manque: null });
        expect(analyser([dispo(1, "2026-09-28")], [seance({ heures: 7.5 })]).manque).toEqual({ seances: 1, creneaux_libres: 0 });
        // Deux séances par semaine : deux fois moins de dates chacune
        expect(analyser([dispo(1, SEPTEMBRE), dispo(3, SEPTEMBRE)], Array(2).fill(seance({ heures: 12, parSemaine: 2 })))).toEqual({ aFermer: [], manque: null });
    });

    test("toute la période : jamais signalé, même pour un cours trop long", () => {
        expect(analyser([dispo(1)], [seance({ heures: 90 })])).toEqual({ aFermer: [], manque: null });
    });

    test("semaines du cours : seules ses dates comptent", () => {
        expect(analyser([dispo(1, SEPTEMBRE)], [seance({ heures: 6, semaineFin: 4 })])).toEqual({ aFermer: [], manque: null });
        expect(analyser([dispo(1, SEPTEMBRE)], [seance({ heures: 6, semaineDebut: 6 })]).manque).not.toBeNull();
    });

    test("une indisponibilité dans une période déclarée retire ses dates", () => {
        const absent = dispo(1, periode.date_fin, { disponible: false, date_debut: "2026-10-01" });
        expect(analyser([dispo(1), absent, dispo(3)])).toEqual({ aFermer: [1], manque: null });
    });

    test("séance de deux créneaux : la paire doit suffire, deux paires qui se chevauchent n'en font qu'une", () => {
        const double = seance({ longueur: 2, heures: 30 });
        expect(analyser([dispo(1, SEPTEMBRE), dispo(2), dispo(3), dispo(4)], [double])).toMatchObject({ manque: null, aFermer: expect.arrayContaining([1]) });
        expect(analyser([dispo(1, SEPTEMBRE), dispo(2)], [double]).manque).toEqual({ seances: 1, creneaux_libres: 0 });
        const trois = [creneau(1, 2, 1, 2), creneau(2, 2, 2, 5), { ...creneau(5, 2, 3), debut: 780, fin: 870 }, creneau(3, 4, 1, 4), creneau(4, 4, 2)];
        const declarations = [dispo(1), dispo(2), dispo(5), dispo(3, SEPTEMBRE), dispo(4, SEPTEMBRE)];
        expect(analyser(declarations, [double, double], { creneaux: trois })).toEqual({ aFermer: [], manque: { seances: 2, creneaux_libres: 1 } });
    });

    test("créneau déjà occupé : jamais fermé, et il ne compte pas comme libre", () => {
        expect(analyser([dispo(1, SEPTEMBRE), dispo(3)], [seance()], { occupes: new Set([1]) })).toEqual({ aFermer: [], manque: null });
        expect(analyser([dispo(1, SEPTEMBRE), dispo(3)], [seance()], { occupes: new Set([3]) })).toEqual({ aFermer: [], manque: { seances: 1, creneaux_libres: 0 } });
    });

    test("en cours de période : un créneau dont toutes les dates sont passées se ferme", () => {
        expect(analyser([dispo(1, SEPTEMBRE)], [seance()], { debut: "2026-10-15" }).aFermer).toEqual([1]);
    });
});

describe("dans le problème envoyé au solveur", () => {
    const index = { a: { heures_prevues: "18.00", seances_par_semaine: 1, semaine_debut: null, semaine_fin: null } };
    const lecons = [{ id: "a", regime: "initiale", longueur: 1, enseignants: [10] }];
    const fermer = (statut, voeux, declarations) =>
        fermerCreneauxTropCourts({ voeux, enseignants: [{ id_user: 10, statut }], lecons, index, occupations: [], creneaux, declarations, periode, debut });
    const eviter = { enseignantId: 10, creneauId: 1, type: "EVITER" };
    const autre = { enseignantId: 11, creneauId: 1, type: "PREFERE" };

    test("le créneau fermé remplace son vœu, sans doublon ; les autres enseignants gardent les leurs", () => {
        const { voeux, partiels, fermes } = fermer("vacataire", [eviter, autre], [dispo(1, SEPTEMBRE), dispo(3)]);
        expect([...fermes]).toEqual([[10, 1]]);
        expect(voeux).toEqual([autre, { enseignantId: 10, creneauId: 1, type: "INDISPONIBLE" }]);
        expect(partiels.size).toBe(0);
    });

    test("un permanent n'est jamais concerné", () => {
        const voeux = [eviter];
        expect(fermer("permanent", voeux, [dispo(1, SEPTEMBRE)])).toEqual({ voeux, partiels: new Map(), fermes: new Map() });
    });

    test("le manque devient un avertissement, puis une ligne du rapport", () => {
        const { voeux, partiels } = fermer("vacataire", [], [dispo(1, SEPTEMBRE)]);
        const enseignants = [{ id_user: 10, nom: "Nadia Sefrioui", statut: "vacataire", max_heures_semaine: null }];
        const avertissements = avertissementsAvantGeneration({ enseignants, voeux, partiels, lecons, creneaux });
        expect(avertissements).toEqual([{ type: "disponibilites_insuffisantes", id_user: 10, enseignant: "Nadia Sefrioui", statut: "vacataire", seances: 1, creneaux_libres: 0, partielles: true }]);
        expect(aCorriger({ avertissements })).toEqual([expect.objectContaining({ texte: expect.stringContaining("des heures risquent de manquer (1 séance par semaine, dont 0 avec assez de dates)"), lien: "/gestion/enseignants?enseignant=10" })]);
    });
});

describe("créneau fermé et séance sans place", () => {
    const info = (id_enseignement, module) => ({ id_enseignement, module });
    const index = { a: info(1, "Réseaux"), b: info(2, "Design") };
    const probleme = {
        lecons: [{ id: "a", enseignants: [10] }, { id: "b", enseignants: [11] }, { id: "occ-1", enseignants: [10], epinglee: true }],
        enseignants: [{ id: "10", nom: "Nadia Sefrioui" }, { id: "11", nom: "Adil Benkirane" }],
    };
    const corriger = (plus) => aCorriger({ ecartes: creneauxEcartes({ fermes: new Map([[10, 1]]), probleme, index, ...plus }) });

    test("la séance en conflit d'un vacataire au créneau fermé : le rapport le nomme et dit pourquoi", () => {
        const attendu = [{
            type: "creneaux_ecartes",
            texte: "Nadia Sefrioui : 1 module sans place (Réseaux), et un de ses créneaux a été écarté, car il ne couvre pas assez de dates de la période. Demandez-lui de le prolonger.",
            lien: "/gestion/enseignants?enseignant=10",
        }];
        expect(corriger({ leconsEnConflit: ["a", "b"] })).toEqual(attendu);
        // Leçon laissée sans place par le calcul, donc jamais déployée
        expect(corriger({ enseignements: [{ id_enseignement: 1, complet: false, lecons_non_placees: 1 }] }).at(-1)).toEqual(attendu[0]);
    });

    test("tout est placé, ou la séance sans place est celle d'un autre : rien à dire", () => {
        expect(corriger({ enseignements: [{ id_enseignement: 1, complet: true, lecons_non_placees: 0 }] })).toEqual([]);
        expect(corriger({ leconsEnConflit: ["b", "occ-1"] })).toEqual([]);
    });
});

describe("vœux datés, puis fermeture", () => {
    test("un créneau de septembre préféré ne compte pas comme vœu et se ferme ; le vœu du créneau complet reste", () => {
        const enseignants = [{ id_user: 10, statut: "vacataire" }];
        const declarations = [dispo(1, SEPTEMBRE, { preference: "prefere" }), dispo(3, periode.date_fin, { preference: "eviter" })];
        const { voeux, voeuxCourts } = voeuxDeLaSemaineType({ enseignants, declarations, creneaux, periode });
        const lecons = [{ id: "a", enseignants: [10], regime: "initiale", longueur: 1 }];
        const index = { a: { heures_prevues: 18, seances_par_semaine: 1, semaine_debut: null, semaine_fin: null } };
        const retenus = fermerCreneauxTropCourts({ voeux, enseignants, lecons, index, occupations: [], creneaux, declarations, periode, debut });
        const types = Object.fromEntries(retenus.voeux.map((v) => [v.creneauId, v.type]));
        expect(types).toEqual({ 1: "INDISPONIBLE", 2: "INDISPONIBLE", 3: "EVITER", 4: "INDISPONIBLE" });
        expect(retenus.voeux).toHaveLength(4);
        expect([voeuxCourts, retenus.fermes.get(10)]).toEqual([1, 1]);
    });

    test("le rapport dit les deux, chacun une fois", () => {
        const ecartes = [{ id_user: 10, enseignant: "Nadia Sefrioui", creneaux: 1, modules: ["Réseaux"] }];
        expect(aCorriger({ ecartes, voeuxCourts: 1 }).map((p) => p.type)).toEqual(["creneaux_ecartes", "voeux_courts"]);
    });
});
