// Rôle : vérifier les contrôles du lot de disponibilités sans base : tout refus précède l'écriture, et la raison ne sort dans aucune erreur (MOB-23).
import { jest } from "@jest/globals";

const Disponibilite = { findAll: jest.fn(), bulkCreate: jest.fn() };
const Creneau = { count: jest.fn() };
const Users = { findByPk: jest.fn() };
const enTransaction = jest.fn((executer) => executer({ LOCK: { UPDATE: "UPDATE" } }));

jest.unstable_mockModule("../../models/index.js", () => ({ Disponibilite, Creneau, Users }));
jest.unstable_mockModule("../../models/acces.js", () => ({ enTransaction }));
jest.unstable_mockModule("../../services/enseignants/portee.js", () => ({ aUnServiceDansPortee: jest.fn() }));
jest.unstable_mockModule("../../services/habilitations/matrice.js", () => ({ aDroit: jest.fn(), droitSansPortee: jest.fn() }));
jest.unstable_mockModule("../../middleware/index.js", () => ({ authenticateToken: jest.fn(), requireAdmin: jest.fn(), requireEnseignant: jest.fn() }));
jest.unstable_mockModule("../../middleware/habilitationMiddleware.js", () => ({ exigerDroitOuSoi: () => jest.fn() }));

const { declarerLot } = await import("../../services/enseignants/disponibilites.js");
const { default: routeur } = await import("../../routes/disponibiliteRoutes.js");

const prof = { id_user: 12, role: "enseignant" };
const lot = (champs = {}) => ({ id_creneaux: [2, 4], date_debut: "2027-01-04", date_fin: "2027-06-30", disponible: true, preference: "prefere", raison_indisponibilite: null, ...champs });

beforeEach(() => {
    jest.clearAllMocks();
    Users.findByPk.mockResolvedValue({ id_user: 12 });
    Creneau.count.mockImplementation(async ({ where }) => where.id_creneau.length);
    Disponibilite.findAll.mockResolvedValue([]);
    Disponibilite.bulkCreate.mockResolvedValue([]);
});

test.each([
    ["corps absent", undefined],
    ["liste absente", lot({ id_creneaux: undefined })],
    ["liste vide", lot({ id_creneaux: [] })],
    ["101 créneaux", lot({ id_creneaux: Array.from({ length: 101 }, (_, i) => i + 1) })],
    ["créneau en double", lot({ id_creneaux: [2, 2] })],
    ["créneau en texte", lot({ id_creneaux: ["2"] })],
    ["créneau négatif", lot({ id_creneaux: [-1] })],
    ["dates inversées", lot({ date_debut: "2027-07-01" })],
    ["date absente", lot({ date_fin: undefined })],
    ["31 février", lot({ date_debut: "2027-02-31" })],
    ["état absent", lot({ disponible: undefined })],
    ["état en texte", lot({ disponible: "false" })],
    ["vœu inconnu", lot({ preference: "autre" })],
    ["raison qui n'est pas un texte", lot({ disponible: false, raison_indisponibilite: { a: 1 } })],
])("%s : 400 avant toute transaction", async (_nom, corps) => {
    const { statut, corps: reponse } = await declarerLot(prof, corps);
    expect(statut).toBe(400);
    expect(reponse.message).toEqual(expect.any(String));
    expect(enTransaction).not.toHaveBeenCalled();
});

test("cent créneaux passent ; un créneau inconnu refuse tout", async () => {
    expect((await declarerLot(prof, lot({ id_creneaux: Array.from({ length: 100 }, (_, i) => i + 1) }))).corps.creees).toBe(100);
    Disponibilite.bulkCreate.mockClear();
    Creneau.count.mockResolvedValue(1);
    expect((await declarerLot(prof, lot())).statut).toBe(400);
    expect(Disponibilite.bulkCreate).not.toHaveBeenCalled();
});

test("un enseignant n'écrit que pour lui, l'administration nomme l'enseignant", async () => {
    await declarerLot(prof, lot({ id_user_enseignant: 99 }));
    expect(Users.findByPk).toHaveBeenCalledWith(12, expect.objectContaining({ lock: "UPDATE" }));
    expect(Disponibilite.bulkCreate.mock.calls[0][0].map((d) => d.id_user_enseignant)).toEqual([12, 12]);
    const admin = { id_user: 1, role: "admin" };
    expect((await declarerLot(admin, lot())).statut).toBe(400);
    await declarerLot(admin, lot({ id_user_enseignant: 99 }));
    expect(Disponibilite.bulkCreate.mock.calls[1][0].map((d) => d.id_user_enseignant)).toEqual([99, 99]);
});

test("le vœu part avec « disponible », la raison avec « indisponible »", async () => {
    await declarerLot(prof, lot({ raison_indisponibilite: "jury" }));
    await declarerLot(prof, lot({ disponible: false, raison_indisponibilite: " jury " }));
    expect(Disponibilite.bulkCreate.mock.calls[0][0][0]).toMatchObject({ preference: "prefere", raison_indisponibilite: null });
    expect(Disponibilite.bulkCreate.mock.calls[1][0][0]).toMatchObject({ preference: "neutre", raison_indisponibilite: "jury" });
});

test("une panne de la base ne dit la raison ni dans la réponse ni dans le journal", async () => {
    const journal = jest.spyOn(console, "error").mockImplementation(() => {});
    Disponibilite.bulkCreate.mockRejectedValue(Object.assign(new Error("valeur refusée : raison privée"), { name: "SequelizeDatabaseError" }));
    const { route } = routeur.stack.find((couche) => couche.route?.path === "/lot");
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    await route.stack.at(-1).handle({ user: prof, method: "POST", originalUrl: "/api/disponibilites/lot", body: lot({ disponible: false, raison_indisponibilite: "raison privée" }) }, res);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(journal).toHaveBeenCalled();
    expect(JSON.stringify([res.json.mock.calls, journal.mock.calls])).not.toContain("raison privée");
    journal.mockRestore();
});
