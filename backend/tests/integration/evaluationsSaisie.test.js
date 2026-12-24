// Contrôle du périmètre de la maquette, de l'effectif et des mandats de saisie.
import { jest } from "@jest/globals";
import { Appartenir, EnseignementEnseignant, EnseignementGroupe, Groupe, HistoriqueEvaluation, InscriptionEvaluation, InscriptionModuleEvaluation, Periode } from "../../models/index.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { urlMasquee } from "../../middleware/loggerMiddleware.js";
import { API_EVALUATIONS, compteEvaluation, preparerSaisie, referentielEvaluation } from "./helpers/evaluations.js";
import { anonymous, closeDatabase, loginAs, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
let jeu, referentiel;

beforeAll(async () => {
    await resetDatabase();
    referentiel = await referentielEvaluation();
    jeu = await preparerSaisie(referentiel);
});
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

test("droits, portée, années et liste filtrée avant pagination", async () => {
    const { sessions: [ped, sco, correcteur, , , , sys, observateur, horsPortee], chemin } = jeu;
    await anonymous().post(`${API_EVALUATIONS}/contextes`).send(referentiel.contexte).expect(401);
    await sys.get(chemin).expect(403);
    await observateur.get(chemin).expect(403);
    await correcteur.get(chemin).expect(403);
    await horsPortee.get(chemin).expect(404);
    await horsPortee.get(`${API_EVALUATIONS}/contextes?limite=1`).expect(200, {
        contextes: [], total: 0, page: 1, limite: 1,
    });
    await ped.agent.post(`${chemin}/ouvrir`).send({ revision: 1 }).expect(403);
    await sco.send("post", `${chemin}/ouvrir`, { revision: 1 }).expect(403);
    const { contexte } = referentiel;
    const periode = await Periode.findByPk(contexte.id_periode);
    await ped.send("post", `${API_EVALUATIONS}/contextes`, { ...contexte, id_annee: periode.id_annee + 1 }).expect(400);
    expect(urlMasquee(`${chemin}/notes?valeur=19`)).toBe(API_EVALUATIONS);
});

test("la recherche nominative filtre les droits, la portée et les rôles avant de paginer", async () => {
    const { sessions: [ped, , intervenant, , , direction, , , horsPortee], chemin } = jeu;
    const enseignant = await compteEvaluation("enseignant");
    const inactif = await compteEvaluation("enseignant");
    await enseignant.update({ prenom: "Zoé", nom: "Candidat fictif" });
    await intervenant.user.update({ prenom: "Ada", nom: "Candidat fictif" });
    await inactif.update({ prenom: "Ari", nom: "Candidat fictif", actif: false });
    await EnseignementEnseignant.create({
        id_enseignement: referentiel.enseignement.id_enseignement, id_user: enseignant.id_user, statut_service: "accepte",
    });
    const candidat = await loginAs(enseignant);
    const candidatures = chemin + "/candidats?usage=mandat";
    await candidat.get(candidatures + "&q=Candidat").expect(403);
    await horsPortee.get(candidatures + "&q=Candidat").expect(404);
    await ped.get(candidatures + "&q=C").expect(400);
    await ped.get(candidatures + "&q=%25_").expect(200, { candidats: [], total: 0, page: 1, limite: 20 });
    await ped.get(candidatures + "&q=Candidat&limite=1").expect("Cache-Control", "private, no-store").expect(200, {
        candidats: [{ id_user: enseignant.id_user, prenom: "Zoé", nom: "Candidat fictif", enseigne_dans_le_semestre: true }],
        total: 2, page: 1, limite: 1,
    });
    await ped.get(candidatures + "&q=Candidat&limite=1&page=2").expect(200, {
        candidats: [{ id_user: intervenant.user.id_user, prenom: "Ada", nom: "Candidat fictif", enseigne_dans_le_semestre: false }],
        total: 2, page: 2, limite: 1,
    });
    await ped.get(candidatures + "&q=Candidat&limite=1&page=3").expect(200, { candidats: [], total: 2, page: 3, limite: 1 });

    await direction.user.update({ nom: "Jury fictif" });
    await ped.user.update({ nom: "Jury fictif" });
    await horsPortee.user.update({ nom: "Jury fictif" });
    const jury = chemin + "/candidats?usage=jury&q=Jury%20fictif";
    await ped.get(jury).expect(403);
    const { body } = await direction.get(jury).expect(200);
    expect(body.total).toBe(2);
    expect(body.candidats).toEqual(expect.arrayContaining([ped.user, direction.user].map(({ id_user, prenom, nom }) => ({ id_user, prenom, nom }))));

    const { body: propres } = await intervenant.get(API_EVALUATIONS + "/mes-mandats").expect(200);
    expect(propres.mandats).toEqual(expect.arrayContaining([referentiel.td, referentiel.tdBis].map(({ nom_groupe }) =>
        expect.objectContaining({ nom_groupe, prenom: "Ada", nom: "Candidat fictif" }))));
});

test("les mandats proposent la sous-section d'un enseignement mutualisé dans le seul contexte autorisé", async () => {
    const autre = await referentielEvaluation("-MUT");
    const { contexte, promo, enseignement } = referentiel;
    const sousSection = await Groupe.create({
        id_annee: contexte.id_annee, id_filiere: contexte.id_filiere, niveau: contexte.niveau, annee: 2,
        nom_groupe: "Sous-section mutualisée fictive", id_groupe_parent: promo.id_groupe, annee_scolaire: "2030-2031",
    });
    await EnseignementGroupe.create({
        id_enseignement: autre.enseignement.id_enseignement, id_groupe: sousSection.id_groupe,
        id_composante_origine: enseignement.id_composante,
    });

    const route = jeu.chemin + "/mandats?limite=1";
    const { body } = await jeu.responsable.get(route).expect(200);
    expect(body.groupes_mandatables).toContainEqual({
        id_groupe: sousSection.id_groupe, nom_groupe: sousSection.nom_groupe, id_epreuves: [jeu.id_epreuve],
    });
    expect(body.groupes_mandatables.some(({ id_groupe }) => id_groupe === autre.td.id_groupe)).toBe(false);
    expect((await jeu.scolarite.get(route).expect(200)).body).not.toHaveProperty("groupes_mandatables");
    await jeu.sessions[8].get(route).expect(404);
});

test("un responsable pédagogique sans ancien rôle admin lit les trois référentiels de la maquette", async () => {
    const { id_filiere, niveau, semestre_cursus } = referentiel.contexte;
    const compte = await compteEvaluation("resp_pedagogique", { type: "filiere_niveau", id_filiere, niveau });
    await compte.update({ role: "personnel" }, { hooks: false });
    const responsable = await loginAs(compte);
    expect(responsable.user.role).toBe("personnel");
    const cours = new URLSearchParams({ id_filiere, niveau, semestre: semestre_cursus });
    await responsable.get("/api/cours?" + cours).expect(200);
    await responsable.get("/api/filieres").expect(200);
    await responsable.get("/api/calendrier/annees").expect(200);
});

test("un correcteur sans séance voit son sous-groupe et remet ses notes avant le verrouillage global", async () => {
    const { responsable, correcteur, chemin, mandats, id_contexte } = jeu;
    expect(await InscriptionEvaluation.count({ where: { id_contexte } })).toBe(2);
    expect(await InscriptionModuleEvaluation.count({ where: { id_contexte } })).toBe(2);
    await responsable.send("post", `${chemin}/ouvrir`, { revision: 1 }).expect(200);
    const [premiere, seconde] = await Promise.all(mandats.map((mandat) => correcteur.get(`${mandat}/notes?limite=1`)
        .expect("Cache-Control", "private, no-store").expect(200)));
    expect(premiere.body.inscriptions).toHaveLength(1);
    expect(seconde.body.inscriptions).toHaveLength(1);
    expect(premiere.body.inscriptions[0].id_etudiant).toBe(jeu.etudiante.id_user);
    const a = premiere.body.inscriptions[0].id_inscription_module;
    const b = seconde.body.inscriptions[0].id_inscription_module;
    const corps = { revision: 1, etat: "note", tentative: 1, valeur: "0" };
    await correcteur.send("put", `${mandats[0]}/notes/${b}`, corps).expect(404);
    await correcteur.send("put", `${mandats[0]}/notes/${a}`, { ...corps, valeur: 21 }).expect(400);
    await correcteur.send("put", `${mandats[0]}/notes/${a}`, { ...corps, revision: 2 }).expect(409);
    await correcteur.send("post", `${mandats[0]}/remise`, { revision: 1 }).expect(409);
    await correcteur.send("put", `${mandats[0]}/notes/${a}`, corps).expect(200);
    await correcteur.send("post", `${mandats[0]}/remise`, { revision: 1 }).expect(200);
    await correcteur.send("put", `${mandats[0]}/notes/${a}`, { ...corps, valeur: 10 }).expect(409);
    await responsable.send("post", `${chemin}/verrouiller`, { revision: 1 }).expect(409);
    await correcteur.send("put", `${mandats[1]}/notes/${b}`, { ...corps, etat: "absent", valeur: null }).expect(200);
    await correcteur.send("post", `${mandats[1]}/remise`, { revision: 1 }).expect(200);
    await Promise.all([1, 2].map(() => responsable.send("post", `${chemin}/verrouiller`, { revision: 1 }).expect(200)));
    expect(await HistoriqueEvaluation.count({ where: { id_contexte, action: "saisie_verrouillee" } })).toBe(1);
    await responsable.send("post", `${mandats[0]}/retrait`, { revision: 1 }).expect(200);
    await correcteur.get(`${mandats[0]}/notes`).expect(404);
});

test("signale le groupe sans année et exige un rapprochement explicite lors d'un transfert", async () => {
    const { contexte, td, cours } = await referentielEvaluation("-B");
    const responsable = await loginAs(await compteEvaluation("resp_pedagogique", {
        type: "filiere_niveau", id_filiere: contexte.id_filiere, niveau: contexte.niveau,
    }));
    const orphelin = await Groupe.create({
        id_filiere: contexte.id_filiere, niveau: contexte.niveau, nom_groupe: "Groupe fictif sans année",
        annee_scolaire: "Année de test non rapprochée",
    });
    await Appartenir.create({ id_user_etudiant: jeu.etudiante.id_user, id_groupe: td.id_groupe });
    const { body: cree } = await responsable.send("post", API_EVALUATIONS + "/contextes", contexte).expect(201);
    const chemin = API_EVALUATIONS + "/contextes/" + cree.id_contexte;
    await responsable.send("post", chemin + "/maquette", {
        revision: 1, echelle: 20, regles: { seuil_module: 10 },
        modules: [{ id_cours: cours.id_cours, coefficient: 1, credits: 3, epreuves: [{ libelle: "Épreuve fictive", bareme: 20, coefficient: 1 }] }],
    }).expect(201);
    const { body } = await jeu.scolarite.send("post", chemin + "/effectif", { revision: 1 }).expect(409);
    expect(body.anomalies).toEqual(expect.arrayContaining([
        {
            code: "groupe_sans_annee", id_groupe: orphelin.id_groupe,
            libelles: { id_groupe: orphelin.nom_groupe },
        },
        {
            code: "transfert_a_confirmer", id_etudiant: jeu.etudiante.id_user,
            libelles: { id_etudiant: jeu.etudiante.prenom + " " + jeu.etudiante.nom },
        },
    ]));
    expect(await InscriptionEvaluation.count({ where: { id_contexte: cree.id_contexte } })).toBe(0);
    await orphelin.destroy();
    await jeu.scolarite.send("post", chemin + "/effectif", {
        revision: 1, transferts_confirmes: [jeu.etudiante.id_user],
    }).expect(200);
    expect(await InscriptionEvaluation.count({ where: { id_etudiant: jeu.etudiante.id_user } })).toBe(2);
});
