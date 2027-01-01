/** Vérifie les délais facultatifs de lecture brute sur une vraie connexion HTTP. */
import { EventEmitter, once } from "node:events";
import http from "node:http";
import express from "express";
import { jest } from "@jest/globals";
import { lireDepot } from "../../utils/depotFichier.js";

const erreurDelai = { message: "Envoi interrompu.", code: "DELAI_TEST" };
const delaiLecture = { inactiviteMs: 100, totalMs: 300, ...erreurDelai };
const options = { types: ["application/octet-stream"], tailleMax: 8, libelle: "8 octets au plus" };
let serveur, reception, clients, accepter;

beforeEach(async () => {
    jest.useFakeTimers({ doNotFake: ["nextTick", "setImmediate"] });
    reception = new EventEmitter();
    clients = [];
    accepter = jest.fn((req, res) => res.status(201).json({ corps: req.body.toString() }));
    const app = express();
    app.use((req, res, next) => {
        req.on("data", () => reception.emit("octets"));
        res.once("close", () => reception.emit("fermee"));
        reception.emit("debut");
        next();
    });
    app.post("/borne", lireDepot({ ...options, delaiLecture }), accepter);
    app.post("/libre", lireDepot(options), accepter);
    app.post("/lent", lireDepot({ ...options, delaiLecture: { ...delaiLecture, inactiviteMs: 15_000, totalMs: 600_000, debitMinimal: { octetsParSeconde: 0.1, graceMs: 20_000 } } }), accepter);
    serveur = app.listen(0, "127.0.0.1");
    await once(serveur, "listening");
});

afterEach(async () => {
    for (const client of clients) client.destroy();
    await new Promise((resoudre) => serveur.close(resoudre));
    jest.useRealTimers();
});

const ouvrir = async ({ chemin = "/borne", longueur = 4, entetes = {} } = {}) => {
    const debut = once(reception, "debut");
    const client = http.request({
        host: "127.0.0.1", port: serveur.address().port, path: chemin, method: "POST", agent: false,
        headers: { "Content-Type": "application/octet-stream", "Content-Length": longueur, Connection: "keep-alive", ...entetes },
    });
    clients.push(client);
    const fermeture = new Promise((resoudre) => client.once("close", resoudre));
    const reponse = new Promise((resoudre, rejeter) => {
        client.once("error", rejeter);
        client.once("response", async (res) => {
            try {
                const fragments = [];
                for await (const fragment of res) fragments.push(fragment);
                resoudre({ statut: res.statusCode, corps: JSON.parse(Buffer.concat(fragments)), connexion: res.headers.connection });
            } catch (erreur) {
                rejeter(erreur);
            }
        });
    });
    // La coupure volontaire de l'un des tests rejette cette promesse.
    reponse.catch(() => {});
    client.setTimeout(2_000, () => client.destroy(new Error("Réponse HTTP absente après 2 s")));
    client.flushHeaders();
    await debut;
    const ecrire = async (fragment) => {
        const octets = once(reception, "octets");
        client.write(fragment);
        await octets;
    };
    return { client, reponse, fermeture, ecrire };
};

test.each([false, true])("silence avant ou après les premiers octets (corps entamé : %s)", async (entame) => {
    const { reponse, fermeture, ecrire } = await ouvrir();
    if (entame) await ecrire("a");
    jest.advanceTimersByTime(delaiLecture.inactiviteMs);
    expect(await reponse).toEqual({ statut: 408, corps: erreurDelai, connexion: "close" });
    await fermeture;
    expect(accepter).not.toHaveBeenCalled();
    expect(jest.getTimerCount()).toBe(0);
});

test("la progression permet de dépasser le délai d'inactivité et le corps complet arrive intact", async () => {
    const { client, reponse, ecrire } = await ouvrir();
    await ecrire("a");
    jest.advanceTimersByTime(75);
    await ecrire("b");
    jest.advanceTimersByTime(75);
    client.end("cd");
    expect(await reponse).toMatchObject({ statut: 201, corps: { corps: "abcd" } });
    expect(jest.getTimerCount()).toBe(0);
});

test("le plafond total coupe la lecture même si le corps continue d'arriver", async () => {
    const { reponse, fermeture, ecrire } = await ouvrir({ longueur: 8 });
    for (const fragment of "abcd") {
        await ecrire(fragment);
        jest.advanceTimersByTime(75);
    }
    expect(await reponse).toEqual({ statut: 408, corps: erreurDelai, connexion: "close" });
    await fermeture;
    expect(accepter).not.toHaveBeenCalled();
    expect(jest.getTimerCount()).toBe(0);
});

test("la coupure du client libère les deux minuteurs", async () => {
    const { client, reponse, ecrire } = await ouvrir();
    await ecrire("a");
    const fermee = once(reception, "fermee");
    client.destroy();
    await expect(reponse).rejects.toMatchObject({ code: "ECONNRESET" });
    await fermee;
    expect(jest.getTimerCount()).toBe(0);
    expect(accepter).not.toHaveBeenCalled();
});

test("sans option, la même lecture continue après les deux échéances", async () => {
    const { client, reponse, ecrire } = await ouvrir({ chemin: "/libre" });
    await ecrire("a");
    jest.advanceTimersByTime(400);
    client.end("bcd");
    expect(await reponse).toMatchObject({ statut: 201, corps: { corps: "abcd" } });
});

test.each([[9, {}, 413], [4, { "Content-Encoding": "gzip" }, 400]])(
    "les contrôles de longueur et d'encodage subsistent (%s octets annoncés)",
    async (longueur, entetes, statut) => {
        const { client, reponse } = await ouvrir({ longueur, entetes });
        client.end(Buffer.alloc(longueur));
        expect(await reponse).toMatchObject({ statut });
        expect(jest.getTimerCount()).toBe(0);
        expect(accepter).not.toHaveBeenCalled();
    },
);

test("un envoi au goutte-à-goutte est coupé après la grâce, sans jamais être inactif", async () => {
    const { reponse, fermeture, ecrire } = await ouvrir({ chemin: "/lent", longueur: 8 });
    await ecrire("a");
    jest.advanceTimersByTime(10_000);
    await ecrire("b");
    jest.advanceTimersByTime(10_000);
    expect(jest.getTimerCount()).toBeGreaterThan(0); // encore dans la grâce
    jest.advanceTimersByTime(10_000);
    expect(await reponse).toMatchObject({ statut: 408, corps: erreurDelai });
    await fermeture;
    expect(accepter).not.toHaveBeenCalled();
    expect(jest.getTimerCount()).toBe(0);
});

test("un envoi lent mais au-dessus du débit minimal arrive entier", async () => {
    const { client, reponse, ecrire } = await ouvrir({ chemin: "/lent", longueur: 8 });
    await ecrire("abcd");
    jest.advanceTimersByTime(10_000);
    await ecrire("e");
    jest.advanceTimersByTime(10_000);
    await ecrire("f");
    jest.advanceTimersByTime(10_000);
    client.end("gh");
    expect(await reponse).toMatchObject({ statut: 201, corps: { corps: "abcdefgh" } });
    expect(jest.getTimerCount()).toBe(0);
});
