/** Contrôles unitaires du repère hors ligne et de ses bornes. */
import { randomBytes, randomUUID } from "node:crypto";
import { dansEtablissement } from "../../contexte/etablissement.js";
import { creerRepere, echeanceDe, heuresValides, jourDe, lireLot, lireRepere } from "../../services/presences/repereHorsLigne.js";

const scope = { hote: "ecole.test", user: { id_user: 1 }, id: 2, appareil: randomUUID() };
const jour = "2026-11-30";
const ancre = Date.parse(`${jour}T12:00:00Z`);
const donnees = { jour, ancre, echeance: echeanceDe(jour), revision: 0 };
const cle = () => randomBytes(32).toString("hex");
let ancienne;

beforeEach(() => {
    ancienne = process.env.APPEL_HORS_LIGNE_CLES;
    process.env.APPEL_HORS_LIGNE_CLES = `courante:${cle()}`;
});
afterEach(() => {
    if (ancienne === undefined) delete process.env.APPEL_HORS_LIGNE_CLES;
    else process.env.APPEL_HORS_LIGNE_CLES = ancienne;
});

test("le repère signé isole hôte, école, compte, séance et appareil", () => {
    const dansAlpha = (suite) => dansEtablissement({ nom: "alpha" }, suite);
    const dansBeta = (suite) => dansEtablissement({ nom: "beta" }, suite);
    const preparation = dansAlpha(() => creerRepere(scope, donnees));
    expect(dansAlpha(() => lireRepere(scope, preparation.repere)).cle).toBe(preparation.cle);
    expect(() => dansBeta(() => lireRepere(scope, preparation.repere))).toThrow(/retiré/);
    for (const variante of [{ hote: "ailleurs.test" }, { user: { id_user: 2 } }, { id: 3 }, { appareil: randomUUID() }]) {
        expect(() => dansAlpha(() => lireRepere({ ...scope, ...variante }, preparation.repere))).toThrow(/retiré/);
    }
    const signe = preparation.repere;
    const modifie = `${signe.slice(0, -1)}${signe.at(-1) === "A" ? "B" : "A"}`;
    expect(() => dansAlpha(() => lireRepere(scope, modifie))).toThrow(/peut plus être ouverte/);
});

test("une rotation d'urgence rend la préparation illisible", () => {
    dansEtablissement({ nom: "alpha" }, () => {
        const { repere } = creerRepere(scope, donnees);
        process.env.APPEL_HORS_LIGNE_CLES = `nouvelle:${cle()}`;
        expect(() => lireRepere(scope, repere)).toThrow(/peut plus être ouverte/);
    });
});

test("l'échéance est le premier instant après le septième jour de l'école", () => {
    expect(jourDe(donnees.echeance - 1)).toBe("2026-12-07");
    expect(jourDe(donnees.echeance)).toBe("2026-12-08");
    expect(jourDe(echeanceDe("2026-03-22") - 1)).toBe("2026-03-29");
    expect(jourDe(echeanceDe("2026-03-22"))).toBe("2026-03-30");
});

test("l'heure déclarée reste à dix minutes au plus du repère monotone", () => {
    const fin = { declare: ancre + 620_000, ecoule: 20_000 };
    const reception = fin.declare + 100;
    expect(heuresValides({ fin, choix: [] }, donnees, reception)).toBe(true);
    expect(heuresValides({ fin: { ...fin, ecoule: 19_999 }, choix: [] }, donnees, reception)).toBe(false);
    expect(heuresValides({ fin, choix: [{ declare: ancre, ecoule: 20_001 }] }, donnees, reception)).toBe(false);
    expect(heuresValides({ fin, choix: [] }, donnees, donnees.echeance)).toBe(false);
});

test("un choix l'après-midi peut être reçu le lendemain mais une saisie de nuit est refusée", () => {
    const fin = { declare: ancre, ecoule: 0 };
    const demain = Date.parse("2026-12-01T12:00:00Z");
    expect(heuresValides({ fin, choix: [] }, donnees, demain)).toBe(true);
    expect(heuresValides({ fin: { declare: demain, ecoule: demain - ancre }, choix: [] }, donnees, demain)).toBe(false);
});

test("le lot est canonisé par identifiant et rejette les dates hors plage", () => {
    const fin = { declare: ancre, ecoule: 0 };
    const choix = [{ ...fin, id: 3, statut: "retard" }, { ...fin, id: 1, statut: "present" }];
    const lot = { lot: randomUUID(), fin, choix };
    expect(lireLot(lot).choix.map((c) => c.id)).toEqual([1, 3]);
    expect(() => lireLot({ ...lot, fin: { ...fin, declare: Number.MAX_SAFE_INTEGER } })).toThrow(/illisible/);
});
