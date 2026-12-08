import { resetDatabase, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { lignesDuMois } from "../../services/calendrier/envoiEdt.js";
import { aujourdhui, validerAffectation } from "../../services/planning/affectationRules.js";
import { avisConfirmation } from "../../services/planning/avisHoraire.js";
import { attendreFilePush, definirClientPush } from "../../services/push.js";
import { Affectation, Appartenir, Campus, Cours, Creneau, EnvoiEdt, Evenement, Filiere, Groupe, Notification, PushToken, Salle } from "../../models/index.js";

/**
 * EDT-02 : horaires saisonniers (plan docs/conception/emploi-du-temps/edt-02-horaires-saisonniers.md, § 8).
 * Une période « ramadan » du mardi 4 au jeudi 6 mai 2027. Grille normale 9 h - 10 h 45 (rang 1),
 * 11 h - 12 h 30 (rang 2), 14 h - 15 h 30 (rang 3) ; grille de ramadan 10 h - 11 h 30 (rang 1)
 * et 13 h - 14 h 30 (rang 3), sans rang 2 le mercredi. Régime continue : 11 h 45 - 13 h 15,
 * 11 h - 12 h 30 en ramadan.
 */

const [LUNDI, MARDI, MERCREDI, JEUDI, VENDREDI] = ["2027-05-03", "2027-05-04", "2027-05-05", "2027-05-06", "2027-05-07"];
let admin;
let clients;
let ref;
let periode;

const publier = async (groupe, mois) => {
    const seances = await lignesDuMois(groupe, mois);
    await EnvoiEdt.create({ id_groupe: groupe.id_groupe, mois, seances, envoye_le: new Date(), nb_destinataires: 1 });
};
const heuresGroupe = async (idGroupe, id) => {
    const { body } = await clients.admin.get(`/api/affectations/groupe/${idGroupe}?date_from=${LUNDI}&date_to=${VENDREDI}`);
    const c = body.data.find((a) => a.id_affectation === id).creneau;
    return `${c.heure_debut.slice(0, 5)}-${c.heure_fin.slice(0, 5)}`;
};
const heuresPubliees = async (id) => {
    const { body } = await clients.etudiant.get(`/api/emplois-du-temps/moi?du=${LUNDI}&au=${VENDREDI}`);
    const { creneau } = body.seances.find((x) => x.id_affectation === id);
    return `${creneau.heure_debut.slice(0, 5)}-${creneau.heure_fin.slice(0, 5)}`;
};
const conflitGroupeAvecMercredi1 = async () => {
    const { violations } = await validerAffectation(ref.seances.m2.get({ plain: true }));
    return violations.some((v) => v.code === "conflit_groupe" && v.id_affectation === ref.seances.m1.id_affectation);
};
const etatBase = async () =>
    JSON.stringify({
        evenements: await Evenement.findAll({ order: [["id_evenement", "ASC"]], raw: true }),
        seances: await Affectation.findAll({ order: [["id_affectation", "ASC"]], raw: true }),
        notifications: await Notification.count(),
    });

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    const [profA, profB, profC] = [await createUser("enseignant"), await createUser("enseignant"), await createUser("enseignant")];
    const etudiant = await createUser("etudiant");
    const prof = await createUser("enseignant");
    clients = { admin: await loginAs(admin), etudiant: await loginAs(etudiant), prof: await loginAs(prof) };

    const nord = await Campus.findOne({ where: { code: "N" } });
    const initiale = await Filiere.create({ code_filiere: "SAI", nom_filiere: "Saisons" });
    const continue_ = await Filiere.create({ code_filiere: "SAC", nom_filiere: "Saisons (continue)", regime: "continue" });
    const groupe = (nom, filiere) => Groupe.create({ nom_groupe: nom, niveau: "3ème année", annee: 3, effectif: 20, annee_scolaire: "2026-2027", type_groupe: "td", id_filiere: filiere.id_filiere });
    const [td1, td2, exe] = [await groupe("SAI-3A", initiale), await groupe("SAI-3B", initiale), await groupe("SAC-3", continue_)];
    await Appartenir.create({ id_user_etudiant: etudiant.id_user, id_groupe: td1.id_groupe });
    const salle = (nom) => Salle.create({ nom_salle: nom, type_salle: "Salle de cours", capacite: 30, id_campus: nord.id_campus });
    const [g1, g2, g3] = [await salle("N-SAI1"), await salle("N-SAI2"), await salle("N-SAI3")];

    const creneau = (jour_semaine, heure_debut, heure_fin, rang, extra = {}) => Creneau.create({ jour_semaine, heure_debut, heure_fin, duree_minutes: 90, rang, ...extra });
    const c = {};
    for (const jour of ["lundi", "mardi", "mercredi", "jeudi", "vendredi"]) {
        c[`${jour}1`] = await creneau(jour, "09:00", "10:45", 1);
        await creneau(jour, "10:00", "11:30", 1, { variante: "ramadan" });
    }
    c.mercredi2 = await creneau("mercredi", "11:00", "12:30", 2);
    c.mercredi3 = await creneau("mercredi", "14:00", "15:30", 3);
    await creneau("mercredi", "13:00", "14:30", 3, { variante: "ramadan" });
    c.jeudiContinue = await creneau("jeudi", "11:45", "13:15", 1, { regime: "continue" });
    await creneau("jeudi", "11:00", "12:30", 1, { regime: "continue", variante: "ramadan" });

    const cours = await Cours.create({ code_cours: "SAI-ALG", nom_cours: "Algèbre", niveau: "3ème année", volume_horaire: 30, type_cours: "CM", semestre: "S6", id_filiere: initiale.id_filiere });
    const seance = (date_seance, cr, grp, ens, sal) =>
        Affectation.create({ date_seance, statut: "planifie", id_creneau: cr.id_creneau, id_groupe: grp.id_groupe, id_user_enseignant: ens.id_user, id_salle: sal.id_salle, id_cours: cours.id_cours, id_user_admin: admin.id_user });
    const seances = {
        lundi: await seance(LUNDI, c.lundi1, td1, profA, g1), // veille de la période : ne change pas
        t1: await seance(MARDI, c.mardi1, td1, profA, g2), // borne de début
        t2: await seance(MARDI, c.mardi1, td2, profB, g2), // même salle que t1 : conflit d'avant, non listé
        m1: await seance(MERCREDI, c.mercredi1, td1, profA, g1),
        m2: await seance(MERCREDI, c.mercredi2, td1, profB, g1), // sans correspondance, chevauche m1 (groupe et salle)
        m3: await seance(MERCREDI, c.mercredi2, td2, profC, g3), // sans correspondance, sans conflit
        j1: await seance(JEUDI, c.jeudi1, td1, profC, g1), // borne de fin
        j2: await seance(JEUDI, c.jeudiContinue, exe, profC, g2), // même enseignant, régime continue
        vendredi: await seance(VENDREDI, c.vendredi1, td1, profA, g1), // lendemain : ne change pas
    };
    ref = { td1, seances, etudiant };
    await publier(td1, "2027-05");

    const creation = await clients.admin.send("post", "/api/evenements", {
        titre: "Ramadan", type_evenement: "ramadan", date_debut: MARDI, date_fin: JEUDI, portee: "etablissement", bloque_affectations: true, date_confirmee: true,
    });
    expect(creation.status).toBe(201);
    periode = creation.body.evenement;
}, 120000);
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("Déclaration d'une période saisonnière", () => {
    test("créée « à confirmer » et non bloquante, quoi qu'on envoie", () => {
        expect(periode).toMatchObject({ date_confirmee: false, bloque_affectations: false });
    });

    test("portée autre que l'établissement : refusée avec une phrase", async () => {
        const reponse = await clients.admin.send("post", "/api/evenements", { titre: "Ramadan", type_evenement: "ramadan", date_debut: "2027-06-01", date_fin: "2027-06-02", portee: "groupe", id_cible: ref.td1.id_groupe });
        expect(reponse.status).toBe(400);
        expect(reponse.body.error).toMatch(/tout l'établissement/);
    });

    test("deux périodes qui se chevauchent : refusé, la phrase dit de découper", async () => {
        const reponse = await clients.admin.send("post", "/api/evenements", { titre: "Ramadan bis", type_evenement: "ramadan", date_debut: JEUDI, date_fin: "2027-05-10" });
        expect(reponse.status).toBe(400);
        expect(reponse.body.error).toMatch(/découpez/);
    });

    test("une modification ne confirme pas : date_confirmee envoyée vrai reste faux", async () => {
        const reponse = await clients.admin.send("put", `/api/evenements/${periode.id_evenement}`, { date_confirmee: true, description: "Annonce attendue" });
        expect(reponse.status).toBe(200);
        expect(reponse.body.evenement.date_confirmee).toBe(false);
    });
});

describe("Période à confirmer", () => {
    test("aucun horaire ne change : vues, version publiée, règles", async () => {
        expect(await heuresGroupe(ref.td1.id_groupe, ref.seances.m1.id_affectation)).toBe("09:00-10:45");
        expect(await heuresPubliees(ref.seances.m1.id_affectation)).toBe("09:00-10:45");
        expect(await conflitGroupeAvecMercredi1()).toBe(false);
    });

    test("l'aperçu : séances changées, sans correspondance, aucune hors de la période", async () => {
        const { status, body } = await clients.admin.get(`/api/evenements/${periode.id_evenement}/apercu-horaire`);
        expect(status).toBe(200);
        const { t1, t2, m1, m2, m3, j1, j2 } = ref.seances;
        expect(body.seances_changees.map((s) => s.id_affectation).sort((a, b) => a - b)).toEqual([t1, t2, m1, j1, j2].map((s) => s.id_affectation));
        expect(body.seances_changees.find((s) => s.id_affectation === j2.id_affectation)).toMatchObject({ avant: { heure_debut: "11:45" }, apres: { heure_debut: "11:00", heure_fin: "12:30" } });
        expect(body.sans_correspondance.map((s) => s.id_affectation).sort((a, b) => a - b)).toEqual([m2.id_affectation, m3.id_affectation]);
        expect(body.chiffres).toEqual({ seances_changees: 5, sans_correspondance: 2, conflits: 3, hors_periode: 0 });
        expect(body.periode).toMatchObject({ date_confirmee: false });
    });

    test("conflits créés seulement, chacun avec sa règle et la séance à déplacer", async () => {
        const { body } = await clients.admin.get(`/api/evenements/${periode.id_evenement}/apercu-horaire`);
        const { m2, j1, j2 } = ref.seances;
        expect(body.conflits.map((c) => `${c.date} ${c.regle}`).sort()).toEqual([`${MERCREDI} groupe`, `${MERCREDI} salle`, `${JEUDI} enseignant`]);
        expect(body.conflits.some((c) => c.date === MARDI)).toBe(false); // t1 et t2 dans la même salle : conflit d'avant
        const groupe = body.conflits.find((c) => c.regle === "groupe");
        expect(groupe.a_deplacer).toBe(m2.id_affectation);
        const enseignant = body.conflits.find((c) => c.regle === "enseignant");
        expect(enseignant.occupations.map((o) => o.id).sort((a, b) => a - b)).toEqual([j1.id_affectation, j2.id_affectation]);
        expect(enseignant.enseignant).toBeTruthy();
    });

    test("une proposition à la demande : le même jour, aux heures de la période, sans rien écrire", async () => {
        const avant = await etatBase();
        const url = (id) => `/api/evenements/${periode.id_evenement}/apercu-horaire/proposition?id_affectation=${id}`;
        const { status, body } = await clients.admin.get(url(ref.seances.m2.id_affectation));
        expect(status).toBe(200);
        expect(body.proposition).toMatchObject({ date: MERCREDI, heure_debut: "13:00", heure_fin: "14:30" });
        expect(await etatBase()).toBe(avant);
        const horsPeriode = await clients.admin.get(url(ref.seances.lundi.id_affectation));
        expect(horsPeriode.status).toBe(400);
        expect(horsPeriode.body.error).toMatch(/pendant la période/);
    });

    test("l'aperçu n'écrit rien", async () => {
        const avant = await etatBase();
        expect((await clients.admin.get(`/api/evenements/${periode.id_evenement}/apercu-horaire`)).status).toBe(200);
        expect(await etatBase()).toBe(avant);
    });

    test("avertissement si la période commence dans moins de 14 jours (date de l'école)", async () => {
        const plus = (n) => new Date(Date.parse(`${aujourdhui()}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
        const proche = await clients.admin.send("post", "/api/evenements", { titre: "Ramadan proche", type_evenement: "ramadan", date_debut: plus(5), date_fin: plus(6) });
        expect(proche.status).toBe(201);
        const apercu = async (id) => (await clients.admin.get(`/api/evenements/${id}/apercu-horaire`)).body;
        expect(await apercu(proche.body.evenement.id_evenement)).toMatchObject({ commence_dans_jours: 5, avertissement_delai: true });
        expect((await apercu(periode.id_evenement)).avertissement_delai).toBe(false);
        expect((await clients.admin.send("delete", `/api/evenements/${proche.body.evenement.id_evenement}`)).status).toBe(200);
    });

    test("droits : un enseignant reçoit 403 sur l'aperçu, la proposition, la confirmation et la suppression", async () => {
        expect((await clients.prof.get(`/api/evenements/${periode.id_evenement}/apercu-horaire`)).status).toBe(403);
        expect((await clients.prof.get(`/api/evenements/${periode.id_evenement}/apercu-horaire/proposition?id_affectation=${ref.seances.m2.id_affectation}`)).status).toBe(403);
        expect((await clients.prof.send("patch", `/api/evenements/${periode.id_evenement}/confirmer`, {})).status).toBe(403);
        expect((await clients.prof.send("delete", `/api/evenements/${periode.id_evenement}`)).status).toBe(403);
    });

    test("confirmer avec d'autres dates : refusé, la phrase dit de modifier la période d'abord", async () => {
        const reponse = await clients.admin.send("patch", `/api/evenements/${periode.id_evenement}/confirmer`, { date_fin: VENDREDI });
        expect(reponse.status).toBe(400);
        expect(reponse.body.error).toMatch(/modifiez la période/);
    });
});

describe("Période confirmée", () => {
    let horsAvant;

    beforeAll(async () => {
        const { lundi, vendredi } = ref.seances;
        horsAvant = await Affectation.findAll({ where: { id_affectation: [lundi.id_affectation, vendredi.id_affectation] }, raw: true });
        const reponse = await clients.admin.send("patch", `/api/evenements/${periode.id_evenement}/confirmer`, {});
        expect(reponse.status).toBe(200);
        expect(reponse.body.evenement.date_confirmee).toBe(true);
    });

    test("une séance de la période prend les heures de même jour, régime et rang ; rien d'autre ne change", async () => {
        const { t1 } = ref.seances;
        expect(await heuresGroupe(ref.td1.id_groupe, t1.id_affectation)).toBe("10:00-11:30");
        expect(await heuresPubliees(t1.id_affectation)).toBe("10:00-11:30");
        const enBase = await Affectation.findByPk(t1.id_affectation, { raw: true });
        expect(enBase).toMatchObject({ date_seance: MARDI, id_creneau: t1.id_creneau, id_salle: t1.id_salle, id_user_enseignant: t1.id_user_enseignant, statut: "planifie" });
        expect(await conflitGroupeAvecMercredi1()).toBe(true);
    });

    test("bornes : les deux bornes changent, la veille et le lendemain non", async () => {
        const { lundi, j1, vendredi } = ref.seances;
        expect(await heuresGroupe(ref.td1.id_groupe, j1.id_affectation)).toBe("10:00-11:30");
        expect(await heuresGroupe(ref.td1.id_groupe, lundi.id_affectation)).toBe("09:00-10:45");
        expect(await heuresGroupe(ref.td1.id_groupe, vendredi.id_affectation)).toBe("09:00-10:45");
        expect(await Affectation.findAll({ where: { id_affectation: [lundi.id_affectation, vendredi.id_affectation] }, raw: true })).toEqual(horsAvant);
    });

    test("rang sans correspondance : heures normales", async () => {
        expect(await heuresGroupe(ref.td1.id_groupe, ref.seances.m2.id_affectation)).toBe("11:00-12:30");
    });

    test("l'aperçu d'une période confirmée se rouvre et montre les mêmes conflits", async () => {
        const { body } = await clients.admin.get(`/api/evenements/${periode.id_evenement}/apercu-horaire`);
        expect(body.chiffres).toEqual({ seances_changees: 5, sans_correspondance: 2, conflits: 3, hors_periode: 0 });
        expect(body.periode.date_confirmee).toBe(true);
        expect((await Evenement.findByPk(periode.id_evenement)).date_confirmee).toBe(true);
    });

    test("confirmer deux fois : 409", async () => {
        expect((await clients.admin.send("patch", `/api/evenements/${periode.id_evenement}/confirmer`, {})).status).toBe(409);
    });

    test("dates changées : la période repasse « à confirmer », ses heures ne s'appliquent plus", async () => {
        const reponse = await clients.admin.send("put", `/api/evenements/${periode.id_evenement}`, { date_debut: MERCREDI });
        expect(reponse.status).toBe(200);
        expect(reponse.body.evenement.date_confirmee).toBe(false);
        expect(await heuresGroupe(ref.td1.id_groupe, ref.seances.j1.id_affectation)).toBe("09:00-10:45");
    });
});

describe("Avis poussés sur les téléphones (relecture du 6 déc.)", () => {
    const jeton = (nom) => `ExponentPushToken[${nom}]`;
    let appels;

    // Le service Expo est remplacé par un faux client, comme dans push.test.js
    beforeAll(async () => {
        appels = [];
        definirClientPush({
            chunkPushNotifications: (messages) => [messages],
            sendPushNotificationsAsync: async (lot) => {
                appels.push(lot);
                return lot.map(() => ({ status: "ok", id: "ticket" }));
            },
        });
        await PushToken.bulkCreate([
            { id_user: ref.seances.m1.id_user_enseignant, token: jeton("edt-prof"), plateforme: "android" },
            { id_user: ref.etudiant.id_user, token: jeton("edt-etudiant"), plateforme: "android" },
        ]);
    });
    afterAll(() => definirClientPush(null));

    test("un avis par personne, chacun poussé : le lot déclenche le crochet de chaque avis", async () => {
        const envoyes = await avisConfirmation(periode, [ref.seances.m1]);
        await attendreFilePush();
        expect(envoyes).toBe(2);
        expect(appels.flat().map((m) => m.to).sort()).toEqual([jeton("edt-etudiant"), jeton("edt-prof")].sort());
        expect(appels.flat().map((m) => m.data.lien).sort()).toEqual(["/emploi-du-temps/etudiant", "/mes-affectations"]);
    });
});
