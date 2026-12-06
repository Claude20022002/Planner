/** Recette MySQL et HTTP de COU-04 sur un schéma migré. */
import { jest } from "@jest/globals";
import { randomUUID } from "node:crypto";
import connexion from "../../config/db.js";
import {
    Appartenir, ConfigurationEtablissement, EnseignementEnseignant, Groupe, Notification,
    QuestionClasse, ReponseQuestionClasse, SignalementQuestionClasse,
} from "../../models/index.js";
import { down, up } from "../../migrations/0104-questions-classe.js";
import { purgerQuestionsClasse, effacerContributionsQuestions } from "../../services/cours/questions/purge.js";
import { expirationFil } from "../../services/cours/questions/regles.js";
import { lireSignalement } from "../../services/cours/questions/moderation.js";
import { classeQuestions } from "../../services/cours/questions/droits.js";
import { urlMasquee } from "../../middleware/loggerMiddleware.js";
import { anonymous, closeDatabase, loginAs, resetDatabase } from "./helpers/testApp.js";
import { cheminQuestions, fabriquerClasseQuestions, questionTest, reglerQuestions, rendreEligibles } from "./helpers/questionsClasse.js";

jest.setTimeout(180000);
let donnees, clients, url, groupeParent, configurationInitiale;
const unFil = async (client = clients.eleve, titre) => {
    const reponse = await client.send("post", `${url}/fils`, questionTest(titre));
    expect(reponse.status).toBe(201);
    return `${url}/fils/${reponse.body.id_question}`;
};
const signalerFil = async (fil, cible = "question", client = clients.eleve) => {
    expect((await client.send("post", `${fil}/signalements`, { cible, motif: "autre" })).body).toEqual({ transmis: true });
    const file = await clients.responsable.get("/api/questions-classe/moderation");
    expect(file.status).toBe(200);
    return `${fil}/signalements/${file.body.signalements[0].id_signalement}`;
};

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    configurationInitiale = await ConfigurationEtablissement.findByPk(1);
    donnees = await fabriquerClasseQuestions("Alpha");
    clients = Object.fromEntries(await Promise.all(["eleve", "pair", "autreEleve", "prof", "binome", "responsable", "horsFiliere", "admin"]
        .map(async (role) => [role, await loginAs(donnees[role])])));
    url = cheminQuestions(donnees.cours, donnees.td);
    groupeParent = cheminQuestions(donnees.cours, donnees.promotion);
});

beforeEach(async () => {
    await QuestionClasse.destroy({ where: {} });
    await connexion.query("DELETE FROM CompteursDebit WHERE cle LIKE 'questions-classe:%'");
    await reglerQuestions(true);
    await rendreEligibles();
});
afterAll(closeDatabase);

test("réglages école et groupe fermés par défaut, découverte sans support après double ouverture", async () => {
    expect(donnees.td.questions_classe_eligibles).toBe(false);
    expect(configurationInitiale.questions_classe_actives).toBe(false);
    const catalogue = () => clients.eleve.get("/api/etudiant/cours");
    expect((await catalogue()).body).toEqual(expect.arrayContaining([expect.objectContaining({
        id_cours: donnees.cours.id_cours, id_groupe: donnees.td.id_groupe, questions_actives: true,
    })]));
    await donnerGroupe(donnees.tp, false);
    expect((await clients.eleve.get(groupeParent)).status).toBe(404);
    expect((await clients.eleve.get(url)).status).toBe(404);
    expect((await catalogue()).body).toEqual([]);
    await reglerQuestions(false);
    expect((await clients.eleve.send("post", `${url}/fils`, questionTest())).status).toBe(404);
    expect(await QuestionClasse.count()).toBe(0);
});

const donnerGroupe = (groupe, actif) => Groupe.update({ questions_classe_eligibles: actif }, { where: { id_groupe: groupe.id_groupe } });

test("pour les accès directs, frère, faux couple, rôle interdit et id absent reçoivent le 404 neutre", async () => {
    const fil = await unFil();
    const absent = await clients.eleve.get(`${url}/fils/2147483647`);
    expect(absent.status).toBe(404);
    const demandes = [
        clients.autreEleve.get(fil), clients.responsable.get(fil), clients.admin.get(fil),
        clients.eleve.get(fil.replace(url, groupeParent)),
        clients.eleve.get(fil.replace(url, cheminQuestions(donnees.fauxCours, donnees.td))),
        clients.autreEleve.send("post", `${fil}/reponse`, questionTest()),
        clients.autreEleve.send("post", `${fil}/signalements`, { cible: "question", motif: "autre" }),
        clients.autreEleve.send("delete", fil),
    ];
    for (const reponse of await Promise.all(demandes)) expect([reponse.status, reponse.body]).toEqual([404, absent.body]);
});

test("les droits sont recalculés après retrait d'une inscription ou refus d'un service", async () => {
    const fil = await unFil();
    const inscription = { id_user_etudiant: donnees.eleve.id_user, id_groupe: donnees.tp.id_groupe };
    const service = { id_user: donnees.prof.id_user, id_enseignement: donnees.enseignement.id_enseignement };
    await Appartenir.destroy({ where: inscription });
    await EnseignementEnseignant.update({ statut_service: "refuse" }, { where: service });
    try {
        expect((await clients.eleve.get(fil)).status).toBe(404);
        expect((await clients.prof.get(fil)).status).toBe(404);
        expect((await clients.binome.get(fil)).status).toBe(200);
    } finally {
        await Appartenir.create(inscription);
        await EnseignementEnseignant.update({ statut_service: "accepte" }, { where: service });
    }
});

test("écriture CSRF, réémission idempotente et reçu privé pour récupérer après la coupure", async () => {
    const saisie = questionTest();
    expect((await clients.eleve.agent.post(`${url}/fils`).send(saisie)).status).toBe(403);
    const [a, b] = await Promise.all([
        clients.eleve.send("post", `${url}/fils`, saisie), clients.eleve.send("post", `${url}/fils`, saisie),
    ]);
    expect([a.status, b.status].sort()).toEqual([200, 201]);
    expect(a.body).toEqual(b.body);
    expect(await QuestionClasse.count()).toBe(1);
    const recu = await clients.eleve.get(`${url}/demande`).set("X-Reference-Demande", saisie.reference_demande);
    expect([recu.status, recu.body]).toEqual([200, a.body]);
    expect((await clients.pair.get(`${url}/demande`).set("X-Reference-Demande", saisie.reference_demande)).status).toBe(404);
    expect((await clients.eleve.send("delete", `${url}/fils/${a.body.id_question}`)).status).toBe(204);
    expect((await clients.eleve.get(`${url}/demande`).set("X-Reference-Demande", saisie.reference_demande)).status).toBe(404);
});

test("deux enseignants répondent en concurrence : une seule ligne, une réponse et un conflit", async () => {
    const fil = await unFil();
    expect((await clients.eleve.send("post", `${fil}/reponse`, questionTest())).status).toBe(403);
    const [a, b] = await Promise.all([
        clients.prof.send("post", `${fil}/reponse`, { ...questionTest(), texte: "Réponse Alpha" }),
        clients.binome.send("post", `${fil}/reponse`, { ...questionTest(), texte: "Réponse Beta" }),
    ]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
    expect(await ReponseQuestionClasse.count()).toBe(1);
    const existante = await ReponseQuestionClasse.findOne();
    await expect(ReponseQuestionClasse.create({
        id_question: existante.id_question, id_user_auteur: donnees.binome.id_user,
        texte: "Une autre réponse", cree_le: new Date(), reference_demande: randomUUID(),
    })).rejects.toMatchObject({ name: "SequelizeUniqueConstraintError" });
    const lect = await clients.eleve.get(fil);
    expect(lect.body).toMatchObject({ etat: "votre_question_a_recu_une_reponse", reponse: { texte: a.status === 201 ? "Réponse Alpha" : "Réponse Beta" } });
    const autre = await clients.pair.get(fil);
    expect(autre.body).toMatchObject({ etat: "avec_reponse", auteur: { role: "etudiant", nom: null, est_moi: false } });
    expect(autre.body).not.toHaveProperty("id_user_auteur");
});

test("le signalement est privé et dédupliqué, le masquage bloque les vues ordinaires", async () => {
    const notifications = await Notification.count();
    const fil = await unFil();
    await clients.prof.send("post", `${fil}/reponse`, questionTest());
    const signalement = await signalerFil(fil, "reponse");
    expect(await signalerFil(fil, "reponse")).toBe(signalement);
    expect(await SignalementQuestionClasse.count()).toBe(1);
    const instruction = await clients.responsable.get(signalement);
    expect(instruction.body).toMatchObject({ auteur: { id_user: donnees.prof.id_user } });
    expect(instruction.body).not.toHaveProperty("id_user_signalant");
    expect((await clients.horsFiliere.get(signalement)).status).toBe(404);
    expect((await clients.admin.get(signalement)).status).toBe(404);
    const masque = await clients.responsable.send("patch", signalement, { action: "masquer", version: instruction.body.version });
    expect(masque.status).toBe(200);
    expect((await clients.eleve.get(fil)).body).toMatchObject({ reponse: null, etat: "sans_reponse" });
    expect((await clients.eleve.get(`${url}/fils?filtre=avec_reponse`)).body.fils).toEqual([]);
    expect((await clients.eleve.get(`${url}/fils?filtre=sans_reponse`)).body.fils).toHaveLength(1);
    const filSignale = await signalerFil(fil, "question");
    const version = (await clients.responsable.get(filSignale)).body.version;
    const cache = await clients.responsable.send("patch", filSignale, { action: "masquer", version });
    expect(cache.status).toBe(200);
    expect((await clients.eleve.get(fil)).status).toBe(404);
    expect((await clients.prof.get(`${url}/fils`)).body.fils).toEqual([]);
    expect((await clients.responsable.send("patch", signalement, { action: "annuler", version: masque.body.version })).status).toBe(409);
    expect((await clients.responsable.send("patch", filSignale, { action: "retablir", version: cache.body.version })).status).toBe(200);
    expect((await clients.eleve.get(fil)).body.reponse).toBeNull();
    expect(await Notification.count()).toBe(notifications);
});

test("une réponse retirée et le fil retiré emportent chacun leurs signalements", async () => {
    const fil = await unFil();
    await clients.prof.send("post", `${fil}/reponse`, questionTest());
    await signalerFil(fil, "reponse");
    await signalerFil(fil);
    expect((await clients.prof.send("delete", `${fil}/reponse`)).status).toBe(204);
    expect(await ReponseQuestionClasse.count()).toBe(0);
    expect((await SignalementQuestionClasse.findAll()).map((s) => s.cible)).toEqual(["question"]);
    expect((await clients.eleve.send("delete", fil)).status).toBe(204);
    expect(await QuestionClasse.count()).toBe(0);
    expect(await SignalementQuestionClasse.count()).toBe(0);
});

test("la pagination départage les 21 fils de même milliseconde et le plafond compte les publications", async () => {
    const cree_le = new Date("2026-01-01T11:22:33.123Z");
    await QuestionClasse.bulkCreate(Array.from({ length: 21 }, (_, i) => ({
        ...questionTest(`Question ${i}`), id_cours: donnees.cours.id_cours, id_groupe: donnees.td.id_groupe,
        id_user_auteur: donnees.eleve.id_user, id_annee: donnees.annee.id_annee, id_filiere: donnees.td.id_filiere, role_auteur: "etudiant", cree_le, expire_le: expirationFil(donnees.annee.date_fin),
    })));
    const premiere = await clients.eleve.get(`${url}/fils`);
    expect(premiere.status).toBe(200);
    expect(premiere.body.fils).toHaveLength(20);
    expect(premiere.body.fils[0].cree_le).toBe(cree_le.toISOString());
    const suite = await clients.eleve.get(`${url}/fils`).query({ curseur: premiere.body.curseur });
    expect(suite.body.fils.map((f) => f.titre)).toEqual(["Question 0"]);
    expect(suite.body.curseur).toBeNull();
    const envois = await Promise.all(Array.from({ length: 6 }, () => clients.eleve.send("post", `${url}/fils`, questionTest())));
    expect(envois.map((r) => r.status).sort()).toEqual([201, 201, 201, 201, 201, 429]);
});

test("après la clôture la modération reste possible jusqu'au délai, puis la purge est rejouable", async () => {
    const fil = await unFil();
    const adresse = await signalerFil(fil);
    const idQuestion = Number(fil.split("/").at(-1));
    const idSignalement = Number(adresse.split("/").at(-1));
    const cible = { idCours: donnees.cours.id_cours, idGroupe: donnees.td.id_groupe, idQuestion, idSignalement };
    const lendemain = new Date(`${donnees.annee.date_fin}T12:00:00Z`);
    lendemain.setUTCDate(lendemain.getUTCDate() + 1);
    await expect(classeQuestions(donnees.eleve, cible, { maintenant: lendemain })).rejects.toMatchObject({ status: 404 });
    await expect(lireSignalement(donnees.responsable, cible, lendemain)).resolves.toMatchObject({ id_signalement: idSignalement });
    const resolu_le = new Date(`${donnees.annee.date_fin}T12:00:00.123Z`);
    await SignalementQuestionClasse.update({ resolu_le }, { where: { id_signalement: idSignalement } });
    const finSignalement = new Date(resolu_le.getTime() + 30 * 86400000);
    expect(await purgerQuestionsClasse(new Date(finSignalement.getTime() - 1))).toEqual({ fils: 0, signalements: 0 });
    expect(await purgerQuestionsClasse(finSignalement)).toEqual({ fils: 0, signalements: 1 });
    const finFil = new Date(`${expirationFil(donnees.annee.date_fin)}T00:00:00Z`);
    expect(await purgerQuestionsClasse(finFil)).toEqual({ fils: 1, signalements: 0 });
    expect(await purgerQuestionsClasse(finFil)).toEqual({ fils: 0, signalements: 0 });
});

test("un effacement approuvé supprime les contributions du compte et laisse les autres fils", async () => {
    await unFil();
    const autre = await unFil(clients.pair, "Autre question");
    await clients.prof.send("post", `${autre}/reponse`, questionTest());
    await signalerFil(autre, "reponse", clients.pair);
    await effacerContributionsQuestions(donnees.prof.id_user);
    expect(await ReponseQuestionClasse.count()).toBe(0);
    expect(await SignalementQuestionClasse.count()).toBe(0);
    await effacerContributionsQuestions(donnees.eleve.id_user);
    expect(await QuestionClasse.count()).toBe(1);
});

test("la migration ne descend ni active ni peuplée puis se réapplique sur un schéma vide", async () => {
    const contexte = { sequelize: connexion, queryInterface: connexion.getQueryInterface() };
    await expect(down(contexte)).rejects.toThrow("fermez les questions");
    await unFil();
    await reglerQuestions(false);
    await Groupe.update({ questions_classe_eligibles: false }, { where: {} });
    await expect(down(contexte)).rejects.toThrow("encore conservés");
    await QuestionClasse.destroy({ where: {} });
    try {
        await down(contexte);
        expect(await contexte.queryInterface.tableExists("QuestionsClasse")).toBe(false);
    } finally {
        await up(contexte);
    }
    expect((await ConfigurationEtablissement.findByPk(1)).questions_classe_actives).toBe(false);
    expect((await Groupe.findByPk(donnees.td.id_groupe)).questions_classe_eligibles).toBe(false);
});

test("les réponses sont non stockables et un corps mal formé ne ressort pas des erreurs", async () => {
    expect((await clients.eleve.get(url)).headers["cache-control"]).toBe("no-store");
    expect((await anonymous().get(url)).headers["cache-control"]).toBe("no-store");
    const prive = "Texte privé synthétique " + randomUUID();
    const malformee = await clients.eleve.agent.post(`${url}/fils`).set("Content-Type", "application/json").send(`{"texte":"${prive}"`);
    expect(malformee.status).toBe(400);
    expect(malformee.text).not.toContain(prive);
    expect(urlMasquee(url + "?titre=" + prive)).toBe("/api/questions-classe");
});

test("corriger la fin de l'année met à jour la date de purge enregistrée", async () => {
    const fil = await unFil();
    const id = Number(fil.split("/").at(-1));
    const ancienneFin = donnees.annee.date_fin;
    const apres = new Date(`${ancienneFin}T12:00:00Z`);
    apres.setUTCDate(apres.getUTCDate() + 7);
    const date_fin = apres.toISOString().slice(0, 10);
    const chemin = `/api/calendrier/annees/${donnees.annee.id_annee}`;
    try {
        expect((await clients.admin.send("put", chemin, { date_fin })).status).toBe(200);
        expect((await QuestionClasse.findByPk(id)).expire_le).toBe(expirationFil(date_fin));
    } finally {
        await clients.admin.send("put", chemin, { date_fin: ancienneFin });
    }
});
