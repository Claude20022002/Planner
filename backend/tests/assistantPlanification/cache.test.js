/**
 * IAG-02 étape 3 (avenant, § 8) : le cache du jeu, sur des sources simulées qui comptent leurs
 * lectures, avec une horloge simulée. Versions, relecture ligne par ligne, « à revoir » (deux
 * écritures dans la même seconde), dépendances, portée, promesse partagée, échec, borne, durée,
 * deux écoles, et hors contexte (mode strict éteint) aucune entrée. Aucune base.
 */
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { creerCache } from "../../services/assistantPlanification/cache.js";

const LUNDI = "2035-01-01";
const AUTRE_SEMAINE = "2035-01-08";
let horloge;
let ecole;
let bases;
let lectures;

const ligne = (id, valeur, extra = {}) => ({ id, valeur, maj: horloge - 60000, ...extra });
const baseNeuve = (prefixe) => ({
    seances: [ligne(1, `${prefixe}-a`, { ens: 7 }), ligne(2, `${prefixe}-b`)],
    creneaux: [ligne(1, "8h")],
    salles: [ligne(1, "S1")],
    plages: ["mardi"],
    enseignements: [ligne(7, "E7"), ligne(8, "E8")],
});
const base = () => bases.get(ecole ?? "aucune");
const versionDe = (table, liste) => liste.map((l) => ({ cle: `${table}|${l.id}`, maj: l.maj }));
const compte = (nom, quoi) => lectures.push([nom, quoi]);

const SEANCES = {
    nom: "seances",
    regle: "lignes",
    dependDe: ["creneaux"],
    version: async () => base().seances.map((l) => ({ cle: `seance|${l.id}`, id: l.id, maj: l.maj })),
    lire: async (_dates, ids) => {
        compte("seances", ids ?? "tout");
        return base().seances.filter((l) => !ids || ids.includes(l.id)).map((l) => ({ id_affectation: l.id, valeur: l.valeur, ens: l.ens }));
    },
    trier: (l) => [...l].sort((a, b) => a.id_affectation - b.id_affectation),
};
const aVersion = (nom) => ({
    nom,
    regle: "version",
    version: async () => versionDe(nom, base()[nom]),
    lire: async () => (compte(nom, "tout"), base()[nom].map((l) => l.valeur)),
});
const SOURCES = [
    aVersion("creneaux"),
    aVersion("salles"),
    { nom: "plages", regle: "relireToujours", lire: async () => (compte("plages", "tout"), [...base().plages]) },
    {
        nom: "enseignements",
        regle: "version",
        portee: ({ seances }) => [...new Set(seances.map((s) => s.ens).filter(Boolean))],
        version: async (_dates, ids) => [{ cle: `portee|${ids}`, maj: 0 }, ...versionDe("ens", base().enseignements.filter((e) => ids.includes(e.id)))],
        lire: async (_dates, ids) => (compte("enseignements", ids), base().enseignements.filter((e) => ids.includes(e.id)).map((e) => e.valeur)),
    },
];
const assembler = (_dates, l) => ({ seances: l.seances.map((s) => [s.id_affectation, s.valeur]), creneaux: l.creneaux, salles: l.salles, plages: l.plages, enseignements: l.enseignements });
const nouveauCache = (options = {}) => creerCache({ seances: SEANCES, sources: SOURCES, assembler, maintenant: () => horloge, contexte: () => ecole, ...options });
const lectureDe = (nom) => lectures.filter(([n]) => n === nom).map(([, quoi]) => quoi);

beforeEach(() => {
    horloge = Date.parse("2035-01-03T10:00:00Z");
    ecole = { nom: "ecole-1" };
    bases = new Map([[ecole, baseNeuve("e1")], ["aucune", baseNeuve("hors")]]);
    lectures = [];
});

test("même version : aucune ligne lue, les plages seules relues et comptées à part", async () => {
    const cache = nouveauCache();
    const premier = await cache.lire(LUNDI);
    expect(premier.compteur.lignesLues).toBeGreaterThan(0);
    lectures = [];
    const { jeu, compteur } = await cache.lire("2035-01-04");
    expect(compteur).toMatchObject({ lignesLues: 0, sourcesRelues: [] });
    expect(compteur.lignesSansVersion).toBe(1);
    expect(compteur.lignesDeVersion).toBeGreaterThan(0);
    expect(lectures).toEqual([["plages", "tout"]]);
    expect(jeu).toEqual(premier.jeu);
});

test("une séance modifiée : cette seule séance est relue", async () => {
    const cache = nouveauCache();
    await cache.lire(LUNDI);
    Object.assign(base().seances[1], { valeur: "e1-b2", maj: horloge - 30000 });
    lectures = [];
    const { jeu, compteur } = await cache.lire(LUNDI);
    expect(lectureDe("seances")).toEqual([[2]]);
    expect(compteur).toMatchObject({ lignesLues: 1, sourcesRelues: ["seances"] });
    expect(jeu.seances).toEqual([[1, "e1-a"], [2, "e1-b2"]]);
});

test("une séance supprimée et une autre créée : la supprimée sort, la nouvelle est lue", async () => {
    const cache = nouveauCache();
    await cache.lire(LUNDI);
    base().seances.splice(1, 1, ligne(3, "e1-c"));
    lectures = [];
    const { jeu } = await cache.lire(LUNDI);
    expect(lectureDe("seances")).toEqual([[3]]);
    expect(jeu.seances).toEqual([[1, "e1-a"], [3, "e1-c"]]);
});

test("deux écritures dans la même seconde : la ligne datée des 2 dernières secondes est relue à l'usage suivant", async () => {
    const cache = nouveauCache();
    Object.assign(base().seances[0], { valeur: "v1", maj: horloge - 500 });
    Object.assign(base().salles[0], { valeur: "S-v1", maj: horloge - 500 });
    await cache.lire(LUNDI);
    // Seconde écriture, même horodatage : la version ne change pas
    base().seances[0].valeur = "v2";
    base().salles[0].valeur = "S-v2";
    horloge += 3000;
    lectures = [];
    const { jeu } = await cache.lire(LUNDI);
    expect(lectureDe("seances")).toEqual([[1]]);
    expect(lectureDe("salles")).toEqual(["tout"]);
    expect(jeu.seances[0]).toEqual([1, "v2"]);
    expect(jeu.salles).toEqual(["S-v2"]);
    // Passé le délai, plus rien à revoir
    lectures = [];
    expect((await cache.lire(LUNDI)).compteur.lignesLues).toBe(0);
});

test("une source à version modifiée est relue seule ; un créneau changé fait relire toutes les séances", async () => {
    const cache = nouveauCache();
    await cache.lire(LUNDI);
    Object.assign(base().salles[0], { valeur: "S1bis", maj: horloge - 20000 });
    lectures = [];
    expect((await cache.lire(LUNDI)).compteur.sourcesRelues).toEqual(["salles"]);
    Object.assign(base().creneaux[0], { valeur: "9h", maj: horloge - 10000 });
    lectures = [];
    const { compteur } = await cache.lire(LUNDI);
    expect(lectureDe("seances")).toEqual(["tout"]);
    expect(compteur.sourcesRelues.sort()).toEqual(["creneaux", "seances"]);
});

test("portée : un enseignement nouvellement couvert fait relire la source à portée", async () => {
    const cache = nouveauCache();
    await cache.lire(LUNDI);
    Object.assign(base().seances[1], { ens: 8, maj: horloge - 20000 });
    lectures = [];
    const { jeu } = await cache.lire(LUNDI);
    expect(lectureDe("enseignements")).toEqual([[7, 8]]);
    expect(jeu.enseignements).toEqual(["E7", "E8"]);
});

test("deux demandes simultanées sur la même semaine : une seule lecture", async () => {
    const cache = nouveauCache();
    const [a, b] = await Promise.all([cache.lire(LUNDI), cache.lire("2035-01-05")]);
    expect(lectureDe("seances")).toEqual(["tout"]);
    expect(a).toBe(b);
});

test("une lecture qui échoue ne reste pas dans le cache", async () => {
    let echec = true;
    const fragile = { ...SOURCES[1], lire: async () => { if (echec) throw new Error("base indisponible"); return ["S1"]; } };
    const cache = nouveauCache({ sources: [SOURCES[0], fragile, ...SOURCES.slice(2)] });
    await expect(cache.lire(LUNDI)).rejects.toThrow("base indisponible");
    expect(cache.taille(ecole)).toBe(0);
    echec = false;
    lectures = [];
    await cache.lire(LUNDI);
    expect(lectureDe("seances")).toEqual(["tout"]);
});

test("borne atteinte : la semaine la moins récemment utilisée sort", async () => {
    const cache = nouveauCache({ entrees: 2 });
    await cache.lire(LUNDI);
    await cache.lire(AUTRE_SEMAINE);
    await cache.lire(LUNDI);
    await cache.lire("2035-01-15");
    expect(cache.taille(ecole)).toBe(2);
    lectures = [];
    expect((await cache.lire(LUNDI)).compteur.lignesLues).toBe(0);
    expect((await cache.lire(AUTRE_SEMAINE)).compteur.lignesLues).toBeGreaterThan(0);
});

test("durée sans usage dépassée : l'entrée sort, à l'usage comme au balayage", async () => {
    const cache = nouveauCache({ minutes: 10 });
    await cache.lire(LUNDI);
    horloge += 11 * 60000;
    lectures = [];
    expect((await cache.lire(LUNDI)).compteur.lignesLues).toBeGreaterThan(0);
    expect(lectureDe("seances")).toEqual(["tout"]);
    horloge += 11 * 60000;
    cache.balayer();
    expect(cache.taille(ecole)).toBe(0);
    cache.arreter();
});

test("deux écoles : aucune entrée partagée, chacune lit sa base", async () => {
    const cache = nouveauCache();
    const premiere = ecole;
    const seconde = { nom: "ecole-2" };
    bases.set(seconde, baseNeuve("e2"));
    const a = await cache.lire(LUNDI);
    ecole = seconde;
    lectures = [];
    const b = await cache.lire(LUNDI);
    expect(lectureDe("seances")).toEqual(["tout"]);
    expect(a.jeu.seances[0]).toEqual([1, "e1-a"]);
    expect(b.jeu.seances[0]).toEqual([1, "e2-a"]);
    expect([cache.taille(premiere), cache.taille(seconde)]).toEqual([1, 1]);
});

test("hors contexte, mode strict éteint : lecture directe, aucune entrée, pas même sous l'école par défaut", async () => {
    const strict = process.env.CONTEXTE_STRICT;
    delete process.env.CONTEXTE_STRICT;
    try {
        bases.set("aucune", baseNeuve("hors"));
        ecole = null;
        // L'accesseur réel du contexte, sans repli
        const cache = creerCache({ seances: SEANCES, sources: SOURCES, assembler, maintenant: () => horloge });
        await cache.lire(LUNDI);
        await cache.lire(LUNDI);
        expect(lectureDe("seances")).toEqual(["tout", "tout"]);
        expect(etablissementParDefaut()).not.toBeNull();
        expect(cache.taille(etablissementParDefaut())).toBe(0);
    } finally {
        if (strict !== undefined) process.env.CONTEXTE_STRICT = strict;
    }
});
