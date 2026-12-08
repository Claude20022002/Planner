/** Activation de la marge, plafond non forçable, réservation, examen et report (MOT-14, étape 5). */
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Affectation, DemandeReport, Enseignant, Groupe } from "../../models/index.js";
import { lireMargeSalle } from "../../services/planning/capaciteSalle.js";
import { enregistrerSeance } from "../../services/planning/seances.js";
import { validerAffectation } from "../../services/planning/affectationRules.js";
import { appliquerVersion, creerVersion } from "../../services/moteur/valeurs/versions.js";
import { aujourdhui } from "../../services/moteur/valeurs/lecture.js";
import { CLE_ACTIVE, CLE_PCT, CLE_PLACES } from "../../services/moteur/valeurs/controleMarge.js";

// Dates relatives au jour du test : une date d'effet passée est refusée (DATE_EFFET_PASSEE), et le
// lundi écrit en dur (2026-12-07) a fait échouer la suite dès le lendemain. LUNDI est le prochain
// lundi strictement après aujourd'hui (fuseau de l'école), sauf celui de la séance du jeu d'essai
// (2027-01-04, helpers/testApp.js), qui serait un conflit ; PLUS_TARD vient douze semaines après.
const decaler = (date, jours) => new Date(Date.parse(`${date}T00:00:00Z`) + jours * 86400000).toISOString().slice(0, 10);
const jourSemaine = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
const PROCHAIN_LUNDI = decaler(aujourdhui(), ((8 - jourSemaine(aujourdhui())) % 7) || 7);
const LUNDI = PROCHAIN_LUNDI === "2027-01-04" ? decaler(PROCHAIN_LUNDI, 7) : PROCHAIN_LUNDI;
const PLUS_TARD = decaler(LUNDI, 85);
const PCT = { "Salle de cours": 10, "Salle TD": 10, Amphithéâtre: 10 };
const PLACES = { "Salle de cours": 5, "Salle TD": 5, Amphithéâtre: null };

let admin;
let prof;
let client;
let ref;

const auteur = () => ({ auteur: "etablissement", id_auteur: admin.id_user });

const appliquer = async (lignes, { confirmation = false, date_effet = LUNDI } = {}) => {
    const version = await creerVersion({ lignes, date_effet, confirmation, ...auteur() });
    await appliquerVersion(version.id_version, { ...auteur(), confirmation });
};

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    prof = await createUser("enseignant");
    await Enseignant.update({ statut: "permanent" }, { where: { id_user: prof.id_user } });
    client = await loginAs(admin);
    ref = await createPlanningFixture({ admin, enseignant: prof });
    await ref.creneau.update({ jour_semaine: "lundi" });
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

const seanceDe = (extra = {}) => ({
    date_seance: LUNDI,
    id_creneau: ref.creneau.id_creneau,
    id_salle: ref.salle.id_salle,
    id_groupe: ref.groupe.id_groupe,
    id_user_enseignant: prof.id_user,
    id_cours: ref.cours.id_cours,
    statut: "planifie",
    ...extra,
});

test("une valeur absente ou qui n'est pas vrai ne rend pas la marge active", async () => {
    expect(await lireMargeSalle({ date: LUNDI })).toEqual({ active: false });
    // null s'applique d'un coup : le brouillon puis l'application relit une valeur vide comme une ligne qui ne change rien
    await creerVersion({
        lignes: [{ cle: CLE_ACTIVE, valeur: null }, { cle: CLE_PCT, valeur: { "Salle de cours": 10 } }],
        date_effet: LUNDI,
        appliquer: true,
        base: 0,
        ...auteur(),
    });
    expect(await lireMargeSalle({ date: LUNDI })).toEqual({ active: false });
});

test("activer sans la case est refusé ; avec la case, la marge vaut à la date d'effet et pas avant", async () => {
    const lignes = [{ cle: CLE_ACTIVE, valeur: true }, { cle: CLE_PCT, valeur: PCT }, { cle: CLE_PLACES, valeur: PLACES }];
    await expect(creerVersion({ lignes, date_effet: PLUS_TARD, ...auteur() })).rejects.toMatchObject({ code: "REGLAGES_REFUSES" });
    await appliquer(lignes, { confirmation: true, date_effet: PLUS_TARD });
    expect(await lireMargeSalle({ date: LUNDI })).toEqual({ active: false });
    const lu = await lireMargeSalle({ date: PLUS_TARD });
    expect(lu.active).toBe(true);
    expect(lu.margePct["Salle de cours"]).toBe(10);
    expect(lu.margePct["Labo informatique"]).toBeUndefined();
    expect(lu.margePlaces.Amphithéâtre).toBeNull();
});

test("désactiver laisse le barème en historique, mais il n'est plus lu", async () => {
    await appliquer([{ cle: CLE_ACTIVE, valeur: false }], { date_effet: PLUS_TARD });
    expect(await lireMargeSalle({ date: PLUS_TARD })).toEqual({ active: false });
});

test("au-delà du plafond, la séance est refusée même forcée ; entre la marge et le plafond, l'administrateur force", async () => {
    await ref.salle.update({ capacite: 40, capacite_max: 20, marge_places: null });
    await Groupe.update({ effectif: 25 }, { where: { id_groupe: ref.groupe.id_groupe } });
    const bloque = await validerAffectation(seanceDe());
    expect(bloque.violations.find((v) => v.code === "capacite")).toMatchObject({ forceable: false });
    await expect(enregistrerSeance({ donnees: seanceDe(), user: admin, forcer: true, justification: "Le groupe est au complet" })).rejects.toMatchObject({ status: 409 });

    await appliquer(
        [{ cle: CLE_ACTIVE, valeur: true }, { cle: CLE_PCT, valeur: PCT }, { cle: CLE_PLACES, valeur: PLACES }],
        { confirmation: true, date_effet: LUNDI }
    );
    await ref.salle.update({ capacite: 30, capacite_max: 40 });
    await Groupe.update({ effectif: 35 }, { where: { id_groupe: ref.groupe.id_groupe } });
    const dansLaMarge = await validerAffectation(seanceDe());
    const capacite = dansLaMarge.violations.find((v) => v.code === "capacite");
    expect(capacite.bloquant).toBe(true);
    expect(capacite.forceable).toBeUndefined();
    const forcee = await enregistrerSeance({ donnees: seanceDe(), user: admin, forcer: true, justification: "Séance exceptionnelle" });
    expect(forcee.force).toBe(true);
});

test("une réservation au-delà du plafond est refusée même forcée", async () => {
    await ref.salle.update({ capacite: 40, capacite_max: 10 });
    await Groupe.update({ effectif: 15 }, { where: { id_groupe: ref.groupe.id_groupe } });
    const reponse = await client.send("post", "/api/reservations", {
        type: "reunion",
        titre: "Réunion",
        id_salle: ref.salle.id_salle,
        date: "2027-06-01",
        heure_debut: "09:00",
        heure_fin: "10:00",
        participants: [{ id_groupe: ref.groupe.id_groupe, role: "participant" }],
        forcer: true,
        justification: "On serre les places",
    });
    expect(reponse.status).toBe(409);
    expect(reponse.body.violations.find((v) => v.code === "capacite")).toMatchObject({ forceable: false });
});

test("un examen au-delà du plafond est refusé même forcé", async () => {
    await ref.salle.update({ capacite: 100, capacite_examen: 80, capacite_max: 10 });
    await Groupe.update({ effectif: 30 }, { where: { id_groupe: ref.groupe.id_groupe } });
    const reponse = await client.send("post", "/api/examens", {
        titre: "Épreuve",
        id_cours: ref.cours.id_cours,
        date: "2027-06-08",
        heure_debut: "09:00",
        heure_fin: "11:00",
        groupes: [ref.groupe.id_groupe],
        salles: [{ id_salle: ref.salle.id_salle }],
        forcer: true,
        justification: "On serre les places",
    });
    expect(reponse.status).toBe(409);
    expect(reponse.body.violations.find((v) => v.forceable === false)?.code).toBe("capacite");
});

test("un report forcé au-delà du plafond est refusé et la séance ne bouge pas", async () => {
    await ref.salle.update({ capacite: 40, capacite_max: null, marge_places: null });
    await Groupe.update({ effectif: 25 }, { where: { id_groupe: ref.groupe.id_groupe } });
    const seance = await Affectation.findByPk(ref.affectation.id_affectation);
    const lieu = { date_seance: seance.date_seance, id_creneau: seance.id_creneau, id_salle: seance.id_salle };
    const enseignant = await loginAs(prof);
    const creee = await enseignant.send("post", "/api/demandes-report", {
        id_affectation: seance.id_affectation,
        motif: "Colloque",
        nouvelle_date: "2027-01-11",
    });
    expect(creee.status).toBe(201);

    await ref.salle.update({ capacite_max: 10 });
    const reponse = await client.send("patch", `/api/demandes-report/${creee.body.id_demande}/traiter`, {
        action: "approuver",
        date: "2027-01-11",
        id_creneau: ref.creneau.id_creneau,
        id_salle: ref.salle.id_salle,
        forcer: true,
        justification: "On serre les places",
    });
    expect(reponse.status).toBe(409);
    expect(reponse.body.violations.find((v) => v.code === "capacite")).toMatchObject({ forceable: false });
    expect(await Affectation.findByPk(seance.id_affectation)).toMatchObject(lieu);
    expect((await DemandeReport.findByPk(creee.body.id_demande)).statut_demande).toBe("en_attente");
});
