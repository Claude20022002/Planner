// VSC-15b : fichiers des rendus, reprise des téléchargements et purge.
import { jest } from "@jest/globals";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { request as requeteHttp } from "node:http";
import app from "../../app.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import {
    EquipeProjetFiliere, FichierRenduProjetFiliere, JournalSecurite, MembreEquipeProjetFiliere, ProjetFiliere, RenduProjetFiliere,
} from "../../models/index.js";
import { purgerProjetsFiliere } from "../../services/vieScolaire/conservationProjetsFiliere.js";
import { aLHeureDeLEcole } from "./helpers/heureLocale.js";
import { fichierUrl, jalonUrl, jourRelatif, PDF, preparerLivrablesProjet, projetUrl, statutDepotSansCorps } from "./helpers/livrablesProjet.js";
import { closeDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
let classe, sessions, creer;

beforeAll(async () => {
    ({ classe, sessions, creer } = await preparerLivrablesProjet());
});

beforeEach(resetRateLimiters);
afterAll(closeDatabase);

const depot = (session, p, condition = { "If-None-Match": "*" }, contenu = PDF, type = "application/pdf") =>
    session.agent.put(`${jalonUrl(p)}/mon-rendu`).set(condition).set("X-CSRF-Token", session.csrf)
        .set("X-Nom-Fichier", encodeURIComponent("Rendu fictif.pdf")).set("Content-Type", type).send(contenu);

const interrompre = async (session, p, condition) => {
    const serveur = app.listen(0, "127.0.0.1");
    await once(serveur, "listening");
    try {
        const url = `${jalonUrl(p)}/mon-rendu`;
        const requete = requeteHttp({ host: "127.0.0.1", port: serveur.address().port, path: url, method: "PUT", headers: {
            Cookie: `csrf_token=${encodeURIComponent(session.csrf)}; ${session.accessCookie}`, "X-CSRF-Token": session.csrf,
            "Content-Type": "application/pdf", "Content-Length": PDF.length, "X-Nom-Fichier": "Interrompu.pdf", ...condition,
        } });
        const fin = new Promise((resolve, reject) => {
            serveur.once("request", (req) => {
                req.on("newListener", (evenement) => {
                    if (evenement === "data") queueMicrotask(() => requete.destroy());
                });
                req.once("aborted", resolve);
            });
            requete.once("error", (erreur) => { if (erreur.code !== "ECONNRESET") reject(erreur); });
            requete.once("response", (res) => { res.resume(); reject(new Error(`Réponse ${res.statusCode} avant la coupure`)); });
        });
        requete.write(PDF.subarray(0, 8));
        await fin;
    } finally {
        await new Promise((fin) => serveur.close(fin));
    }
};

test("une sortie de cible pendant l’envoi empêche le remplacement après lecture du corps", async () => {
    const p = await creer({ type: "fichier" });
    const original = await depot(sessions.a, p).expect(200);
    const serveur = app.listen(0, "127.0.0.1");
    await once(serveur, "listening");
    try {
        const statut = await new Promise((resolve, reject) => {
            const req = requeteHttp({ host: "127.0.0.1", port: serveur.address().port, path: `${jalonUrl(p)}/mon-rendu`, method: "PUT", headers: {
                Cookie: `csrf_token=${encodeURIComponent(sessions.a.csrf)}; ${sessions.a.accessCookie}`, "X-CSRF-Token": sessions.a.csrf,
                "Content-Type": "application/pdf", "Content-Length": PDF.length, "X-Nom-Fichier": "Remplacement.pdf", "If-Match": original.headers.etag,
            } }, (res) => { res.resume(); resolve(res.statusCode); });
            serveur.once("request", (reception) => {
                const observer = (evenement) => {
                    if (evenement !== "data") return;
                    reception.off("newListener", observer);
                    queueMicrotask(() => reception.once("data", async () => {
                        try {
                            await sessions.admin.send("patch", projetUrl(p), { groupes: [classe.td2.id_groupe] }).expect(200);
                            req.end(PDF.subarray(8));
                        } catch (erreur) {
                            req.destroy(erreur);
                        }
                    }));
                };
                reception.on("newListener", observer);
            });
            req.once("error", reject);
            req.write(PDF.subarray(0, 8));
        });
        expect(statut).toBe(404);
        const url = fichierUrl(p, original.body);
        await sessions.a.get(url).set("Range", "bytes=0-7").expect(404);
        const suivi = await sessions.resp.get(`${jalonUrl(p)}/rendus`).expect(200);
        expect(suivi.body.rendus[0].version).toBe(original.body.version);
        const lirePlage = (plage) => sessions.resp.get(url).set("Range", plage).buffer(true).parse((res, fin) => {
            const morceaux = [];
            res.on("data", (morceau) => morceaux.push(morceau));
            res.on("end", () => fin(null, Buffer.concat(morceaux)));
        }).expect(206);
        const [debut, fin] = await Promise.all([lirePlage("bytes=0-7"), lirePlage("bytes=8-")]);
        const octets = Buffer.concat([debut.body, fin.body]);
        expect(createHash("sha256").update(octets).digest("hex")).toBe(original.body.fichier.empreinte);
    } finally {
        await new Promise((fin) => serveur.close(fin));
        await sessions.admin.send("delete", projetUrl(p)).expect(204);
    }
});

test("fichier à 20 Mio, signature, reprise et purge des octets malgré les écritures concurrentes", async () => {
    const p = await creer({ type: "fichier", dates: [jourRelatif(-30)] });
    const garder = await creer({ type: "fichier", dates: [jourRelatif(-30)], garder: true });
    const ferme = await creer({ type: "fichier", dates: [jourRelatif(-31)], garder: true });
    await depot(sessions.a, ferme).expect(409);
    await interrompre(sessions.a, p, { "If-None-Match": "*" });
    expect((await sessions.a.get(`${jalonUrl(p)}/mon-rendu`).expect(200)).body).toMatchObject({ etat: "a_rendre", rendu: null });
    await depot(sessions.a, p, undefined, PDF, "image/png").expect(400);
    const max = Buffer.alloc(20 * 1024 * 1024, 0x20);
    PDF.copy(max);
    expect(await statutDepotSansCorps(app, sessions.a, p, max.length + 1)).toBe(413);
    const rendu = await depot(sessions.a, p, undefined, max).expect(200);
    const empreinte = createHash("sha256").update(max).digest("hex");
    expect(rendu.body.fichier).toMatchObject({ taille: max.length, empreinte });
    const chemin = fichierUrl(p, rendu.body);
    const partiel = await sessions.a.get(chemin).set("Range", "bytes=0-7").expect(206).expect("X-Content-Type-Options", "nosniff");
    expect(partiel.headers.etag).toBe(`"${empreinte}"`);
    expect(partiel.headers["content-range"]).toBe(`bytes 0-7/${max.length}`);
    await sessions.b.get(chemin).set("Range", "bytes=8-").set("If-Range", partiel.headers.etag).expect(404);
    await sessions.a.get(chemin).set("Range", `bytes=${max.length - 4}-`).set("If-Range", partiel.headers.etag).expect(206);
    await interrompre(sessions.a, p, { "If-Match": rendu.headers.etag });
    expect((await sessions.a.get(`${jalonUrl(p)}/mon-rendu`).expect(200)).headers.etag).toBe(rendu.headers.etag);
    const garde = await depot(sessions.a, garder).expect(200);
    const purgeLe = jourRelatif(60);
    const resultats = await Promise.all([
        purgerProjetsFiliere(aLHeureDeLEcole(purgeLe, "00:00")),
        depot(sessions.a, p, { "If-Match": rendu.headers.etag }),
    ]);
    expect(resultats[0]).toBe(1);
    expect([200, 404]).toContain(resultats[1].status);
    expect(await FichierRenduProjetFiliere.findByPk(rendu.body.id_rendu)).toBeNull();
    await sessions.a.get(fichierUrl(garder, garde.body)).set("Range", "bytes=0-7").expect(206);
    const traces = await JournalSecurite.findAll({ where: { evenement: "projet_filiere_rendu_depose" }, raw: true });
    expect(traces.length).toBeGreaterThan(0);
    expect(traces.every(({ details }) => Object.keys(details).sort().join(",") === "id_jalon,id_projet,id_rendu")).toBe(true);
    await sessions.admin.send("delete", projetUrl(garder)).expect(204);
    await sessions.admin.send("delete", projetUrl(ferme)).expect(204);
});

test("la purge efface les équipes, les rendus et leurs octets à minuit local sauf pour un projet gardé", async () => {
    const jour = jourRelatif(0);
    const creerRenduEquipe = async (garder) => {
        const p = await creer({ groupe: true, type: "fichier", garder, dates: [jourRelatif(4, jour)] });
        const url = projetUrl(p);
        await sessions.encadrant.send("patch", `${url}/configuration-livrables`, {
            taille_equipe: 2, date_limite_equipes: jourRelatif(0),
        }).expect(200);
        const membres = [classe.etuTd1.id_user, classe.etuTp1.id_user];
        const equipe = await sessions.a.send("put", `${url}/mon-equipe`, { membres }).expect(200);
        const { body: rendu } = await depot(sessions.a, p).expect(200);
        expect(rendu.id_equipe).toBe(equipe.body.id_equipe);
        return { p, rendu };
    };
    const aPurger = await creerRenduEquipe(false);
    const garde = await creerRenduEquipe(true);
    const datePurge = aLHeureDeLEcole(jourRelatif(94, jour), "00:00");
    await purgerProjetsFiliere(new Date(datePurge.getTime() - 1));
    await sessions.b.get(fichierUrl(aPurger.p, aPurger.rendu)).set("Range", "bytes=0-7").expect(206);

    await purgerProjetsFiliere(datePurge);
    expect(await ProjetFiliere.findByPk(aPurger.p.id_projet)).toBeNull();
    for (const modele of [EquipeProjetFiliere, MembreEquipeProjetFiliere, RenduProjetFiliere]) {
        expect(await modele.count({ where: { id_projet: aPurger.p.id_projet } })).toBe(0);
    }
    expect(await FichierRenduProjetFiliere.findByPk(aPurger.rendu.id_rendu)).toBeNull();
    await sessions.b.get(fichierUrl(aPurger.p, aPurger.rendu)).expect(404);
    await sessions.b.get(fichierUrl(garde.p, garde.rendu)).set("Range", "bytes=0-7").expect(206);
    expect(await MembreEquipeProjetFiliere.count({ where: { id_projet: garde.p.id_projet } })).toBe(2);

    await sessions.admin.send("delete", projetUrl(garde.p)).expect(204);
    expect(await FichierRenduProjetFiliere.findByPk(garde.rendu.id_rendu)).toBeNull();
});
