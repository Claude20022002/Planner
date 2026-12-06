// ADM-01 (plan, § 8.1) : la matrice des droits nommés, seule source des droits par rôle.
import { CODES_ROLES } from "../../services/habilitations/codes.js";
import { DROITS, PED_ECOLE, aDroit, droitSansPortee, droitsDe } from "../../services/habilitations/matrice.js";
import { compte } from "./compte.js";

const droitsDuRole = (role, portees) => droitsDe(compte([role], portees));

test("chaque droit a au moins un rôle, et chaque rôle cité existe", () => {
    for (const [nom, { roles }] of Object.entries(DROITS)) {
        expect(roles.length).toBeGreaterThan(0);
        for (const r of roles) expect([...CODES_ROLES, PED_ECOLE]).toContain(r);
        expect(nom).toMatch(/^[a-z_]+\.[a-z_]+$/);
    }
});

test("l'administrateur système n'a aucun droit sur les étudiants, les notes ni la finance", () => {
    const droits = droitsDuRole("admin_systeme");
    expect(droits.filter((d) => /^(etudiants|appartenances|notes|finance|presences)\./.test(d))).toEqual([]);
    expect(droits).toEqual(expect.arrayContaining(["comptes.ecrire", "comptes.roles", "journal.lire", "etablissement.ecrire"]));
});

test("la direction n'écrit que la configuration, la validation et les annonces (écarts du § 4.2)", () => {
    const ecritures = droitsDuRole("direction").filter((d) => DROITS[d].ecriture && !["notifications.soi"].includes(d));
    expect(ecritures.sort()).toEqual(["annonces.ecole", "annonces.toutes", "moteur.appliquer", "parametres.modifier", "planning.valider"]);
});

test("le parent n'a aucun droit avant ADM-05", () => {
    expect(droitsDuRole("parent")).toEqual([]);
});

test("PED-é : la portée école ouvre la génération, une portée filière non", () => {
    expect(aDroit(compte(["resp_pedagogique"], [{ type: "ecole" }]), "planning.generer")).toBe(true);
    expect(aDroit(compte(["resp_pedagogique"], [{ type: "filiere", id_filiere: 3 }]), "planning.generer")).toBe(false);
    // Un rôle 4 sans portée n'ouvre rien de ce qui exige la portée école
    expect(aDroit(compte(["resp_pedagogique"]), "planning.generer")).toBe(false);
});

test("PED* : droit présent, limité à la portée sauf pour la portée école ou un rôle sans portée", () => {
    const etroit = compte(["resp_pedagogique"], [{ type: "filiere", id_filiere: 3 }]);
    expect(aDroit(etroit, "referentiel.ecrire")).toBe(true);
    expect(droitSansPortee(etroit, "referentiel.ecrire")).toBe(false);
    expect(droitSansPortee(compte(["resp_pedagogique"], [{ type: "ecole" }]), "referentiel.ecrire")).toBe(true);
    expect(droitSansPortee(compte(["scolarite"]), "referentiel.ecrire")).toBe(true);
    // Cumul : le secrétariat lève la limite de portée du rôle 4
    expect(droitSansPortee(compte(["scolarite", "resp_pedagogique"], [{ type: "filiere", id_filiere: 3 }]), "referentiel.ecrire")).toBe(true);
});

test("un compte cumulant a la réunion des droits de ses rôles", () => {
    const cumul = droitsDe(compte(["enseignant", "resp_salles"]));
    expect(cumul).toEqual(expect.arrayContaining([...droitsDuRole("enseignant"), ...droitsDuRole("resp_salles")]));
});

test("un droit inconnu est une erreur de programmation", () => {
    expect(() => aDroit(compte(["direction"]), "inconnu.droit")).toThrow("Droit inconnu");
});
