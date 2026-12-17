import { jest } from "@jest/globals";
import { resetDatabase, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Affectation, Appartenir, Campus, Cours, Creneau, DemandeReport, EnvoiEdt, Filiere, Groupe, HistoriqueAffectation, Notification, PushToken, Salle } from "../../models/index.js";
import { attendreFilePush, definirClientPush } from "../../services/push.js";

/**
 * EDT-02 : avis et traitement des conflits d'une période saisonnière (plan § 8, tests 7, 8, 13 et 14).
 * Période « ramadan » du mardi 4 au jeudi 6 mai 2027. Grille normale : rang 1 de 9 h à 10 h 45, rang 2
 * de 11 h à 12 h 30 ; grille de ramadan : rang 1 de 10 h à 11 h 30, pas de rang 2. Chaque jour de la
 * période, B (rang 1, TD1) change d'horaire et chevauche A (rang 2, TD1, sans correspondance) :
 * trois conflits de groupe pour A. Le jeudi, D (rang 2, TD2) chevauche B dans sa salle.
 */

const [LUNDI, MARDI, MERCREDI, JEUDI, LUNDI_SUIVANT] = ["2027-05-03", "2027-05-04", "2027-05-05", "2027-05-06", "2027-05-10"];
let clients;
let u;
let s;
let periode;

const avis = (user, titre) => Notification.count({ where: { id_user: user.id_user, ...(titre ? { titre } : {}) } });
/** Nombre d'avis de chacun, pour comparer avant et après. */
const compter = async (titre) => Object.fromEntries(await Promise.all(Object.entries(u).map(async ([k, user]) => [k, await avis(user, titre)])));
const ecart = (avant, apres) => Object.fromEntries(Object.keys(avant).map((k) => [k, apres[k] - avant[k]]));
const apercu = async () => (await clients.admin.get(`/api/evenements/${periode.id_evenement}/apercu-horaire`)).body;
const url = (suite) => `/api/evenements/${periode.id_evenement}/apercu-horaire/${suite}`;

beforeAll(async () => {
    await resetDatabase();
    u = {
        admin: await createUser("admin"),
        profA: await createUser("enseignant"),
        profB: await createUser("enseignant"),
        profC: await createUser("enseignant"),
        profD: await createUser("enseignant"),
        etu1: await createUser("etudiant"),
        etuTp: await createUser("etudiant"),
        etu2: await createUser("etudiant"),
    };
    clients = { admin: await loginAs(u.admin), prof: await loginAs(u.profC) };

    const nord = await Campus.findOne({ where: { code: "N" } });
    const filiere = await Filiere.create({ code_filiere: "TRT", nom_filiere: "Traitement" });
    const groupe = (nom, type_groupe, extra = {}) => Groupe.create({ nom_groupe: nom, niveau: "3ème année", annee: 3, effectif: 20, annee_scolaire: "2026-2027", type_groupe, id_filiere: filiere.id_filiere, ...extra });
    const td1 = await groupe("TRT-TD1", "td");
    const tp1 = await groupe("TRT-TP1", "tp", { id_groupe_parent: td1.id_groupe });
    const td2 = await groupe("TRT-TD2", "td");
    await Appartenir.create({ id_user_etudiant: u.etu1.id_user, id_groupe: td1.id_groupe });
    await Appartenir.create({ id_user_etudiant: u.etuTp.id_user, id_groupe: tp1.id_groupe });
    await Appartenir.create({ id_user_etudiant: u.etu2.id_user, id_groupe: td2.id_groupe });
    const salle = (nom) => Salle.create({ nom_salle: nom, type_salle: "Salle de cours", capacite: 30, id_campus: nord.id_campus });
    const [g1, g2] = [await salle("N-TRT1"), await salle("N-TRT2")];

    const c = {};
    for (const jour of ["lundi", "mardi", "mercredi", "jeudi"]) {
        c[`${jour}1`] = await Creneau.create({ jour_semaine: jour, heure_debut: "09:00", heure_fin: "10:45", duree_minutes: 90, rang: 1 });
        c[`${jour}2`] = await Creneau.create({ jour_semaine: jour, heure_debut: "11:00", heure_fin: "12:30", duree_minutes: 90, rang: 2 });
        await Creneau.create({ jour_semaine: jour, heure_debut: "10:00", heure_fin: "11:30", duree_minutes: 90, rang: 1, variante: "ramadan" });
    }
    const cours = await Cours.create({ code_cours: "TRT-GEO", nom_cours: "Géométrie", niveau: "3ème année", volume_horaire: 30, type_cours: "CM", semestre: "S6", id_filiere: filiere.id_filiere });
    const seance = (date_seance, cr, grp, ens, sal) =>
        Affectation.create({ date_seance, statut: "planifie", id_creneau: cr.id_creneau, id_groupe: grp.id_groupe, id_user_enseignant: ens.id_user, id_salle: sal.id_salle, id_cours: cours.id_cours, id_user_admin: u.admin.id_user });
    s = {
        lundi: await seance(LUNDI, c.lundi1, td2, u.profC, g1), // hors période : C n'a rien dans la période
        b1: await seance(MARDI, c.mardi1, td1, u.profB, g1),
        a1: await seance(MARDI, c.mardi2, td1, u.profA, g2),
        b2: await seance(MERCREDI, c.mercredi1, td1, u.profB, g1),
        a2: await seance(MERCREDI, c.mercredi2, td1, u.profA, g2),
        b3: await seance(JEUDI, c.jeudi1, td1, u.profB, g1),
        a3: await seance(JEUDI, c.jeudi2, td1, u.profA, g2),
        d: await seance(JEUDI, c.jeudi2, td2, u.profD, g1), // même salle que B le jeudi
    };

    const creation = await clients.admin.send("post", "/api/evenements", { titre: "Ramadan", type_evenement: "ramadan", date_debut: MARDI, date_fin: JEUDI });
    expect(creation.status).toBe(201);
    periode = creation.body.evenement;
}, 120000);
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("Avis de la confirmation (test 7)", () => {
    test("un avis par enseignant et par étudiant touchés, sous-groupes compris ; aucun pour les autres", async () => {
        // Un appareil par personne ; le faux client Expo note à quels appareils part un push
        for (const [k, user] of Object.entries(u)) await PushToken.create({ id_user: user.id_user, token: `ExponentPushToken[${k}]`, plateforme: "android" });
        const appareils = [];
        definirClientPush({ chunkPushNotifications: (messages) => [messages], sendPushNotificationsAsync: async (lot) => lot.map(({ to }) => (appareils.push(to), { status: "ok" })) });
        const avant = await compter();
        let reponse;
        try {
            reponse = await clients.admin.send("patch", `/api/evenements/${periode.id_evenement}/confirmer`, {});
            await attendreFilePush();
        } finally {
            definirClientPush(null);
        }
        expect(reponse.status).toBe(200);
        // Push (D3) : un par destinataire de l'avis, même écrit en lot
        expect(appareils.sort()).toEqual(["ExponentPushToken[etu1]", "ExponentPushToken[etuTp]", "ExponentPushToken[profB]"]);
        // B change trois fois d'horaire : un seul avis ; A (sans correspondance), C, D et le TD2 n'en ont pas
        expect(ecart(avant, await compter())).toEqual({ admin: 0, profA: 0, profB: 1, profC: 0, profD: 0, etu1: 1, etuTp: 1, etu2: 0 });
        expect(reponse.body.avis).toBe(3);
        const recu = await Notification.findOne({ where: { id_user: u.profB.id_user } });
        expect(recu.message).toMatch(/horaire de ramadan s'applique/);
    });

    test("une modification sans changement de dates : aucun avis, la période reste confirmée", async () => {
        const avant = await compter();
        const reponse = await clients.admin.send("put", `/api/evenements/${periode.id_evenement}`, { description: "Annonce officielle" });
        expect(reponse.status).toBe(200);
        expect(reponse.body.evenement.date_confirmee).toBe(true);
        expect(ecart(avant, await compter())).toEqual({ admin: 0, profA: 0, profB: 0, profC: 0, profD: 0, etu1: 0, etuTp: 0, etu2: 0 });
    });
});

describe("« À reprogrammer » par lot (test 13)", () => {
    test("période non confirmée : 400", async () => {
        const autre = await clients.admin.send("post", "/api/evenements", { titre: "Ramadan 2028", type_evenement: "ramadan", date_debut: "2028-01-24", date_fin: "2028-01-25" });
        const reponse = await clients.admin.send("post", `/api/evenements/${autre.body.evenement.id_evenement}/apercu-horaire/a-reprogrammer`, { ids_affectation: [s.a1.id_affectation] });
        expect(reponse.status).toBe(400);
        expect(reponse.body.message).toMatch(/Confirmez d'abord/);
        // Supprimer une période à confirmer : aucun avis
        const avant = await compter();
        expect((await clients.admin.send("delete", `/api/evenements/${autre.body.evenement.id_evenement}`)).status).toBe(200);
        expect(Object.values(ecart(avant, await compter())).every((n) => n === 0)).toBe(true);
    });

    test("trois séances d'une personne : un seul avis ; aucun avis par séance ; le circuit R-1 suit", async () => {
        // Mai déjà publié pour le TD1 : la ligne de A1 doit suivre sans avis par séance
        const envoi = await EnvoiEdt.create({ id_groupe: s.a1.id_groupe, mois: "2027-05", seances: [{ id: s.a1.id_affectation, date: MARDI, statut: "planifie" }], envoye_le: new Date(), nb_destinataires: 1 });
        const avant = await compter();
        const ids = [s.a1, s.a2, s.a3, s.lundi].map((x) => x.id_affectation);
        const { status, body } = await clients.admin.send("post", url("a-reprogrammer"), { ids_affectation: ids });
        expect(status).toBe(200);
        expect(body.reprogrammees).toEqual(ids.slice(0, 3));
        expect(body.refus).toEqual([{ id_affectation: s.lundi.id_affectation, raison: expect.stringMatching(/pendant la période/) }]);
        expect(ecart(avant, await compter())).toEqual({ admin: 0, profA: 1, profB: 0, profC: 0, profD: 0, etu1: 1, etuTp: 1, etu2: 0 });
        expect(await Notification.count({ where: { titre: ["Report accepté, date à venir", "Séance reportée"] } })).toBe(0);
        const recu = await Notification.findOne({ where: { id_user: u.profA.id_user, titre: "Séances à reprogrammer" } });
        expect(recu.message).toMatch(/L'administration a mis à reprogrammer .*Géométrie.*à cause de l'horaire de ramadan/);

        const demandes = await DemandeReport.findAll({ where: { id_affectation: ids.slice(0, 3) }, raw: true });
        expect(demandes).toHaveLength(3);
        for (const d of demandes) {
            const seance = [s.a1, s.a2, s.a3].find((x) => x.id_affectation === d.id_affectation);
            expect(d).toMatchObject({ motif: "Horaire saisonnier", statut_demande: "a_reprogrammer", id_user_enseignant: u.profA.id_user, id_user_decision: u.admin.id_user, nouvelle_date: seance.date_seance, date_seance_origine: seance.date_seance });
        }
        expect((await Affectation.findAll({ where: { id_affectation: ids.slice(0, 3) } })).every((a) => a.statut === "a_reprogrammer")).toBe(true);
        const publiee = (await envoi.reload()).seances.find((l) => l.id === s.a1.id_affectation);
        expect(publiee).toMatchObject({ statut: "a_reprogrammer", date: MARDI });
        await envoi.destroy();

        // La date se fixe ensuite par la route existante : la demande passe « à confirmer »
        const fixe = await clients.admin.send("patch", `/api/demandes-report/${demandes[0].id_demande}/reprogrammer`, { date: LUNDI_SUIVANT });
        expect(fixe.status).toBe(200);
        expect(fixe.body.demande.statut_demande).toBe("a_confirmer");
    });

    test("une séance plus active, ou avec une demande en cours : refusée avec sa raison, rien d'écrit pour elle", async () => {
        await DemandeReport.create({ motif: "Colloque", nouvelle_date: LUNDI_SUIVANT, id_user_enseignant: u.profB.id_user, statut_demande: "en_attente", id_affectation: s.b2.id_affectation });
        const avant = await DemandeReport.count();
        const { status, body } = await clients.admin.send("post", url("a-reprogrammer"), { ids_affectation: [s.a1.id_affectation, s.b2.id_affectation] });
        expect(status).toBe(200);
        expect(body.reprogrammees).toEqual([]);
        expect(body.refus.map((r) => r.raison)).toEqual([expect.stringMatching(/plus active/), expect.stringMatching(/déjà en cours/)]);
        expect(await DemandeReport.count()).toBe(avant);
        expect((await Affectation.findByPk(s.b2.id_affectation)).statut).toBe("planifie");
    });

    test("le report refuse la séance après la création de sa demande : la demande est retirée, la raison rendue", async () => {
        // Une autre décision passe entre la création et le report : la demande n'est plus « en attente »
        const creation = DemandeReport.create.bind(DemandeReport);
        const espion = jest.spyOn(DemandeReport, "create").mockImplementationOnce((donnees) => creation({ ...donnees, statut_demande: "approuve" }));
        try {
            const { status, body } = await clients.admin.send("post", url("a-reprogrammer"), { ids_affectation: [s.b1.id_affectation] });
            expect(status).toBe(200);
            expect(body.reprogrammees).toEqual([]);
            expect(body.refus).toEqual([{ id_affectation: s.b1.id_affectation, raison: expect.stringMatching(/n'attend plus de décision/) }]);
        } finally {
            espion.mockRestore();
        }
        expect(await DemandeReport.count({ where: { id_affectation: s.b1.id_affectation, motif: "Horaire saisonnier" } })).toBe(0);
        expect((await Affectation.findByPk(s.b1.id_affectation)).statut).toBe("planifie");
    });

    test("les séances mises à reprogrammer sortent de l'aperçu", async () => {
        const { conflits } = await apercu();
        expect(conflits.map((c) => c.a_deplacer)).toEqual([s.d.id_affectation]);
    });
});

describe("« Garder » par un forçage justifié (test 14)", () => {
    test("sans justification : 400 ; une séance sans conflit : 400", async () => {
        expect((await clients.admin.send("post", url("garder"), { id_affectation: s.d.id_affectation })).status).toBe(400);
        const sansConflit = await clients.admin.send("post", url("garder"), { id_affectation: s.b1.id_affectation, justification: "Rien" });
        expect(sansConflit.status).toBe(400);
        expect(sansConflit.body.message).toMatch(/rien à garder/);
    });

    test("avec justification : la séance ne bouge pas, le forçage est tracé, l'aperçu marque le conflit « gardé »", async () => {
        const avant = await Affectation.findByPk(s.d.id_affectation, { raw: true });
        const { status } = await clients.admin.send("post", url("garder"), { id_affectation: s.d.id_affectation, justification: "Cloison mobile ouverte ce jour-là" });
        expect(status).toBe(200);
        expect(await Affectation.findByPk(s.d.id_affectation, { raw: true })).toMatchObject({ date_seance: avant.date_seance, id_creneau: avant.id_creneau, id_salle: avant.id_salle, statut: "planifie" });
        const trace = await HistoriqueAffectation.findOne({ where: { id_affectation: s.d.id_affectation, force: true } });
        expect(trace.commentaire).toBe("Forcé : Cloison mobile ouverte ce jour-là");
        const conflit = (await apercu()).conflits.find((c) => c.a_deplacer === s.d.id_affectation);
        expect(conflit.garde).toEqual({ justification: "Cloison mobile ouverte ce jour-là" });
    });

    test("droits : un enseignant reçoit 403 sur les deux routes", async () => {
        expect((await clients.prof.send("post", url("a-reprogrammer"), { ids_affectation: [s.b1.id_affectation] })).status).toBe(403);
        expect((await clients.prof.send("post", url("garder"), { id_affectation: s.d.id_affectation, justification: "x" })).status).toBe(403);
    });
});

describe("Dates changées et suppression (test 8)", () => {
    test("dates changées : « à confirmer », avis seulement à ceux dont une séance change, avec les anciennes dates", async () => {
        const avant = await compter("Retour aux horaires normaux");
        const reponse = await clients.admin.send("put", `/api/evenements/${periode.id_evenement}`, { date_debut: MERCREDI });
        expect(reponse.status).toBe(200);
        expect(reponse.body.evenement.date_confirmee).toBe(false);
        expect(ecart(avant, await compter("Retour aux horaires normaux"))).toEqual({ admin: 0, profA: 0, profB: 1, profC: 0, profD: 0, etu1: 1, etuTp: 1, etu2: 0 });
        const recu = await Notification.findOne({ where: { id_user: u.profB.id_user, titre: "Retour aux horaires normaux" } });
        expect(recu.message).toMatch(/mardi 4 mai 2027/);
    });

    test("suppression d'une période confirmée : avis du retour aux heures normales", async () => {
        expect((await clients.admin.send("patch", `/api/evenements/${periode.id_evenement}/confirmer`, {})).status).toBe(200);
        const avant = await compter("Retour aux horaires normaux");
        expect((await clients.admin.send("delete", `/api/evenements/${periode.id_evenement}`)).status).toBe(200);
        expect(ecart(avant, await compter("Retour aux horaires normaux"))).toEqual({ admin: 0, profA: 0, profB: 1, profC: 0, profD: 0, etu1: 1, etuTp: 1, etu2: 0 });
        const recu = await Notification.findOne({ where: { id_user: u.etu1.id_user, titre: "Retour aux horaires normaux" }, order: [["id_notification", "DESC"]] });
        expect(recu.message).toMatch(/est supprimée/);
    });
});
