// Rôle : vérifier les contrôles du PDF, la clé stable du CV et la reprise après annulation SQL.
import { jest } from "@jest/globals";
import { etablissementParDefaut } from "../../contexte/etablissement.js";
import { lienSigne } from "../../services/bibliotheque/stockage.js";
import { deposerCv } from "../../services/enseignants/cv.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";

const { modeles, sequelize } = etablissementParDefaut();
const prof = { id_user: 7, actif: true, rolesComptes: [{ role: "enseignant" }], porteesRoles: [] };
const pdf = { contenu: Buffer.from("%PDF-1.7\n%%EOF"), type: "application/pdf" };
const verrou = Symbol("UPDATE");
let fauxS3, restaurerS3, transaction, fiche;

beforeEach(() => {
    restaurerS3 = configurerS3DeTest();
    fauxS3 = installerFauxS3();
    transaction = { LOCK: { UPDATE: verrou }, rollback: jest.fn(), commit: jest.fn() };
    fiche = null;
    jest.spyOn(sequelize, "transaction").mockImplementation(async (operation) => operation ? operation(transaction) : transaction);
    jest.spyOn(modeles.Users, "findByPk").mockResolvedValue(prof);
    jest.spyOn(modeles.FicheEnseignant, "findByPk").mockImplementation(async () => fiche);
    jest.spyOn(modeles.FicheEnseignant, "create").mockImplementation(async (champs) => {
        fiche = { ...champs, update: jest.fn(async (suite) => Object.assign(fiche, suite)) };
        return fiche;
    });
});

afterEach(() => {
    fauxS3.retirer();
    restaurerS3();
    jest.restoreAllMocks();
});

test("un PDF valide est déposé, un deuxième PDF remplace le premier à la même clé privée", async () => {
    expect(await deposerCv(prof, pdf)).toEqual({ cv: { depose_le: expect.any(Date) } });
    const second = Buffer.from("%PDF-1.7\n% deuxième CV\n%%EOF");
    await deposerCv(prof, { ...pdf, contenu: second });
    expect(modeles.Users.findByPk).toHaveBeenNthCalledWith(2, prof.id_user, expect.objectContaining({ transaction, lock: verrou }));
    expect(fauxS3.objets.size).toBe(1);
    expect(fauxS3.appels.map(({ cle }) => cle)).toEqual([fiche.cv_cle, fiche.cv_cle]);
    expect([...fauxS3.objets.values()][0].contenu).toEqual(second);
    await expect(lienSigne(fiche.cv_cle, { nom: "cv.pdf", type_mime: pdf.type })).rejects.toMatchObject({ status: 404 });
});

test.each([
    ["type déclaré discordant", { ...pdf, type: "image/jpeg" }, 400],
    ["signature discordante", { ...pdf, contenu: Buffer.from("Un fichier texte.") }, 400],
    ["plus de 5 Mo", { ...pdf, contenu: Buffer.concat([pdf.contenu, Buffer.alloc(5 * 1024 * 1024)]) }, 413],
])("un PDF refusé (%s) n'arrive pas au stockage", async (_cas, fichier, status) => {
    await expect(deposerCv(prof, fichier)).rejects.toMatchObject({ status });
    expect(fauxS3.appels).toHaveLength(0);
});

test("après l'annulation du premier dépôt SQL, le PDF créé est effacé", async () => {
    const panne = new Error("Écriture SQL en échec");
    modeles.FicheEnseignant.create.mockRejectedValueOnce(panne);
    transaction.rollback.mockImplementationOnce(() => expect(fauxS3.objets.size).toBe(1));
    await expect(deposerCv(prof, pdf)).rejects.toBe(panne);
    expect(transaction.rollback).toHaveBeenCalledTimes(1);
    expect(fauxS3.objets.size).toBe(0);
});

test("après l'annulation SQL d'un remplacement, le nouveau PDF reste à la clé de la fiche", async () => {
    await deposerCv(prof, pdf);
    const cle = fiche.cv_cle;
    const date = fiche.cv_depose_le;
    const panne = new Error("Mise à jour SQL en échec");
    fiche.update.mockRejectedValueOnce(panne);
    const second = Buffer.from("%PDF-1.7\n% remplacement\n%%EOF");
    await expect(deposerCv(prof, { ...pdf, contenu: second })).rejects.toBe(panne);
    expect(fiche.cv_depose_le).toBe(date);
    expect([...fauxS3.objets.values()].map((objet) => objet.contenu)).toEqual([second]);
    await deposerCv(prof, { ...pdf, contenu: second });
    expect(fiche.cv_cle).toBe(cle);
    expect(fiche.cv_depose_le).not.toBe(date);
});
