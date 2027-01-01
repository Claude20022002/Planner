/** Contrat COU-21 : visibilité des supports à leur création. */
import { jest } from "@jest/globals";
import { visibiliteDepot, visibiliteLien } from "../../services/cours/visibiliteSupport.js";
import { DocumentBibliotheque, SectionCours, SupportCours } from "../../models/index.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { creerPdf } from "../helpers/supports.js";
import { creerClasseCours } from "./helpers/classeCours.js";
import { MODE_NATIF, MODE_STUDYLIB } from "./helpers/modesCours.js";
import { closeDatabase, loginAs, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(120000);
const PDF = creerPdf([["Support de cours"]]);
const LIEN = { titre: "Chapitre", url: "https://exemple.test/cours" };
const REQUETES_REFUSEES = [
    "?visible=", "?visible", "?visible=0", "?visible=False", "?visible=%20false",
    "?visible=false&visible=false", "?visible=true&visible=false", "?visible%5B0%5D=false",
];
const VALEURS_REFUSEES = ["false", "true", 0, 1, null, [], {}];
const deposer = (client, url) => client.agent.post(url).set("X-CSRF-Token", client.csrf)
    .field("title", "Chapitre").attach("file", PDF, { filename: "chapitre.pdf", contentType: "application/pdf" });

describe("Validation de la visibilité sans base", () => {
    test("le dépôt prend true, false ou la valeur par défaut", () => {
        expect(visibiliteDepot("/fichiers")).toBe(true);
        expect(visibiliteDepot("/fichiers?autre=1")).toBe(true);
        expect(visibiliteDepot("/fichiers?visible=true")).toBe(true);
        expect(visibiliteDepot("/fichiers?visible=false")).toBe(false);
    });

    test("le dépôt rejette toute autre forme, même après la limite du parseur Express", () => {
        const parametres = "a=1&".repeat(1000);
        for (const recherche of [...REQUETES_REFUSEES, `?visible=false&${parametres}visible=true`]) {
            expect(() => visibiliteDepot(`/fichiers${recherche}`)).toThrow(expect.objectContaining({ status: 400 }));
        }
    });

    test("le lien accepte uniquement les booléens et reste visible par défaut", () => {
        expect(visibiliteLien()).toBe(true);
        expect(visibiliteLien(true)).toBe(true);
        expect(visibiliteLien(false)).toBe(false);
        for (const valeur of VALEURS_REFUSEES) {
            expect(() => visibiliteLien(valeur)).toThrow(expect.objectContaining({ status: 400 }));
        }
    });
});

describe.each([MODE_STUDYLIB, MODE_NATIF])("Création des supports, chemin $nom", (mode) => {
    let classe, prof, etudiant, autreProf;

    beforeAll(async () => {
        mode.installer();
        await resetDatabase();
        classe = await creerClasseCours();
        prof = await loginAs(classe.prof);
        etudiant = await loginAs(classe.etuTd1);
        autreProf = await loginAs(classe.profTd2);
    });
    beforeEach(async () => {
        await resetRateLimiters();
        mode.releverAppels();
    });
    afterEach(() => jest.restoreAllMocks());
    afterAll(() => mode.retirer());

    const urlSection = async () => {
        const res = await prof.send("post", `${classe.base}/sections`, { titre: "Semaine 2" });
        expect(res.status).toBe(201);
        return `/api/sections-cours/${res.body.id_section}`;
    };

    const compter = async () => ({
        sections: await SectionCours.count(),
        supports: await SupportCours.count(),
        documents: await DocumentBibliotheque.count(),
        fichiers: mode === MODE_NATIF ? mode.s3.objets.size : mode.etat.documents.size,
    });

    const verifierBrouillon = async (res, creation) => {
        expect(res.status).toBe(201);
        expect(res.body.visible).toBe(false);
        expect(creation).toHaveBeenCalledTimes(1);
        expect(creation.mock.calls[0][0]).toMatchObject({ visible: false });
        const { id_support } = res.body;
        expect((await SupportCours.findByPk(id_support)).visible).toBe(false);

        const espace = await etudiant.get(`${classe.base}/supports`);
        expect(espace.status).toBe(200);
        const supports = espace.body.sections.flatMap((section) => section.supports.map((support) => support.id_support));
        expect(supports).not.toContain(id_support);
        const ouvrir = `/api/supports-cours/${id_support}/ouvrir`;
        mode.releverAppels();
        expect((await etudiant.get(ouvrir)).status).toBe(404);
        expect((await etudiant.send("post", ouvrir)).status).toBe(404);
        expect(mode.releverAppels()).toBe(0);
        expect((await prof.get(ouvrir)).status).toBe(200);
    };

    test("dépôt de classe : Général est créé avec un brouillon invisible dès l'insertion", async () => {
        const creation = jest.spyOn(SupportCours, "create");
        const res = await deposer(prof, `${classe.base}/fichiers?visible=false`);
        await verifierBrouillon(res, creation);
        expect((await SectionCours.findByPk(res.body.id_section)).titre).toBe("Général");
    });

    test("un brouillon ne va pas dans la Bibliothèque ; « false » en texte ne le publie pas non plus", async () => {
        const { id_support } = (await deposer(prof, `${classe.base}/fichiers?visible=false`)).body;
        const adresse = `/api/supports-cours/${id_support}`;
        mode.releverAppels();
        const refus = await prof.send("post", `${adresse}/publier`);
        expect([refus.status, refus.body.code]).toEqual([409, "SUPPORT_BROUILLON"]);
        expect(mode.releverAppels()).toBe(0);
        for (const visible of VALEURS_REFUSEES) expect((await prof.send("put", adresse, { visible })).status).toBe(400);
        expect(await SupportCours.findByPk(id_support)).toMatchObject({ visible: false, dans_bibliotheque: false });

        expect((await prof.send("put", adresse, { visible: true })).status).toBe(200);
        // Publié, il passe la garde ; ce faux StudyLib ne connaît pas la suite (voir espaceCours.test.js)
        expect((await prof.send("post", `${adresse}/publier`)).status).toBe(mode === MODE_NATIF ? 200 : 404);
    });

    test("dépôt de section : le brouillon reste dans la section choisie", async () => {
        const section = await urlSection();
        const creation = jest.spyOn(SupportCours, "create");
        const res = await deposer(prof, `${section}/fichiers?visible=false`);
        await verifierBrouillon(res, creation);
        expect(res.body.id_section).toBe(Number(section.split("/").at(-1)));
    });

    test("ancienne requête et visible=true : le support est visible et s'ouvre", async () => {
        const section = await urlSection();
        for (const url of [`${classe.base}/fichiers`, `${section}/fichiers?visible=true`]) {
            const res = await deposer(prof, url);
            expect(res.status).toBe(201);
            expect(res.body).toMatchObject({ visible: true, titre: "Chapitre", taille: PDF.length });
            expect((await etudiant.get(`/api/supports-cours/${res.body.id_support}/ouvrir`)).status).toBe(200);
        }
    });

    test("réglage invalide : 400 avant le contrôle du corps, aucune écriture", async () => {
        const section = await urlSection();
        const avant = await compter();
        for (const cible of [classe.base, section]) {
            for (const recherche of REQUETES_REFUSEES) {
                expect((await deposer(prof, `${cible}/fichiers${recherche}`)).status).toBe(400);
            }
            const sansFichier = await prof.agent.post(`${cible}/fichiers?visible=0`).set("X-CSRF-Token", prof.csrf);
            expect(sansFichier.status).toBe(400);
            expect(sansFichier.body.message).toContain("« visible »");
        }
        expect(await compter()).toEqual(avant);
        expect(mode.releverAppels()).toBe(0);
    });

    test("enseignant d'une autre classe : 404 avant le contrôle de la visibilité", async () => {
        const section = await urlSection();
        const avant = await compter();
        for (const cible of [classe.base, section]) {
            for (const valeur of ["false", "invalide"]) {
                expect((await deposer(autreProf, `${cible}/fichiers?visible=${valeur}`)).status).toBe(404);
            }
        }
        expect(await compter()).toEqual(avant);
        expect(mode.releverAppels()).toBe(0);
    });

    test("liens : le brouillon est invisible dès l'insertion et seules les valeurs booléennes passent", async () => {
        const section = await urlSection();
        for (const cible of [classe.base, section]) {
            const url = `${cible}/liens`;
            const avant = await compter();
            for (const visible of VALEURS_REFUSEES) {
                expect((await prof.send("post", url, { ...LIEN, visible })).status).toBe(400);
            }
            expect(await compter()).toEqual(avant);

            const creation = jest.spyOn(SupportCours, "create");
            const brouillon = await prof.send("post", url, { ...LIEN, visible: false });
            await verifierBrouillon(brouillon, creation);
            creation.mockRestore();

            for (const corps of [LIEN, { ...LIEN, visible: true }]) {
                const res = await prof.send("post", url, corps);
                expect(res.status).toBe(201);
                expect(res.body).toMatchObject({ visible: true, url: LIEN.url });
            }
        }
    });
});

afterAll(async () => {
    await closeDatabase();
});
