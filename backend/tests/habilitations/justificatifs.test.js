// VSC-03a (plan, § 5) : deux droits nommés, l'étudiant dépose, la scolarité traite, personne d'autre.
import { DROITS, aDroit } from "../../services/habilitations/matrice.js";
import { CODES_ROLES } from "../../services/habilitations/codes.js";
import { compte } from "./compte.js";

const rolesDuDroit = (droit) => DROITS[droit].roles.map((r) => r.split(":")[0]);

test("seul l'étudiant dépose, seule la scolarité traite", () => {
    expect(rolesDuDroit("justificatifs.deposer")).toEqual(["etudiant"]);
    expect(rolesDuDroit("justificatifs.traiter")).toEqual(["scolarite"]);
});

test.each(CODES_ROLES.filter((r) => r !== "scolarite"))("le rôle %s ne traite pas les justificatifs", (role) => {
    expect(aDroit(compte([role]), "justificatifs.traiter")).toBe(false);
});

test.each(CODES_ROLES.filter((r) => r !== "etudiant"))("le rôle %s ne dépose pas de justificatif", (role) => {
    expect(aDroit(compte([role]), "justificatifs.deposer")).toBe(false);
});

test("ni la direction, ni l'administrateur système, ni l'enseignant ne lisent un justificatif", () => {
    for (const role of ["direction", "admin_systeme", "enseignant", "resp_pedagogique"]) {
        expect(aDroit(compte([role]), "justificatifs.traiter")).toBe(false);
    }
});
