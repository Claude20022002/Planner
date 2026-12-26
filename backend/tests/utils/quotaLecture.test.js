// Vérifie le quota de lecture dans la chaîne Express, avec des requêtes ordinaires.
import express from "express";
import { jest } from "@jest/globals";
import request from "supertest";
import { LIMITE_FORMULAIRE, LIMITE_JSON } from "../../middleware/limitesCorps.js";

// Le lecteur général est reconnu à sa limite (middleware/limitesCorps.js)
const LIMITE_GENERALE = { json: LIMITE_JSON, urlencoded: LIMITE_FORMULAIRE };
const lecteurs = ["json", "urlencoded"].map((nom) => {
    const creer = express[nom];
    const lire = jest.fn();
    jest.spyOn(express, nom).mockImplementation((options) => {
        const lecteur = creer(options);
        if (options?.limit !== LIMITE_GENERALE[nom]) return lecteur;
        return (req, res, next) => {
            if (req.is(nom === "json" ? "json" : "urlencoded")) lire();
            return lecteur(req, res, next);
        };
    });
    return lire;
});

jest.replaceProperty(process, "env", {
    ...process.env, RATE_LIMIT_LECTURE_MAX: "1", RATE_LIMIT_PERSISTANT: "false", TRUST_PROXY_HOPS: "1", CONTEXTE_STRICT: "false",
});
const { resetRateLimiters } = await import("../../middleware/rateLimiterMiddleware.js");
const { default: app } = await import("../../app.js");
jest.restoreAllMocks();

beforeEach(async () => {
    for (const lire of lecteurs) lire.mockClear();
    await resetRateLimiters();
});

const lireSante = async (type, adresse) => {
    const reponse = await request(app).get("/health").set("X-Forwarded-For", adresse).type(type).send({ exemple: "texte" });
    return reponse.status;
};

test.each([
    ["json", 0],
    ["form", 1],
])("le quota précède le lecteur %s et compte par adresse vue par Express", async (type, index) => {
    expect(await lireSante(type, "192.0.2.1")).toBe(200);
    expect(await lireSante(type, "192.0.2.1")).toBe(429);
    expect(lecteurs[index]).toHaveBeenCalledTimes(1);
    expect(await lireSante(type, "192.0.2.2")).toBe(200);
    expect(lecteurs[index]).toHaveBeenCalledTimes(2);
});
