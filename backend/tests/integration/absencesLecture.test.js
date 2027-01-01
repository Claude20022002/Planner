import { jest } from "@jest/globals";
import { AppelSeance, Appartenir, EnseignementGroupe, Groupe, JustificatifAbsence, Presence } from "../../models/index.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { anonymous, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { deposerFichier, monterDecor } from "./helpers/justificatifsFixture.js";

/**
 * Lecture de ses absences par l'étudiant (MOB-31, plan § 7) : ouverte même si le dépôt de justificatifs
 * est éteint, à lui seul, pour lui seul, sans rien dire d'un justificatif tant que le dépôt est éteint.
 */

jest.setTimeout(120000);

const URL = "/api/presences/absences";
let d;
let etu;

const ids = (res) => res.body.data.map((a) => a.id_affectation);
const ouvrirDepot = (oui) => { if (oui) process.env.JUSTIFICATIFS_ACTIFS = "true"; else delete process.env.JUSTIFICATIFS_ACTIFS; };
const fermerAppel = (id) => AppelSeance.update({ ferme_le: new Date() }, { where: { id_affectation: id } });

beforeAll(async () => {
    d = await monterDecor();
    etu = await loginAs(d.etu);
});
beforeEach(() => {
    resetRateLimiters();
    ouvrirDepot(false);
});
afterAll(async () => {
    d.retirer();
    await closeDatabase();
});

test("dépôt éteint : ses absences, sans échéance, motif ni numéro de justificatif", async () => {
    const res = await etu.get(URL);
    expect(res.status).toBe(200);
    expect(res.headers["cache-control"]).toBe("private, no-store");
    expect(res.body.depot_ouvert).toBe(false);
    // Ni la séance où il est présent, ni l'annulée, ni celle sans appel, ni la future
    expect(ids(res)).toEqual(["a1", "a2", "a3", "a4", "a5", "a6", "ancienne"].map((n) => d.s[n].id_affectation));
    for (const ligne of res.body.data) {
        expect(Object.keys(ligne).sort()).toEqual(["cours", "date", "etat", "heure_debut", "heure_fin", "id_affectation", "type_seance"]);
        expect(ligne.etat).toBeNull();
    }
    expect(res.body.data[0]).toMatchObject({ date: d.joursAvant(2), type_seance: "CM", heure_debut: expect.stringMatching(/^\d{2}:\d{2}$/) });
});

test("dépôt ouvert, puis éteint : l'état complet, puis seulement « justifiée »", async () => {
    ouvrirDepot(true);
    const depose = await deposerFichier(etu, `${d.s.a1.id_affectation},${d.s.a2.id_affectation}`);
    expect(depose.status).toBe(201);
    const scolarite = await loginAs(d.scolarite);
    const decision = await scolarite.send("post", `/api/justificatifs/${depose.body.id}/decision`, { seances_acceptees: [d.s.a1.id_affectation], motif: "Pièce incomplète" });
    expect(decision.status).toBe(200);
    expect(await JustificatifAbsence.count()).toBe(1);

    const ouvert = await etu.get(URL);
    expect(ouvert.body.depot_ouvert).toBe(true);
    expect(ouvert.body.data[0]).toMatchObject({ etat: "justifiee", id_justificatif: depose.body.id });
    expect(ouvert.body.data[1]).toMatchObject({ etat: "refusee", motif_refus: "Pièce incomplète" });

    ouvrirDepot(false);
    const eteint = await etu.get(URL);
    expect(eteint.body.data.slice(0, 2).map((a) => a.etat)).toEqual(["justifiee", null]);
    expect(JSON.stringify(eteint.body)).not.toMatch(/motif|Pièce|id_justificatif|peut_deposer|refusee/);
    expect((await etu.get("/api/justificatifs/absences")).status).toBe(404);
});

test("l'absence naît à la fermeture de l'appel et disparaît si le prof le corrige ; un retard n'en est pas une", async () => {
    const id = d.s.sansAppel.id_affectation;
    await AppelSeance.create({ id_affectation: id, secret: "secret-essai-lecture", ouvert_le: new Date(), id_user_ouverture: d.prof.id_user });
    expect(ids(await etu.get(URL))).not.toContain(id);
    await fermerAppel(id);
    expect(ids(await etu.get(URL))).toContain(id);
    const presence = await Presence.create({ id_affectation: id, id_user: d.etu.id_user, source: "manuel", marque_le: new Date(), statut: "retard" });
    expect(ids(await etu.get(URL))).not.toContain(id);
    await presence.update({ statut: "present" });
    expect(ids(await etu.get(URL))).not.toContain(id);
});

test("chacun ne lit que les siennes : présent pour l'un, absent pour l'autre", async () => {
    const autre = await loginAs(d.autre);
    expect(ids(await autre.get(URL))).toContain(d.s.presente.id_affectation);
    expect(ids(await etu.get(URL))).not.toContain(d.s.presente.id_affectation);
    // Désigner un autre étudiant est refusé, pas ignoré
    for (const champ of ["etudiant", "id_user"]) expect((await etu.get(`${URL}?${champ}=${d.autre.id_user}`)).status).toBe(400);
});

test("sous-groupe et cours commun : attendu par son groupe parent ou par l'enseignement partagé", async () => {
    const { groupe, filiere } = d.fixture;
    const base = { niveau: groupe.niveau, effectif: 12, annee_scolaire: groupe.annee_scolaire, id_filiere: filiere.id_filiere };
    const tp = await Groupe.create({ ...base, nom_groupe: "MOB31-TP", type_groupe: "tp", id_groupe_parent: groupe.id_groupe });
    const voisin = await Groupe.create({ ...base, nom_groupe: "MOB31-VOISIN" });
    const [enTp, enVoisin] = [await createUser("etudiant"), await createUser("etudiant")];
    await Appartenir.create({ id_user_etudiant: enTp.id_user, id_groupe: tp.id_groupe });
    await Appartenir.create({ id_user_etudiant: enVoisin.id_user, id_groupe: voisin.id_groupe });
    const [clientTp, clientVoisin] = [await loginAs(enTp), await loginAs(enVoisin)];

    expect(ids(await clientTp.get(URL))).toContain(d.s.a1.id_affectation);
    expect(ids(await clientVoisin.get(URL))).toEqual([]);
    await EnseignementGroupe.create({ id_enseignement: d.s.a1.id_enseignement, id_groupe: voisin.id_groupe });
    expect(ids(await clientVoisin.get(URL))).toContain(d.s.a1.id_affectation);
});

test("les autres rôles reçoivent 403, sans compte 401", async () => {
    for (const compte of [d.prof, d.scolarite, d.admin]) {
        const res = await (await loginAs(compte)).get(URL);
        expect(res.status).toBe(403);
        expect(res.body.data).toBeUndefined();
    }
    expect((await anonymous().get(URL)).status).toBe(401);
});

test("la période : deux dates vraies, dans l'ordre, 366 jours au plus", async () => {
    const jour = d.joursAvant(3);
    expect(ids(await etu.get(`${URL}?du=${jour}&au=${jour}`))).toEqual([d.s.a2.id_affectation]);
    expect((await etu.get(`${URL}?du=2028-02-29&au=2028-02-29`)).status).toBe(200);
    for (const suite of ["du=hier", "du=2026-13-40", "du[a]=1", "du=2026-02-30", `du[]=${jour}`, `du=${jour}&du=${jour}`, `du=${jour}&au=${d.joursAvant(9)}`, `du=${d.joursAvant(400)}&au=${jour}`]) {
        expect({ suite, statut: (await etu.get(`${URL}?${suite}`)).status }).toEqual({ suite, statut: 400 });
    }
});
