/**
 * IAG-02 étape 3, question 4 : chaque source du jeu suit l'une des deux règles. Une source relue
 * par sa version (ou ligne par ligne) n'a que des modèles horodatés ; une source dont un modèle n'a
 * pas d'horodatage est relue à chaque usage. Les dépendances visent des sources déjà vues.
 * Aucune base : on lit la définition des modèles.
 */
import * as modeles from "../../models/index.js";
import { SEANCES, SOURCES } from "../../services/assistantPlanification/sourcesJeu.js";

const TOUTES = [SEANCES, ...SOURCES];
const horodate = (nom) => {
    const modele = modeles[nom];
    expect(modele).toBeDefined();
    return modele.options.timestamps !== false && Boolean(modele.rawAttributes.updatedAt);
};

test("chaque source déclare une règle connue, un nom unique et ses modèles", () => {
    expect(new Set(TOUTES.map((s) => s.nom)).size).toBe(TOUTES.length);
    for (const source of TOUTES) {
        expect(["lignes", "version", "relireToujours"]).toContain(source.regle);
        expect(source.modeles.length).toBeGreaterThan(0);
        expect(typeof source.lire).toBe("function");
    }
});

test("une source à version ou ligne par ligne n'a que des modèles horodatés, et une requête de version", () => {
    for (const source of TOUTES.filter((s) => s.regle !== "relireToujours")) {
        for (const nom of source.modeles) expect([source.nom, nom, horodate(nom)]).toEqual([source.nom, nom, true]);
        expect(typeof source.version).toBe("function");
    }
});

test("une source relue à chaque usage a un modèle sans horodatage, et pas de version", () => {
    const relues = TOUTES.filter((s) => s.regle === "relireToujours");
    expect(relues.map((s) => s.nom).sort()).toEqual(["marges", "parametres", "plages"]);
    for (const source of relues) {
        expect([source.nom, source.modeles.some((nom) => !horodate(nom))]).toEqual([source.nom, true]);
        expect(source.version).toBeUndefined();
    }
});

test("une dépendance vise une source vue avant, et les séances dépendent des créneaux", () => {
    const vues = new Set();
    for (const source of SOURCES) {
        for (const autre of source.dependDe ?? []) expect([source.nom, vues.has(autre)]).toEqual([source.nom, true]);
        vues.add(source.nom);
    }
    expect(SEANCES.dependDe).toEqual(["creneaux"]);
    for (const autre of SEANCES.dependDe) expect(vues.has(autre)).toBe(true);
});

test("les sources à portée viennent après celles qu'elles lisent", () => {
    const ordre = SOURCES.map((s) => s.nom);
    expect(ordre.indexOf("enseignements")).toBeGreaterThan(ordre.indexOf("periodes"));
    expect(ordre.indexOf("cours")).toBeGreaterThan(ordre.indexOf("enseignements"));
    expect(SOURCES.filter((s) => s.portee).map((s) => s.nom)).toEqual(["enseignements", "cours"]);
});
