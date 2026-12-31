import { detailDirect, erreursFrequentes } from "../../../shared/quiz/studio/detailDirect.js";
import { DUREE_QUESTION, dureePour } from "../../../shared/quiz/studio/direct.js";
import { QUESTION, SIX_TYPES } from "../helpers/questionsDirect.js";

/** Rôle : ce que la classe a réussi ou manqué, et temps laissé selon le type (QJE-19, lot 2). */

test("association : réponses justes par ligne, une ligne vide compte comme manquée", () => {
    const reponses = [{ p1: "p1", p2: "p3" }, { p1: "p1", p2: "p2", p3: "p3" }, { p1: "d1" }];
    expect(detailDirect(QUESTION.association, reponses)).toEqual({ par_element: [{ id: "p1", justes: 2 }, { id: "p2", justes: 1 }, { id: "p3", justes: 1 }], points: null });
});

test("texte à trous : réponses justes par trou, jugées comme à la correction", () => {
    const reponses = [{ 1: "dns.", 2: "DHCP" }, { 1: "ARP", 2: "ARP" }, { 2: "DHCP" }];
    expect(detailDirect(QUESTION.texte_trous, reponses).par_element).toEqual([{ id: "1", justes: 1 }, { id: "2", justes: 2 }]);
});

test("image : points arrondis, dans le même ordre quelle que soit l'arrivée des réponses", () => {
    const reponses = [{ x: 50.4, y: 9.6 }, { x: 12.5, y: 80 }, { x: 12.6, y: 3 }];
    const attendus = [{ x: 13, y: 3 }, { x: 13, y: 80 }, { x: 50, y: 10 }];
    expect(detailDirect(QUESTION.zone_image, reponses)).toEqual({ par_element: null, points: attendus });
    expect(detailDirect(QUESTION.zone_image, [...reponses].reverse()).points).toEqual(attendus);
});

test("sans réponse : des zéros et aucun point", () => {
    expect(detailDirect(QUESTION.association, []).par_element.map((l) => l.justes)).toEqual([0, 0, 0]);
    expect(detailDirect(QUESTION.zone_image, []).points).toEqual([]);
});

test.each(SIX_TYPES)("%s : pas de détail par élément, ses barres ou son nuage suffisent", (type) => {
    expect(detailDirect(QUESTION[type], [])).toEqual({ par_element: null, points: null });
    expect(erreursFrequentes(QUESTION[type], [])).toBeNull();
});

test("erreurs d'un trou : les textes faux seulement, réunis, cinq au plus, les plus fréquents d'abord", () => {
    const saisies = ["ARP", "arp", "DNS", "", undefined, "A", "B", "C", "D", "E"];
    const [premier, second] = erreursFrequentes(QUESTION.texte_trous, saisies.map((texte) => ({ 1: texte })));
    expect(premier.id).toBe("1");
    expect(premier.textes).toHaveLength(5);
    expect(premier.textes[0]).toEqual({ texte: "ARP", nombre: 2 });
    expect(JSON.stringify(premier.textes)).not.toContain("DNS");
    expect(second).toEqual({ id: "2", textes: [] });
});

describe("Temps pour répondre", () => {
    test.each([["association", 60], ["texte_trous", 60], ["zone_image", 30], ["choix_unique", 20], ["ordre", 20]])("%s : %i secondes au moins", (type, attendu) => {
        expect(dureePour({ type }, undefined)).toBe(attendu);
        expect(dureePour({ type, duree_s: null }, 20)).toBe(attendu);
    });

    test("la durée réglée par l'enseignant est gardée, même plus courte ; une durée de lancement plus longue aussi", () => {
        expect(dureePour({ type: "association", duree_s: 15 }, 90)).toBe(15);
        expect(dureePour({ type: "association" }, 90)).toBe(90);
        expect(dureePour({ type: "zone_image" }, 999)).toBe(DUREE_QUESTION.max);
    });

    test("sans question projetée : celle de la diffusion", () => {
        expect(dureePour(undefined, 30)).toBe(30);
    });
});
