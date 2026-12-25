// Vérifie les limites de taille des lecteurs de corps (QUA-19, limite des corps JSON, § 6 et avenant A1 à A3). Sans MySQL.
import express from "express";
import request from "supertest";
import { jest } from "@jest/globals";
import { lireCorpsStructure, lireJsonProjet } from "../../middleware/lecteursCorps.js";
import { LIMITE_FORMULAIRE, LIMITE_IMPORT, LIMITE_JSON, LIMITE_PROJET } from "../../middleware/limitesCorps.js";
import { errorHandler } from "../../middleware/errorHandler.js";

const traiter = jest.fn((req, res) => res.json({ lu: Object.keys(req.body ?? {}).length }));
const application = (lecteur) => express().use(lecteur).use(traiter).use(errorHandler);
const general = application(lireCorpsStructure);
const projet = application(lireJsonProjet);

/** Un corps JSON de `octets` octets exactement : {"a":"xxx…"}. */
const json = (octets) => `{"a":"${"x".repeat(octets - 8)}"}`;
/** Un formulaire de `octets` octets exactement : a=xxx… */
const formulaire = (octets) => `a=${"x".repeat(octets - 2)}`;
const envoyer = (app, chemin, corps, type = "application/json") => request(app).post(chemin).set("Content-Type", type).send(corps);

beforeEach(() => traiter.mockClear());

test("les limites visées : 1 Mo, 100 Ko, 10 Mo pour les imports, 2 Mo pour les projets", () => {
    expect([LIMITE_JSON, LIMITE_FORMULAIRE, LIMITE_IMPORT, LIMITE_PROJET]).toEqual([1024 ** 2, 100 * 1024, 10 * 1024 ** 2, 2 * 1024 ** 2]);
});

test.each([
    ["JSON", json, "application/json", LIMITE_JSON],
    ["formulaire", formulaire, "application/x-www-form-urlencoded", LIMITE_FORMULAIRE],
])("%s : la limite passe, un octet de plus reçoit 413 au format commun, sans traitement", async (_nom, corps, type, limite) => {
    expect((await envoyer(general, "/api/annonces", corps(limite), type)).status).toBe(200);
    expect(traiter).toHaveBeenCalledTimes(1);
    const refus = await envoyer(general, "/api/annonces", corps(limite + 1), type);
    expect(refus.status).toBe(413);
    expect(refus.body).toMatchObject({ message: "Le contenu envoyé dépasse la taille permise.", code: "CORPS_TROP_GRAND" });
    expect(traiter).toHaveBeenCalledTimes(1);
});

test.each(["/api/enseignants/import", "/api/etudiants/import", "/api/salles/import", "/api/users/import", "/api/studio-quiz/import"])(
    "%s garde 10 Mo (avenant A2)",
    async (chemin) => {
        expect((await envoyer(general, chemin, json(LIMITE_JSON + 1))).status).toBe(200);
        expect((await envoyer(general, chemin, json(LIMITE_IMPORT))).status).toBe(200);
        expect((await envoyer(general, chemin, json(LIMITE_IMPORT + 1))).status).toBe(413);
    },
);

test("la limite des imports ne vaut que pour POST sur le chemin exact de l'import", async () => {
    expect((await envoyer(general, "/api/users/import/autre", json(LIMITE_JSON + 1))).status).toBe(413);
    expect((await envoyer(general, "/api/users/importer", json(LIMITE_JSON + 1))).status).toBe(413);
    const parPut = await request(general).put("/api/users/import").set("Content-Type", "application/json").send(json(LIMITE_JSON + 1));
    expect(parPut.status).toBe(413);
});

test("le lecteur des projets de filière prend 2 Mo au plus (avenant A3)", async () => {
    expect((await envoyer(projet, "/api/projets-filiere", json(LIMITE_PROJET))).status).toBe(200);
    const refus = await envoyer(projet, "/api/projets-filiere", json(LIMITE_PROJET + 1));
    expect(refus.status).toBe(413);
    expect(refus.body.code).toBe("CORPS_TROP_GRAND");
});
