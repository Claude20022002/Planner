// S1 : fichiers d'événements, reprise, ciblage et migration sur le schéma MySQL réel.
import { jest } from "@jest/globals";
import { Op } from "sequelize";
import sequelize from "../../config/db.js";
import { up, down } from "../../migrations/0116-evenements-fichiers.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import {
    Appartenir, CoursComposante, Enseignement, EnseignementEnseignant, Evenement, EvenementFichier, Groupe, JournalSecurite, PorteeRole, RoleCompte,
} from "../../models/index.js";
import { anonymous, closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);

const PDF = Buffer.from("%PDF-1.4\nProgramme fictif\n");
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aHTYAAAAASUVORK5CYII=", "base64");
const MAX = 5 * 1024 * 1024;
const cheminEvenement = (e) => `/api/evenements/${e.id_evenement}`;
const chemin = (e) => `${cheminEvenement(e)}/fichiers`;
const binaire = (reponse, fin) => {
    const parties = [];
    reponse.on("data", (partie) => parties.push(partie));
    reponse.on("end", () => fin(null, Buffer.concat(parties)));
    reponse.on("error", fin);
};
const lire = (session, e, rang) => session.get(`${chemin(e)}/${rang}`).buffer(true).parse(binaire);
const deposer = (session, e, rang, contenu = PDF, type = "application/pdf", nom = "Programme.pdf") =>
    session.agent.put(`${chemin(e)}/${rang}?nom=${encodeURIComponent(nom)}`)
        .set("X-CSRF-Token", session.csrf).set("Content-Type", type).send(contenu);

let admin, prof, etudiant, horsCible, gestionLimitee, compteAdminSeul, fixture, sessionAdmin, service, td;

const creer = (portee = "etablissement", id_cible = null, niveau = null) =>
    Evenement.create({
        titre: "Journée fictive", date_debut: "2026-12-15", date_fin: "2026-12-15",
        portee, id_cible, niveau, id_user_createur: admin.id_user,
    });

beforeAll(async () => {
    await resetDatabase({ reconstruire: true });
    admin = await createUser("admin");
    prof = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    horsCible = await createUser("etudiant");
    gestionLimitee = await createUser("admin");
    compteAdminSeul = await createUser("admin");
    await PorteeRole.destroy({ where: { id_user: compteAdminSeul.id_user, role: "resp_planification" } });
    fixture = await createPlanningFixture({ admin, enseignant: prof });
    const { filiere, groupe, autreGroupe, cours } = fixture;
    td = await Groupe.create({
        nom_groupe: "TD test", type_groupe: "td", id_groupe_parent: groupe.id_groupe,
        id_filiere: filiere.id_filiere, niveau: groupe.niveau, annee_scolaire: groupe.annee_scolaire,
    });
    await autreGroupe.update({ niveau: "4A" });
    await Appartenir.bulkCreate([
        { id_groupe: td.id_groupe, id_user_etudiant: etudiant.id_user },
        { id_groupe: autreGroupe.id_groupe, id_user_etudiant: horsCible.id_user },
    ]);
    await PorteeRole.update({ type: "filiere_niveau", id_filiere: filiere.id_filiere, niveau: "3A" }, {
        where: { id_user: gestionLimitee.id_user, role: "resp_planification" },
    });
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "CM", volume_heures: 20 });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 20 });
    await enseignement.setGroupes([groupe.id_groupe]);
    service = await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: prof.id_user, statut_service: "accepte" });
    sessionAdmin = await loginAs(admin);
});

beforeEach(resetRateLimiters);
afterAll(closeDatabase);

test("base neuve et base existante : migration additive, rejouable et sans fichier implicite", async () => {
    const queryInterface = sequelize.getQueryInterface();
    const e = await creer();
    expect(await queryInterface.tableExists("EvenementsFichiers")).toBe(true);
    await down({ queryInterface });
    expect(await queryInterface.tableExists("EvenementsFichiers")).toBe(false);
    await up({ queryInterface });
    await up({ queryInterface });
    const reponse = await sessionAdmin.get(chemin(e)).expect(200);
    expect(reponse.body).toEqual({ affiche: null, pieces_jointes: [] });
});

test("dépôt, métadonnées et retrait répétés gardent les rangs et journalisent sans nom", async () => {
    const e = await creer();
    await deposer(sessionAdmin, e, 0, PNG, "image/png", "Affiche.png").expect(200);
    await deposer(sessionAdmin, e, 1).expect(200);
    await deposer(sessionAdmin, e, 2).expect(200);
    const nouveau = Buffer.from("%PDF-1.4\nProgramme final\n");
    const attendu = { rang: 2, nom: "Final.pdf", type: "application/pdf", taille: nouveau.length };
    for (let i = 0; i < 2; i++) {
        const reponse = await deposer(sessionAdmin, e, 2, nouveau, "application/pdf", "Final.pdf").expect(200);
        expect(reponse.body).toEqual(attendu);
        await sessionAdmin.send("delete", `${chemin(e)}/1`).expect(204);
    }
    const liste = await sessionAdmin.get(chemin(e)).expect(200);
    expect(liste.body).toEqual({
        affiche: { rang: 0, nom: "Affiche.png", type: "image/png", taille: PNG.length },
        pieces_jointes: [attendu],
    });
    expect((await lire(sessionAdmin, e, 2).expect(200)).body).toEqual(nouveau);
    await lire(sessionAdmin, e, 1).expect(404);
    const journal = await JournalSecurite.findAll({ where: { evenement: { [Op.like]: "evenement_fichier_%" } } });
    const traces = journal.filter((ligne) => ligne.details?.id_evenement === e.id_evenement);
    expect(traces).toHaveLength(6);
    for (const trace of traces) {
        expect(trace.id_user).toBe(admin.id_user);
        expect(trace.details).toEqual({ id_evenement: e.id_evenement, rang: expect.any(Number) });
    }
});

test("la descente refuse une table pleine et la suppression d'un événement efface ses fichiers", async () => {
    const e = await creer();
    await deposer(sessionAdmin, e, 1).expect(200);
    await expect(down({ queryInterface: sequelize.getQueryInterface() })).rejects.toThrow(/retour arrière refusé/);
    await sessionAdmin.send("delete", `/api/evenements/${e.id_evenement}`).expect(200);
    expect(await EvenementFichier.count({ where: { id_evenement: e.id_evenement } })).toBe(0);
    await sessionAdmin.get(chemin(e)).expect(404);
});

test("plafonds, rang, format, signature et nom sont contrôlés sans remplacer le fichier en place", async () => {
    const e = await creer();
    const maximum = Buffer.alloc(MAX);
    PDF.copy(maximum);
    for (const rang of [1, 2, 3, 4, 5]) await deposer(sessionAdmin, e, rang, rang === 1 ? maximum : PDF).expect(200);
    await deposer(sessionAdmin, e, 6).expect(400);
    await deposer(sessionAdmin, e, 0).expect(400);
    await deposer(sessionAdmin, e, 1, Buffer.concat([maximum, Buffer.alloc(1)])).expect(413);
    await deposer(sessionAdmin, e, 1, PNG).expect(400);
    await deposer(sessionAdmin, e, 1, PDF, "application/octet-stream").expect(400);
    await deposer(sessionAdmin, e, 1, Buffer.alloc(0)).expect(400);
    await deposer(sessionAdmin, e, 1, PDF, "application/pdf", "").expect(400);
    const liste = await sessionAdmin.get(chemin(e)).expect(200);
    expect(liste.body.pieces_jointes.map((p) => p.taille)).toEqual([MAX, PDF.length, PDF.length, PDF.length, PDF.length]);
});

test.each(["etablissement", "campus", "filiere", "niveau", "groupe"])("cible %s : métadonnées et octets réservés aux destinataires", async (portee) => {
    const id = { campus: fixture.salle.id_campus, filiere: fixture.filiere.id_filiere, niveau: fixture.filiere.id_filiere, groupe: fixture.groupe.id_groupe };
    const e = await creer(portee, id[portee] ?? null, portee === "niveau" ? "3A" : null);
    await deposer(sessionAdmin, e, 1).expect(200);
    for (const destinataire of [prof, etudiant]) {
        const session = await loginAs(destinataire);
        await session.get(chemin(e)).expect(200);
        await lire(session, e, 1).expect(200);
        await deposer(session, e, 1).expect(403);
        await session.send("delete", `${chemin(e)}/1`).expect(403);
    }
    const session = await loginAs(horsCible);
    const statut = ["etablissement", "filiere"].includes(portee) ? 200 : 404;
    await session.get(chemin(e)).expect(statut);
    await lire(session, e, 1).expect(statut);
});

test("l'administration requiert le droit dans la portée, sauf la lecture ouverte à toute l'école", async () => {
    const groupe = await creer("groupe", fixture.groupe.id_groupe);
    const autre = await creer("groupe", fixture.autreGroupe.id_groupe);
    const ecole = await creer();
    const limitee = await loginAs(gestionLimitee);
    const sansDroit = await loginAs(compteAdminSeul);
    await deposer(limitee, groupe, 1).expect(200);
    await lire(limitee, groupe, 1).expect(200);
    await lire(sansDroit, groupe, 1).expect(404);
    await deposer(sansDroit, groupe, 1).expect(403);
    await deposer(limitee, autre, 1).expect(403);
    await lire(limitee, autre, 1).expect(404);
    await deposer(limitee, ecole, 1).expect(403);
    await sansDroit.get(chemin(ecole)).expect(200);
});

test("déplacer un événement avec fichier exige les droits sur la source et la destination", async () => {
    const { verifierChangementCible } = await import("../../services/calendrier/droitsFichiersEvenement.js");
    const source = await creer("groupe", fixture.groupe.id_groupe);
    const destination = await creer("groupe", fixture.autreGroupe.id_groupe);
    await deposer(sessionAdmin, source, 1).expect(200);
    await deposer(sessionAdmin, destination, 1).expect(200);

    const limitee = await loginAs(gestionLimitee);
    const modifier = (session, evenement, cible) => session.send("put", cheminEvenement(evenement), cible);
    const cible = { portee: "niveau", id_cible: fixture.filiere.id_filiere, niveau: "3A" };
    await modifier(limitee, source, cible).expect(403);
    await modifier(limitee, destination, { titre: "Nouveau titre" }).expect(403);
    expect((await source.reload()).id_cible).toBe(fixture.groupe.id_groupe);
    expect(source.portee).toBe("groupe");
    expect((await destination.reload()).titre).toBe("Journée fictive");

    const cibleGroupe = (id) => ({ portee: "groupe", id_cible: id, niveau: null });
    await expect(verifierChangementCible(gestionLimitee, source, cibleGroupe(fixture.autreGroupe.id_groupe)))
        .rejects.toMatchObject({ status: 403 });
    await expect(verifierChangementCible(gestionLimitee, destination, cibleGroupe(fixture.groupe.id_groupe)))
        .rejects.toMatchObject({ status: 403 });
    await expect(verifierChangementCible(gestionLimitee, source, cible)).resolves.toBeUndefined();
    await expect(verifierChangementCible(gestionLimitee, destination, destination.toJSON())).resolves.toBeUndefined();

    const deplace = await modifier(sessionAdmin, source, cible).expect(200);
    expect(deplace.body.evenement).toMatchObject(cible);
    expect((await lire(limitee, source, 1).expect(200)).body).toEqual(PDF);

    const sansFichier = await creer("groupe", fixture.groupe.id_groupe);
    await expect(verifierChangementCible(gestionLimitee, sansFichier, cibleGroupe(fixture.autreGroupe.id_groupe)))
        .resolves.toBeUndefined();
});

test("un compte aux deux rôles peut lire comme enseignant hors de son groupe étudiant", async () => {
    const compte = await createUser("etudiant");
    await Appartenir.create({ id_groupe: fixture.autreGroupe.id_groupe, id_user_etudiant: compte.id_user });
    await RoleCompte.create({ id_user: compte.id_user, role: "enseignant" });
    await EnseignementEnseignant.create({
        id_enseignement: service.id_enseignement, id_user: compte.id_user, statut_service: "accepte",
    });
    const e = await creer("groupe", fixture.groupe.id_groupe);
    await deposer(sessionAdmin, e, 1).expect(200);
    const session = await loginAs(compte);
    await session.get(chemin(e)).expect(200);
    expect((await lire(session, e, 1).expect(200)).body).toEqual(PDF);
});

test("chaque reprise revérifie les rattachements et repart de zéro après un remplacement", async () => {
    const e = await creer("groupe", fixture.groupe.id_groupe);
    await deposer(sessionAdmin, e, 1).expect(200);
    const session = await loginAs(etudiant);
    const debut = await lire(session, e, 1).set("Range", "bytes=0-7").expect(206);
    expect(debut.headers["content-range"]).toBe(`bytes 0-7/${PDF.length}`);
    expect(debut.headers["x-content-type-options"]).toBe("nosniff");
    expect(debut.headers["content-disposition"]).toContain("attachment;");
    expect(debut.headers["cache-control"]).toBe("private, no-store");
    expect(debut.headers.etag).toMatch(/^"[0-9a-f]{64}"$/);
    const suite = await lire(session, e, 1).set("Range", "bytes=8-").set("If-Range", debut.headers.etag).expect(206);
    expect(Buffer.concat([debut.body, suite.body])).toEqual(PDF);
    await lire(session, e, 1).set("Range", "bytes=900-").expect("Content-Range", `bytes */${PDF.length}`).expect(416);
    await lire(session, e, 1).set("Range", "bytes=-4").expect(206);
    const remplace = Buffer.from("%PDF-1.4\nCorrigé\n");
    await deposer(sessionAdmin, e, 1, remplace).expect(200);
    const entier = await lire(session, e, 1).set("Range", "bytes=8-").set("If-Range", debut.headers.etag).expect(200);
    expect(entier.body).toEqual(remplace);
    expect(entier.headers.etag).not.toBe(debut.headers.etag);
    await Appartenir.destroy({ where: { id_groupe: td.id_groupe, id_user_etudiant: etudiant.id_user } });
    try {
        await lire(session, e, 1).set("Range", "bytes=8-").expect(404);
        await session.get(chemin(e)).expect(404);
        await service.update({ statut_service: "refuse" });
        await lire(await loginAs(prof), e, 1).set("Range", "bytes=8-").expect(404);
    } finally {
        await Appartenir.create({ id_groupe: td.id_groupe, id_user_etudiant: etudiant.id_user });
        await service.update({ statut_service: "accepte" });
    }
});

test("sans session, lecture et mutations sont refusées avant de lire le corps", async () => {
    const e = await creer();
    await anonymous().get(chemin(e)).expect(401);
    await anonymous().get(`${chemin(e)}/1`).expect(401);
    await anonymous().put(`${chemin(e)}/1`).set("Content-Type", "application/json").send("{").expect(401);
    await anonymous().delete(`${chemin(e)}/1`).expect(401);
});
