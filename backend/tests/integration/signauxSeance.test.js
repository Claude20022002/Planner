/** Recette MySQL et HTTP de « Je suis perdu » (COU-20) : droits, heure du cours, anonymat, expiration, entrées refusées. */
import { jest } from "@jest/globals";
import { Affectation, Appartenir, Creneau, EnseignementEnseignant, SignalSeance, Users } from "../../models/index.js";
import { lireSignaux, purgerSignaux, retirerPerdu, signalerPerdu } from "../../services/cours/signaux.js";
import { aujourdhui } from "../../services/planning/affectationRules.js";
import { aLHeureDeLEcole } from "./helpers/heureLocale.js";
import { fabriquerClasseQuestions } from "./helpers/questionsClasse.js";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
const JOUR = "2027-03-15";
const a = (heure) => aLHeureDeLEcole(JOUR, heure);
let d, seance, camarades;

const creerSeance = (champs = {}) => Affectation.create({
    statut: "planifie", date_seance: JOUR, id_cours: d.cours.id_cours, id_groupe: d.td.id_groupe, id_creneau: d.creneau.id_creneau,
    id_user_admin: d.admin.id_user, id_user_enseignant: d.prof.id_user, ...champs,
});
const signaler = (qui, quand = "10:00") => signalerPerdu(qui, d.cours.id_cours, d.td.id_groupe, a(quand));
const lire = (qui, quand = "10:00", groupe = d.td) => lireSignaux(qui, d.cours.id_cours, groupe.id_groupe, a(quand));
const refus = (promesse, status) => expect(promesse).rejects.toMatchObject({ status });

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    d = await fabriquerClasseQuestions("Alpha");
    d.creneau = await Creneau.create({ jour_semaine: "lundi", heure_debut: "09:00:00", heure_fin: "10:45:00", duree_minutes: 105 });
    d.journee = await Creneau.create({ jour_semaine: "lundi", heure_debut: "00:00:00", heure_fin: "23:59:00", duree_minutes: 1439 });
    camarades = [];
    for (const nom of ["Un", "Deux"]) {
        const e = await createUser("etudiant", { nom });
        await Appartenir.create({ id_user_etudiant: e.id_user, id_groupe: d.td.id_groupe });
        camarades.push(e);
    }
});
beforeEach(async () => {
    await Affectation.destroy({ where: {} });
    seance = await creerSeance();
});
afterAll(closeDatabase);

test("avant, pendant et après le cours", async () => {
    for (const heure of ["08:59", "10:45", "12:00"]) {
        expect(await lire(d.pair, heure)).toEqual({ en_cours: false });
        expect(await lire(d.prof, heure)).toEqual({ en_cours: false });
        await refus(signaler(d.pair, heure), 409);
    }
    expect(await SignalSeance.count()).toBe(0);
    expect(await lire(d.pair, "09:00")).toEqual({ en_cours: true, reste_s: 105 * 60, signale_s: null });
});

test("une séance annulée ne compte pas, une séance déjà marquée réalisée oui", async () => {
    await seance.update({ statut: "annule" });
    expect(await lire(d.pair)).toEqual({ en_cours: false });
    await seance.update({ statut: "realise" });
    expect((await lire(d.pair)).en_cours).toBe(true);
});

test("une séance reportée compte à son nouveau créneau, une séance à reprogrammer non", async () => {
    await seance.update({ statut: "reporte" });
    expect((await lire(d.pair)).en_cours).toBe(true);
    await seance.update({ statut: "a_reprogrammer" });
    expect(await lire(d.pair)).toEqual({ en_cours: false });
});

test("inscrit dans deux groupes du module, l'étudiant signale dans la séance de la classe ouverte", async () => {
    const lien = await Appartenir.create({ id_user_etudiant: d.pair.id_user, id_groupe: d.frere.id_groupe });
    try {
        const autre = await creerSeance({ id_groupe: d.frere.id_groupe });
        await signalerPerdu(d.pair, d.cours.id_cours, d.frere.id_groupe, a("10:00"));
        expect((await SignalSeance.findAll()).map((s) => s.id_affectation)).toEqual([autre.id_affectation]);
        // Une seule des deux a lieu : la page de l'autre groupe la montre quand même
        await seance.destroy();
        expect((await lire(d.pair)).signale_s).toBe(300);
    } finally {
        await lien.destroy();
    }
});

test("le prof lit « moins de 3 » de zéro à deux signaux, puis le nombre", async () => {
    const vue = { en_cours: true, reste_s: 45 * 60, effectif: 4, seuil: 3 };
    expect(await lire(d.prof)).toEqual({ ...vue, perdus: null });
    await signaler(d.pair);
    expect(await lire(d.prof)).toEqual({ ...vue, perdus: null });
    await signaler(camarades[0]);
    expect(await lire(d.prof)).toEqual({ ...vue, perdus: null });
    // L'étudiant d'un sous-groupe suit la séance de son TD
    await signaler(d.eleve);
    expect(await lire(d.prof)).toEqual({ ...vue, perdus: 3 });
    // Toute la classe est perdue : « 4 sur 4 » désignerait chacun, le nombre ne bouge plus
    await signaler(camarades[1]);
    expect(await lire(d.prof)).toEqual({ ...vue, perdus: 3 });
});

test("deux appuis comptent pour un et repartent pour cinq minutes, retirer éteint", async () => {
    for (const e of [d.pair, ...camarades]) await signaler(e);
    expect((await signaler(d.pair, "10:03")).signale_s).toBe(300);
    expect(await SignalSeance.count()).toBe(3);
    // À 10 h 05, les deux signaux de 10 h 00 sont éteints
    expect((await lire(d.prof, "10:04")).perdus).toBe(3);
    expect((await lire(d.prof, "10:05")).perdus).toBeNull();
    expect((await lire(d.pair, "10:05")).signale_s).toBe(180);
    expect((await retirerPerdu(d.pair, d.cours.id_cours, d.td.id_groupe, a("10:05"))).signale_s).toBeNull();
    // Retirer sans avoir signalé ne casse rien
    await retirerPerdu(d.pair, d.cours.id_cours, d.td.id_groupe, a("10:05"));
});

test("un signal ne dépasse jamais la fin du cours, et la purge ne laisse rien", async () => {
    expect((await signaler(d.pair, "10:43")).signale_s).toBe(120);
    expect(await purgerSignaux(a("10:44"))).toBe(0);
    expect(await purgerSignaux(a("10:45"))).toBe(1);
    expect(await SignalSeance.count()).toBe(0);
});

test("la table ne dit ni qui ni quand", async () => {
    await signaler(d.pair);
    const [ligne] = await SignalSeance.findAll({ raw: true });
    expect(Object.keys(ligne).sort()).toEqual(["expire_le", "id_affectation", "jeton"]);
    expect(ligne.jeton).toMatch(/^[\w-]{43}$/);
    const autre = await creerSeance({ date_seance: "2027-03-16" });
    await signalerPerdu(d.pair, d.cours.id_cours, d.td.id_groupe, aLHeureDeLEcole("2027-03-16", "10:00"));
    const suivante = await SignalSeance.findOne({ where: { id_affectation: autre.id_affectation } });
    // La même personne n'a pas la même empreinte d'une séance à l'autre
    expect(suivante.jeton).not.toBe(ligne.jeton);
});

test("chacun son droit : étudiant du groupe, prof et co-enseignant de la séance, personne d'autre", async () => {
    // Un autre TD de la même promotion voit la classe de la promotion, mais n'a pas cours
    expect(await lire(d.autreEleve, "10:00", d.promotion)).toEqual({ en_cours: false });
    await refus(signalerPerdu(d.autreEleve, d.cours.id_cours, d.promotion.id_groupe, a("10:00")), 409);
    await refus(signaler(d.autreEleve), 404);
    await refus(signaler(d.prof), 403);
    await refus(signaler(d.admin), 403);
    await refus(lire(d.admin), 403);
    // Même module, mais il n'enseigne pas cette séance
    expect(await lire(d.binome)).toEqual({ en_cours: false });
    expect(await lire(d.responsable)).toEqual({ en_cours: false });
    await refus(lire(d.horsFiliere), 404);
    // Le prof lit la séance depuis la page de la promotion, pas depuis celle d'un autre TD
    expect((await lire(d.prof, "10:00", d.promotion)).en_cours).toBe(true);
    expect(await lire(d.prof, "10:00", d.frere)).toEqual({ en_cours: false });

    await EnseignementEnseignant.update({ role: "co_enseignant" }, { where: { id_user: d.binome.id_user } });
    await seance.update({ id_enseignement: d.enseignement.id_enseignement });
    expect((await lire(d.binome)).en_cours).toBe(true);
});

test("cours commun à toute la promotion : chaque TD peut signaler", async () => {
    await seance.update({ id_enseignement: d.enseignement.id_enseignement });
    const vue = await signalerPerdu(d.autreEleve, d.cours.id_cours, d.promotion.id_groupe, a("10:00"));
    expect(vue.signale_s).toBe(300);
});

describe("par le réseau", () => {
    let url, eleve, prof;
    beforeAll(async () => {
        [eleve, prof] = await Promise.all([loginAs(d.pair), loginAs(d.prof)]);
        url = `/api/classes/${d.cours.id_cours}/${d.td.id_groupe}/perdu`;
    });
    // Le cours dure toute la journée de l'école : l'heure du test ne change rien
    beforeEach(() => creerSeance({ id_creneau: d.journee.id_creneau, date_seance: aujourdhui() }));

    test("signaler, lire, retirer ; la réponse du prof ne porte aucun nom ni jeton", async () => {
        const envoi = await eleve.send("put", url);
        expect(envoi.status).toBe(200);
        expect(envoi.headers["cache-control"]).toBe("no-store");
        expect(envoi.body.signale_s).toBeGreaterThan(0);
        expect(envoi.body.signale_s).toBeLessThanOrEqual(300);
        const lu = await prof.get(url);
        expect(Object.keys(lu.body).sort()).toEqual(["effectif", "en_cours", "perdus", "reste_s", "seuil"]);
        expect((await eleve.send("delete", url)).body.signale_s).toBeNull();
    });

    test("sans compte, champ en trop, adresse mal formée : refusés, rien d'écrit", async () => {
        expect((await anonymous().get(url)).status).toBe(401);
        // L'une après l'autre : supertest ferme son serveur dès la première réponse, une demande simultanée serait coupée
        const demandes = [
            () => eleve.send("put", url, { id_user: d.eleve.id_user }), () => eleve.send("put", url, [1]), () => eleve.send("delete", url, { tous: true }),
            () => eleve.send("put", `${url}?id_user=1`), () => prof.get(`${url}?noms=1`),
            () => eleve.send("put", `/api/classes/${d.cours.id_cours}/0/perdu`), () => eleve.send("put", `/api/classes/1e3/${d.td.id_groupe}/perdu`),
        ];
        for (const demander of demandes) expect((await demander()).status).toBe(400);
        expect((await eleve.send("put", `/api/classes/${d.cours.id_cours}/2147483647/perdu`)).status).toBe(404);
        expect(await SignalSeance.count()).toBe(0);
    });
});

test("la séance supprimée emporte ses signaux", async () => {
    await signaler(d.pair);
    await seance.destroy();
    expect(await SignalSeance.count()).toBe(0);
    expect(await Users.count({ where: { id_user: d.pair.id_user } })).toBe(1);
});
