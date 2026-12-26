// Vérifie dans l'application entière qu'un corps JSON trop grand est refusé avant toute route (QUA-19, limite des corps JSON, § 6).
import request from "supertest";
import { jest } from "@jest/globals";

jest.replaceProperty(process, "env", {
    ...process.env, RATE_LIMIT_PERSISTANT: "false", TRUST_PROXY_HOPS: "1", CONTEXTE_STRICT: "false",
});
const { default: app } = await import("../../app.js");

const MO = 1024 * 1024;
const json = (octets) => `{"a":"${"x".repeat(octets - 8)}"}`;
const envoyer = (chemin, octets) => request(app).post(chemin).set("Content-Type", "application/json").send(json(octets));

test("un JSON de 2 Mo vers une route ordinaire reçoit 413, au format commun", async () => {
    const reponse = await envoyer("/api/auth/login", 2 * MO);
    expect(reponse.status).toBe(413);
    expect(reponse.body.code).toBe("CORPS_TROP_GRAND");
});

test("un JSON de 2 Mo vers un import passe le lecteur (la route répond, sans 413)", async () => {
    const reponse = await envoyer("/api/users/import", 2 * MO);
    expect(reponse.status).not.toBe(413);
});
