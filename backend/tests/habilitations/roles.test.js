// ADM-01 (plan, § 8.1) : règles de cumul et valeur de compatibilité (V2).
import { ROLES_PERSONNEL } from "../../services/habilitations/codes.js";
import { codesRoles, rolesDepuisAncien, valeurCompatibilite, verifierRoles } from "../../services/habilitations/roles.js";

test("valeur de compatibilité : jamais « admin » sans l'administrateur système", () => {
    expect(valeurCompatibilite(ROLES_PERSONNEL)).toBe("admin"); // admin repris
    expect(valeurCompatibilite(["admin_systeme"])).toBe("admin");
    expect(valeurCompatibilite(["enseignant", "resp_pedagogique"])).toBe("enseignant"); // ancien responsable
    for (const seul of ["comptabilite", "resp_salles", "direction", "scolarite", "resp_pedagogique"]) {
        expect(valeurCompatibilite([seul])).toBe("personnel");
    }
    expect(valeurCompatibilite(["direction", "scolarite", "resp_pedagogique", "resp_salles", "comptabilite"])).toBe("personnel");
    expect(valeurCompatibilite(["etudiant"])).toBe("etudiant");
});

test("reprise depuis l'ancienne valeur", () => {
    expect(rolesDepuisAncien("admin")).toEqual(ROLES_PERSONNEL);
    expect(rolesDepuisAncien("enseignant")).toEqual(["enseignant"]);
    expect(rolesDepuisAncien("etudiant")).toEqual(["etudiant"]);
    expect(rolesDepuisAncien("personnel")).toEqual([]);
});

test("cumul permis, étudiant seul, parent refusé, rôle 4 avec portée", () => {
    expect(verifierRoles(["enseignant", "resp_salles", "enseignant"])).toEqual(["enseignant", "resp_salles"]);
    expect(() => verifierRoles([])).toThrow(expect.objectContaining({ code: "role_requis" }));
    expect(() => verifierRoles(["etudiant", "enseignant"])).toThrow(expect.objectContaining({ code: "etudiant_seul", status: 409 }));
    expect(() => verifierRoles(["parent"])).toThrow(expect.objectContaining({ code: "role_non_attribuable", status: 409 }));
    expect(() => verifierRoles(["chef"])).toThrow(expect.objectContaining({ code: "role_inconnu" }));
    expect(() => verifierRoles(["resp_pedagogique"])).toThrow(expect.objectContaining({ code: "portee_requise" }));
    expect(() => verifierRoles(["direction"], [{ role: "resp_pedagogique", type: "ecole" }])).toThrow(expect.objectContaining({ code: "portee_invalide" }));
    expect(verifierRoles(["resp_pedagogique"], [{ role: "resp_pedagogique", type: "ecole" }])).toEqual(["resp_pedagogique"]);
});

test("les rôles non chargés ne se devinent pas", () => {
    expect(() => codesRoles({ id_user: 1, role: "admin" })).toThrow("non chargés");
});
