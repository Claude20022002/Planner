import { definirClientIa } from "../../services/ia/client.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { DemandeIdeeProjet, Filiere, IdeeProjet } from "../../models/index.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";

/**
 * Idées de projet (STA-03, plan § 10) : dépôt et retrait, recherche, génération par l'IA avec son
 * quota. Le faux client capture la demande exacte : ni nom, ni adresse, ni identifiant, ni nom
 * d'école n'y partent (EP-13). Sans réglage : 503, aucune ligne, aucun appel.
 */

const ROUTE_IDEES = "/api/idees-projet";
const ROUTE_IA = `${ROUTE_IDEES}/ia`;

const IDEE = {
    titre: "Assistant de révision",
    description: "Un outil qui propose des exercices selon les résultats des quiz de la semaine.",
    niveau: "3A",
    semaines: 12,
    difficulte: "moyen",
};

const IDEES_IA = {
    idees: [
        { titre: "Tableau de bord des stages", description: "Un tableau de bord qui suit les candidatures et les retours des entreprises.", semaines: 10, difficulte: "moyen" },
        { titre: "Assistant de planning", description: "Un assistant qui propose des séances de révision selon les échéances des examens.", semaines: 8, difficulte: "facile" },
        { titre: "Détecteur de doublons", description: "Un outil qui repère les documents déposés deux fois dans la bibliothèque de l'école.", semaines: 6, difficulte: "difficile" },
    ],
};

const AVANT_IA = {};
const CLES_IA = ["IA_FOURNISSEUR", "IA_URL", "IA_CLE", "IA_MODELE"];

const configurerIa = () => Object.assign(process.env, { IA_FOURNISSEUR: "openai-compatible", IA_URL: "https://ia.test/v1", IA_CLE: "cle-de-test", IA_MODELE: "modele-test" });
const eteindreIa = () => {
    delete process.env.IA_CLE;
};

let admin;
let filiere;

beforeAll(async () => {
    for (const cle of CLES_IA) AVANT_IA[cle] = process.env[cle];
    await resetDatabase();
    admin = await createUser("admin");
    filiere = await Filiere.create({ code_filiere: "STA-1", nom_filiere: "Stages et alternance" });
});

afterAll(async () => {
    definirClientIa(null);
    for (const cle of CLES_IA) {
        if (AVANT_IA[cle] === undefined) delete process.env[cle];
        else process.env[cle] = AVANT_IA[cle];
    }
    await closeDatabase();
});

beforeEach(resetRateLimiters);

describe("dépôt et retrait", () => {
    test("une idée déposée : 201, origine « etudiant », visible dans la liste et retrouvée par la recherche", async () => {
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        const res = await session.send("post", ROUTE_IDEES, { ...IDEE, id_filiere: filiere.id_filiere });
        expect(res.status).toBe(201);
        expect(res.body.idee).toMatchObject({ title: IDEE.titre, origin: "etudiant", mine: true, filiere: "Stages et alternance" });

        const liste = await session.get(`${ROUTE_IDEES}?q=${encodeURIComponent("révision")}`);
        expect(liste.status).toBe(200);
        expect(liste.body.data.map((idee) => idee.id)).toContain(res.body.idee.id);
        const vide = await session.get(`${ROUTE_IDEES}?q=introuvable`);
        expect(vide.body.data).toHaveLength(0);
    });

    test("une durée hors bornes, une description trop courte ou un champ inconnu : 400", async () => {
        const session = await loginAs(await createUser("etudiant"));
        expect((await session.send("post", ROUTE_IDEES, { ...IDEE, semaines: 1 })).status).toBe(400);
        expect((await session.send("post", ROUTE_IDEES, { ...IDEE, description: "Trop court" })).status).toBe(400);
        expect((await session.send("post", ROUTE_IDEES, { ...IDEE, budget: 1000 })).body.code).toBe("IDEE_INVALIDE");
    });

    test("le retrait : l'auteur, puis l'administration ; un autre étudiant reçoit 404", async () => {
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        const premiere = (await session.send("post", ROUTE_IDEES, IDEE)).body.idee;
        const seconde = (await session.send("post", ROUTE_IDEES, { ...IDEE, titre: "Suivi des absences" })).body.idee;

        expect((await session.send("post", `${ROUTE_IDEES}/${premiere.id}/retrait`)).status).toBe(200);
        expect((await IdeeProjet.findByPk(premiere.id)).retire_le).toBeInstanceOf(Date);
        expect((await session.get(ROUTE_IDEES)).body.data.map((idee) => idee.id)).not.toContain(premiere.id);

        const autre = await loginAs(await createUser("etudiant"));
        expect((await autre.send("post", `${ROUTE_IDEES}/${seconde.id}/retrait`)).status).toBe(404);
        expect((await (await loginAs(admin)).send("post", `${ROUTE_IDEES}/${seconde.id}/retrait`)).status).toBe(200);
    });
});

describe("idées par l'IA", () => {
    test("sans réglage : 503, aucune demande écrite, aucun appel", async () => {
        eteindreIa();
        let appels = 0;
        definirClientIa(async () => {
            appels += 1;
            return { texte: JSON.stringify(IDEES_IA), tronque: false, jetons: { entree: 0, sortie: 0 } };
        });
        const session = await loginAs(await createUser("etudiant"));
        const res = await session.send("post", ROUTE_IA, { id_filiere: filiere.id_filiere, niveau: "3A" });
        expect(res.status).toBe(503);
        expect(appels).toBe(0);
        expect(await DemandeIdeeProjet.count()).toBe(0);
    });

    test("ce qui part ne contient aucune donnée identifiante, et les trois idées sont écrites", async () => {
        configurerIa();
        let charge = null;
        definirClientIa(async (demande) => {
            charge = demande;
            return { texte: JSON.stringify(IDEES_IA), tronque: false, jetons: { entree: 20, sortie: 40 } };
        });

        const auteur = await createUser("etudiant", { prenom: "Yassine", nom: "Ouali" });
        const session = await loginAs(auteur);
        expect((await session.get(`${ROUTE_IDEES}/credits`)).body).toMatchObject({ maximum: 3, restantes: 3 });

        const res = await session.send("post", ROUTE_IA, { id_filiere: filiere.id_filiere, niveau: "3A", centres_interet: "data, robotique" });
        expect(res.status).toBe(201);
        expect(res.body.idees).toHaveLength(3);
        expect(res.body.restantes).toBe(2);

        // La demande exacte : la filière et le niveau y sont, rien d'identifiant n'y entre
        const envoyee = `${charge.systeme} ${charge.utilisateur}`;
        expect(charge.utilisateur).toContain("STA-1");
        expect(charge.utilisateur).toContain("3A");
        expect(charge.utilisateur).toContain("data, robotique");
        for (const secret of [auteur.email, auteur.nom, auteur.prenom, String(auteur.id_user), "defaut"]) {
            expect(envoyee).not.toContain(secret);
        }

        const ecrites = await IdeeProjet.findAll({ where: { origine: "ia" }, order: [["id_idee_projet", "ASC"]] });
        expect(ecrites).toHaveLength(3);
        expect(ecrites.map((idee) => idee.titre)).toEqual(IDEES_IA.idees.map((idee) => idee.titre));
        expect(ecrites.every((idee) => idee.id_demande && idee.id_user_auteur === auteur.id_user)).toBe(true);
        const trace = await DemandeIdeeProjet.findByPk(ecrites[0].id_demande);
        expect(trace).toMatchObject({ idees_recues: 3, modele: "modele-test", motif_echec: null, centres_interet: "data, robotique" });

        // Les idées reçues sont visibles de l'école, comme celles des étudiants
        const liste = await session.get(ROUTE_IDEES);
        expect(liste.body.data.filter((idee) => idee.origin === "ia")).toHaveLength(3);
    });

    test("trois générations par jour, puis 429 ; le crédit restant suit", async () => {
        configurerIa();
        definirClientIa(async () => ({ texte: JSON.stringify(IDEES_IA), tronque: false, jetons: { entree: 0, sortie: 0 } }));
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        for (const restantes of [2, 1, 0]) {
            const res = await session.send("post", ROUTE_IA, { id_filiere: filiere.id_filiere, niveau: "2A" });
            expect(res.status).toBe(201);
            expect(res.body.restantes).toBe(restantes);
        }
        const refusee = await session.send("post", ROUTE_IA, { id_filiere: filiere.id_filiere, niveau: "2A" });
        expect(refusee.status).toBe(429);
        expect(refusee.body.code).toBe("QUOTA_IDEES");
        expect((await session.get(`${ROUTE_IDEES}/credits`)).body.restantes).toBe(0);
        expect(await DemandeIdeeProjet.count({ where: { id_user_demandeur: auteur.id_user } })).toBe(3);
    });

    test("deux demandes parties ensemble avec deux générations faites : un 201, un 429", async () => {
        configurerIa();
        definirClientIa(async () => ({ texte: JSON.stringify(IDEES_IA), tronque: false, jetons: { entree: 0, sortie: 0 } }));
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        // Deux générations déjà faites aujourd'hui : il n'en reste qu'une seule
        await DemandeIdeeProjet.bulkCreate([
            { id_user_demandeur: auteur.id_user, niveau: "2A", demandee_le: new Date(), idees_recues: 0 },
            { id_user_demandeur: auteur.id_user, niveau: "2A", demandee_le: new Date(), idees_recues: 0 },
        ]);

        // Les deux partent ensemble : le verrou de la ligne du demandeur n'en laisse passer qu'une
        const [premiere, seconde] = await Promise.all([
            session.send("post", ROUTE_IA, { id_filiere: filiere.id_filiere, niveau: "2A" }),
            session.send("post", ROUTE_IA, { id_filiere: filiere.id_filiere, niveau: "2A" }),
        ]);
        expect([premiere.status, seconde.status].sort()).toEqual([201, 429]);
        expect(await DemandeIdeeProjet.count({ where: { id_user_demandeur: auteur.id_user } })).toBe(3);
    });

    test("aucune idée valide reçue : 502, la trace garde le motif", async () => {
        configurerIa();
        definirClientIa(async () => ({ texte: JSON.stringify({ idees: [{ titre: "Aba", description: "Trop court", semaines: 80 }] }), tronque: false, jetons: { entree: 0, sortie: 0 } }));
        const session = await loginAs(await createUser("etudiant"));
        const res = await session.send("post", ROUTE_IA, { niveau: "3A" });
        expect(res.status).toBe(502);
        expect(res.body.code).toBe("IA_SANS_IDEE");
        const trace = await DemandeIdeeProjet.findOne({ order: [["id_demande", "DESC"]] });
        expect(trace).toMatchObject({ idees_recues: 0 });
        expect(trace.motif_echec).toBeTruthy();
        expect(await IdeeProjet.count({ where: { id_demande: trace.id_demande } })).toBe(0);
    });
});
