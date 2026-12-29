// Rôle : MOB-24, lot B : le titre d'un enseignant, son contrôle à l'écriture et sa vue pour l'étudiant, sans base.
import { jest } from "@jest/globals";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { ecrireMaFiche } from "../../services/enseignants/fiche.js";
import { titreDe, vueEnseignant } from "../../services/enseignants/titres.js";

const modeles = etablissementParDefaut().modeles;
const prof = { id_user: 7, role: "enseignant", actif: true, rolesComptes: [{ role: "enseignant" }], porteesRoles: [] };
const compte = { id_user: 7, nom: "Exemple", prenom: "Camille", actif: true, ficheEnseignant: { titre: "Dr" } };

afterEach(() => jest.restoreAllMocks());

test("la vue donne le nom et le titre choisi, et rien d'autre du compte", () => {
    expect(vueEnseignant({ ...compte, email: "prof@example.test", ficheEnseignant: { titre: "Dr", bureau: "B12" } }))
        .toEqual({ id_user: 7, nom: "Exemple", prenom: "Camille", titre: "Dr" });
    expect(vueEnseignant(null)).toBeNull();
});

test.each([
    ["sans fiche", { ...compte, ficheEnseignant: null }],
    ["fiche sans titre", { ...compte, ficheEnseignant: { titre: null } }],
    ["grade rempli par l'administration", { ...compte, ficheEnseignant: null, grade: "Professeur" }],
    ["compte désactivé", { ...compte, actif: false }],
    ["état du compte non lu", { ...compte, actif: undefined }],
])("aucun titre montré : %s", (_cas, valeur) => {
    expect(titreDe(valeur)).toBeNull();
    expect(vueEnseignant(valeur)).toEqual({ id_user: 7, nom: "Exemple", prenom: "Camille" });
});

test.each(["Professeur", "dr", " Dr ", "Dr<b>", "D".repeat(400), 1, true, ["Dr"], { titre: "Dr" }, undefined])(
    "un titre hors de la liste est refusé avant toute lecture en base (%j)", async (titre) => {
        const verrou = jest.spyOn(modeles.Users, "findByPk");
        await expect(ecrireMaFiche(prof, { titre })).rejects.toMatchObject({ status: 400, code: "FICHE_ENSEIGNANT_INVALIDE" });
        expect(verrou).not.toHaveBeenCalled();
    });

test("un compte qui n'est pas enseignant n'écrit aucun titre", async () => {
    await expect(ecrireMaFiche({ ...prof, role: "etudiant", rolesComptes: [{ role: "etudiant" }] }, { titre: "Dr" })).rejects.toMatchObject({ status: 403 });
});
