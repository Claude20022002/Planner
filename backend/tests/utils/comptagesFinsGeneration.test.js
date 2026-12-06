import { tousLesComptages } from "../../services/generation/timefold/comptagesFins.js";
import { aCorriger } from "../../services/generation/timefold/rapport.js";

// Comptages fins (MOT-14) : salles aux heures des enseignants, plafond de la journée, séances doubles.
// Grille : deux jours de trois créneaux d'une heure qui se suivent (6 h en tout)
const creneaux = [1, 2, 3, 4, 5, 6].map((id) => {
    const rang = ((id - 1) % 3) + 1;
    const suit = rang < 3;
    return { id, jour: Math.ceil(id / 3), debut: 420 + 60 * rang, fin: 480 + 60 * rang, rang, regime: "initiale", suivantId: suit ? id + 1 : null, finAvecSuivant: suit ? 540 + 60 * rang : null };
});
const salles = [
    { id: 1, type: "amphi", capacite: 100, equipements: [] },
    { id: 2, type: "cours", capacite: 30, equipements: [] },
    { id: 3, type: "cours", capacite: 30, equipements: [] },
];
let suite = 0;
const lecon = (plus = {}) => {
    suite += 1;
    return { id: `l${suite}`, enseignementId: suite, type: "TD", regime: "initiale", longueur: 1, enseignants: [1000 + suite], feuilles: [2000 + suite], effectif: 20, typeSalleRequis: null, equipementsRequis: [], distanciel: false, epinglee: false, ...plus };
};
const n = (nombre, plus) => Array.from({ length: nombre }, () => lecon(plus));
const occupation = (plus) => ({ id: `occ-${(suite += 1)}`, longueur: 1, enseignants: [], feuilles: [], salle: null, creneau: { id: 1 }, epinglee: true, ...plus });
const compter = (lecons, plus = {}) => tousLesComptages({ lecons, creneaux, salles, voeux: [], enseignants: [{ id_user: 7, nom: "Salma Idrissi" }], ...plus });
const sauf = (lecons, ...ouverts) => lecons.flatMap((l) => l.enseignants.flatMap((e) => creneaux.filter((c) => !ouverts.includes(c.id)).map((c) => ({ enseignantId: e, creneauId: c.id, type: "INDISPONIBLE" }))));

describe("tousLesComptages", () => {
    test("salles : assez d'heures dans la semaine, pas aux heures où les enseignants sont libres", () => {
        const deux = n(2, { typeSalleRequis: "amphi" });
        expect(compter(deux, { voeux: sauf(deux, 1, 2) })).toEqual([]);
        const trois = n(3, { typeSalleRequis: "amphi" });
        expect(compter(trois, { voeux: sauf(trois, 1, 2) })).toEqual([{ type: "salles_insuffisantes", salles: 1, types: ["amphi"], seances: 3, heures_besoin: 3, heures_offertes: 2, par_disponibilites: true }]);
        // Déjà signalée sans les disponibilités : une seule fois, par le comptage de base
        const sept = n(7, { typeSalleRequis: "amphi" });
        const dits = compter(sept, { voeux: sauf(sept, 1, 2) }).filter((a) => a.type === "salles_insuffisantes");
        expect(dits).toHaveLength(1);
        expect(dits[0].par_disponibilites).toBeUndefined();
    });

    test("groupe et enseignant : le plafond du jour réduit l'offre, ce qui est déjà pris aussi", () => {
        const plafonds = { groupe: 120, enseignant: 120 };
        expect(compter(n(4, { feuilles: [1] }), { plafonds })).toEqual([]);
        expect(compter(n(5, { feuilles: [1] }), { plafonds })).toEqual([{ type: "groupe_surcharge", plafond: true, id_groupe: 1, seances: 5, heures_besoin: 5, heures_offertes: 4 }]);
        expect(compter(n(5, { enseignants: [7] }), { plafonds })).toEqual([{ type: "enseignant_surcharge", plafond: true, id_user: 7, enseignant: "Salma Idrissi", seances: 5, heures_besoin: 5, heures_offertes: 4 }]);
        // Une heure déjà prise le lundi (doublée : comptée une fois) entame le plafond
        const prise = () => occupation({ feuilles: [1] });
        expect(compter(n(3, { feuilles: [1] }), { plafonds, occupations: [prise(), prise()] })).toEqual([]);
        expect(compter(n(4, { feuilles: [1] }), { plafonds, occupations: [prise(), prise()] })).toEqual([expect.objectContaining({ heures_offertes: 3 })]);
    });

    test("groupe : les heures où ses enseignants sont libres", () => {
        const trois = n(3, { feuilles: [1] });
        expect(compter(trois, { voeux: sauf(trois, 1, 2, 4) })).toEqual([]);
        expect(compter(trois, { voeux: sauf(trois, 1, 2) })).toEqual([expect.objectContaining({ type: "groupe_surcharge", plafond: true, heures_offertes: 2 })]);
    });

    test("séances doubles : une par demi-journée de trois créneaux", () => {
        const doubles = { longueur: 2 };
        expect(compter(n(2, { ...doubles, feuilles: [1] }))).toEqual([]);
        expect(compter(n(3, { ...doubles, feuilles: [1] }))).toEqual([{ type: "doubles_insuffisantes", qui: "groupe", id_groupe: 1, seances: 3, places: 2 }]);
        expect(compter(n(3, { ...doubles, enseignants: [7] }))).toEqual([{ type: "doubles_insuffisantes", qui: "enseignant", id_user: 7, enseignant: "Salma Idrissi", seances: 3, places: 2 }]);
        // Deux salles de cours logent quatre séances doubles, pas cinq ; les simples ne comptent pas
        expect(compter([...n(4, { ...doubles, typeSalleRequis: "cours" }), ...n(4, { typeSalleRequis: "cours" })])).toEqual([]);
        expect(compter(n(5, { ...doubles, typeSalleRequis: "cours" }))).toEqual([{ type: "doubles_insuffisantes", qui: "salles", salles: 2, types: ["cours"], seances: 5, places: 4 }]);
    });

    test("séances doubles : comptées à part des simples, deux de suite tiennent, et pas redites", () => {
        // Deux jours de quatre créneaux, soit tous liés, soit le quatrième à part (une double et deux simples par jour)
        const grille = (lies) => [1, 2, 3, 4, 5, 6, 7, 8].map((id) => {
            const rang = ((id - 1) % 4) + 1;
            const suit = rang < (lies ? 4 : 3);
            return { id, jour: Math.ceil(id / 4), debut: 420 + 60 * rang, fin: 480 + 60 * rang, rang, regime: "initiale", suivantId: suit ? id + 1 : null, finAvecSuivant: suit ? 540 + 60 * rang : null };
        });
        const double = { longueur: 2, feuilles: [1] };
        expect(compter(n(4, double), { creneaux: grille(true) })).toEqual([]);
        expect(compter([...n(3, double), lecon({ feuilles: [1] })], { creneaux: grille(false) })).toEqual([expect.objectContaining({ qui: "groupe", seances: 3, places: 2 })]);
        const amphi = { typeSalleRequis: "amphi" };
        expect(compter([...n(3, { ...amphi, longueur: 2 }), lecon(amphi)], { creneaux: grille(false) })).toEqual([expect.objectContaining({ qui: "salles", seances: 3, places: 2 })]);
        // Trop d'heures ET trop de doubles : seul le manque d'heures est dit
        expect(compter(n(5, { ...amphi, longueur: 2 }), { creneaux: grille(false) }).map((a) => a.type)).toEqual(["salles_insuffisantes"]);
    });

    test("séances doubles : un créneau déjà pris au milieu ferme la demi-journée", () => {
        const milieu = occupation({ feuilles: [1], creneau: { id: 2 } });
        expect(compter(n(2, { longueur: 2, feuilles: [1] }), { occupations: [milieu] })).toEqual([expect.objectContaining({ type: "doubles_insuffisantes", places: 1 })]);
        const salle = occupation({ salle: { id: 1 }, creneau: { id: 2 } });
        expect(compter(n(2, { longueur: 2, typeSalleRequis: "amphi" }), { occupations: [salle] })).toEqual([expect.objectContaining({ qui: "salles", places: 1 })]);
    });

    test("une personne déjà signalée ne l'est pas deux fois, et une séance sans créneau ne compte pas", () => {
        expect(compter(n(7, { feuilles: [1] }), { plafonds: { groupe: 60, enseignant: 60 } }).filter((a) => a.type === "groupe_surcharge")).toEqual([expect.not.objectContaining({ plafond: true })]);
        expect(compter(n(5, { enseignants: [7] }), { plafonds: { groupe: 600, enseignant: 60 }, avertissements: [{ type: "disponibilites_insuffisantes", id_user: 7 }] })).toEqual([]);
        expect(compter([lecon({ regime: "alternance", feuilles: [1] })])).toEqual([expect.objectContaining({ type: "aucun_creneau" })]);
        // Deux sous-groupes aux mêmes séances : un seul signalement
        expect(compter(n(3, { longueur: 2, feuilles: [1, 2] }))).toHaveLength(1);
    });

    test("phrases et liens", () => {
        const fenetre = n(3, { typeSalleRequis: "amphi" });
        const avertissements = [
            ...compter(fenetre, { voeux: sauf(fenetre, 1, 2) }),
            ...compter(n(5, { feuilles: [1] }), { plafonds: { groupe: 120, enseignant: 600 } }).map((a) => ({ ...a, groupe: "TD A" })),
            ...compter(n(5, { enseignants: [7] }), { plafonds: { groupe: 600, enseignant: 120 } }),
            ...compter(n(3, { longueur: 2, feuilles: [1] })).map((a) => ({ ...a, groupe: "TD A" })),
            ...compter(n(3, { longueur: 2, enseignants: [7] })),
            ...compter(n(5, { longueur: 2, typeSalleRequis: "cours" })),
        ];
        const points = aCorriger({ avertissements });
        expect(points.map((p) => p.texte)).toEqual([
            "Salles (1 salle de type « amphi ») : 3 séances ne vont que là, 3 h par semaine pour 2 h aux heures où leurs enseignants sont libres. Ajoutez une salle ou ouvrez des créneaux aux enseignants.",
            "Groupe TD A : 5 séances, 5 h par semaine pour 4 h possibles, plafond de la journée et disponibilités des enseignants compris. Étalez la semaine type ou ouvrez des créneaux.",
            "Salma Idrissi : 5 séances, 5 h par semaine pour 4 h possibles, plafond de la journée compris. Confiez une partie des cours.",
            "Groupe TD A : 3 séances de deux créneaux à placer, la semaine n'en loge que 2. Ouvrez des demi-journées ou scindez des séances.",
            "Salma Idrissi : 3 séances de deux créneaux à placer, la semaine n'en loge que 2. Ouvrez des demi-journées ou scindez des séances.",
            "Salles (2 salles de type « cours ») : 5 séances de deux créneaux à placer, la semaine n'en loge que 4. Ouvrez des demi-journées ou scindez des séances.",
        ]);
        expect(points.every((p) => p.lien.startsWith("/gestion/"))).toBe(true);
    });
});
