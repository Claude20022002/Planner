// Rôle : vérifier les instantanés et les destinataires des publications d'EDT-09.
import { jest } from "@jest/globals";
import { Op } from "sequelize";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { Affectation, Appartenir, Creneau, EnseignementGroupe, EnvoiEdt, Evenement, Filiere, Groupe, Notification, Users } from "../../models/index.js";

const enregistrerSeance = jest.fn();
jest.unstable_mockModule("../../services/planning/seances.js", () => ({
    enregistrerSeance,
    notifierChangementSeance: jest.fn(),
    supprimerSeance: jest.fn(),
    verifierSeance: jest.fn(),
    ViolationsBloquantes: class extends Error {},
}));

const { createAffectation } = await import("../../controllers/affectationController.js");
const { publierEdtDuMois } = await import("../../services/calendrier/envoiEdt.js");
const { publierSeance } = await import("../../services/calendrier/versionPubliee.js");

const mois = "2027-03";
const admin = { id_user: 9, role: "admin" };
const groupe = { id_groupe: 1, id_filiere: 1, nom_groupe: "TD 1" };
const sousGroupe = { id_groupe: 2, id_filiere: 1, id_groupe_parent: 1, nom_groupe: "TP 1" };
const groupeMutualise = { id_groupe: 3, id_filiere: 1, nom_groupe: "TD 2" };
const ancien = 21;
const nouveau = 22;
const autre = 23;
const seance = (id_affectation, id_user_enseignant = nouveau) => ({
    id_affectation, id_user_enseignant, id_groupe: 1, id_enseignement: 41, id_creneau: 31, id_salle: null,
    date_seance: `${mois}-09`, statut: "planifie",
    enseignant: { prenom: "Camille", nom: "Essai" },
    cours: { nom_cours: "Réseaux" }, creneau: Creneau.build({ heure_debut: "10:00:00", heure_fin: "11:00:00" }),
});
const ligne = (id, id_user_enseignant = ancien) => ({
    id, id_user_enseignant, id_creneau: 31, id_salle: null, salle: null, cours: "Réseaux", type: null,
    enseignant: "Camille Essai", date: `${mois}-09`, debut: "10:00", fin: "11:00", statut: "planifie",
});

let versions;
let transaction;
const publier = () => publierEdtDuMois(admin, { mois, id_filiere: 1 });
const creer = () => new Promise((resolve, reject) => createAffectation({ body: {}, user: admin }, {
    status(code) { return { json: (corps) => resolve({ code, corps }) }; },
}, reject));

const version = (id, lignes) => {
    const envoi = { id_groupe: id, id_envoi: id, mois, seances: lignes, envoye_le: new Date("2027-03-01") };
    envoi.update = jest.fn(async (champs) => Object.assign(envoi, champs));
    versions.set(id, envoi);
    return envoi;
};

beforeEach(() => {
    versions = new Map();
    transaction = { LOCK: { UPDATE: "UPDATE" }, afterCommit: jest.fn() };
    jest.spyOn(etablissementParDefaut().sequelize, "transaction").mockImplementation(async (fn) => {
        const avant = new Map([...versions].map(([id, envoi]) => [id, envoi.seances]));
        try {
            return await fn(transaction);
        } catch (erreur) {
            for (const [id, seances] of avant) versions.get(id).seances = seances;
            throw erreur;
        }
    });
    jest.spyOn(Filiere, "findByPk").mockResolvedValue({ id_filiere: 1, code_filiere: "FIC" });
    jest.spyOn(Groupe, "findAll").mockImplementation(async ({ where }) => {
        const ids = where.id_groupe;
        const groupes = [groupe, sousGroupe, groupeMutualise];
        return ids ? groupes.filter((g) => ids.includes(g.id_groupe)) : groupes;
    });
    jest.spyOn(EnseignementGroupe, "findAll").mockImplementation(async ({ where }) =>
        where.id_enseignement ? [{ id_groupe: groupeMutualise.id_groupe }] : []);
    jest.spyOn(Affectation, "findAll").mockResolvedValue([seance(1), seance(2, autre)]);
    jest.spyOn(Affectation, "findByPk").mockResolvedValue(seance(1));
    jest.spyOn(Evenement, "findAll").mockResolvedValue([]);
    jest.spyOn(EnvoiEdt, "findOne").mockImplementation(async ({ where }) => versions.get(where.id_groupe) ?? null);
    jest.spyOn(EnvoiEdt, "findAll").mockImplementation(async ({ where }) => {
        const cibles = where[Op.or]?.[1] ?? where;
        return cibles.mois ? [...versions.values()].filter((v) => cibles.id_groupe.includes(v.id_groupe)) : [];
    });
    jest.spyOn(EnvoiEdt, "create").mockImplementation(async ({ id_groupe, seances }) => version(id_groupe, seances));
    jest.spyOn(Appartenir, "findAll").mockResolvedValue([]);
    jest.spyOn(Users, "findByPk").mockResolvedValue({});
    jest.spyOn(Users, "findAll").mockImplementation(async ({ where }) => where.id_user.map((id_user) => ({ id_user })));
    jest.spyOn(Notification, "bulkCreate").mockResolvedValue([]);
    jest.spyOn(Notification, "create").mockResolvedValue({});
    enregistrerSeance.mockReset().mockResolvedValue({ affectation: seance(1), violations: [], force: false });
});
afterEach(() => jest.restoreAllMocks());

test("première publication : écrit même une classe vide ou sans étudiant actif", async () => {
    Affectation.findAll.mockResolvedValueOnce([]).mockResolvedValueOnce([seance(1)]).mockResolvedValueOnce([]);
    expect(await publier()).toMatchObject({ classes: 3, vide: 3 });
    expect([...versions.values()].map((v) => v.seances.length)).toEqual([0, 1, 0]);
    expect(Notification.bulkCreate).toHaveBeenCalledTimes(1);
    expect(Notification.bulkCreate).toHaveBeenCalledWith([expect.objectContaining({ id_user: nouveau })], {
        transaction, individualHooks: true,
    });
});

test("republie les snapshots et regroupe les changements malgré les doublons et les homonymes", async () => {
    for (const g of [groupe, sousGroupe, groupeMutualise]) version(g.id_groupe, [ligne(1), ligne(2, autre)]);
    await publier();
    const [notifications] = Notification.bulkCreate.mock.calls[0];
    expect(notifications.map((n) => n.id_user).sort()).toEqual([ancien, nouveau]);
    expect(notifications.map((n) => n.message)).toEqual(["Modifié : Réseaux (changement d'enseignant)", "Modifié : Réseaux (changement d'enseignant)"]);
    expect([...versions.values()].every((v) => v.seances[0].id_user_enseignant === nouveau)).toBe(true);
    await publier();
    expect(Notification.bulkCreate).toHaveBeenCalledTimes(1);
});

test("création sur un mois publié : une seule écriture par cible et un message par destinataire", async () => {
    const parent = version(groupe.id_groupe, []);
    const mutualise = version(groupeMutualise.id_groupe, []);
    Appartenir.findAll.mockResolvedValue([{ id_user_etudiant: 71 }, { id_user_etudiant: 71 }, { id_user_etudiant: 72 }]);
    expect(await creer()).toMatchObject({ code: 201, corps: { publication: "faite" } });
    expect(parent.update).toHaveBeenCalledTimes(1);
    expect(mutualise.update).toHaveBeenCalledTimes(1);
    expect(Appartenir.findAll).toHaveBeenCalledWith(expect.objectContaining({ where: { id_groupe: [1, 3] } }));
    expect(Notification.create.mock.calls.map(([n]) => n.id_user)).toEqual([nouveau, 71, 72]);
});

test("création sur un mois jamais publié : prévient uniquement l'enseignant", async () => {
    expect(await creer()).toMatchObject({ code: 201, corps: { publication: "sans_objet" } });
    expect(Affectation.findByPk).toHaveBeenCalledTimes(1);
    expect(Notification.create.mock.calls.map(([n]) => n.id_user)).toEqual([nouveau]);
    expect(Notification.bulkCreate).not.toHaveBeenCalled();
});

test("un échec de publication laisse la séance enregistrée et n'envoie aucune alerte", async () => {
    const envoi = version(groupe.id_groupe, []);
    envoi.update.mockRejectedValue(new Error("Écriture du snapshot impossible"));
    const journal = jest.spyOn(console, "error").mockImplementation(() => {});
    expect(await creer()).toMatchObject({ code: 201, corps: { publication: "echec" } });
    expect(enregistrerSeance).toHaveBeenCalledTimes(1);
    expect(journal).toHaveBeenCalledWith("Publication de la nouvelle séance impossible", { id_affectation: 1 });
    expect(Notification.create).not.toHaveBeenCalled();
    expect(Notification.bulkCreate).not.toHaveBeenCalled();
});

test("un échec de notification après publication conserve le statut de la publication", async () => {
    const envoi = version(groupe.id_groupe, []);
    Notification.create.mockRejectedValue(new Error("Écriture de la notification impossible"));
    const journal = jest.spyOn(console, "error").mockImplementation(() => {});
    expect(await creer()).toMatchObject({ code: 201, corps: { publication: "faite" } });
    expect(envoi.seances).toContainEqual(expect.objectContaining({ id: 1 }));
    expect(journal).toHaveBeenCalledWith("Notification de la nouvelle séance impossible", { id_affectation: 1 });
});

test("la publication ponctuelle renvoie les classes effectivement écrites", async () => {
    const principale = version(groupe.id_groupe, []);
    const mutualisee = version(groupeMutualise.id_groupe, []);
    expect(await publierSeance(1)).toEqual([groupe.id_groupe, groupeMutualise.id_groupe]);
    expect(principale.update).toHaveBeenCalledWith({ seances: [expect.objectContaining({ id: 1 })] }, { transaction });
    expect(mutualisee.update).toHaveBeenCalledWith({ seances: [expect.objectContaining({ id: 1 })] }, { transaction });
    expect(EnvoiEdt.findAll).toHaveBeenCalledWith(expect.objectContaining({ transaction, lock: transaction.LOCK.UPDATE }));
});

test("si la seconde écriture échoue, la transaction annule aussi la première", async () => {
    const principale = version(groupe.id_groupe, []);
    const mutualisee = version(groupeMutualise.id_groupe, []);
    mutualisee.update.mockRejectedValue(new Error("Écriture de la seconde classe impossible"));
    await expect(publierSeance(1)).rejects.toThrow("Écriture de la seconde classe impossible");
    expect(principale.update).toHaveBeenCalledWith(expect.anything(), { transaction });
    expect(principale.seances).toEqual([]);
    expect(mutualisee.seances).toEqual([]);
});
