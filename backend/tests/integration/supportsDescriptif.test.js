// Rôle : descriptif d'un support de cours (COU-21, avenant 1), sur la vraie base : écriture, lecture selon le compte, refus, droits et migration 0149.
import { SupportCours } from "../../models/index.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import sequelize from "../../config/db.js";
import { down, up } from "../../migrations/0149-descriptif-supports.js";
import { creerClasseCours } from "./helpers/classeCours.js";
import { closeDatabase, loginAs, resetDatabase } from "./helpers/testApp.js";

const TEXTE = "Exercices 1 à 4 pour jeudi.\nLisez d'abord a < b.";
const queryInterface = sequelize.getQueryInterface();
let classe;
let prof;
let etudiant;

const ajouter = async (plus = {}) => (await prof.send("post", `${classe.base}/liens`, { titre: "Chapitre", url: "https://exemple.test/cours", ...plus })).body.id_support;
const ecrire = (client, id, corps) => client.send("put", `/api/supports-cours/${id}`, corps);
const lire = async (client, id) => (await client.get(`${classe.base}/supports`)).body.sections.flatMap((s) => s.supports).find((s) => s.id_support === id);

beforeAll(async () => {
    await resetDatabase();
    classe = await creerClasseCours();
    prof = await loginAs(classe.prof);
    etudiant = await loginAs(classe.etuTd1);
});
beforeEach(() => resetRateLimiters());
afterAll(() => closeDatabase());

test("un support neuf n'a pas de descriptif ; celui du prof se lit chez l'étudiant, puis se retire", async () => {
    const id = await ajouter();
    expect((await lire(etudiant, id)).description).toBeNull();
    const res = await ecrire(prof, id, { description: `  ${TEXTE} ` });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ titre: "Chapitre", description: TEXTE, visible: true });
    expect((await lire(etudiant, id)).description).toBe(TEXTE);
    for (const vide of ["", null, "   "]) {
        await ecrire(prof, id, { description: TEXTE });
        expect((await ecrire(prof, id, { description: vide })).body.description).toBeNull();
    }
});

test("un ancien client, qui n'envoie pas ce champ, ne l'efface pas", async () => {
    const id = await ajouter();
    await ecrire(prof, id, { description: TEXTE });
    await ecrire(prof, id, { titre: "Chapitre 2" });
    expect(await lire(prof, id)).toMatchObject({ titre: "Chapitre 2", description: TEXTE });
});

test("refusé sans rien changer : trop long, balise, autre type ; 300 caractères passent, émojis compris", async () => {
    const id = await ajouter();
    await ecrire(prof, id, { description: TEXTE });
    for (const [description, message] of [["é".repeat(301), "300 caractères"], ["<b>Lisez</b>", "texte brut"], [["a"], "du texte"], [12, "du texte"], [{}, "du texte"], [false, "du texte"]]) {
        const res = await ecrire(prof, id, { description, titre: "Autre" });
        expect(res.status).toBe(400);
        expect(res.body.message).toContain("Le descriptif");
        expect(res.body.message).toContain(message);
    }
    expect(await lire(prof, id)).toMatchObject({ titre: "Chapitre", description: TEXTE });
    const limite = "😀".repeat(300);
    expect((await ecrire(prof, id, { description: limite })).status).toBe(200);
    expect((await lire(etudiant, id)).description).toBe(limite);
});

test("le descriptif d'un brouillon ne sort pas chez l'étudiant", async () => {
    const id = await ajouter({ visible: false });
    await ecrire(prof, id, { description: "Sujet secret" });
    const vue = await etudiant.get(`${classe.base}/supports`);
    expect(JSON.stringify(vue.body)).not.toContain("Sujet secret");
});

test("l'étudiant et l'enseignant d'une autre classe ne l'écrivent pas", async () => {
    const id = await ajouter();
    expect((await ecrire(etudiant, id, { description: "Non" })).status).toBe(403);
    expect((await ecrire(await loginAs(classe.profTd2), id, { description: "Non" })).status).toBe(404);
    expect((await SupportCours.findByPk(id)).description).toBeNull();
});

test("0149 : rejouable ; le retour arrière est refusé tant qu'un descriptif existe, puis possible", async () => {
    const id = await ajouter();
    await ecrire(prof, id, { description: TEXTE });
    await up({ queryInterface });
    await expect(down({ queryInterface })).rejects.toThrow("0149");
    await SupportCours.update({ description: null }, { where: {} });
    await down({ queryInterface });
    await down({ queryInterface });
    expect((await queryInterface.describeTable("SupportsCours")).description).toBeUndefined();
    await up({ queryInterface });
    expect((await queryInterface.describeTable("SupportsCours")).description).toMatchObject({ allowNull: true });
});
