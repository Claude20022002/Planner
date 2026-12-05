import { admet, comptagesAvantGeneration } from "../../services/generation/timefold/comptages.js";
import { aCorriger } from "../../services/generation/timefold/rapport.js";

// Comptages avant la génération (MOT-14) : ce que la semaine type ne peut pas contenir, à coup sûr.
// Grille : lundi et mardi, deux créneaux de 1 h 30 qui se suivent (6 h en tout)
const creneaux = [1, 2, 3, 4].map((id) => {
    const second = id % 2 === 0;
    return { id, jour: Math.ceil(id / 2), debut: second ? 570 : 480, fin: second ? 660 : 570, rang: second ? 2 : 1, regime: "initiale", suivantId: second ? null : id + 1, finAvecSuivant: second ? null : 660 };
});
const salles = [
    { id: 1, type: "amphi", capacite: 100, equipements: [] },
    { id: 2, type: "cours", capacite: 30, equipements: ["projecteur"] },
    { id: 3, type: "cours", capacite: 30, equipements: [] },
];
let suite = 0;
const lecon = (plus = {}) => {
    suite += 1;
    return { id: `l${suite}`, enseignementId: suite, type: "TD", regime: "initiale", longueur: 1, enseignants: [1000 + suite], feuilles: [2000 + suite], effectif: 20, typeSalleRequis: null, equipementsRequis: [], distanciel: false, epinglee: false, ...plus };
};
const n = (nombre, plus) => Array.from({ length: nombre }, () => lecon(plus));
const occupation = (plus) => ({ id: `occ-${(suite += 1)}`, longueur: 1, enseignants: [], feuilles: [], salle: null, creneau: { id: 1 }, epinglee: true, ...plus });
const compter = (lecons, plus = {}) => comptagesAvantGeneration({ lecons, creneaux, salles, voeux: [], enseignants: [{ id_user: 7, nom: "Salma Idrissi" }], ...plus });
const indisponible = (enseignantId, ...ids) => ids.map((creneauId) => ({ enseignantId, creneauId, type: "INDISPONIBLE" }));

describe("comptagesAvantGeneration", () => {
    test("salles : juste assez n'est pas signalé, une séance de plus l'est, avec la plus petite famille", () => {
        expect(compter(n(4, { typeSalleRequis: "amphi" }))).toEqual([]);
        expect(compter(n(5, { typeSalleRequis: "amphi" }))).toEqual([{ type: "salles_insuffisantes", salles: 1, types: ["amphi"], seances: 5, heures_besoin: 7.5, heures_offertes: 6 }]);
        // Le projecteur restreint à une salle : elle seule est dite, pas les deux salles de cours
        expect(compter([...n(5, { equipementsRequis: ["projecteur"] }), ...n(4, { typeSalleRequis: "cours" })])).toEqual([expect.objectContaining({ salles: 1, types: ["cours"], seances: 5 })]);
    });

    test("salles : deux familles qui se croisent se comptent ensemble", () => {
        const trois = [...salles, { id: 4, type: "cours", capacite: 60, equipements: [] }];
        // « projecteur » : salle 2 ; « 25 places » en cours : 2, 3 et 4 ; « 50 places » : 1 et 4
        const lecons = [...n(8, { effectif: 50 }), ...n(8, { typeSalleRequis: "cours" })];
        expect(compter(lecons, { salles: trois })).toEqual([]);
        expect(compter([...lecons, lecon({ typeSalleRequis: "cours" })], { salles: trois })).toEqual([expect.objectContaining({ type: "salles_insuffisantes", salles: 4, seances: 17 })]);
    });

    test("une occupation retire le créneau de sa salle, une seule fois même doublée", () => {
        const quatre = n(4, { typeSalleRequis: "amphi" });
        const occupe = () => occupation({ salle: { id: 1 } });
        expect(compter(quatre, { occupations: [occupe()] })).toEqual([expect.objectContaining({ heures_offertes: 4.5 })]);
        expect(compter(n(3, { typeSalleRequis: "amphi" }), { occupations: [occupe(), occupe()] })).toEqual([]);
    });

    test("enseignant : plus d'heures que la semaine n'en a, ou que ses indisponibilités n'en laissent", () => {
        expect(compter(n(4, { enseignants: [7] }))).toEqual([]);
        expect(compter(n(5, { enseignants: [7] }))).toEqual([{ type: "enseignant_surcharge", id_user: 7, enseignant: "Salma Idrissi", seances: 5, heures_besoin: 7.5, heures_offertes: 6, par_indisponibilites: false }]);
        const voeux = indisponible(7, 1);
        expect(compter(n(3, { enseignants: [7] }), { voeux })).toEqual([]);
        expect(compter(n(4, { enseignants: [7] }), { voeux })).toEqual([expect.objectContaining({ type: "enseignant_surcharge", heures_offertes: 4.5, par_indisponibilites: true })]);
        // Déjà dit par avertissements.js : pas redit
        expect(compter(n(4, { enseignants: [7] }), { voeux, avertissements: [{ type: "disponibilites_insuffisantes", id_user: 7 }] })).toEqual([]);
    });

    test("groupe : les sous-groupes aux mêmes séances ne sont dits qu'une fois", () => {
        expect(compter(n(4, { feuilles: [1, 2] }))).toEqual([]);
        expect(compter(n(5, { feuilles: [1, 2] }))).toEqual([{ type: "groupe_surcharge", id_groupe: 1, seances: 5, heures_besoin: 7.5, heures_offertes: 6 }]);
        expect(compter(n(4, { feuilles: [1] }), { occupations: [occupation({ feuilles: [1] })] })).toEqual([expect.objectContaining({ type: "groupe_surcharge", heures_offertes: 4.5 })]);
    });

    test("chaque séance est comptée à sa durée la plus courte", () => {
        // Créneaux de 1 h et de 2 h : au plus court, trois séances ne sont pas un manque certain, quatre oui
        const inegaux = [{ ...creneaux[0], fin: 540, suivantId: null, finAvecSuivant: null }, { ...creneaux[1], debut: 540, fin: 660 }];
        expect(compter(n(3, { feuilles: [1] }), { creneaux: inegaux })).toEqual([]);
        expect(compter(n(4, { feuilles: [1] }), { creneaux: inegaux })).toEqual([expect.objectContaining({ heures_besoin: 4, heures_offertes: 3 })]);
    });

    test("deux grilles qui se chevauchent ne comptent pas deux fois le même temps", () => {
        const autre = creneaux.map((c) => ({ ...c, id: c.id + 10, regime: "continue", suivantId: c.suivantId && c.suivantId + 10 }));
        const lecons = [...n(3, { feuilles: [1] }), ...n(2, { feuilles: [1], regime: "continue" })];
        expect(compter(lecons, { creneaux: [...creneaux, ...autre] })).toEqual([expect.objectContaining({ type: "groupe_surcharge", heures_besoin: 7.5, heures_offertes: 6 })]);
    });

    test("séance sans salle (type, places, équipement) ou sans créneau, une fois par enseignement", () => {
        const sansSalle = n(2, { typeSalleRequis: "amphi", effectif: 101, enseignementId: 50 });
        expect(compter(sansSalle, { index: { [sansSalle[0].id]: { module: "Algèbre" } } })).toEqual([{ type: "aucune_salle", id_enseignement: 50, module: "Algèbre", type_seance: "TD", type_salle: "amphi", effectif: 101, equipements: false, salles: 3 }]);
        expect(compter([lecon({ distanciel: true, effectif: 500 })])).toEqual([]);
        expect(compter([lecon({ regime: "alternance" })])).toEqual([expect.objectContaining({ type: "aucun_creneau" })]);
        // Deux enseignants libres chacun la moitié du temps, jamais ensemble
        const voeux = [...indisponible(7, 1, 2), ...indisponible(8, 3, 4)];
        expect(compter([lecon({ enseignants: [7, 8] })], { voeux })).toEqual([expect.objectContaining({ type: "aucun_creneau" })]);
    });

    test("chaque manque a sa phrase et son lien dans le rapport", () => {
        const avertissements = [
            ...compter(n(5, { typeSalleRequis: "amphi", enseignants: [7] }), { voeux: indisponible(7, 1) }),
            ...compter(n(5, { feuilles: [1] })).map((a) => ({ ...a, groupe: "TD A" })),
            ...compter([lecon({ effectif: 400, enseignementId: 9 }), lecon({ regime: "alternance", enseignementId: 10 })]),
        ];
        const points = aCorriger({ avertissements });
        expect(points.map((p) => p.type)).toEqual(["salles_insuffisantes", "enseignant_surcharge", "groupe_surcharge", "aucune_salle", "aucun_creneau"]);
        expect(points[0].texte).toBe("Salles (1 salle de type « amphi ») : 5 séances ne vont que là, 7,5 h par semaine pour 6 h ouvertes. Ajoutez une salle, ou assouplissez le type ou l'effectif.");
        expect(points[2].texte).toBe("Groupe TD A : 5 séances, 7,5 h par semaine pour 6 h de créneaux. Ouvrez des créneaux ou réduisez la semaine type.");
        for (const p of points) {
            expect(p.lien).toMatch(/^\/gestion\//);
            expect(p.texte).not.toMatch(/undefined|null|NaN/);
        }
    });

    test("admet revenu à capacite : l'effectif est comparé à la limite, et une salle sans limite garde sa capacité", () => {
        const base = { type: "cours", equipements: [] };
        const lecon = { effectif: 35, typeSalleRequis: null, equipementsRequis: [] };
        expect(admet({ ...base, capacite: 30, limite: 40 }, lecon)).toBe(true);
        expect(admet({ ...base, capacite: 40, limite: 30 }, lecon)).toBe(false);
        expect(admet({ ...base, capacite: 35 }, lecon)).toBe(true);
        expect(admet({ ...base, capacite: 34 }, lecon)).toBe(false);
        const seance = { id: "l", enseignementId: 1, type: "TD", regime: "initiale", longueur: 1, enseignants: [], feuilles: [], effectif: 35, typeSalleRequis: "cours", equipementsRequis: [], distanciel: false };
        const manques = (salle) => comptagesAvantGeneration({ lecons: [seance], creneaux: [], salles: [salle], voeux: [], enseignants: [] });
        expect(manques({ id: 1, ...base, capacite: 30, limite: 40 }).some((a) => a.type === "aucune_salle")).toBe(false);
        expect(manques({ id: 1, ...base, capacite: 50, limite: 30 }).some((a) => a.type === "aucune_salle")).toBe(true);
    });
});
