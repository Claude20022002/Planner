// VSC-15b : équipes, portées, jalons stables, rendu numérique et remise papier.
import { jest } from "@jest/globals";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { request as requeteHttp } from "node:http";
import app from "../../app.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import {
    AnneeUniversitaire, Appartenir, EquipeProjetFiliere, FichierRenduProjetFiliere, Groupe, JournalSecurite,
    MembreEquipeProjetFiliere, PorteeRole, ProjetFiliere, RenduProjetFiliere, ResponsableFiliere, RoleCompte,
} from "../../models/index.js";
import { purgerProjetsFiliere } from "../../services/vieScolaire/conservationProjetsFiliere.js";
import { creerClasseCours } from "./helpers/classeCours.js";
import { aLHeureDeLEcole } from "./helpers/heureLocale.js";
import { BASE_PROJETS, fichierUrl, jalonUrl, jourRelatif, PDF, projetUrl, statutDepotSansCorps } from "./helpers/livrablesProjet.js";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
let classe, annee, sessions, ancienGroupe;

beforeAll(async () => {
    await resetDatabase();
    classe = await creerClasseCours();
    const id_filiere = classe.fixture.filiere.id_filiere;
    annee = await AnneeUniversitaire.create({ libelle: "Année fictive", date_debut: jourRelatif(-180), date_fin: jourRelatif(180) });
    const ancienne = await AnneeUniversitaire.create({ libelle: "Année passée fictive", date_debut: jourRelatif(-546), date_fin: jourRelatif(-181) });
    for (const groupe of [classe.fixture.groupe, classe.td1, classe.td2, classe.tp1]) await groupe.update({ id_annee: annee.id_annee });
    ancienGroupe = await Groupe.create({
        nom_groupe: "TP année précédente", type_groupe: "tp", niveau: "3A", id_filiere, id_annee: ancienne.id_annee,
        id_groupe_parent: classe.td1.id_groupe, annee_scolaire: ancienne.libelle,
    });
    const resp = await createUser("enseignant");
    await ResponsableFiliere.create({ id_user: resp.id_user, id_filiere });
    const gestion = await createUser("admin");
    await PorteeRole.update({ type: "filiere", id_filiere }, { where: { id_user: gestion.id_user, role: "resp_planification" } });
    const comptes = {
        admin: classe.admin, encadrant: classe.prof, enseignant: classe.profTd2,
        a: classe.etuTd1, b: classe.etuTp1, c: classe.etuTd2, resp, gestion,
    };
    sessions = Object.fromEntries(await Promise.all(Object.entries(comptes).map(async ([nom, compte]) => [nom, await loginAs(compte)])));
});

beforeEach(resetRateLimiters);
afterAll(closeDatabase);

const creer = async ({ groupe = false, type = "lien", dates = [jourRelatif(4)], garder = false, publier = true } = {}) => {
    const { body: p } = await sessions.admin.send("post", BASE_PROJETS, {
        id_filiere: classe.fixture.filiere.id_filiere, id_annee: annee.id_annee, id_cours: classe.fixture.cours.id_cours,
        id_encadrant_principal: classe.prof.id_user, titre: "Projet fictif", garder, groupes: [classe.fixture.groupe.id_groupe],
        jalons: dates.map((date_jalon) => ({ titre: "Livrable", date_jalon })),
    }).expect(201);
    await sessions.admin.send("patch", `${projetUrl(p)}/configuration-livrables`, {
        mode_livrable: groupe ? "groupe" : "individuel",
        jalons: p.jalons.map(({ id_jalon }) => ({ id_jalon, type_livrable: type })),
    }).expect(200);
    return publier ? (await sessions.admin.send("patch", projetUrl(p), { etat: "publie" }).expect(200)).body : p;
};

const lien = (session, p, condition = { "If-None-Match": "*" }, rang, url = "https://example.test/rendu") =>
    session.send("put", `${jalonUrl(p, rang)}/mon-rendu`, { lien: url }).set(condition);
const depot = (session, p, condition = { "If-None-Match": "*" }, contenu = PDF, type = "application/pdf") =>
    session.agent.put(`${jalonUrl(p)}/mon-rendu`).set(condition).set("X-CSRF-Token", session.csrf)
        .set("X-Nom-Fichier", encodeURIComponent("Rendu fictif.pdf")).set("Content-Type", type).send(contenu);

test("composition exacte, exclusion concurrente, correction et rôles distincts", async () => {
    const p = await creer({ groupe: true });
    const url = projetUrl(p);
    const membres = [classe.etuTd1.id_user, classe.etuTp1.id_user];
    const regler = { taille_equipe: 2, date_limite_equipes: jourRelatif(0) };
    await sessions.admin.send("patch", `${url}/configuration-livrables`, regler).expect(403);
    await sessions.encadrant.send("patch", `${url}/configuration-livrables`, { ...regler, date_limite_equipes: jourRelatif(5) }).expect(400);
    await sessions.encadrant.send("patch", `${url}/configuration-livrables`, regler).expect(200);
    const reponse = await sessions.a.get(`${url}/etudiants-eligibles?limite=1`).expect(200);
    expect(reponse.body).toMatchObject({ total: 3, etudiants: [{ id_etudiant: expect.any(Number) }] });
    await sessions.a.send("put", `${url}/mon-equipe`, { membres: [membres[0]] }).expect(400);
    const concurrents = await Promise.all([sessions.a, sessions.b].map((session) => session.send("put", `${url}/mon-equipe`, { membres })));
    expect(concurrents.map((r) => r.status).sort()).toEqual([200, 403]);
    expect(await EquipeProjetFiliere.count({ where: { id_projet: p.id_projet } })).toBe(1);
    const { id_equipe } = concurrents.find((r) => r.status === 200).body;
    const equipe = `${url}/equipes/${id_equipe}`;
    await sessions.encadrant.send("patch", equipe, { membres, id_responsable: membres[0], motif: "changement_responsable" }).expect(200);
    await sessions.resp.get(equipe).expect(200);
    await sessions.admin.get(equipe).expect(403);
    expect((await sessions.encadrant.get(`${jalonUrl(p)}/rendus?etat=sans_equipe`).expect(200)).body.total).toBe(1);
    await lien(sessions.c, p).expect(409);
    await lien(sessions.b, p).expect(403);
    await lien(sessions.a, p).expect(200);
    expect((await sessions.b.get(`${jalonUrl(p)}/mon-rendu`).expect(200)).body.etat).toBe("rendu");
    await sessions.encadrant.send("patch", equipe, { membres, id_responsable: membres[1], motif: "changement_responsable" }).expect(409);
    await sessions.admin.send("patch", `${url}/configuration-livrables`, { mode_livrable: "individuel" }).expect(409);
    await sessions.enseignant.get(`${jalonUrl(p)}/rendus`).expect(403);
    await sessions.admin.get(`${jalonUrl(p)}/rendus`).expect(403);
    expect((await sessions.gestion.get(url).expect(200)).body.livrables.suivi).toMatchObject({ equipes: 1, rendus: 1 });
    await sessions.gestion.get(`${jalonUrl(p)}/rendus`).expect(403);
    await sessions.resp.get(`${jalonUrl(p)}/rendus`).expect(200);
    expect(await purgerProjetsFiliere(aLHeureDeLEcole(jourRelatif(94), "00:00"))).toBe(1);
    for (const modele of [EquipeProjetFiliere, MembreEquipeProjetFiliere, RenduProjetFiliere]) {
        expect(await modele.count({ where: { id_projet: p.id_projet } })).toBe(0);
    }
});

test("versions conditionnelles, cibles révoquées, jalons conservés et attestation séparée", async () => {
    const brouillon = await creer({ dates: [jourRelatif(-1), jourRelatif(2)], publier: false });
    const url = projetUrl(brouillon);
    expect((await sessions.encadrant.get(url).expect(200)).body.livrables.capacites.attester_papier).toBe(false);
    const { body: p } = await sessions.admin.send("patch", url, { etat: "publie" }).expect(200);
    expect((await sessions.encadrant.get(url).expect(200)).body.livrables.capacites.attester_papier).toBe(true);
    const rendu = `${jalonUrl(p)}/mon-rendu`;
    await anonymous().get(rendu).expect(401);
    await lien(sessions.a, p, {}).expect(428);
    await lien(sessions.a, p, undefined, 0, "http://example.test/rendu").expect(400);
    const concurrents = await Promise.all([lien(sessions.a, p), lien(sessions.a, p)]);
    expect(concurrents.map((r) => r.status).sort()).toEqual([200, 412]);
    // Après une confirmation perdue, la même précondition ne peut pas recréer le rendu.
    await lien(sessions.a, p).expect(412);
    const courant = await sessions.a.get(rendu).expect(200).expect("Cache-Control", "private, no-store");
    expect(courant.body.rendu).toMatchObject({ canal: "numerique", retard: true, lien: "https://example.test/rendu" });
    const nouveau = await lien(sessions.a, p, { "If-Match": courant.headers.etag }, 0, "https://example.test/nouveau").expect(200);
    expect(nouveau.headers.etag).not.toBe(courant.headers.etag);
    await lien(sessions.a, p, { "If-Match": courant.headers.etag }).expect(412);
    await sessions.admin.send("patch", url, { jalons: [{ titre: "Anonyme", date_jalon: jourRelatif(0) }] }).expect(409);
    await sessions.admin.send("patch", url, { jalons: [p.jalons[1]] }).expect(409);
    await sessions.admin.send("patch", url, { jalons: p.jalons.map((j) => ({ ...j, titre: "Révisé" })) }).expect(200);
    await sessions.admin.send("patch", `${url}/configuration-livrables`, {
        jalons: [{ id_jalon: p.jalons[0].id_jalon, type_livrable: null }],
    }).expect(409);

    const papier = `${jalonUrl(p, 1)}/rendus-papier`;
    const attestation = { id_etudiant: classe.etuTd1.id_user, remis_le: jourRelatif(0) };
    await sessions.resp.send("put", papier, attestation).expect(403);
    await sessions.encadrant.send("put", papier, { ...attestation, remis_le: jourRelatif(1) }).expect(400);
    const atteste = await sessions.encadrant.send("put", papier, attestation).expect(200);
    expect(atteste.body).toMatchObject({ canal: "papier", id_encadrant: classe.prof.id_user, remis_le: jourRelatif(0), fichier: null });
    await sessions.encadrant.send("put", papier, { ...attestation, remis_le: jourRelatif(-1) }).expect(409);
    const suiviPapier = `${jalonUrl(p, 1)}/rendus`;
    const { body: suiviPrive } = await sessions.encadrant.get(suiviPapier).expect(200).expect("Cache-Control", "private, no-store");
    const nomDe = ({ prenom, nom }) => ({ prenom, nom });
    expect(suiviPrive.rendus.map(({ deposant, attestant }) => ({ deposant, attestant })))
        .toEqual([{ deposant: nomDe(classe.etuTd1), attestant: nomDe(classe.prof) }]);
    await sessions.gestion.get(suiviPapier).expect(403);
    expect((await sessions.gestion.get(url).expect(200)).body.livrables.suivi).toEqual({ equipes: 0, rendus: 2, retards: 1, papier: 1 });

    await RoleCompte.create({ id_user: classe.profTd2.id_user, role: "etudiant" });
    try {
        await lien(sessions.enseignant, p).expect(403);
    } finally {
        await RoleCompte.destroy({ where: { id_user: classe.profTd2.id_user, role: "etudiant" } });
    }
    await Appartenir.create({ id_user_etudiant: classe.etuTd1.id_user, id_groupe: ancienGroupe.id_groupe });
    await Appartenir.destroy({ where: { id_user_etudiant: classe.etuTd1.id_user, id_groupe: classe.td1.id_groupe } });
    try {
        await sessions.a.get(rendu).expect(404);
        const { body: suiviNumerique } = await sessions.resp.get(`${jalonUrl(p)}/rendus?etat=en_retard`).expect(200);
        expect(suiviNumerique.rendus[0].deposant).toEqual(nomDe(classe.etuTd1));
        await classe.prof.update({ actif: false });
        await sessions.encadrant.get(`${jalonUrl(p)}/rendus`).expect(403);
    } finally {
        await classe.prof.update({ actif: true });
        await Appartenir.destroy({ where: { id_user_etudiant: classe.etuTd1.id_user, id_groupe: ancienGroupe.id_groupe } });
        await Appartenir.create({ id_user_etudiant: classe.etuTd1.id_user, id_groupe: classe.td1.id_groupe });
        await sessions.admin.send("delete", url).expect(204);
    }
});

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
