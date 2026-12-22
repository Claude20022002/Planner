/**
 * IAG-02, étape 1 : repères posés par la pseudonymisation (enseignants, groupes, filières),
 * homonymes, accents, et annuaire lu sans coordonnées (identifiant et numéro d'étudiant lus pour le
 * détecteur, jamais envoyés). Aucune base : les modèles sont simulés.
 */
import { jest } from "@jest/globals";
import { ANNUAIRE } from "./annuaire-fictif.js";

const findAll = jest.fn(async () => []);
const numeros = jest.fn(async () => [{ id_user: 40, numero_etudiant: "ETU-2034-1842" }]);
jest.unstable_mockModule("../../models/index.js", () => ({
    Users: { findAll }, Groupe: { findAll }, Filiere: { findAll }, Etudiant: { findAll: numeros },
}));
const { pseudonymiser, plier } = await import("../../services/assistantPlanification/pseudonymiser.js");
const { lireAnnuaire } = await import("../../services/assistantPlanification/annuaire.js");

test("un même enseignant garde un seul repère, nommé en entier ou par son nom", () => {
    const r = pseudonymiser("Hélène Valmont puis Mme Valmont, et valmont encore", ANNUAIRE);
    expect(r.texte).toBe("ENS-1 puis ENS-1, et ENS-1 encore");
    expect(r.table.get("ENS-1")).toEqual({ type: "enseignant", ids: [11] });
});

test("deux enseignants du même nom : le nom seul donne un repère qui les porte tous les deux", () => {
    const r = pseudonymiser("Lambrecht est absent ; Sofia Lambrecht le remplace", ANNUAIRE);
    expect(r.texte).toBe("ENS-1 est absent ; ENS-2 le remplace");
    expect(r.table.get("ENS-1")).toEqual({ type: "enseignant", ids: [13, 14] });
    expect(r.table.get("ENS-2")).toEqual({ type: "enseignant", ids: [13] });
});

test("groupes et filières deviennent des repères ; un nom de groupe partagé porte ses deux groupes", () => {
    const r = pseudonymiser("Le L2 Info TD1 de la filière INFO et le TP A passent à 32", ANNUAIRE);
    expect(r.texte).toBe("Le GRP-1 de la filière FIL-1 et le GRP-2 passent à 32");
    expect(r.table.get("GRP-2")).toEqual({ type: "groupe", ids: [31, 32] });
    expect(r.jetons).toEqual([
        { jeton: "GRP-1", type: "groupe" },
        { jeton: "FIL-1", type: "filière" },
        { jeton: "GRP-2", type: "groupe" },
    ]);
});

test("un mot qui contient un nom n'est pas remplacé (bornes de mot)", () => {
    expect(pseudonymiser("Les Valmontais et l'INFOrmation", ANNUAIRE).texte).toBe("Les Valmontais et l'INFOrmation");
});

test("le prénom seul d'un étudiant ne bloque pas ; un nom de famille en minuscules non plus", () => {
    expect(pseudonymiser("Yanis a demandé un créneau", ANNUAIRE).bloque).toBe(false);
    expect(pseudonymiser("le mot belkacemi en minuscules", ANNUAIRE).bloque).toBe(false);
});

test("plier garde la longueur du texte, émojis et majuscules spéciales compris", () => {
    for (const texte of ["Hélène", "İstanbul", "salle 🙂 B3", "Œuvre"]) expect(plier(texte)).toHaveLength(texte.length);
    expect(plier("Hélène DUCHÂTEL")).toBe("helene duchatel");
});

test("l'annuaire lit noms, identifiant et numéro des étudiants, jamais courriel ni téléphone", async () => {
    findAll.mockImplementation(async ({ where }) =>
        where?.role === "etudiant" ? [{ id_user: 40, nom: "Belkacemi", prenom: "Yanis", identifiant: "yanis.belkacemi" }] : []);
    const annuaire = await lireAnnuaire();
    const attributs = [...findAll.mock.calls, ...numeros.mock.calls].map(([options]) => options.attributes).flat();
    expect(attributs).not.toContain("email");
    expect(attributs).not.toContain("telephone");
    expect(numeros.mock.calls[0][0].attributes).toEqual(["id_user", "numero_etudiant"]);
    // le numéro est joint par l'identifiant interne, qui n'est pas gardé
    expect(annuaire.etudiants).toEqual([{ nom: "Belkacemi", prenom: "Yanis", identifiant: "yanis.belkacemi", numero: "ETU-2034-1842" }]);
});
