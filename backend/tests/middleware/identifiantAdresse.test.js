/**
 * Lecture stricte de l'identifiant de l'adresse, seule (utils/identifiantAdresse.js) puis dans les
 * trois gardes « soi ». Le compte de la session est le 12 (ou le 10) ; pas de base de données.
 */
import { jest } from "@jest/globals";
import { exigerDroitOuSoi, exigerSoi } from "../../middleware/habilitationMiddleware.js";
import { requireOwnResourceOrAdmin } from "../../middleware/roleMiddleware.js";
import { lireIdentifiant } from "../../utils/identifiantAdresse.js";

const ILLISIBLES = ["12e1", "10e-1", "12.0", "12abc", " 12", "12 ", "+12", "-12", "012", "0x0c", "0", "", "abc", undefined, null, "2147483648", "99999999999"];

/** Passe une garde et rend « suite » ou le statut du refus. */
const passer = (garde, user, id) => {
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
    const req = { user, params: { id } };
    const next = jest.fn();
    garde(req, res, next);
    return { issue: next.mock.calls.length ? "suite" : res.status.mock.calls[0][0], estSoi: Boolean(req.estSoi) };
};
const compte = (id_user, role = "etudiant", roleAttribue = role) => ({ id_user, role, rolesComptes: [{ role: roleAttribue, fin_le: null }], porteesRoles: [] });

describe("lireIdentifiant", () => {
    test.each([["1", 1], ["12", 12], [12, 12], ["2147483647", 2147483647]])("%p est lu", (valeur, attendu) => {
        expect(lireIdentifiant(valeur)).toBe(attendu);
    });
    test.each(ILLISIBLES.map((v) => [v]))("%p est illisible", (valeur) => {
        expect(lireIdentifiant(valeur)).toBeNull();
    });
});

describe.each([
    ["exigerSoi", exigerSoi()],
    ["exigerDroitOuSoi", exigerDroitOuSoi("comptes.ecrire")],
    ["requireOwnResourceOrAdmin", requireOwnResourceOrAdmin()],
])("%s", (nom, garde) => {
    test("son identifiant passe, celui d'un autre est refusé", () => {
        expect(passer(garde, compte(12), "12").issue).toBe("suite");
        expect(passer(garde, compte(12), "120").issue).toBe(403);
    });
    test.each(ILLISIBLES.map((v) => [v]))("%p n'est jamais « soi »", (valeur) => {
        for (const id of [10, 12]) expect(passer(garde, compte(id), valeur)).toEqual({ issue: 403, estSoi: false });
    });
});

test("avec le droit plus large, un identifiant illisible répond 400 et un identifiant ordinaire passe", () => {
    const admin = compte(1, "admin", "admin_systeme");
    for (const garde of [exigerDroitOuSoi("comptes.ecrire"), requireOwnResourceOrAdmin()]) {
        expect(passer(garde, admin, "120").issue).toBe("suite");
        expect(passer(garde, admin, "12e1").issue).toBe(400);
    }
});
