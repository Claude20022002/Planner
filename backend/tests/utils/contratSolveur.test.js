// Vérifie les échanges avec le solveur sur des réponses et des problèmes fictifs.
import { jest } from "@jest/globals";
import { arreterCalcul, etatCalcul, lancerCalcul } from "../../services/generation/timefold/solveurClient.js";

const probleme = { lecons: [], creneaux: [], salles: [], dureeSecondes: 60 };
const lancement = { id: "calcul-1", dureeSecondes: 60 };
const etat = { id: lancement.id, statut: "NOT_SOLVING", secondes: 1, score: "0hard/0medium/0soft", lecons: [] };
const arret = { id: lancement.id, statut: "ARRET_DEMANDE" };
const MO = 1024 * 1024;

let transport;
beforeEach(() => {
    transport = jest.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(lancement));
    jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

test("l'envoi respecte sa borne en octets UTF-8", async () => {
    const tailleVide = Buffer.byteLength(JSON.stringify({ ...probleme, note: "" }));
    const note = "é".repeat(Math.floor((8 * MO - tailleVide) / 2)) + "a".repeat((8 * MO - tailleVide) % 2);
    await expect(lancerCalcul({ ...probleme, note })).resolves.toEqual(lancement);
    expect(Buffer.byteLength(transport.mock.calls[0][1].body)).toBe(8 * MO);
    await expect(lancerCalcul({ ...probleme, note: note + "a" })).rejects.toMatchObject({ code: "SOLVEUR_PROBLEME_HORS_BUDGET" });
    expect(transport).toHaveBeenCalledTimes(1);
});

test.each([["lecons", 5000], ["creneaux", 500], ["salles", 2000], ["voeux", 200_000], ["contraintesDeclarees", 2000]])(
    "la collection %s respecte la cardinalité du solveur",
    async (cle, limite) => {
        const liste = Array(limite).fill({});
        await expect(lancerCalcul({ ...probleme, [cle]: liste })).resolves.toEqual(lancement);
        await expect(lancerCalcul({ ...probleme, [cle]: [...liste, {}] })).rejects.toMatchObject({ code: "SOLVEUR_PROBLEME_HORS_BUDGET" });
        expect(transport).toHaveBeenCalledTimes(1);
    },
);

test("une réponse sans longueur annoncée respecte la borne et le lecteur s'arrête au-delà", async () => {
    const prefixe = new TextEncoder().encode(JSON.stringify({ ...lancement, note: "" }).slice(0, -2));
    const suffixe = new TextEncoder().encode('"}');
    const caracteres = new Uint8Array(2 * MO - prefixe.length - suffixe.length).fill(65);
    transport.mockResolvedValueOnce(new Response(new Blob([prefixe, caracteres, suffixe]).stream()));
    await expect(lancerCalcul(probleme)).resolves.toMatchObject(lancement);

    const annuler = jest.fn();
    const lire = jest.fn((flux) => {
        if (lire.mock.calls.length === 4) flux.close();
        else flux.enqueue(new Uint8Array(lire.mock.calls.length === 3 ? 1 : MO).fill(65));
    });
    const flux = new ReadableStream({ pull: lire, cancel: annuler }, { highWaterMark: 0 });
    transport.mockResolvedValueOnce(new Response(flux));
    await expect(lancerCalcul(probleme)).rejects.toMatchObject({ code: "SOLVEUR_REPONSE_HORS_BUDGET" });
    expect(lire).toHaveBeenCalledTimes(3);
    expect(annuler).toHaveBeenCalledTimes(1);
    expect(flux.locked).toBe(false);
});

test("la longueur annoncée peut arrêter la lecture avant le premier bloc", async () => {
    const annuler = jest.fn();
    const lire = jest.fn((flux) => flux.close());
    const flux = new ReadableStream({ pull: lire, cancel: annuler }, { highWaterMark: 0 });
    transport.mockResolvedValueOnce(new Response(flux, { headers: { "Content-Length": String(2 * MO + 1) } }));
    await expect(lancerCalcul(probleme)).rejects.toMatchObject({ code: "SOLVEUR_REPONSE_HORS_BUDGET" });
    expect(lire).not.toHaveBeenCalled();
    expect(annuler).toHaveBeenCalledTimes(1);
});

test.each([
    ["JSON incomplet", () => new Response("{")],
    ["identifiant absent", () => Response.json({ dureeSecondes: 60 })],
    ["durée non entière", () => Response.json({ ...lancement, dureeSecondes: 5.5 })],
    ["durée trop longue", () => Response.json({ ...lancement, dureeSecondes: 601 })],
])("le lancement exige une réponse conforme (%s)", async (_nom, reponse) => {
    transport.mockResolvedValueOnce(reponse());
    await expect(lancerCalcul(probleme)).rejects.toMatchObject({ code: "SOLVEUR_REPONSE_INVALIDE" });
});

test("le client demande l'arrêt d'un calcul identifié si sa durée confirmée dépasse la borne", async () => {
    transport.mockResolvedValueOnce(Response.json({ ...lancement, dureeSecondes: 900 }))
        .mockResolvedValueOnce(Response.json(arret));

    await expect(lancerCalcul(probleme)).rejects.toMatchObject({ code: "SOLVEUR_REPONSE_INVALIDE" });
    expect(transport).toHaveBeenCalledTimes(2);
    expect(transport).toHaveBeenNthCalledWith(2, expect.stringMatching(/\/timetables\/calcul-1$/), expect.objectContaining({ method: "DELETE" }));
});

test("le client ne demande aucun arrêt quand l'identifiant reçu est invalide", async () => {
    transport.mockResolvedValueOnce(Response.json({ ...lancement, id: "calcul invalide" }));

    await expect(lancerCalcul(probleme)).rejects.toMatchObject({ code: "SOLVEUR_REPONSE_INVALIDE" });
    expect(transport).toHaveBeenCalledTimes(1);
});

test("un échec de la demande d'arrêt conserve le refus de lancement", async () => {
    transport.mockResolvedValueOnce(Response.json({ ...lancement, dureeSecondes: 900 }))
        .mockRejectedValueOnce(new Error("Transport indisponible"));

    await expect(lancerCalcul(probleme)).rejects.toMatchObject({ code: "SOLVEUR_REPONSE_INVALIDE" });
    expect(transport).toHaveBeenCalledTimes(2);
});

test("l'état et l'arrêt identifient le calcul et l'état final contient les placements", async () => {
    transport.mockResolvedValueOnce(Response.json(etat)).mockResolvedValueOnce(Response.json(arret));
    await expect(etatCalcul(lancement.id)).resolves.toEqual(etat);
    await expect(arreterCalcul(lancement.id)).resolves.toEqual(arret);
    transport.mockResolvedValueOnce(Response.json({ ...etat, lecons: null }));
    await expect(etatCalcul(lancement.id)).rejects.toMatchObject({ code: "SOLVEUR_REPONSE_INVALIDE" });
    transport.mockResolvedValueOnce(Response.json({ ...arret, id: "autre-calcul" }));
    await expect(arreterCalcul(lancement.id)).rejects.toMatchObject({ code: "SOLVEUR_REPONSE_INVALIDE" });
});

test("une leçon pas encore placée peut omettre son créneau et sa salle, comme le solveur réel", async () => {
    // Jackson du solveur omet les champs nuls (default-property-inclusion=non_null) avant la première solution
    const enCours = { id: lancement.id, statut: "SOLVING_ACTIVE", secondes: 0, lecons: [{ id: "c101-fr-1" }, { id: "c101-fr-2", creneauId: 101, salleId: null }] };
    transport.mockResolvedValueOnce(Response.json(enCours));
    await expect(etatCalcul(lancement.id)).resolves.toEqual(enCours);
    transport.mockResolvedValueOnce(Response.json({ ...enCours, lecons: [{ id: "c101-fr-1", creneauId: "101" }] }));
    await expect(etatCalcul(lancement.id)).rejects.toMatchObject({ code: "SOLVEUR_REPONSE_INVALIDE" });
});
