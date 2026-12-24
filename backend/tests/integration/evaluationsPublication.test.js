// Délibération, bascule atomique, idempotence et visibilité étudiante pendant une correction.
import { jest } from "@jest/globals";
import sequelize from "../../config/db.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { ContexteEvaluation, HistoriqueEvaluation, PublicationEvaluation, ReleveEvaluation, ResultatEvaluation } from "../../models/index.js";
import { API_EVALUATIONS, compteEvaluation, preparerSaisie, referentielEvaluation } from "./helpers/evaluations.js";
import { anonymous, closeDatabase, loginAs, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
const DELIVRANCE_RELEVE = "/api/documents/releves-academiques";
let jeu, etudiant, autreEtudiant, cible;

beforeAll(async () => {
    await resetDatabase();
    jeu = await preparerSaisie(await referentielEvaluation());
    etudiant = jeu.sessions[3];
    autreEtudiant = await loginAs(await compteEvaluation("etudiant"));
    cible = `${API_EVALUATIONS}/mes-publications/${jeu.id_contexte}`;
});
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

async function saisirEtVerrouiller(revision, valeur) {
    const { responsable, correcteur, chemin, mandats } = jeu;
    for (const [index, mandat] of mandats.entries()) {
        const { body } = await correcteur.get(`${mandat}/notes`).expect(200);
        const inscription = body.inscriptions[0].id_inscription_module;
        const saisie = index === 0 ? { etat: "note", valeur } : { etat: "absent" };
        await correcteur.send("put", `${mandat}/notes/${inscription}`, { revision, tentative: 1, ...saisie }).expect(200);
        await correcteur.send("post", `${mandat}/remise`, { revision }).expect(200);
    }
    await responsable.send("post", `${chemin}/verrouiller`, { revision }).expect(200);
}

async function faireDeliberer(jury, revision) {
    const route = `${jeu.chemin}/deliberation`;
    const { body } = await jury.get(route).expect(200);
    expect(body.nombre_incomplets).toBe(1);
    const decisions = body.dossiers.map(({ id_inscription, etat }) => ({
        id_inscription, decision: etat === "incomplet" ? "ajourne" : "valide",
    }));
    await jury.send("post", route, { revision, decisions }).expect(200);
    await jury.send("post", route, { revision, decisions: [...decisions].reverse() }).expect(200);
    return body.dossiers;
}

test("jury désigné, échec atomique, rejeu, correction et réouverture sans lecture partielle", async () => {
    const { sessions, responsable, scolarite, chemin, id_contexte } = jeu;
    const direction = sessions[5];
    await etudiant.get(cible).expect(404);
    await etudiant.get(`${API_EVALUATIONS}/mes-publications`).expect(200, {
        publications: [], total: 0, page: 1, limite: 20, mode_affichage_resultats: "credits",
    });
    await direction.send("post", `${chemin}/publication`, { revision: 1 }).expect(403);
    await responsable.send("post", `${chemin}/jury`, { revision: 1 }).expect(403);
    const { body: membre } = await direction.send("post", `${chemin}/jury`, {
        revision: 1, id_user: direction.user.id_user, peut_deliberer: true, peut_publier: true,
    }).expect(201);
    expect(membre).toMatchObject({ prenom: direction.user.prenom, nom: direction.user.nom });
    const { body: jurys } = await direction.get(`${chemin}/jury`).expect(200);
    expect(jurys.membres[0]).toMatchObject({ prenom: direction.user.prenom, nom: direction.user.nom });
    await responsable.send("post", `${chemin}/ouvrir`, { revision: 1 }).expect(200);
    await saisirEtVerrouiller(1, "9.9999");
    await responsable.get(`${chemin}/deliberation`).expect(403);
    const dossiers = await faireDeliberer(direction, 1);
    expect(dossiers.find(({ etat }) => etat === "complet")).toMatchObject({
        moyenne_semestre: "10.00", prenom: jeu.etudiante.prenom, nom: jeu.etudiante.nom,
        alertes_seuil: [{ portee: "module", id_module: expect.any(Number), seuil: "10", cote: "dessous" }],
    });
    expect(dossiers.find(({ etat }) => etat === "incomplet").alertes_seuil).toEqual([]);
    await etudiant.get(cible).expect(404);

    const ecriture = jest.spyOn(sequelize.models.ResultatEvaluation, "bulkCreate");
    try {
        ecriture.mockRejectedValueOnce(new Error("Écriture de test interrompue"));
        await direction.send("post", `${chemin}/publication`, { revision: 1 }).expect(500);
    } finally {
        ecriture.mockRestore();
    }
    expect(await PublicationEvaluation.count({ where: { id_contexte } })).toBe(0);
    expect((await ContexteEvaluation.findByPk(id_contexte)).id_publication_active).toBeNull();
    await etudiant.get(cible).expect(404);

    const publier = (revision) => direction.send("post", `${chemin}/publication`, { revision }).expect(200);
    const [premiere, repetee] = await Promise.all([publier(1), publier(1)]);
    expect(repetee.body).toEqual(premiere.body);
    expect(await HistoriqueEvaluation.count({ where: { id_contexte, action: "semestre_publie" } })).toBe(1);
    expect(await ResultatEvaluation.count({ where: { id_contexte } })).toBe(2);
    const { body: ancienne } = await etudiant.get(cible).expect("Cache-Control", "private, no-store").expect(200);
    expect(ancienne).toMatchObject({ moyenne_semestre: "10.00", decision: "valide", lignes_modules: [{ moyenne: "10.00" }] });
    expect(ancienne.lignes_modules[0]).not.toHaveProperty("notes");
    expect(ancienne).not.toHaveProperty("rang");
    expect(ancienne).not.toHaveProperty("alertes_seuil");
    expect(ancienne).not.toHaveProperty("nom");
    expect(ancienne).not.toHaveProperty("prenom");
    expect(ancienne).not.toHaveProperty("format");
    expect(ancienne).not.toHaveProperty("unites");
    await etudiant.get(API_EVALUATIONS + "/mes-epreuves").expect(200, { epreuves: [], total: 0, page: 1, limite: 20 });
    expect((await etudiant.get(API_EVALUATIONS + "/mes-publications").expect(200)).body.publications[0]).not.toHaveProperty("alertes_seuil");
    await autreEtudiant.get(cible).expect(404);

    await scolarite.user.update({ role: "personnel" }, { hooks: false });
    const demandeReleve = { id_contexte, id_publication: premiere.body.id_publication, id_etudiant: jeu.etudiante.id_user };
    const enseignant = await loginAs(await compteEvaluation("enseignant"));
    await enseignant.send("post", DELIVRANCE_RELEVE, demandeReleve).expect(403);
    await sessions[6].send("post", DELIVRANCE_RELEVE, demandeReleve).expect(403);
    await scolarite.send("post", DELIVRANCE_RELEVE, { ...demandeReleve, id_etudiant: autreEtudiant.user.id_user }).expect(404);
    await scolarite.send("post", DELIVRANCE_RELEVE, { ...demandeReleve, id_contexte: id_contexte + 1000 }).expect(404);
    const delivrer = (donnees) => scolarite.send("post", DELIVRANCE_RELEVE, donnees).expect("Cache-Control", "private, no-store").expect(201);
    const [{ body: releve }, { body: conserve }] = await Promise.all([delivrer(demandeReleve), delivrer(demandeReleve)]);
    expect(conserve).toEqual(releve);
    expect(await ReleveEvaluation.count()).toBe(1);
    expect(releve).toMatchObject({
        statut: "delivre", annee: "2030-2031", semestre: "S3",
        releve_academique: { moyenne_semestre: "10.00", decision: "valide", lignes_modules: [{ libelle: "Algèbre fictive", moyenne: "10.00" }] },
    });
    await etudiant.get("/api/documents/" + releve.id).expect(200);
    await autreEtudiant.get("/api/documents/" + releve.id).expect(404);
    const verifier = () => anonymous().get("/api/documents/verification/" + releve.code)
        .expect("Cache-Control", "no-store").expect("X-Robots-Tag", "noindex").expect(200);
    const { body: verification } = await verifier();
    expect(verification.statut).toBe("valide");
    expect(verification.champs.annee).toBe("2030-2031");
    await sessions[6].send("put", "/api/documents/modeles/" + releve.id_modele, {
        champs_publics: ["annee", "semestre", "texte"],
    }).expect(200);
    expect((await verifier()).body.champs).toEqual({ annee: "2030-2031", semestre: "S3" });
    expect(verification.champs).not.toHaveProperty("texte");
    expect(verification.champs).not.toHaveProperty("releve_academique");
    expect(verification.champs).not.toHaveProperty("decision");
    expect(JSON.stringify(verification)).not.toContain("10.00");

    await scolarite.send("post", `${chemin}/correction`, { revision: 1, motif: "Correction du total de l'épreuve fictive." }).expect(200);
    await scolarite.send("post", `${chemin}/correction`, { revision: 1, motif: "Révision antérieure." }).expect(409);
    await saisirEtVerrouiller(2, 15);
    await faireDeliberer(direction, 2);
    expect((await etudiant.get(cible).expect(200)).body).toEqual(ancienne);
    const revocation = jest.spyOn(sequelize.models.DocumentDelivre, "update");
    try {
        revocation.mockRejectedValueOnce(new Error("Révocation interrompue dans le test"));
        await direction.send("post", chemin + "/publication", { revision: 2 }).expect(500);
    } finally {
        revocation.mockRestore();
    }
    expect((await verifier()).body.statut).toBe("valide");
    expect((await etudiant.get(cible).expect(200)).body).toEqual(ancienne);
    const corrigee = await publier(2);
    expect(corrigee.body.id_publication).not.toBe(premiere.body.id_publication);
    expect((await verifier()).body.statut).toBe("revoque");
    await scolarite.send("post", DELIVRANCE_RELEVE, demandeReleve).expect(404);
    const { body: releveCorrige } = await delivrer({ ...demandeReleve, id_publication: corrigee.body.id_publication });
    expect(releveCorrige.code).not.toBe(releve.code);
    expect(releveCorrige.releve_academique.moyenne_semestre).toBe("15.00");
    expect((await publier(1)).body).toEqual(premiere.body);
    expect((await etudiant.get(cible).expect(200)).body.moyenne_semestre).toBe("15.00");
    expect((await etudiant.get(`${API_EVALUATIONS}/mes-publications?limite=1`).expect(200)).body.total).toBe(1);

    await scolarite.send("post", chemin + "/correction", { revision: 2, motif: "Contrôle du dossier fictif." }).expect(200);
    await saisirEtVerrouiller(3, 17);
    await faireDeliberer(direction, 3);
    await direction.send("post", chemin + "/reouverture", { revision: 3, motif: "Relecture de la correction." }).expect(200);
    await direction.send("post", chemin + "/publication", { revision: 3 }).expect(409);
    const contexte = await ContexteEvaluation.findByPk(id_contexte);
    expect(contexte).toMatchObject({ revision: 4, etat: "saisie_ouverte" });
    expect((await etudiant.get(cible).expect(200)).body.moyenne_semestre).toBe("15.00");
});
