/** Places des dépôts : une par compte, une borne par école, une attente courte, et le contexte de chaque école gardé. */
import { AsyncLocalStorage } from "node:async_hooks";
import { EventEmitter } from "node:events";
import { jest } from "@jest/globals";
import { placesDepot } from "../../utils/placesDepot.js";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const demande = (idUser, ecole = "a") => {
    const res = Object.assign(new EventEmitter(), { destroyed: false, entetes: {} });
    res.set = (entetes) => Object.assign(res.entetes, entetes) && res;
    res.status = (statut) => Object.assign(res, { statut });
    res.json = (corps) => Object.assign(res, { corps });
    return { req: { user: { id_user: idUser }, etablissement: { nom: ecole }, body: Buffer.from("x") }, res, next: jest.fn() };
};
const prendre = (places, ...qui) => {
    const d = demande(...qui);
    places.prendre(d.req, d.res, d.next);
    return d;
};
const fermer = ({ res }) => {
    res.destroyed = true;
    res.emit("close");
};

test("un second dépôt du même compte est refusé pour lui seul", () => {
    const places = placesDepot({ total: 3, parEcole: 3, attenteMs: 100 });
    const premier = prendre(places, 1);
    const second = prendre(places, 1);
    const autre = prendre(places, 2);
    expect(premier.next).toHaveBeenCalledTimes(1);
    expect(second.next).not.toHaveBeenCalled();
    expect(second.res).toMatchObject({ statut: 429, corps: { code: "DEPOT_DEJA_EN_COURS" } });
    expect(autre.next).toHaveBeenCalledTimes(1);
    // La fermeture du refusé ne libère pas le premier
    fermer(second);
    expect(places.enCours()).toBe(2);
    fermer(premier);
    expect(prendre(places, 1).next).toHaveBeenCalledTimes(1);
});

test("le même numéro de compte dans deux écoles est deux personnes", () => {
    const places = placesDepot({ total: 3, parEcole: 3, attenteMs: 100 });
    prendre(places, 1, "a");
    expect(prendre(places, 1, "b").next).toHaveBeenCalledTimes(1);
});

test("une école pleine attend, l'autre école passe", () => {
    const places = placesDepot({ total: 2, parEcole: 1, attenteMs: 100 });
    const premier = prendre(places, 1, "a");
    const attend = prendre(places, 2, "a");
    expect(attend.next).not.toHaveBeenCalled();
    expect(prendre(places, 3, "b").next).toHaveBeenCalledTimes(1);
    fermer(premier);
    expect(attend.next).toHaveBeenCalledTimes(1);
    expect(places.enAttente()).toBe(0);
});

test("sans place au bout de l'attente : 503, et rien ne reste pris", () => {
    const places = placesDepot({ total: 1, parEcole: 1, attenteMs: 100 });
    const premier = prendre(places, 1);
    const attend = prendre(places, 2);
    jest.advanceTimersByTime(100);
    expect(attend.res).toMatchObject({ statut: 503, corps: { code: "DEPOTS_EN_COURS" }, entetes: { "Retry-After": "5" } });
    fermer(attend);
    fermer(premier);
    expect([places.enCours(), places.enAttente(), jest.getTimerCount()]).toEqual([0, 0, 0]);
    expect(prendre(places, 2).next).toHaveBeenCalledTimes(1);
});

test("un client parti pendant l'attente quitte la file sans être servi", () => {
    const places = placesDepot({ total: 1, parEcole: 1, attenteMs: 100 });
    const premier = prendre(places, 1);
    const parti = prendre(places, 2);
    fermer(parti);
    fermer(premier);
    expect(parti.next).not.toHaveBeenCalled();
    expect(places.enCours()).toBe(0);
});

test("la place tient jusqu'à la fin de l'écriture, même si le client coupe, puis se rend sur erreur", async () => {
    const places = placesDepot({ total: 1, parEcole: 1, attenteMs: 100 });
    const d = prendre(places, 1);
    let echouer;
    const route = places.traiter(() => new Promise((_, rejeter) => { echouer = rejeter; }));
    const fini = route(d.req, d.res, d.next);
    fermer(d);
    expect(places.enCours()).toBe(1);
    echouer(new Error("stockage"));
    await expect(fini).rejects.toThrow("stockage");
    expect(places.enCours()).toBe(0);
    expect(d.req.body).toBeUndefined();
});

test("une demande réveillée par une autre école garde son propre contexte", () => {
    const contexte = new AsyncLocalStorage();
    const places = placesDepot({ total: 1, parEcole: 1, attenteMs: 100 });
    const vus = [];
    const lancer = (idUser, ecole) => contexte.run(ecole, () => {
        const d = demande(idUser, ecole);
        places.prendre(d.req, d.res, () => vus.push(contexte.getStore()));
        return d;
    });
    const premier = lancer(1, "a");
    lancer(2, "b");
    contexte.run("a", () => fermer(premier));
    expect(vus).toEqual(["a", "b"]);
});

test("l'attente mesurée est rendue à la route", () => {
    const places = placesDepot({ total: 1, parEcole: 1, attenteMs: 1000 });
    const premier = prendre(places, 1);
    const attend = prendre(places, 2);
    jest.advanceTimersByTime(400);
    fermer(premier);
    expect(attend.req.placeDepot.attenteMs).toBeCloseTo(400, 0);
});
