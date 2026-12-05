/** Contrat HTTP MOB-08 pour le pointage QR et le service de co-enseignement. */
import { randomBytes, randomUUID } from "node:crypto";
import { jest } from "@jest/globals";
import { AppelSeance, ChoixAppel, CoursComposante, Enseignement, EnseignementEnseignant, Presence } from "../../models/index.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { jourDe } from "../../services/presences/repereHorsLigne.js";
import { anonymous, closeDatabase, createPlanningFixture, createUser, loginAs, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180_000);

const appareil = randomUUID();
const anciennesCles = process.env.APPEL_HORS_LIGNE_CLES;
let admin;
let professeur;
let client;

beforeAll(async () => {
    process.env.APPEL_HORS_LIGNE_CLES = `essai:${randomBytes(32).toString("hex")}`;
    await resetDatabase();
    admin = await createUser("admin");
    professeur = await createUser("enseignant");
    client = await loginAs(professeur);
});
beforeEach(resetRateLimiters);
afterAll(async () => {
    if (anciennesCles === undefined) delete process.env.APPEL_HORS_LIGNE_CLES;
    else process.env.APPEL_HORS_LIGNE_CLES = anciennesCles;
    await closeDatabase();
});

const creerSeance = async () => {
    const etudiant = await createUser("etudiant");
    const { affectation, cours } = await createPlanningFixture({ admin, enseignant: professeur, etudiant });
    await affectation.update({ date_seance: jourDe(Date.now()), statut: "confirme" });
    return { affectation, cours, etudiant, url: `/api/presences/seances/${affectation.id_affectation}` };
};

const lotDe = (preparation, etudiant, statut) => {
    const fin = { declare: preparation.repere_le, ecoule: 0 };
    return { appareil, repere: preparation.repere, lot: randomUUID(), fin, choix: [{ id: etudiant.id_user, statut, ...fin }] };
};

test("un pointage QR après préparation fait refuser le lot entier et garde la présence QR", async () => {
    const { affectation, etudiant, url } = await creerSeance();
    expect((await client.send("post", `${url}/ouvrir`)).status).toBe(200);
    const preparation = await client.send("post", `${url}/hors-ligne/preparer`, { appareil });
    expect(preparation.status).toBe(200);
    expect(preparation.body.attendus).toMatchObject([{ id_user: etudiant.id_user, statut: null }]);
    const lot = lotDe(preparation.body, etudiant, "absent");

    const connexion = await anonymous().post("/api/auth/login").set("X-Client", "mobile").send({ email: etudiant.email, password: PASSWORD });
    expect(connexion.status).toBe(200);
    const qr = await client.get(`${url}/code`);
    expect(qr.status).toBe(200);
    const pointage = await anonymous().post("/api/presences/scanner")
        .set("X-Client", "mobile")
        .set("Authorization", `Bearer ${connexion.body.access_token}`)
        .set("X-Appareil", randomUUID())
        .send({ code: qr.body.code });
    expect(pointage.status).toBe(200);
    expect(pointage.body.deja).toBe(false);

    const refus = await client.send("post", `${url}/hors-ligne/envoyer`, lot);
    expect(refus.status).toBe(409);
    expect(refus.body.code).toBe("APPEL_MODIFIE");
    const id = affectation.id_affectation;
    const presences = await Presence.findAll({ where: { id_affectation: id }, raw: true });
    expect(presences).toMatchObject([{ id_user: etudiant.id_user, statut: "present", source: "qr" }]);
    expect((await AppelSeance.findByPk(id)).ferme_le).toBeNull();
    expect(await ChoixAppel.count({ where: { lot: lot.lot } })).toBe(0);
});

test("un co-enseignant habilité prépare et envoie le lot, un service refusé bloque les deux actions", async () => {
    const { affectation, cours, etudiant, url } = await creerSeance();
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "TD", volume_heures: 10, niveau_groupe: "td" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 10 });
    const id_enseignement = enseignement.id_enseignement;
    await affectation.update({ id_enseignement });
    const coenseignant = await createUser("enseignant");
    const service = await EnseignementEnseignant.create({
        id_enseignement, id_user: coenseignant.id_user, role: "co_enseignant", statut_service: "accepte",
    });
    const connexion = await loginAs(coenseignant);
    const preparer = () => connexion.send("post", `${url}/hors-ligne/preparer`, { appareil });
    const preparation = await preparer();
    expect(preparation.status).toBe(200);
    const lot = lotDe(preparation.body, etudiant, "retard");

    await service.update({ statut_service: "refuse" });
    const preparationRefusee = await preparer();
    expect(preparationRefusee.status).toBe(403);
    expect(preparationRefusee.body.code).toBe("DROIT_RETIRE");
    expect(preparationRefusee.body).not.toHaveProperty("cle");
    const envoiRefuse = await connexion.send("post", `${url}/hors-ligne/envoyer`, lot);
    expect(envoiRefuse.status).toBe(403);
    expect(envoiRefuse.body.code).toBe("DROIT_RETIRE");
    const id = affectation.id_affectation;
    expect(await AppelSeance.findByPk(id)).toBeNull();
    expect(await Presence.count({ where: { id_affectation: id } })).toBe(0);

    await service.update({ statut_service: "accepte" });
    const recu = await connexion.send("post", `${url}/hors-ligne/envoyer`, lot);
    expect(recu.status).toBe(200);
    expect(recu.body.provenance).toBe("hors_ligne");
    expect((await AppelSeance.findByPk(id)).get()).toMatchObject({ id_user_ouverture: coenseignant.id_user, provenance: "hors_ligne" });
    expect((await Presence.findOne({ where: { id_affectation: id, id_user: etudiant.id_user } })).get())
        .toMatchObject({ statut: "retard", source: "manuel", modifie_par: coenseignant.id_user });
});
