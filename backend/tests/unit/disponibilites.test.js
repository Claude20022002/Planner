// Rôle : vérifier les dates et les identifiants des déclarations sans base de données.
import { jest } from "@jest/globals";

const calendrier = { date_debut: "2027-01-10", date_fin: "2027-01-20" };
const enseignant = { id_user: 12, role: "enseignant" };
const declaration = {
    id_disponibilite: 4,
    id_user_enseignant: enseignant.id_user,
    ...calendrier,
    set: jest.fn(function (champs) { Object.assign(this, champs); }),
    save: jest.fn().mockResolvedValue(undefined),
    update: jest.fn().mockResolvedValue(undefined),
};
const Disponibilite = {
    build: jest.fn((champs) => ({ ...declaration, ...champs })),
    create: jest.fn().mockResolvedValue(declaration),
    findByPk: jest.fn().mockResolvedValue(declaration),
};

jest.unstable_mockModule("../../models/index.js", () => ({ Disponibilite, Creneau: {}, Users: {} }));
jest.unstable_mockModule("../../models/acces.js", () => ({ enTransaction: (executer) => executer({ LOCK: { UPDATE: "UPDATE" } }) }));
jest.unstable_mockModule("../../services/enseignants/portee.js", () => ({ aUnServiceDansPortee: jest.fn() }));
jest.unstable_mockModule("../../services/habilitations/matrice.js", () => ({ aDroit: jest.fn(), droitSansPortee: jest.fn() }));
jest.unstable_mockModule("../../middleware/index.js", () => ({ authenticateToken: jest.fn(), requireAdmin: jest.fn(), requireEnseignant: jest.fn() }));
jest.unstable_mockModule("../../middleware/habilitationMiddleware.js", () => ({ exigerDroitOuSoi: () => jest.fn() }));

const { default: routeur } = await import("../../routes/disponibiliteRoutes.js");
const reponse = () => ({ status: jest.fn().mockReturnThis(), json: jest.fn() });

const ecrire = async (methode, body) => {
    const { route } = routeur.stack.find((couche) => couche.route?.methods[methode]);
    const res = reponse();
    await route.stack.at(-1).handle({ user: enseignant, params: { id: 4 }, body }, res);
    return res;
};

beforeEach(() => {
    jest.clearAllMocks();
    Object.assign(declaration, calendrier);
});

test("POST valide l'ordre des deux dates", async () => {
    const res = await ecrire("post", { date_debut: calendrier.date_fin, date_fin: calendrier.date_debut });
    expect(res.status).toHaveBeenCalledWith(400);
    expect(declaration.save).not.toHaveBeenCalled();
    expect(Disponibilite.create).not.toHaveBeenCalled();
});

test.each([
    { date_fin: "2027-01-09" },
    { date_debut: "2027-01-21" },
])("PUT valide la date modifiée avec la date enregistrée (%j)", async (champs) => {
    const res = await ecrire("put", champs);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(declaration.save).not.toHaveBeenCalled();
    expect(declaration.update).not.toHaveBeenCalled();
});

test.each(["id_enseignant", "id"])("%s attend un entier dans les limites prévues", (nom) => {
    const [lire] = routeur.params[nom] ?? [];
    expect(lire).toEqual(expect.any(Function));
    for (const valeur of ["abc", " 12", "0", "2147483648"]) {
        const res = reponse();
        const suite = jest.fn();
        lire({ params: { [nom]: valeur } }, res, suite, valeur, nom);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(suite).not.toHaveBeenCalled();
    }
    for (const valeur of ["1", "2147483647"]) {
        const req = { params: { [nom]: valeur } };
        const suite = jest.fn();
        lire(req, reponse(), suite, valeur, nom);
        expect(req.params[nom]).toBe(Number(valeur));
        expect(suite).toHaveBeenCalledTimes(1);
    }
});
