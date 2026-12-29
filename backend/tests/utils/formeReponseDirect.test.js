import { TEXTE_MAX, formeValide, reponseVide } from "../../../shared/quiz/studio/formeReponse.js";
import { avecTirage, montrerQuestion } from "../../../shared/quiz/studio/tirageDirect.js";
import { QUESTION, REPONDRE_JUSTE, SIX_TYPES, TROIS_TYPES } from "../helpers/questionsDirect.js";

/** Rôle : contrôle de forme d'une réponse au quiz en direct (QJE-19, lot 2), type par type. */

const TOUS = [...SIX_TYPES, ...TROIS_TYPES];
const montree = Object.fromEntries(TOUS.map((type) => [type, montrerQuestion(avecTirage(QUESTION[type]))]));
const LONG = "a".repeat(TEXTE_MAX + 1);

test.each(TOUS)("%s : la forme habituelle est acceptée, avec ou sans tirage", (type) => {
    const sansTirage = montrerQuestion(QUESTION[type]);
    expect(formeValide(montree[type], REPONDRE_JUSTE[type](montree[type]))).toBe(true);
    expect(formeValide(sansTirage, REPONDRE_JUSTE[type](sansTirage))).toBe(true);
});

test("une réponse remplie en partie est acceptée", () => {
    expect(formeValide(montree.association, { p2: "r1" })).toBe(true);
    expect(formeValide(montree.texte_trous, { 1: "ARP" })).toBe(true);
    expect(formeValide(montree.choix_multiple, ["o3"])).toBe(true);
});

test.each([
    ["choix_unique", "option inconnue", "o9"],
    ["choix_unique", "liste", ["o1"]],
    ["choix_multiple", "option inconnue", ["o1", "o9"]],
    ["choix_multiple", "option en double", ["o1", "o1"]],
    ["choix_multiple", "texte seul", "o1"],
    ["vrai_faux", "texte", "true"],
    ["vrai_faux", "nombre", 1],
    ["numerique", "objet", { valeur: 8 }],
    ["numerique", "texte trop long", "8".repeat(TEXTE_MAX + 1)],
    ["reponse_courte", "nombre", 12],
    ["reponse_courte", "liste", ["DNS"]],
    ["reponse_courte", "texte trop long", LONG],
    ["ordre", "élément inconnu", ["r1", "r2", "r3", "r9"]],
    ["ordre", "élément en double", ["r1", "r2", "r3", "r3"]],
    ["ordre", "élément manquant", ["r1", "r2", "r3"]],
    ["ordre", "identifiant d'origine", ["e1", "e2", "e3", "e4"]],
    ["ordre", "objet", { 0: "r1" }],
    ["association", "ligne inconnue", { p9: "r1" }],
    ["association", "repère inconnu", { p1: "r9" }],
    ["association", "identifiant d'origine", { p1: "p1" }],
    ["association", "repère en double", { p1: "r1", p2: "r1" }],
    ["association", "mauvais type de repère", { p1: 1 }],
    ["association", "liste", ["r1", "r2"]],
    ["texte_trous", "trou inconnu", { 3: "DNS" }],
    ["texte_trous", "nom hérité d'un objet", { constructor: "DNS" }],
    ["texte_trous", "texte trop long", { 1: LONG }],
    ["texte_trous", "valeur hors de la liste", { 2: "DNS" }],
    ["texte_trous", "mauvais type", { 1: 12 }],
    ["texte_trous", "texte seul", "DNS"],
    ["zone_image", "x au-dessus de 100", { x: 100.1, y: 10 }],
    ["zone_image", "y négatif", { x: 10, y: -1 }],
    ["zone_image", "coordonnée en texte", { x: "10", y: 10 }],
    ["zone_image", "coordonnée absente", { x: 10 }],
    ["zone_image", "coordonnée non finie", { x: Number.NaN, y: 10 }],
    ["zone_image", "champ en trop", { x: 10, y: 10, juste: true }],
    ["zone_image", "liste", [10, 10]],
])("%s : refusé, %s", (type, _cas, reponse) => {
    expect(formeValide(montree[type], reponse)).toBe(false);
});

test("un type qui ne se joue pas en direct, ou inconnu, n'accepte rien", () => {
    expect(formeValide(montrerQuestion(QUESTION.reponse_libre), "Relie des réseaux")).toBe(false);
    expect(formeValide({ type: "constructor" }, "o1")).toBe(false);
});

test("réponse vide : rien de rempli ; faux et zéro sont des réponses", () => {
    for (const vide of [undefined, null, "", [], {}, { 1: "", 2: "  " }]) expect(reponseVide(vide)).toBe(true);
    for (const pleine of [false, 0, "o1", ["o1"], { 1: "DNS", 2: "" }, { x: 0, y: 0 }]) expect(reponseVide(pleine)).toBe(false);
});
