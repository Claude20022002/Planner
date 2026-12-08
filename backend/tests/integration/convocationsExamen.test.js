import { resetDatabase, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { poserReglages, retirerReglages } from "./helpers/reglagesMoteur.js";
import { Appartenir, Campus, Cours, Filiere, Groupe, Notification, PlacementExamen, Salle } from "../../models/index.js";

/**
 * EDT-06 : convocations aux examens. La publication d'un examen place chaque étudiant réel (groupes et
 * sous-groupes, sans doublon), garde les places d'une publication à l'autre, et refuse quand il manque des
 * places d'examen ; l'étudiant ne lit que sa place ; l'administration lit les convocations et les listes.
 */

let clients;
let ref;
let etudiants;
let surveillants;

const placesDe = async (idSession) =>
    Object.fromEntries((await PlacementExamen.findAll({ where: { id_session: idSession } })).map((p) => [p.id_user_etudiant, `${p.id_salle}:${p.place}`]));
const notificationsDe = (user) => Notification.findAll({ where: { id_user: user.id_user }, order: [["id_notification", "ASC"]] });

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    surveillants = [await createUser("admin"), await createUser("admin")];
    const enseignant = await createUser("enseignant");
    // Noms fictifs, choisis pour l'ordre alphabétique
    etudiants = {
        colin: await createUser("etudiant", { nom: "Colin", prenom: "Inès" }),
        aubert: await createUser("etudiant", { nom: "Aubert", prenom: "Léo" }),
        bernard: await createUser("etudiant", { nom: "Bernard", prenom: "Sami" }),
        inactif: await createUser("etudiant", { nom: "Absent", prenom: "Compte", actif: false }),
        dumas: await createUser("etudiant", { nom: "Dumas", prenom: "Yanis" }),
        etienne: await createUser("etudiant", { nom: "Etienne", prenom: "Rim" }),
        fabre: await createUser("etudiant", { nom: "Fabre", prenom: "Noa" }),
    };
    clients = {
        admin: await loginAs(admin),
        enseignant: await loginAs(enseignant),
        colin: await loginAs(etudiants.colin),
        aubert: await loginAs(etudiants.aubert),
    };

    const nord = await Campus.findOne({ where: { code: "N" } });
    const filiere = await Filiere.create({ code_filiere: "CVC", nom_filiere: "Convocations" });
    // Effectifs déclarés petits : le contrôle de capacité laisse passer, la liste réelle décide
    const promo = await Groupe.create({ nom_groupe: "4A CVC", niveau: "4ème année", annee: 4, effectif: 2, annee_scolaire: "2026-2027", type_groupe: "promotion", id_filiere: filiere.id_filiere });
    const td = await Groupe.create({ nom_groupe: "CVC-TD1", niveau: "4ème année", annee: 4, effectif: 1, annee_scolaire: "2026-2027", type_groupe: "td", id_groupe_parent: promo.id_groupe, id_filiere: filiere.id_filiere });
    // Colin est dans la promotion et dans son TD : une seule place
    for (const [e, g] of [[etudiants.colin, promo], [etudiants.colin, td], [etudiants.aubert, promo], [etudiants.bernard, td], [etudiants.inactif, td]]) {
        await Appartenir.create({ id_user_etudiant: e.id_user, id_groupe: g.id_groupe });
    }
    const salle = (nom, places) => Salle.create({ nom_salle: nom, type_salle: "Salle de cours", capacite: 40, capacite_examen: places, id_campus: nord.id_campus });
    const salles = { a: await salle("N-CVC-A", 2), b: await salle("N-CVC-B", 2), c: await salle("N-CVC-C", 2) };
    const cours = await Cours.create({ code_cours: "CVC-ALG", nom_cours: "Algèbre", niveau: "4ème année", volume_horaire: 30, type_cours: "CM", semestre: "S7", id_filiere: filiere.id_filiere });
    ref = { promo, td, salles, cours };
});

afterAll(closeDatabase);

const epreuve = (extra = {}) => ({
    titre: "Examen d'algèbre",
    id_cours: ref.cours.id_cours,
    date: "2027-05-10",
    heure_debut: "09:00",
    heure_fin: "11:00",
    groupes: [ref.promo.id_groupe],
    salles: [{ id_salle: ref.salles.a.id_salle, effectif: 2 }, { id_salle: ref.salles.b.id_salle, effectif: 1 }],
    ...extra,
});

describe("EDT-06 : places à la publication", () => {
    let examen;

    test("la publication place les étudiants réels, par nom, salle après salle, sans doublon ni compte inactif", async () => {
        examen = (await clients.admin.send("post", "/api/examens", epreuve())).body.examen;
        await clients.admin.send("put", `/api/examens/${examen.id_session}/surveillants`, {
            surveillances: [{ id_salle: ref.salles.a.id_salle, id_user: surveillants[0].id_user }, { id_salle: ref.salles.b.id_salle, id_user: surveillants[1].id_user }],
        });
        expect((await clients.admin.send("patch", `/api/examens/${examen.id_session}/publier`)).status).toBe(200);
        const { a, b } = ref.salles;
        expect(await placesDe(examen.id_session)).toEqual({
            [etudiants.aubert.id_user]: `${a.id_salle}:1`,
            [etudiants.bernard.id_user]: `${a.id_salle}:2`,
            [etudiants.colin.id_user]: `${b.id_salle}:1`,
        });
        const [notification] = await notificationsDe(etudiants.colin);
        expect(notification).toMatchObject({ titre: "Examen planifié", lien: "/mes-examens" });
        expect(notification.message).toBe("« Examen d'algèbre » le 2027-05-10 de 09:00 à 11:00 : salle N-CVC-B, place 1, convocation à 09:00.");
        expect(await notificationsDe(etudiants.inactif)).toEqual([]);
    });

    test("l'étudiant lit sa salle, sa place et son heure, et rien des autres", async () => {
        const response = await clients.colin.get("/api/examens/mes-examens");
        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].convocation).toEqual({ salle: "N-CVC-B", place: 1, heure_convocation: "09:00", nom: "Colin", prenom: "Inès", numero: expect.any(String) });
        const texte = JSON.stringify(response.body);
        for (const autre of ["Aubert", "Bernard"]) expect(texte).not.toContain(autre);
    });

    test("le délai de convocation de l'école avance l'heure ; sans délai, l'heure de début (questions 4 et 15)", async () => {
        const version = await poserReglages([{ cle: "EXA.EPREUVE.DELAI_CONVOCATION", valeur: 15 }]);
        expect((await clients.colin.get("/api/examens/mes-examens")).body[0].convocation.heure_convocation).toBe("08:45");
        expect((await clients.admin.get(`/api/examens/${examen.id_session}/convocations`)).body.examen.heure_convocation).toBe("08:45");
        expect((await clients.admin.get(`/api/examens/${examen.id_session}/emargement`)).body.examen.heure_convocation).toBe("08:45");
        await retirerReglages(version);
        expect((await clients.colin.get("/api/examens/mes-examens")).body[0].convocation.heure_convocation).toBe("09:00");
    });

    test("une nouvelle publication garde les places ; l'étudiant ajouté prend la première place libre", async () => {
        await Appartenir.create({ id_user_etudiant: etudiants.dumas.id_user, id_groupe: ref.td.id_groupe });
        const avant = await placesDe(examen.id_session);
        expect((await clients.admin.send("patch", `/api/examens/${examen.id_session}/publier`)).status).toBe(200);
        expect(await placesDe(examen.id_session)).toEqual({ ...avant, [etudiants.dumas.id_user]: `${ref.salles.b.id_salle}:2` });
        expect((await notificationsDe(etudiants.colin)).at(-1).titre).toBe("Convocation modifiée");
        expect((await notificationsDe(etudiants.dumas)).map((n) => n.titre)).toEqual(["Examen planifié"]);
    });

    test("sans assez de places d'examen, la publication est refusée et rien ne change", async () => {
        await Appartenir.create({ id_user_etudiant: etudiants.etienne.id_user, id_groupe: ref.td.id_groupe });
        await Appartenir.create({ id_user_etudiant: etudiants.fabre.id_user, id_groupe: ref.promo.id_groupe });
        const avant = await placesDe(examen.id_session);
        const response = await clients.admin.send("patch", `/api/examens/${examen.id_session}/publier`);
        expect(response.status).toBe(409);
        expect(response.body.code).toBe("PLACES_INSUFFISANTES");
        expect(response.body.message).toContain("2 places d'examen manquent");
        expect(await placesDe(examen.id_session)).toEqual(avant);
        expect(await notificationsDe(etudiants.fabre)).toEqual([]);
        await Appartenir.destroy({ where: { id_user_etudiant: [etudiants.etienne.id_user, etudiants.fabre.id_user] } });
    });

    test("listes d'émargement : par salle, rangées par place, avec les surveillants ; une salle seule avec ?salle=", async () => {
        const toutes = await clients.admin.get(`/api/examens/${examen.id_session}/emargement`);
        expect(toutes.status).toBe(200);
        expect(toutes.body.examen).toMatchObject({ titre: "Examen d'algèbre", date: "2027-05-10", heure_debut: "09:00", heure_fin: "11:00", heure_convocation: "09:00" });
        expect(toutes.body.salles.map((s) => [s.salle, s.etudiants.map((e) => `${e.place} ${e.nom}`)])).toEqual([
            ["N-CVC-A", ["1 Aubert", "2 Bernard"]],
            ["N-CVC-B", ["1 Colin", "2 Dumas"]],
        ]);
        expect(toutes.body.salles[0].surveillants).toEqual([{ nom: surveillants[0].nom, prenom: surveillants[0].prenom }]);
        const uneSalle = await clients.admin.get(`/api/examens/${examen.id_session}/emargement?salle=${ref.salles.b.id_salle}`);
        expect(uneSalle.body.salles.map((s) => s.salle)).toEqual(["N-CVC-B"]);
        expect((await clients.admin.get(`/api/examens/${examen.id_session}/emargement?salle=${ref.salles.c.id_salle}`)).status).toBe(404);
    });

    test("la liste « à afficher » n'est proposée qu'au supérieur (question 9, chef, 7 déc.)", async () => {
        for (const [profil, proposee] of [["universite", true], ["college", false]]) {
            const version = await poserReglages([{ cle: "ETA.ID.PROFIL", valeur: profil }]);
            expect((await clients.admin.get(`/api/examens/${examen.id_session}/emargement`)).body.variante_affichage).toBe(proposee);
            await retirerReglages(version);
        }
    });

    test("toutes les convocations, rangées par nom, pour l'administration seule", async () => {
        const response = await clients.admin.get(`/api/examens/${examen.id_session}/convocations`);
        expect(response.status).toBe(200);
        expect(response.body.convocations.map((c) => `${c.nom} ${c.salle} ${c.place}`)).toEqual(["Aubert N-CVC-A 1", "Bernard N-CVC-A 2", "Colin N-CVC-B 1", "Dumas N-CVC-B 2"]);
        expect(response.body.dernier_placement).toEqual(expect.any(String));
    });

    test("ni un étudiant ni un enseignant ne lisent les listes ou les convocations de l'épreuve", async () => {
        for (const client of [clients.colin, clients.enseignant]) {
            expect((await client.get(`/api/examens/${examen.id_session}/emargement`)).status).toBe(403);
            expect((await client.get(`/api/examens/${examen.id_session}/convocations`)).status).toBe(403);
        }
    });

    test("une épreuve annulée disparaît de « Mes examens » ; ses places restent pour l'historique", async () => {
        expect((await clients.admin.send("delete", `/api/examens/${examen.id_session}`)).status).toBe(200);
        expect((await clients.colin.get("/api/examens/mes-examens")).body).toEqual([]);
        expect(Object.keys(await placesDe(examen.id_session))).toHaveLength(4);
    });
});

describe("EDT-06 : un contrôle n'a pas de place", () => {
    test("publié, il prévient ses groupes avec la liste des salles, comme avant, sans poser de place", async () => {
        const controle = (await clients.admin.send("post", "/api/examens", epreuve({ titre: "Contrôle d'algèbre", nature: "controle", date: "2027-05-11", salles: [{ id_salle: ref.salles.c.id_salle, effectif: 2 }] }))).body.examen;
        expect((await clients.admin.send("patch", `/api/examens/${controle.id_session}/publier`)).status).toBe(200);
        expect(await placesDe(controle.id_session)).toEqual({});
        expect((await notificationsDe(etudiants.aubert)).at(-1).message).toBe("« Contrôle d'algèbre » le 2027-05-11 de 09:00 à 11:00 (N-CVC-C).");
        const [vu] = (await clients.aubert.get("/api/examens/mes-examens")).body.filter((e) => e.id_session === controle.id_session);
        expect(vu.convocation).toBeNull();
    });
});
