import { jest } from "@jest/globals";
import { anonymous, closeDatabase, loginAs, resetDatabase } from "./helpers/testApp.js";
import { creerClasseCours } from "./helpers/classeCours.js";
import { MODE_NATIF, MODE_STUDYLIB } from "./helpers/modesCours.js";
import { creerPdf } from "../helpers/supports.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { SupportCours } from "../../models/index.js";

/**
 * Contrat des deux dépôts et de l'ouverture des supports (docs/api/espace-cours.md, BIB-07a) : le
 * même jeu dans chaque chemin de stockage. Le site dépose en multipart avec cookie et CSRF ; une API
 * dépose le même formulaire en Bearer ; l'application ouvre par GET et lit { url }.
 */

jest.setTimeout(120000);

const MODES = [MODE_STUDYLIB, MODE_NATIF];
const PDF = creerPdf([["Chapitre 1 : les reseaux"]]);
const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
const CHAMPS_SUPPORT = ["id_support", "id_section", "type", "titre", "id_document", "type_mime", "taille", "dans_bibliotheque", "ordre", "visible", "id_user_auteur"];

describe.each(MODES)("Contrat de l'espace de cours, chemin $nom", (mode) => {
    let classe;

    const jetonDe = (client) => client.accessCookie.replace("access_token=", "");
    const deposerWeb = (client, url, { titre = "Chapitre 1", contenu = PDF, nom = "chapitre.pdf", type = "application/pdf" } = {}) =>
        client.agent.post(url).set("X-CSRF-Token", client.csrf).field("title", titre).attach("file", contenu, { filename: nom, contentType: type });
    const deposerBearer = (jeton, url) =>
        anonymous().post(url).set("Authorization", `Bearer ${jeton}`).field("title", "Par l'API").attach("file", PDF, { filename: "api.pdf", contentType: "application/pdf" });

    beforeAll(async () => {
        await resetDatabase();
        classe = await creerClasseCours();
        mode.installer();
    });
    beforeEach(async () => {
        await resetRateLimiters();
        mode.releverAppels();
    });
    afterAll(() => mode.retirer());

    test("dépôt du site sur la classe : 201, support complet, poids exact, rangé dans « Général »", async () => {
        const prof = await loginAs(classe.prof);
        const res = await deposerWeb(prof, `${classe.base}/fichiers`);
        expect(res.status).toBe(201);
        expect(Object.keys(res.body)).toEqual(expect.arrayContaining(CHAMPS_SUPPORT));
        expect(res.body).toMatchObject({ type: "document", titre: "Chapitre 1", type_mime: "application/pdf", taille: PDF.length, dans_bibliotheque: false, id_user_auteur: classe.prof.id_user });
        expect(res.body.id_document).toMatch(/^[0-9a-f-]{36}$/);
        const espace = await prof.get(`${classe.base}/supports`);
        expect(espace.body.sections).toEqual([expect.objectContaining({ titre: "Général", supports: [expect.objectContaining({ titre: "Chapitre 1", taille: PDF.length })] })]);
    });

    test("dépôt du site dans une section, et dépôt Bearer sans CSRF sur les deux routes", async () => {
        const prof = await loginAs(classe.prof);
        const section = await prof.send("post", `${classe.base}/sections`, { titre: "Semaine 2" });
        const res = await deposerWeb(prof, `/api/sections-cours/${section.body.id_section}/fichiers`, { titre: "TD 2" });
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({ id_section: section.body.id_section, titre: "TD 2", taille: PDF.length });

        const jeton = jetonDe(prof);
        for (const url of [`${classe.base}/fichiers`, `/api/sections-cours/${section.body.id_section}/fichiers`]) {
            const api = await deposerBearer(jeton, url);
            expect(api.status).toBe(201);
            expect(api.body).toMatchObject({ type: "document", titre: "Par l'API", taille: PDF.length });
        }
    });

    test("refus avant toute lecture : sans compte 403 ou 401, cookie sans CSRF 403, hors de la classe 404 (étudiant : 403)", async () => {
        expect((await anonymous().post(`${classe.base}/fichiers`).attach("file", PDF, "a.pdf")).status).toBe(403);
        expect((await deposerBearer("jeton-invalide", `${classe.base}/fichiers`)).status).toBe(401);
        const prof = await loginAs(classe.prof);
        expect((await prof.agent.post(`${classe.base}/fichiers`).attach("file", PDF, "a.pdf")).status).toBe(403);
        // Un enseignant d'une autre classe a le droit d'écrire : 404 (hors de la classe). Un étudiant n'a
        // pas le droit nommé espace_cours.ecrire (ADM-01, annexe R131) : 403, avant toute lecture du corps.
        for (const [compte, statut] of [[classe.profTd2, 404], [classe.etuTd1, 403]]) {
            const client = await loginAs(compte);
            expect((await deposerWeb(client, `${classe.base}/fichiers`)).status).toBe(statut);
            expect((await deposerBearer(jetonDe(client), `${classe.base}/fichiers`)).status).toBe(statut);
        }
        expect(mode.releverAppels()).toBe(0);
    });

    test("régression S6 : un type refusé ou un corps qui n'est pas un formulaire répond 400, sans support", async () => {
        const prof = await loginAs(classe.prof);
        const avant = await SupportCours.count();
        expect((await deposerWeb(prof, `${classe.base}/fichiers`, { contenu: PNG, nom: "image.png", type: "image/png" })).status).toBe(400);
        const brut = await prof.agent.post(`${classe.base}/fichiers`).set("X-CSRF-Token", prof.csrf).set("Content-Type", "application/pdf").send(PDF);
        expect(brut.status).toBe(400);
        expect(await SupportCours.count()).toBe(avant);
    });

    test("ouverture : GET et POST rendent { url } sans cache ; l'étudiant du TP ouvre, celui d'un autre TD non", async () => {
        const support = await SupportCours.findOne({ where: { titre: "Chapitre 1" } });
        for (const methode of ["get", "post"]) {
            const prof = await loginAs(classe.prof);
            const res = methode === "get" ? await prof.get(`/api/supports-cours/${support.id_support}/ouvrir`) : await prof.send("post", `/api/supports-cours/${support.id_support}/ouvrir`);
            expect(res.status).toBe(200);
            expect(res.headers["cache-control"]).toBe("no-store");
            expect(Object.keys(res.body)).toEqual(["url"]);
            expect(mode.adresseAttendue(support, res.body.url)).toBeTruthy();
        }
        const etudiant = await loginAs(classe.etuTp1);
        const lu = await etudiant.get(`/api/supports-cours/${support.id_support}/ouvrir`);
        expect(lu.status).toBe(200);
        expect(mode.adresseAttendue(support, lu.body.url)).toBeTruthy();
        const bearer = await anonymous().get(`/api/supports-cours/${support.id_support}/ouvrir`).set("Authorization", `Bearer ${jetonDe(etudiant)}`);
        expect(bearer.status).toBe(200);

        mode.releverAppels();
        expect((await (await loginAs(classe.etuTd2)).get(`/api/supports-cours/${support.id_support}/ouvrir`)).status).toBe(404);
        expect((await anonymous().get(`/api/supports-cours/${support.id_support}/ouvrir`)).status).toBe(401);
        expect(mode.releverAppels()).toBe(0);
    });
});

afterAll(async () => {
    await closeDatabase();
});
