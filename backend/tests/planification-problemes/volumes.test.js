// Rôle : problèmes de volume (EDT-09 P2) : heures sans place, séances à reprogrammer, retards, et le « pourquoi » d'une semaine sans créneau.
import { ANALYSES_MAX, bilansDesVolumes, partAttendue, pourquoiSansPlace, problemesDeVolume } from "../../services/planification/problemes/volumes.js";
import { AUJOURDHUI, DATES, indexFictif, seance } from "./jeuFictif.js";

const periode = { id_periode: 1, date_debut: "2034-09-04", nb_semaines: 16 };
const enseignement = (id, champs = {}) => ({
    id_enseignement: id, id_periode: 1, heures_prevues: 12, groupes: [11], principal: 1000, id_cours: 100, ...champs,
});
const bilansAu = (aujourdhui, seances, liste) => bilansDesVolumes({ enseignements: liste, seances, periodes: [periode], aujourdhui, tolerance: 3 });
const bilans = (seances, liste = [enseignement(500)]) => bilansAu("2034-10-02", seances, liste);

test("la part attendue suit les semaines écoulées, nulle avant le début, plafonnée à la fin", () => {
    expect(partAttendue(periode, "2034-09-01")).toBe(0);
    expect(partAttendue(periode, "2034-10-02")).toBe(4 / 16);
    expect(partAttendue(periode, "2035-06-01")).toBe(1);
    expect(partAttendue({ ...periode, nb_semaines: null }, "2034-10-02")).toBe(4 / 16);
});

test("heures sans place = prévues moins planifiées ; une séance annulée ou à reprogrammer ne compte pas", () => {
    const [b] = bilans([
        { id_enseignement: 500, statut: "planifie", heures: 1.5 },
        { id_enseignement: 500, statut: "realise", heures: 1.5 },
        { id_enseignement: 500, statut: "annule", heures: 1.5 },
        { id_enseignement: 500, statut: "a_reprogrammer", heures: 1.5 },
    ]);
    expect(b).toMatchObject({ heures_planifiees: 3, heures_realisees: 1.5, non_planifie: 9 });
});

test("une séance réalisée mais écartée par l'administration ne compte pas dans le réalisé", () => {
    const [b] = bilans([{ id_enseignement: 500, statut: "realise", heures: 1.5, ecartee: true }]);
    expect(b.heures_realisees).toBe(0);
});

test("en retard quand l'attendu dépasse le réalisé de plus que la tolérance", () => {
    // 4 semaines sur 16 de 32 h : 8 h attendues
    expect(bilans([], [enseignement(500, { heures_prevues: 32 })])[0].en_retard).toBe(true);
    expect(bilans([{ id_enseignement: 500, statut: "realise", heures: 5 }], [enseignement(500, { heures_prevues: 32 })])[0].en_retard).toBe(false);
});

const options = { dates: DATES, aujourdhui: AUJOURDHUI };

test("pourquoi : un vacataire sans disponibilité est refusé sur chaque créneau de la semaine", () => {
    const resultat = pourquoiSansPlace(indexFictif(), enseignement(500, { principal: 1002 }), options);
    expect(resultat).toEqual({ creneaux: 3, libres: 0, causes: [{ code: "enseignant_indisponible", creneaux: 3 }] });
});

test("pourquoi : un créneau où le groupe est pris compte sa cause, les autres sont libres", () => {
    const index = indexFictif({ seances: [seance(9, { id_groupe: 10, id_enseignement: null, id_user_enseignant: 1001, id_salle: 2 })] });
    expect(pourquoiSansPlace(index, enseignement(500), options)).toEqual({ creneaux: 3, libres: 2, causes: [{ code: "conflit_groupe", creneaux: 1 }] });
});

test("pourquoi : sans salle assez grande, chaque créneau dit « aucune salle »", () => {
    const index = indexFictif({ salles: [{ id_salle: 1, id_campus: 1, disponible: true, capacite: 10, capacite_max: 10, type_salle: "TD", equipements: [] }] });
    expect(pourquoiSansPlace(index, enseignement(500), options).causes).toEqual([{ code: "aucune_salle", creneaux: 3 }]);
});

test("pourquoi : rien à calculer sans enseignant principal, et les jours passés sont exclus", () => {
    expect(pourquoiSansPlace(indexFictif(), enseignement(500, { principal: null }), options)).toBeNull();
    expect(pourquoiSansPlace(indexFictif(), enseignement(500), { dates: DATES, aujourdhui: DATES[1] }).creneaux).toBe(1);
});

test("problèmes de volume : heures sans place (en heures), séances à reprogrammer par enseignement, retards", () => {
    const liste = [enseignement(500), enseignement(501, { groupes: [12], principal: null })];
    const resultat = problemesDeVolume({
        enseignements: liste,
        bilans: bilansAu("2035-06-01", [{ id_enseignement: 501, statut: "planifie", heures: 9 }], liste),
        aReprogrammer: [{ id_affectation: 7, id_enseignement: 500, id_groupe: 11 }, { id_affectation: 8, id_enseignement: 500, id_groupe: 11 }],
        index: indexFictif(),
        ...options,
    });
    expect(resultat.map((p) => p.id)).toEqual([
        "heures_sans_place:enseignement:500", "heures_sans_place:enseignement:501", "a_reprogrammer:enseignement:500",
        "en_retard:enseignement:500", "en_retard:enseignement:501",
    ]);
    expect(resultat[0]).toMatchObject({ heures: 12, heures_prevues: 12, sans_enseignant: false, creneaux: { total: 3, libres: 3 } });
    expect(resultat[1]).toMatchObject({ heures: 3, sans_enseignant: true, creneaux: null, sous_groupes: [] });
    expect(resultat[2]).toMatchObject({ seances: [7, 8], sous_groupes: [{ cle: "groupe", id: 11 }] });
});

test(`le « pourquoi » n'est calculé que pour les ${ANALYSES_MAX} enseignements les plus en manque`, () => {
    const liste = Array.from({ length: ANALYSES_MAX + 1 }, (_, i) => enseignement(600 + i, { heures_prevues: 100 - i }));
    const bilansListe = bilansAu("2034-09-01", [], liste);
    const resultat = problemesDeVolume({ enseignements: liste, bilans: bilansListe, aReprogrammer: [], index: indexFictif(), ...options });
    expect(resultat.filter((p) => p.creneaux)).toHaveLength(ANALYSES_MAX);
    expect(resultat.at(-1)).toMatchObject({ id: `heures_sans_place:enseignement:${600 + ANALYSES_MAX}`, creneaux: null });
});
