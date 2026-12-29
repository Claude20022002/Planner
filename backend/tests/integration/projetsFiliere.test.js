// VSC-15 : migration, autorisations courantes, écritures atomiques et reprise des pièces privées.
import { jest } from "@jest/globals";
import { once } from "node:events";
import { request as requeteHttp } from "node:http";
import request from "supertest";
import app from "../../app.js";
import sequelize from "../../config/db.js";
import { down, up } from "../../migrations/0117-projets-filiere.js";
import { down as retirerLivrables, up as ajouterLivrables } from "../../migrations/0118-livrables-projets-filiere.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { urlMasquee } from "../../middleware/loggerMiddleware.js";
import {
    Affectation, AnneeUniversitaire, Appartenir, CibleProjetFiliere, Cours, FichierProjetFiliere, Groupe, JalonProjetFiliere,
    JournalSecurite, PorteeRole, ProjetFiliere, ResponsableFiliere, RoleCompte,
} from "../../models/index.js";
import { creerClasseCours } from "./helpers/classeCours.js";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);

const BASE = "/api/projets-filiere";
const PDF = Buffer.from("%PDF-1.4\nConsignes fictives\n");
const NOUVEAU = Buffer.from("%PDF-1.4\nConsignes révisées\n");
const DATE = "2030-10-03";
let classe, annee, ancienne, ancienGroupe, responsable, gestion, sansPortee, niveauSeul, sessions, coursBis;

const chemin = (projet) => `${BASE}/${projet.id_projet}`;
const piece = (projet, rang = 1) => `${chemin(projet)}/fichiers/${rang}`;
const depot = (session, projet, { rang = 1, contenu = PDF, type = "application/pdf", nom = "Consignes.pdf" } = {}) =>
    session.agent.put(`${piece(projet, rang)}?nom=${encodeURIComponent(nom)}`).set("X-CSRF-Token", session.csrf).set("Content-Type", type).send(contenu);

const corps = (ajouts = {}) => ({
    id_filiere: classe.fixture.filiere.id_filiere, id_annee: annee.id_annee, id_cours: classe.fixture.cours.id_cours,
    titre: "Capteur de température", description: "Fabriquer un prototype", id_encadrant_principal: classe.prof.id_user,
    groupes: [classe.td1.id_groupe], jalons: [{ titre: "Prototype", date_jalon: DATE }], ...ajouts,
});

const creer = async (ajouts, session = sessions.resp) => (await session.send("post", BASE, corps(ajouts)).expect(201)).body;
const publier = (p, session = sessions.resp) => session.send("patch", chemin(p), { etat: "publie" }).expect(200);

beforeAll(async () => {
    await resetDatabase({ reconstruire: true });
    classe = await creerClasseCours();
    annee = await AnneeUniversitaire.create({ libelle: "2030-2031", date_debut: "2030-09-01", date_fin: "2031-08-31" });
    ancienne = await AnneeUniversitaire.create({ libelle: "2029-2030", date_debut: "2029-09-01", date_fin: "2030-08-31" });
    for (const groupe of [classe.fixture.groupe, classe.td1, classe.tp1, classe.td2]) {
        await groupe.update({ annee_scolaire: annee.libelle, id_annee: annee.id_annee });
    }
    ancienGroupe = await Groupe.create({
        nom_groupe: "TP ancien", type_groupe: "tp", niveau: "3A", id_filiere: classe.fixture.filiere.id_filiere,
        annee_scolaire: ancienne.libelle, id_annee: ancienne.id_annee, id_groupe_parent: classe.td1.id_groupe,
    });
    coursBis = await Cours.create({
        code_cours: "ANALYSE", nom_cours: "Analyse", id_filiere: classe.fixture.filiere.id_filiere,
        niveau: "3A", volume_horaire: 20, type_cours: "TD", semestre: "S1",
    });
    responsable = await createUser("enseignant");
    gestion = await createUser("admin");
    sansPortee = await createUser("admin");
    niveauSeul = await createUser("admin");
    await ResponsableFiliere.create({ id_user: responsable.id_user, id_filiere: classe.fixture.filiere.id_filiere });
    await PorteeRole.update({ type: "filiere", id_filiere: classe.fixture.filiere.id_filiere }, { where: { id_user: gestion.id_user, role: "resp_planification" } });
    await PorteeRole.update({ type: "filiere_niveau", id_filiere: classe.fixture.filiere.id_filiere, niveau: "3A" }, { where: { id_user: niveauSeul.id_user, role: "resp_planification" } });
    await PorteeRole.destroy({ where: { id_user: sansPortee.id_user, role: "resp_planification" } });
    const comptes = { resp: responsable, gestion, sansPortee, niveauSeul, prof: classe.prof, profTd2: classe.profTd2, tp: classe.etuTp1, td2: classe.etuTd2 };
    sessions = Object.fromEntries(await Promise.all(Object.entries(comptes).map(async ([nom, compte]) => [nom, await loginAs(compte)])));
});

beforeEach(resetRateLimiters);
afterAll(closeDatabase);

test("migration neuve et sur base existante, remontée rejouable et descente protégée", async () => {
    const queryInterface = sequelize.getQueryInterface();
    expect(await queryInterface.tableExists("ProjetsFiliere")).toBe(true);
    await retirerLivrables({ queryInterface });
    await down({ queryInterface });
    expect(await queryInterface.tableExists("ProjetsFiliere")).toBe(false);
    await up({ queryInterface });
    await up({ queryInterface });
    await ajouterLivrables({ queryInterface });
    const { id_filiere, id_annee, id_cours, titre, description } = corps();
    const donnees = { id_filiere, id_annee, id_cours, titre, description };
    await expect(ProjetFiliere.create({ ...donnees, nom_projet_annuel: "Deux rattachements" })).rejects.toThrow();
    await expect(ProjetFiliere.create({ ...donnees, id_cours: null })).rejects.toThrow();
    await expect(ProjetFiliere.create({ ...donnees, id_annee: 2147483647 })).rejects.toThrow();
    const p = await creer();
    await expect(FichierProjetFiliere.create({
        id_projet: p.id_projet, rang: 0, nom: "Rang-interdit.pdf", type_mime: "application/pdf",
        taille: PDF.length, contenu: PDF, empreinte: "a".repeat(64),
    })).rejects.toThrow();
    await expect(down({ queryInterface })).rejects.toThrow(/refusé/);
    await sessions.resp.send("delete", chemin(p)).expect(204);
});

test("brouillon, publication atomique, encadrant et gestion limitée à la filière", async () => {
    await anonymous().get(BASE).expect(401);
    await anonymous().post(BASE).send(corps()).expect(401);
    await sessions.sansPortee.send("post", BASE, corps()).expect(403);
    await sessions.niveauSeul.send("post", BASE, corps()).expect(403);
    await sessions.resp.send("post", BASE, corps({ id_encadrant_principal: classe.etuTp1.id_user })).expect(400);
    await sessions.resp.send("post", BASE, corps({ jalons: [{ titre: "Date impossible", date_jalon: "2031-02-29" }] })).expect(400);
    await sessions.resp.send("post", BASE, corps({ groupes: [ancienGroupe.id_groupe] })).expect(400);
    const p = await creer({ groupes: [], jalons: [] });
    await sessions.tp.get(chemin(p)).expect(404);
    await sessions.gestion.send("patch", chemin(p), { etat: "publie", titre: "Incomplet" }).expect(400);
    expect((await sessions.resp.get(chemin(p)).expect(200)).body.titre).toBe(p.titre);
    await sessions.resp.send("patch", chemin(p), { id_annee: ancienne.id_annee }).expect(400);
    const groupes = [classe.td1.id_groupe, classe.td1.id_groupe];
    const jalons = [{ titre: "Dernier", date_jalon: "2030-10-10" }, { titre: "Premier", date_jalon: DATE }];
    const publie = (await sessions.gestion.send("patch", chemin(p), { groupes, jalons, etat: "publie" }).expect(200)).body;
    expect(publie.gestion).toMatchObject({ groupes: [classe.td1.id_groupe], date_purge: "2031-01-08" });
    expect(publie.jalons.map((j) => j.titre)).toEqual(["Premier", "Dernier"]);
    const { body } = await sessions.tp.get(chemin(p)).expect(200).expect("Cache-Control", "private, no-store");
    expect(body).toMatchObject({ gerable: false, encadrant_principal: { nom: classe.prof.nom } });
    expect(body).not.toHaveProperty("gestion");
    expect(body).not.toHaveProperty("etat");
    await sessions.tp.send("patch", chemin(p), { titre: "Interdit" }).expect(403);
    await sessions.td2.send("delete", chemin(p)).expect(404);
    await sessions.resp.send("patch", chemin(p), { groupes: [] }).expect(400);
    await sessions.gestion.send("delete", chemin(p)).expect(204);
    expect(await CibleProjetFiliere.count({ where: { id_projet: p.id_projet } })).toBe(0);
    expect(await JalonProjetFiliere.count({ where: { id_projet: p.id_projet } })).toBe(0);
});

test("liste paginée après filtrage et accès retiré après changement de cohorte", async () => {
    const visible = await creer({ groupes: [classe.fixture.groupe.id_groupe] });
    await publier(visible);
    const cache = await creer();
    const { body } = await sessions.tp.get(`${BASE}?page=1&limite=1`).expect(200);
    expect(body).toMatchObject({ total: 1, projets: [{ id_projet: visible.id_projet, prochain_jalon: { date_jalon: DATE } }] });
    expect((await sessions.resp.get(`${BASE}?limite=1`).expect(200)).body.projets[0].id_projet).toBe(cache.id_projet);
    expect((await sessions.tp.get(`${BASE}?page=2&limite=1`).expect(200)).body.projets).toEqual([]);
    await sessions.tp.get(`${BASE}?limite=101`).expect(400);
    const inscription = await Appartenir.findOne({ where: { id_user_etudiant: classe.etuTp1.id_user } });
    await inscription.destroy();
    await Appartenir.create({ id_user_etudiant: classe.etuTp1.id_user, id_groupe: ancienGroupe.id_groupe });
    try {
        await sessions.tp.get(chemin(visible)).expect(404);
        expect((await sessions.tp.get(BASE).expect(200)).body.total).toBe(0);
    } finally {
        await Appartenir.destroy({ where: { id_user_etudiant: classe.etuTp1.id_user } });
        await Appartenir.create({ id_user_etudiant: classe.etuTp1.id_user, id_groupe: classe.tp1.id_groupe });
        for (const p of [visible, cache]) await sessions.resp.send("delete", chemin(p)).expect(204);
    }
});

test("le filtre par cours restreint la liste sans rien montrer de plus", async () => {
    const duCours = await creer();
    const autreCours = await creer({ id_cours: coursBis.id_cours });
    const brouillon = await creer();
    const idCours = classe.fixture.cours.id_cours;
    const lire = async (session, cours) => (await session.get(`${BASE}?cours=${cours}`).expect(200)).body;
    try {
        for (const p of [duCours, autreCours]) await publier(p);
        const vue = await lire(sessions.tp, idCours);
        expect(vue.total).toBe(1);
        expect(vue.projets.map((p) => p.id_projet)).toEqual([duCours.id_projet]);
        expect((await lire(sessions.tp, coursBis.id_cours)).projets.map((p) => p.id_projet)).toEqual([autreCours.id_projet]);
        expect((await lire(sessions.resp, idCours)).projets.map((p) => p.id_projet)).toEqual([brouillon.id_projet, duCours.id_projet]);
        expect(await lire(sessions.tp, 2147483647)).toMatchObject({ total: 0, projets: [] });
        for (const refuse of ["cours=", "cours=0", "cours=-1", "cours=1.5", "cours=abc", "cours=2147483648", "cours=1&cours=2", "cours[]=1", "cours[ne]=1"]) {
            await sessions.tp.get(`${BASE}?${refuse}`).expect(400);
        }
    } finally {
        for (const p of [duCours, autreCours, brouillon]) await sessions.resp.send("delete", chemin(p)).expect(204);
    }
});

test("sources enseignantes distinctes, refus du cours voisin et continuité lors du changement de responsable", async () => {
    const p = await creer({ groupes: [classe.tp1.id_groupe] });
    const autreCours = await creer({ id_cours: coursBis.id_cours });
    const annuel = await creer({ id_cours: null, nom_projet_annuel: "Robot fictif" });
    for (const projet of [p, autreCours, annuel]) await publier(projet);
    await sessions.prof.get(chemin(p)).expect(200);
    await sessions.prof.get(chemin(autreCours)).expect(404);
    await sessions.prof.get(chemin(annuel)).expect(200);
    await sessions.profTd2.get(chemin(p)).expect(404);
    const seance = await Affectation.create({
        date_seance: DATE, statut: "planifie", id_cours: coursBis.id_cours, id_groupe: classe.td1.id_groupe,
        id_user_enseignant: classe.profTd2.id_user, id_creneau: classe.fixture.creneau.id_creneau, id_user_admin: classe.admin.id_user,
    });
    await sessions.profTd2.get(chemin(autreCours)).expect(200);
    await seance.update({ statut: "annule" });
    await sessions.profTd2.get(chemin(autreCours)).expect(404);
    const lien = await ResponsableFiliere.findOne({ where: { id_user: responsable.id_user } });
    await lien.destroy();
    const successeur = await ResponsableFiliere.create({ id_user: classe.prof.id_user, id_filiere: classe.fixture.filiere.id_filiere });
    try {
        await sessions.resp.get(chemin(p)).expect(404);
        await sessions.prof.send("patch", chemin(p), { garder: true }).expect(200);
        for (const projet of [p, autreCours, annuel]) await sessions.prof.send("delete", chemin(projet)).expect(204);
    } finally {
        await successeur.destroy();
        await ResponsableFiliere.create({ id_user: responsable.id_user, id_filiere: classe.fixture.filiere.id_filiere });
    }
});

test("les voies étudiante et enseignante restent indépendantes sur un compte qui les cumule", async () => {
    await RoleCompte.create({ id_user: classe.etuTd2.id_user, role: "enseignant" });
    await RoleCompte.create({ id_user: classe.prof.id_user, role: "etudiant" });
    const p = await creer({ groupes: [classe.td2.id_groupe] });
    const q = await creer();
    await publier(p);
    await publier(q);
    try {
        await sessions.td2.get(chemin(p)).expect(200);
        await sessions.prof.get(chemin(q)).expect(200);
    } finally {
        await sessions.resp.send("delete", chemin(p)).expect(204);
        await sessions.resp.send("delete", chemin(q)).expect(204);
        await RoleCompte.destroy({ where: { id_user: classe.etuTd2.id_user, role: "enseignant" } });
        await RoleCompte.destroy({ where: { id_user: classe.prof.id_user, role: "etudiant" } });
    }
});

test("pièces S1 : bornes, reprise, refus avant lecture du corps, concurrence et retrait", async () => {
    const p = await creer();
    await depot(sessions.resp, p).expect(200);
    await depot(sessions.resp, p, { rang: 0 }).expect(400);
    await depot(sessions.resp, p, { rang: 6 }).expect(400);
    await depot(sessions.resp, p, { contenu: Buffer.alloc(0) }).expect(400);
    await depot(sessions.resp, p, { contenu: PDF, type: "image/png" }).expect(400);
    await depot(sessions.resp, p, { contenu: Buffer.alloc(5 * 1024 * 1024 + 1) }).expect(413);
    await sessions.tp.get(piece(p)).expect(404);
    await publier(p);
    await depot(sessions.tp, p, { type: "application/json", contenu: "{" }).expect(403);
    await sessions.td2.get(piece(p)).expect(404);
    const partiel = await sessions.tp.get(piece(p)).set("Range", "bytes=0-7").expect(206);
    expect(partiel.headers["content-range"]).toBe(`bytes 0-7/${PDF.length}`);
    await sessions.tp.get(piece(p)).set("Range", "bytes=100-").expect(416);
    await sessions.tp.get(piece(p)).set("Range", "bytes=8-").set("If-Range", partiel.headers.etag).expect(206);
    await Promise.all([depot(sessions.resp, p, { contenu: NOUVEAU, nom: "Fin.pdf" }).expect(200), depot(sessions.gestion, p, { contenu: NOUVEAU, nom: "Révision.pdf" }).expect(200)]);
    expect(await FichierProjetFiliere.count({ where: { id_projet: p.id_projet } })).toBe(1);
    const entier = await sessions.tp.get(piece(p)).set("Range", "bytes=8-").set("If-Range", partiel.headers.etag).expect(200);
    expect(entier.headers.etag).not.toBe(partiel.headers.etag);
    expect(Number(entier.headers["content-length"])).toBe(NOUVEAU.length);
    expect(entier.headers["x-content-type-options"]).toBe("nosniff");
    await sessions.resp.send("patch", chemin(p), { groupes: [classe.td2.id_groupe] }).expect(200);
    await sessions.tp.get(piece(p)).set("Range", "bytes=0-7").expect(404);
    await sessions.gestion.send("delete", piece(p)).expect(204);
    await sessions.td2.get(piece(p)).expect(404);
    await sessions.resp.send("delete", chemin(p)).expect(204);
    const journaux = await JournalSecurite.findAll({ where: { evenement: "projet_filiere_fichier_depose" }, attributes: ["details"], raw: true });
    expect(journaux).toHaveLength(3);
    expect(journaux.every(({ details }) => details.id_projet === p.id_projet && details.rang === 1 && Object.keys(details).length === 2)).toBe(true);
    expect(urlMasquee(`${piece(p)}?%6Eom=Nom-confidentiel.pdf`)).toBe(piece(p));
    await request(app).put(`${piece(p)}?nom=Secret.pdf`).set("Content-Type", "application/json").send("{").expect(401);
});

test("un dépôt interrompu ne remplace pas le fichier déjà enregistré", async () => {
    const p = await creer();
    await depot(sessions.resp, p).expect(200);
    const serveur = app.listen(0, "127.0.0.1");
    await once(serveur, "listening");
    try {
        const requete = requeteHttp({
            host: "127.0.0.1", port: serveur.address().port, path: `${piece(p)}?nom=Interrompu.pdf`, method: "PUT",
            headers: {
                Cookie: `csrf_token=${encodeURIComponent(sessions.resp.csrf)}; ${sessions.resp.accessCookie}`,
                "X-CSRF-Token": sessions.resp.csrf, "Content-Type": "application/pdf", "Content-Length": NOUVEAU.length,
            },
        });
        const resultat = new Promise((resolve, reject) => {
            serveur.once("request", (req) => {
                const attendreLecture = (evenement) => {
                    if (evenement !== "data") return;
                    req.off("newListener", attendreLecture);
                    queueMicrotask(() => req.once("data", () => requete.destroy()));
                };
                req.on("newListener", attendreLecture);
                req.once("aborted", resolve);
            });
            requete.on("error", (erreur) => {
                if (erreur.code !== "ECONNRESET") reject(erreur);
            });
            requete.once("response", (res) => {
                res.resume();
                reject(new Error(`Réponse ${res.statusCode} avant la coupure`));
            });
        });
        requete.write(NOUVEAU.subarray(0, 10));
        await resultat;
        const fichier = await FichierProjetFiliere.findOne({ where: { id_projet: p.id_projet, rang: 1 } });
        expect(fichier.nom).toBe("Consignes.pdf");
        expect(fichier.contenu).toEqual(PDF);
    } finally {
        await new Promise((fin) => serveur.close(fin));
        await sessions.resp.send("delete", chemin(p)).expect(204);
    }
});
