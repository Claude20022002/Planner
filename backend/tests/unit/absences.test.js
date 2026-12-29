// Rôle : vérifier sans base les règles d'une absence d'enseignant : saisie refusée, lecteurs de la raison, date d'effacement.
import { jest } from "@jest/globals";

const Disponibilite = { findAll: jest.fn(), bulkCreate: jest.fn(), update: jest.fn() };
const Users = { findByPk: jest.fn() };
const Creneau = { findAll: jest.fn() };
const journaliser = jest.fn();
class ErreurMetier extends Error {
    constructor(message, status, code) {
        super(message);
        Object.assign(this, { status, code });
    }
}

jest.unstable_mockModule("../../models/index.js", () => ({ Creneau, Disponibilite, Users }));
jest.unstable_mockModule("../../models/acces.js", () => ({ enTransaction: (faire) => faire({ LOCK: { UPDATE: "UPDATE" } }) }));
jest.unstable_mockModule("../../services/habilitations/matrice.js", () => ({ aDroit: (user, droit) => Boolean(user.droits?.includes(droit)) }));
jest.unstable_mockModule("../../services/journalSecurite.js", () => ({ journaliser }));
jest.unstable_mockModule("../../services/planning/affectationRules.js", () => ({ aujourdhui: () => "2027-03-31" }));
jest.unstable_mockModule("../../services/planning/enseignements.js", () => ({ ErreurMetier }));

const { ecrireAbsence, lireAbsence, purgerRaisonsIndisponibilite, unAnAvant } = await import("../../services/enseignants/absences.js");
const { declarationLisible, libelleIndisponibilite } = await import("../../services/enseignants/raisonIndisponibilite.js");

const prof = { id_user: 12 };
const scolarite = { id_user: 3, droits: ["changements.traiter"] };
const absence = (champs = {}) => ({ date_debut: "2027-04-01", date_fin: "2027-04-02", motif: "Déplacement", ...champs });
const refus = (user, corps) => {
    try {
        lireAbsence(user, corps);
    } catch (erreur) {
        return `${erreur.status} ${erreur.code}`;
    }
    return null;
};

beforeEach(() => jest.clearAllMocks());

test.each([
    ["corps absent", undefined, "DATES_INVALIDES"],
    ["date en nombre", absence({ date_debut: 20270401 }), "DATES_INVALIDES"],
    ["date dans une liste", absence({ date_debut: ["2027-04-01"] }), "DATES_INVALIDES"],
    ["31 avril", absence({ date_fin: "2027-04-31" }), "DATES_INVALIDES"],
    ["dates inversées", absence({ date_fin: "2027-03-31" }), "FIN_AVANT_DEBUT"],
    ["31 jours avant aujourd'hui", absence({ date_debut: "2027-02-28" }), "DEBUT_TROP_ANCIEN"],
    ["61 jours", absence({ date_fin: "2027-05-31" }), "ABSENCE_TROP_LONGUE"],
    ["motif absent", absence({ motif: undefined }), "MOTIF_REQUIS"],
    ["motif vide", absence({ motif: "  " }), "MOTIF_REQUIS"],
    ["motif objet", absence({ motif: { a: 1 } }), "MOTIF_REQUIS"],
    ["motif de 501 caractères", absence({ motif: "a".repeat(501) }), "MOTIF_TROP_LONG"],
])("absence pour soi, %s : refus", (_nom, corps, code) => {
    expect(refus(prof, corps)).toBe(`400 ${code}`);
});

test("les bornes passent : 60 jours, 30 jours avant aujourd'hui, 500 caractères", () => {
    expect(refus(prof, absence({ date_fin: "2027-05-30" }))).toBeNull();
    expect(refus(prof, absence({ date_debut: "2027-03-01" }))).toBeNull();
    expect(refus(prof, absence({ motif: "a".repeat(500) }))).toBeNull();
});

test("seuls les champs connus passent, et l'enseignant vient de la session", () => {
    expect(lireAbsence(prof, absence({ id_user: 99, disponible: true }))).toEqual({ ...absence(), id_user: 12 });
});

test("qui traite les changements nomme l'enseignant : 366 jours au plus, sans limite dans le passé", () => {
    const pour = (champs) => refus(scolarite, absence({ id_user: 12, ...champs }));
    expect(pour({ date_debut: "2026-01-01", date_fin: "2027-01-01" })).toBeNull();
    expect(pour({ date_debut: "2026-01-01", date_fin: "2027-01-02" })).toBe("400 ABSENCE_TROP_LONGUE");
    for (const id_user of [undefined, "12", 0, 1.5, [12], 2147483648]) expect(pour({ id_user })).toBe("400 ENSEIGNANT_REQUIS");
    // Pour sa propre absence, les limites de l'enseignant s'appliquent
    expect(pour({ id_user: 3, date_fin: "2027-05-31" })).toBe("400 ABSENCE_TROP_LONGUE");
});

test("une période déjà couverte est refusée sans aucune ligne écrite", async () => {
    Disponibilite.findAll.mockResolvedValue([{ date_debut: "2027-04-01", date_fin: "2027-04-02" }]);
    await expect(ecrireAbsence({ ...absence(), id_user: 12 }, { pourSoi: true })).rejects.toMatchObject({ status: 400, code: "ABSENCE_DEJA_DECLAREE" });
    expect(Disponibilite.bulkCreate).not.toHaveBeenCalled();
});

test("qui traite l'absence d'un enseignant redonne la période déclarée sans rien écrire ; une période plus large est refusée", async () => {
    Disponibilite.findAll.mockResolvedValue([{ date_debut: "2027-04-01", date_fin: "2027-04-02" }]);
    await ecrireAbsence({ ...absence(), id_user: 12 }, { pourSoi: false });
    await expect(ecrireAbsence({ ...absence({ date_fin: "2027-04-03" }), id_user: 12 }, { pourSoi: false })).rejects.toMatchObject({ code: "ABSENCE_DEJA_DECLAREE" });
    expect(Disponibilite.bulkCreate).not.toHaveBeenCalled();
});

test("la raison est lue par son auteur et par qui traite les changements, par personne d'autre", () => {
    const ligne = { get: () => ({ id_disponibilite: 1, id_user_enseignant: 12, raison_indisponibilite: "Absence : Déplacement" }) };
    expect(declarationLisible(prof, ligne).raison_indisponibilite).toBe("Absence : Déplacement");
    expect(declarationLisible(scolarite, ligne).raison_indisponibilite).toBe("Absence : Déplacement");
    const autre = { id_user: 5, role: "admin", droits: ["disponibilites.lire", "planning.ecrire"] };
    expect(declarationLisible(autre, ligne)).toEqual({ id_disponibilite: 1, id_user_enseignant: 12, raison_indisponibilite: null });
});

test("la planification lit un libellé fixe", () => {
    expect(libelleIndisponibilite({ raison_indisponibilite: "Absence : Déplacement" })).toBe("absence déclarée");
    for (const raison_indisponibilite of ["Jury externe", "", null]) expect(libelleIndisponibilite({ raison_indisponibilite })).toBe("indisponibilité déclarée");
});

test("l'effacement compte 12 mois depuis la fin et note un nombre seulement", async () => {
    expect(unAnAvant("2027-03-31")).toBe("2026-03-31");
    expect(unAnAvant("2028-02-29")).toBe("2027-02-28");
    Disponibilite.update.mockResolvedValueOnce([4]).mockResolvedValueOnce([0]);
    expect(await purgerRaisonsIndisponibilite()).toBe(4);
    expect(journaliser).toHaveBeenCalledWith(null, { evenement: "raisons_indisponibilite_purgees", details: { nombre: 4 } });
    expect(await purgerRaisonsIndisponibilite()).toBe(0);
    expect(journaliser).toHaveBeenCalledTimes(1);
});
