// ADM-01 (plan, § 8.1 ; avenant des douze rôles) : règles de cumul, rôles échus et valeur de
// compatibilité (V2).
import { ROLES_PERSONNEL } from "../../services/habilitations/codes.js";
import { codesRoles, codesRolesEchus, porteesToutes, rolesDepuisAncien, valeurCompatibilite, verifierRoles } from "../../services/habilitations/roles.js";

const dansUnAn = new Date(Date.now() + 365 * 24 * 3600 * 1000);
const hier = new Date(Date.now() - 24 * 3600 * 1000);

test("valeur de compatibilité : jamais « admin » sans l'administrateur système", () => {
    expect(valeurCompatibilite(ROLES_PERSONNEL)).toBe("admin"); // admin repris
    expect(valeurCompatibilite(["admin_systeme"])).toBe("admin");
    expect(valeurCompatibilite(["enseignant", "resp_pedagogique"])).toBe("enseignant"); // ancien responsable
    for (const seul of ["comptabilite", "resp_salles", "direction", "scolarite", "resp_pedagogique", "resp_planification", "vie_scolaire"]) {
        expect(valeurCompatibilite([seul])).toBe("personnel");
    }
    // L'intervenant et l'observateur n'ouvrent rien dans l'ancien code (V14, V15)
    expect(valeurCompatibilite(["intervenant"])).toBe("personnel");
    expect(valeurCompatibilite(["observateur"])).toBe("personnel");
    expect(valeurCompatibilite(["direction", "scolarite", "resp_pedagogique", "resp_salles", "comptabilite"])).toBe("personnel");
    expect(valeurCompatibilite(["etudiant"])).toBe("etudiant");
});

test("reprise depuis l'ancienne valeur : les huit rôles du personnel", () => {
    expect(ROLES_PERSONNEL).toHaveLength(8);
    expect(rolesDepuisAncien("admin")).toEqual(ROLES_PERSONNEL);
    expect(rolesDepuisAncien("enseignant")).toEqual(["enseignant"]);
    expect(rolesDepuisAncien("etudiant")).toEqual(["etudiant"]);
    expect(rolesDepuisAncien("personnel")).toEqual([]);
});

test("cumul permis, étudiant et observateur seuls, intervenant sans enseignant, parent refusé", () => {
    expect(verifierRoles(["enseignant", "resp_salles", "enseignant"])).toEqual(["enseignant", "resp_salles"]);
    expect(() => verifierRoles([])).toThrow(expect.objectContaining({ code: "role_requis" }));
    expect(() => verifierRoles(["etudiant", "enseignant"])).toThrow(expect.objectContaining({ code: "role_seul", status: 409 }));
    expect(() => verifierRoles(["chef"])).toThrow(expect.objectContaining({ code: "role_inconnu" }));
    expect(() => verifierRoles(["parent"])).toThrow(expect.objectContaining({ code: "role_non_attribuable", status: 409 }));
    // A8 : l'intervenant ne se cumule pas avec l'enseignant ; il se cumule avec le personnel
    expect(() => verifierRoles(["enseignant", "intervenant"])).toThrow(expect.objectContaining({ code: "intervenant_enseignant", status: 409 }));
    expect(verifierRoles(["intervenant", "direction"])).toEqual(["intervenant", "direction"]);
});

test("l'observateur : seul, avec une portée et une date de fin à venir (A11, A12)", () => {
    const portees = [{ role: "observateur", type: "ecole" }];
    expect(() => verifierRoles(["observateur", "direction"], portees, { finLe: dansUnAn })).toThrow(expect.objectContaining({ code: "role_seul", status: 409 }));
    expect(() => verifierRoles(["observateur"], portees)).toThrow(expect.objectContaining({ code: "date_fin_requise", status: 400 }));
    expect(() => verifierRoles(["observateur"], portees, { finLe: hier })).toThrow(expect.objectContaining({ code: "date_fin_requise" }));
    expect(() => verifierRoles(["observateur"], [], { finLe: dansUnAn })).toThrow(expect.objectContaining({ code: "portee_requise" }));
    expect(verifierRoles(["observateur"], [{ role: "observateur", type: "filiere", id_filiere: 3 }], { finLe: dansUnAn })).toEqual(["observateur"]);
});

test("les rôles à portée : portée exigée pour chacun, portée refusée sans son rôle", () => {
    expect(() => verifierRoles(["resp_pedagogique"])).toThrow(expect.objectContaining({ code: "portee_requise" }));
    expect(() => verifierRoles(["resp_planification"])).toThrow(expect.objectContaining({ code: "portee_requise" }));
    expect(() => verifierRoles(["direction"], [{ role: "resp_pedagogique", type: "ecole" }])).toThrow(expect.objectContaining({ code: "portee_invalide" }));
    expect(verifierRoles(["resp_pedagogique"], [{ role: "resp_pedagogique", type: "ecole" }])).toEqual(["resp_pedagogique"]);
    expect(verifierRoles(["resp_planification"], [{ role: "resp_planification", type: "ecole" }])).toEqual(["resp_planification"]);
});

test("un rôle échu ne compte plus, et ses portées non plus", () => {
    const user = {
        rolesComptes: [
            { role: "observateur", fin_le: hier },
            { role: "enseignant", fin_le: null },
        ],
        porteesRoles: [{ role: "observateur", type: "ecole" }],
    };
    expect(codesRoles(user)).toEqual(["enseignant"]);
    expect(codesRolesEchus(user)).toEqual(["observateur"]);
    expect(porteesToutes(user)).toEqual([]);
});

test("les rôles non chargés ne se devinent pas", () => {
    expect(() => codesRoles({ id_user: 1, role: "admin" })).toThrow("non chargés");
});
