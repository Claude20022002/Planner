// Rôle : vérifier les lots du studio et les indicateurs par les routes, sur des bases MySQL jetables.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import {
    Affectation, AnneeUniversitaire, Campus, CoursComposante, Creneau, Enseignement, EnseignementEnseignant,
    EnvoiEdt, HistoriqueAffectation, Notification, Periode,
} from "../../models/index.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { decalerJour } from "./helpers/calendrierEssai.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { anonymous, closeDatabase, createPlanningFixture, createUser, loginAs, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);
const URL = "/api/studio-planification/lots";
const BASE_B = "planner_studio_lots_b_test";
const HOTE_A = "lots-a.planner.test";
const HOTE_B = "lots-b.planner.test";
const champs = (s) => ({
    date_seance: s.date_seance, id_creneau: s.id_creneau, id_salle: s.id_salle, id_user_enseignant: s.id_user_enseignant,
});
const carte = (s, apres, options = {}) => ({
    id: `carte-${s.id_affectation}`, objet: "seance", origine: "main", type: "deplacer",
    seance: { id: s.id_affectation, avant: { ...champs(s), maj: new Date(s.updatedAt).toISOString() } },
    apres, ...options,
});
const vers = (s, jours = 7) => ({ date_seance: decalerJour(s.date_seance, jours) });
const poster = (client, ...cartes) => client.send("post", URL, { cartes });
const indicateurs = (client, portee, debut, fin = debut) =>
    client.get(`/api/studio-planification/indicateurs?${new URLSearchParams({ portee, debut, fin })}`);
const attribuer = (admin, compte, portee) => remplacerRoles(admin, compte.id_user, {
    roles: ["resp_planification"], portees: [{ role: "resp_planification", ...portee }],
});
let admin, enseignant, planificateur, client;
let connexionB, serveur;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    enseignant = await createUser("enseignant");
    planificateur = await createUser("enseignant");
    await attribuer(admin, planificateur, { type: "ecole" });
    client = await loginAs(planificateur);
});

afterAll(async () => {
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    }
    await closeDatabase();
});

const fixture = async (prof = null) => {
    const f = await createPlanningFixture({ admin, enseignant: prof ?? await createUser("enseignant") });
    await f.affectation.reload();
    return f;
};

const paire = async () => {
    const f = await fixture();
    const creneau = await Creneau.create({ jour_semaine: "lundi", heure_debut: "11:00", heure_fin: "12:00", duree_minutes: 60 });
    const seconde = await Affectation.create({ ...champs(f.affectation), id_creneau: creneau.id_creneau,
        id_cours: f.cours.id_cours, id_groupe: f.groupe.id_groupe, id_user_admin: admin.id_user });
    return [f.affectation, await seconde.reload()];
};

test("les droits nommés et les plafonds du corps s'appliquent au POST", async () => {
    // Sans jeton CSRF, un POST sans en-tête Authorization est rejeté avant l'authentification.
    await anonymous().post(URL).send({ cartes: [] }).expect(403)
        .expect(({ body }) => expect(body.code).toBe("CSRF_INVALID"));
    await anonymous().post(URL).set("Authorization", "Bearer invalide").send({ cartes: [] }).expect(401);
    const f = await fixture();
    await poster(await loginAs(enseignant), carte(f.affectation, vers(f.affectation))).expect(403)
        .expect(({ body }) => expect(body.code).toBe("DROIT_REQUIS"));
    await poster(client, ...Array(201).fill({})).expect(413)
        .expect(({ body }) => expect(body.code).toBe("lot_trop_grand"));
    await client.send("post", URL, { cartes: [], remplissage: "x".repeat(256 * 1024) }).expect(413);
});

test("un échange est journalisé et laisse le publié et les notifications intacts", async () => {
    const [a, b] = await paire();
    const lignes = [{ id: a.id_affectation, date: a.date_seance, id_creneau: a.id_creneau,
        id_salle: a.id_salle, id_user_enseignant: a.id_user_enseignant, debut: "09:00", fin: "10:45", statut: a.statut }];
    const publication = await EnvoiEdt.create({
        id_groupe: a.id_groupe, mois: a.date_seance.slice(0, 7), seances: lignes, envoye_le: new Date(), nb_destinataires: 1,
    });
    const avant = await Notification.count();
    const avantPublication = (await publication.reload()).get({ plain: true });
    const { body } = await poster(client, carte(a, { id_creneau: b.id_creneau }), carte(b, { id_creneau: a.id_creneau })).expect(200);
    expect(body.enseignant).toEqual({ modifiees_mois_publie: 2, vers_mois_publie: 0 });
    expect(body.seances).toHaveLength(2);
    await a.reload();
    expect(a.id_creneau).toBe(body.seances[0].apres.id_creneau);
    expect(a.updatedAt.toISOString()).toBe(body.seances[0].maj);
    const journal = await HistoriqueAffectation.findAll({ where: { commentaire: `studio:lot-${body.lot}` } });
    expect(journal).toHaveLength(2);
    expect(journal.every((h) => h.action === "modification" && !h.force && h.id_user === planificateur.id_user)).toBe(true);
    expect(await Notification.count()).toBe(avant);
    expect((await publication.reload()).get({ plain: true })).toEqual(avantPublication);
});

test("un 422 désigne la carte fautive sans écrire le reste du lot", async () => {
    const [a, b] = await paire();
    const initial = champs(a);
    const demande = carte(b, { id_salle: 2147483647 });
    const { body } = await poster(client, carte(a, vers(a)), demande).expect(422);
    expect(body).toMatchObject({ code: "lot_refuse", carte: demande.id, seance: b.id_affectation, violations: [{ code: "introuvable", forcable: false }] });
    expect(champs(await a.reload())).toEqual(initial);
    expect(await HistoriqueAffectation.count({ where: { id_affectation: [a.id_affectation, b.id_affectation] } })).toBe(0);
});

test("une erreur à la seconde écriture annule aussi la première séance et son journal", async () => {
    const [a, b] = await paire();
    const initial = [champs(a), champs(b)];
    HistoriqueAffectation.addHook("beforeCreate", "echecStudioLots", (h) => {
        if (h.id_affectation === b.id_affectation) throw new Error("Échec d'écriture simulé");
    });
    try {
        await poster(client, carte(a, vers(a)), carte(b, vers(b))).expect(500);
    } finally {
        HistoriqueAffectation.removeHook("beforeCreate", "echecStudioLots");
    }
    expect([champs(await a.reload()), champs(await b.reload())]).toEqual(initial);
    expect(await HistoriqueAffectation.count({ where: { id_affectation: [a.id_affectation, b.id_affectation] } })).toBe(0);
});

test("un lot périmé répond 409 même à version égale si le placement d'origine diffère", async () => {
    const [a, b] = await paire();
    const ancienne = carte(a, vers(a, 14));
    await poster(client, carte(a, vers(a))).expect(200);
    await a.reload();
    await HistoriqueAffectation.update({ date_action: a.updatedAt }, { where: { id_affectation: a.id_affectation } });
    ancienne.seance.avant.maj = a.updatedAt.toISOString();
    const { body } = await poster(client, ancienne, carte(b, vers(b))).expect(409);
    expect(body).toMatchObject({ code: "version_changee", seances: [{
        id: a.id_affectation, modifiee_le: a.updatedAt.toISOString(), modifiee_par: `${planificateur.prenom} ${planificateur.nom}`,
    }] });
    expect(await HistoriqueAffectation.count({ where: { id_affectation: b.id_affectation } })).toBe(0);
});

test("deux lots concurrents ne peuvent pas occuper la même place", async () => {
    const [a, b] = await paire();
    const date = vers(a);
    const resultats = await Promise.all([
        poster(client, carte(a, date)),
        poster(client, carte(b, { ...date, id_creneau: a.id_creneau })),
    ]);
    expect(resultats.map((r) => r.status).sort()).toEqual([200, 422]);
});

test("une séance hors portée refuse tout. Forcer exige le droit de portée école", async () => {
    const [a, b] = await paire();
    const autre = await fixture();
    const compte = await createUser("enseignant");
    const groupe = await a.getGroupe();
    await attribuer(admin, compte, { type: "filiere", id_filiere: groupe.id_filiere });
    const limite = await loginAs(compte);
    const initial = champs(a);
    const demande = carte(a, { id_creneau: b.id_creneau }, { forcer: true, justification: "Salle réservée pour ce groupe" });
    await poster(limite, carte(a, vers(a)), carte(autre.affectation, vers(autre.affectation))).expect(404)
        .expect(({ body }) => expect(body.code).toBe("hors_portee"));
    expect(champs(await a.reload())).toEqual(initial);
    await poster(limite, demande).expect(403);
    await poster(client, demande).expect(200);
    const h = await HistoriqueAffectation.findOne({ where: { id_affectation: a.id_affectation } });
    expect(h.force).toBe(true);
    expect(h.nouveaux_donnees.justification).toBe(demande.justification);
    await poster(client, carte(b, { id_user_enseignant: 2147483647 }, { forcer: true, justification: "Remplacement" })).expect(422)
        .expect(({ body }) => expect(body.violations).toEqual([expect.objectContaining({ code: "introuvable", forcable: false })]));
});

const creerServiceIndicateurs = async (f, libelle) => {
    const debut = f.affectation.date_seance;
    const fin = decalerJour(debut, 9);
    const annee = await AnneeUniversitaire.create({ libelle, date_debut: debut, date_fin: fin });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: debut, date_fin: fin, nb_semaines: 2 });
    const composante = await CoursComposante.create({ id_cours: f.cours.id_cours, type: "CM", volume_heures: 50 });
    const e = await Enseignement.create({ id_periode: periode.id_periode, id_composante: composante.id_composante, heures_prevues: 50 });
    await e.setGroupes([f.groupe, f.autreGroupe]);
    await EnseignementEnseignant.create({
        id_enseignement: e.id_enseignement, id_user: f.affectation.id_user_enseignant, role: "co_enseignant",
    });
    return { debut, fin };
};

test("les indicateurs ventilent un service mutualisé une seule fois et la salle renvoie null", async () => {
    const f = await fixture(enseignant);
    const { debut, fin } = await creerServiceIndicateurs(f, "Année indicateurs");
    await indicateurs(client, `enseignant:${enseignant.id_user}`, debut, decalerJour(debut, 4)).expect(200)
        .expect(({ body }) => expect(body).toMatchObject({ heures_prevues: 25, plafonds: [{ id_user_enseignant: enseignant.id_user }] }));
    await indicateurs(client, `groupe:${f.groupe.id_groupe}`, debut, fin).expect(200)
        .expect(({ body }) => expect(body.heures_prevues).toBe(50));
    await indicateurs(client, `salle:${f.salle.id_salle}`, debut).expect(200)
        .expect(({ body }) => expect(body.heures_prevues).toBeNull());
    await indicateurs(client, `salle:${f.salle.id_salle}`, fin, debut).expect(400);
    await indicateurs(client, `salle:${f.salle.id_salle}`, debut, decalerJour(debut, 399)).expect(200);
    await indicateurs(client, `salle:${f.salle.id_salle}`, debut, decalerJour(debut, 400)).expect(400)
        .expect(({ body }) => expect(body.code).toBe("PERIODE_TROP_LONGUE"));
    await indicateurs(await loginAs(enseignant), `salle:${f.salle.id_salle}`, debut).expect(403);
});

test("la direction lit les heures prévues des vues groupe et enseignant sans portée attribuée", async () => {
    const prof = await createUser("enseignant");
    const f = await fixture(prof);
    const { debut, fin } = await creerServiceIndicateurs(f, "Année direction");
    const compte = await createUser("enseignant");
    await remplacerRoles(admin, compte.id_user, { roles: ["direction"] });
    const direction = await loginAs(compte);
    const groupe = await indicateurs(direction, `groupe:${f.groupe.id_groupe}`, debut, fin);
    const service = await indicateurs(direction, `enseignant:${prof.id_user}`, debut, decalerJour(debut, 4));
    expect([groupe.status, groupe.body.heures_prevues, service.status, service.body.heures_prevues])
        .toEqual([200, 50, 200, 25]);
});

test("les écritures et les identifiants restent dans la base de l'école de la requête", async () => {
    await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    await connexionA.query("CREATE DATABASE " + BASE_B);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    const ecoleB = creerEtablissement("studio-lots-b", connexionB);
    const b = await dansEtablissement(ecoleB, async () => {
        await Campus.create({ code: "N", nom: "Campus Nord" });
        const adminB = await createUser("admin");
        const profB = await createUser("enseignant");
        const planificateurB = await createUser("enseignant");
        await attribuer(adminB, planificateurB, { type: "ecole" });
        const f = await createPlanningFixture({ admin: adminB, enseignant: profB });
        return { compte: planificateurB, seance: await f.affectation.reload() };
    });
    const a = await Affectation.findByPk(b.seance.id_affectation);
    const avant = champs(a);
    enregistrerEtablissement(HOTE_A, etablissementParDefaut());
    enregistrerEtablissement(HOTE_B, ecoleB);
    serveur = app.listen(0);
    const { body } = await request(serveur).post("/api/auth/login").set("Host", HOTE_B).set("X-Client", "mobile")
        .send({ email: b.compte.email, password: PASSWORD }).expect(200);
    const destination = vers(b.seance);
    const envoyer = (hote) => request(serveur).post(URL).set("Host", hote).set("Authorization", `Bearer ${body.access_token}`)
        .send({ cartes: [carte(b.seance, destination)] });
    await envoyer(HOTE_A).expect(401);
    await envoyer(HOTE_B).expect(200);
    expect(champs(await a.reload())).toEqual(avant);
    const apresB = await dansEtablissement(ecoleB, () => b.seance.reload());
    expect(apresB.date_seance).toBe(destination.date_seance);
});
