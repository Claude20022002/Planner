/**
 * IAG-02, étape 2 (avenant, § 8) : le tour de l'assistant sur le client simulé, base simulée. Aperçu sans
 * appel ni quota ; envoi seulement si l'empreinte est celle de l'aperçu ; aucune transaction et aucune
 * lecture pendant l'appel ; usage et journal après la réponse ; propositions en mémoire ; rien d'autre écrit.
 */
import { jest } from "@jest/globals";
import { ANNUAIRE, NOMS_DE_PERSONNES } from "./annuaire-fictif.js";
import { JEUDI, SEANCE, jeuFictif } from "./jeu-fictif.js";

const usage = { count: jest.fn(async () => 0), create: jest.fn(async () => ({})) };
const journal = { create: jest.fn(async () => ({})) };
const choisies = jest.fn(async (ids) => ids.map((id) => ({ id_affectation: id, date_seance: SEANCE.date_seance, garde: null })));
const lireJeu = jest.fn(async () => jeuFictif());
const modeles = await import("../../models/index.js");
const regles = await import("../../services/planning/affectationRules.js");
jest.unstable_mockModule("../../models/index.js", () => ({ ...modeles, UsageIaQuiz: usage, JournalSecurite: journal }));
jest.unstable_mockModule("../../services/planning/affectationRules.js", () => ({ ...regles, aujourdhui: () => "2035-01-08" }));
jest.unstable_mockModule("../../services/annees/annees.js", () => ({ anneeCourante: async () => ({ date_debut: "2034-09-01", date_fin: "2035-07-31" }) }));
jest.unstable_mockModule("../../services/assistantPlanification/annuaire.js", () => ({ lireAnnuaire: async () => ANNUAIRE }));
jest.unstable_mockModule("../../services/assistantPlanification/contexteSeances.js", () => ({ MAX_SEANCES: 5, lireSeancesChoisies: choisies }));
// Étape 3 : le tour lit le jeu par le cache
jest.unstable_mockModule("../../services/assistantPlanification/cache.js", () => ({ jeuParLeCache: async (date) => ({ jeu: await lireJeu(date), compteur: {} }) }));
const { default: sequelize } = await import("../../config/db.js");
const { definirClientIa } = await import("../../services/ia/client.js");
const { apercu, message, empreinteDe, quotaParJour } = await import("../../services/assistantPlanification/tour.js");
const { exigerAssistantActif } = await import("../../controllers/assistantPlanificationController.js");

const USER = { id_user: 7 };
const SEMAINE = { lundi: "2035-01-08", dimanche: "2035-01-14" };
const CORPS = { demande: "Mets-la jeudi après-midi", seances: [4217], semaine: SEMAINE };
const envois = [];
let reponse;
const repondre = (intentions) => { reponse = { intentions }; };

beforeEach(() => {
    envois.length = 0;
    for (const f of [usage.count, usage.create, journal.create, choisies, lireJeu]) f.mockClear();
    usage.count.mockImplementation(async () => 0);
    process.env.IA_CLE = "cle-fictive";
    process.env.IA_MODELE = "modele-fictif";
    process.env.IA_URL = "http://fournisseur.invalid";
    repondre([{ type: "deplacer_seance", seance: "SEA-1", date: JEUDI, periode: "apres_midi" }]);
    definirClientIa(async (e) => {
        envois.push(e);
        return { texte: JSON.stringify(reponse), tronque: false, jetons: { entree: 120, sortie: 30 } };
    });
});
afterAll(() => {
    definirClientIa(null);
    for (const v of ["IA_CLE", "IA_MODELE", "IA_URL", "ASSISTANT_PLANIFICATION_ACTIF"]) delete process.env[v];
});

const envoyer = async (corps = CORPS) => message({ ...corps, empreinte: (await apercu(corps, USER)).empreinte }, USER);

describe("l'aperçu", () => {
    test("rend le texte exact et son empreinte, sans appeler le fournisseur ni compter le quota", async () => {
        const a = await apercu(CORPS, USER);
        expect(a.apercu).toContain("SEA-1 (séance)");
        expect(a.apercu).toContain("Semaine affichée : du 2035-01-08 au 2035-01-14.");
        expect(a.empreinte).toMatch(/^[0-9a-f]{64}$/);
        expect(a.reperes).toEqual({ "SEA-1": { type: "seance", id: 4217 } });
        expect(envois).toHaveLength(0);
        expect(usage.count).not.toHaveBeenCalled();
        expect(usage.create).not.toHaveBeenCalled();
    });

    test("une demande qui cite un étudiant est bloquée et journalisée sans son texte", async () => {
        await expect(apercu({ ...CORPS, demande: "Yanis Belkacemi veut changer" }, USER)).rejects.toMatchObject({ status: 422, code: "envoi_bloque" });
        expect(journal.create.mock.calls[0][0]).toMatchObject({ evenement: "assistant_envoi_bloque", id_user: 7 });
        expect(JSON.stringify(journal.create.mock.calls[0][0])).not.toMatch(/Belkacemi|Yanis/);
    });

    test("une séance gardée garde son repère et dit sa garde", async () => {
        choisies.mockImplementationOnce(async () => [{ id_affectation: 4217, date_seance: SEANCE.date_seance, garde: "appel_commence" }]);
        expect((await apercu(CORPS, USER)).gardes).toEqual([{ seance: "SEA-1", garde: "appel_commence" }]);
    });
});

describe("l'envoi", () => {
    test("une empreinte qui n'est pas celle de l'aperçu : 409, rien ne part, aucun usage", async () => {
        await expect(message({ ...CORPS, empreinte: "0".repeat(64) }, USER)).rejects.toMatchObject({ status: 409, code: "apercu_change" });
        expect(envois).toHaveLength(0);
        expect(usage.create).not.toHaveBeenCalled();
    });

    test("la bonne empreinte : un envoi, identique à l'aperçu à l'octet", async () => {
        const a = await apercu(CORPS, USER);
        await message({ ...CORPS, empreinte: a.empreinte }, USER);
        expect(envois).toHaveLength(1);
        expect(envois[0].utilisateur).toBe(a.apercu);
        expect(empreinteDe(envois[0])).toBe(a.empreinte);
    });

    test("aucun nom, aucun identifiant de séance ne part ; l'enseignant part en repère", async () => {
        await envoyer({ ...CORPS, demande: "Mme Valmont préfère le jeudi : mets-la jeudi après-midi" });
        const parti = `${envois[0].systeme}\n${envois[0].utilisateur}`;
        expect(parti).toContain("ENS-1");
        expect(parti).not.toMatch(/4217|\b101\b|\b301\b|\b501\b/);
        for (const nom of NOMS_DE_PERSONNES) expect(parti).not.toMatch(new RegExp(`\\b${nom}\\b`, "i"));
    });

    test("étape 3 : le jeu servi par le cache ne change rien à ce qui part chez le fournisseur", async () => {
        lireJeu.mockImplementationOnce(async () => ({ ...jeuFictif(), marque: "MARQUE-DU-CACHE-987654" }));
        await envoyer();
        await envoyer();
        expect(lireJeu).toHaveBeenCalledTimes(2);
        expect(envois).toHaveLength(2);
        expect(envois[1]).toEqual(envois[0]);
        expect(JSON.stringify(envois)).not.toContain("987654");
    });

    test("un fournisseur qui attend 5 s : aucune transaction, et aucune lecture pendant l'attente", async () => {
        const transaction = jest.spyOn(sequelize, "transaction");
        const { empreinte } = await apercu(CORPS, USER);
        const lecturesAvant = { seances: choisies.mock.calls.length, jeux: lireJeu.mock.calls.length };
        jest.useFakeTimers();
        let enAttente = false;
        definirClientIa(() => new Promise((ok) => {
            enAttente = true;
            setTimeout(() => ok({ texte: JSON.stringify(reponse), tronque: false, jetons: { entree: 1, sortie: 1 } }), 5000);
        }));
        const tour = message({ ...CORPS, empreinte }, USER);
        while (!enAttente) await Promise.resolve();
        const ecritures = usage.create.mock.calls.length + journal.create.mock.calls.length;
        const pendant = { seances: choisies.mock.calls.length, jeux: lireJeu.mock.calls.length, ecritures };
        await jest.advanceTimersByTimeAsync(5000);
        await tour;
        jest.useRealTimers();
        expect(pendant).toEqual({ seances: lecturesAvant.seances + 1, jeux: lecturesAvant.jeux, ecritures: 0 });
        expect(transaction).not.toHaveBeenCalled();
        transaction.mockRestore();
    });
});

describe("les propositions", () => {
    test("deplacer_seance : les propositions du jeu, au format du lot ; seuls l'usage et le journal s'écrivent", async () => {
        const r = await envoyer();
        expect(r.propositions.map((p) => p.apres)).toEqual([{ date_seance: JEUDI, id_creneau: 3 }, { date_seance: JEUDI, id_creneau: 4, id_salle: 102 }]);
        expect(r.ecartees).toEqual([{ pour: "deplacer_seance:SEA-1", raisons: [{ code: "conflit_groupe", nombre: 1 }] }]);
        expect(r.reperes).toEqual({ "SEA-1": { type: "seance", id: 4217 } });
        expect(usage.create).toHaveBeenCalledTimes(1);
        expect(usage.create.mock.calls[0][0]).toMatchObject({ id_user: 7, nature: "assistant", statut: "pret", jetons_entree: 120, jetons_sortie: 30 });
        expect(journal.create).toHaveBeenCalledTimes(1);
        expect(journal.create.mock.calls[0][0]).toMatchObject({ evenement: "assistant_envoi_ia", id_user: 7 });
    });

    test("changer_salle et changer_enseignant ; sans enseignant ou avec un homonyme : une question", async () => {
        repondre([{ type: "changer_salle", seance: "SEA-1" }]);
        expect((await envoyer()).propositions.map((p) => p.apres)).toEqual([{ id_salle: 102 }, { id_salle: 103 }]);
        repondre([{ type: "changer_enseignant", seance: "SEA-1", enseignant: "ENS-1" }]);
        const r = await envoyer({ ...CORPS, demande: "Donne-la à M. Ouazzane" });
        expect(r.propositions[0]).toMatchObject({ type: "changer_enseignant", apres: { id_user_enseignant: 12 } });
        repondre([{ type: "changer_enseignant", seance: "SEA-1" }]);
        expect((await envoyer()).questions).toEqual([{ pour: "changer_enseignant:SEA-1", code: "enseignant_absent" }]);
        repondre([{ type: "changer_enseignant", seance: "SEA-1", enseignant: "ENS-1" }]);
        expect((await envoyer({ ...CORPS, demande: "Donne-la à M. Lambrecht" })).questions[0].code).toBe("enseignant_ambigu");
    });

    test("date hors de l'année : une question ; séance gardée : sa raison, sans lire de jeu", async () => {
        repondre([{ type: "deplacer_seance", seance: "SEA-1", date: "2035-09-02" }]);
        expect((await envoyer()).questions).toEqual([{ pour: "deplacer_seance:SEA-1", code: "date_hors_annee" }]);
        choisies.mockImplementation(async () => [{ id_affectation: 4217, date_seance: SEANCE.date_seance, garde: "report_en_cours" }]);
        lireJeu.mockClear();
        repondre([{ type: "deplacer_seance", seance: "SEA-1", date: JEUDI }]);
        expect((await envoyer()).ecartees).toEqual([{ pour: "deplacer_seance:SEA-1", raisons: [{ code: "report_en_cours", nombre: 1 }] }]);
        expect(lireJeu).not.toHaveBeenCalled();
        choisies.mockImplementation(async (ids) => ids.map((id) => ({ id_affectation: id, date_seance: SEANCE.date_seance, garde: null })));
    });

    test("une intention d'une autre étape n'est pas traitée, et le dit", async () => {
        repondre([{ type: "effectif_groupe", groupe: "GRP-1", effectif: 32 }]);
        const r = await envoyer({ ...CORPS, demande: "L2 Info TD1 passe à 32" });
        expect(r.non_pris_en_charge).toEqual([{ type: "effectif_groupe" }]);
        expect(r.propositions).toEqual([]);
    });
});

describe("quota, fournisseur, interrupteur", () => {
    test(`au ${quotaParJour()}ᵉ message des dernières 24 heures : 429, rien ne part`, async () => {
        const { empreinte } = await apercu(CORPS, USER);
        usage.count.mockImplementation(async () => quotaParJour());
        await expect(message({ ...CORPS, empreinte }, USER)).rejects.toMatchObject({ status: 429, code: "quota_atteint" });
        expect(envois).toHaveLength(0);
    });

    test("sans fournisseur configuré : 503, rien ne part", async () => {
        const { empreinte } = await apercu(CORPS, USER);
        delete process.env.IA_CLE;
        await expect(message({ ...CORPS, empreinte }, USER)).rejects.toMatchObject({ status: 503 });
        expect(envois).toHaveLength(0);
    });

    test("une erreur du fournisseur laisse un usage en erreur, et rien d'autre", async () => {
        definirClientIa(async () => { throw Object.assign(new Error("injoignable"), { status: 502 }); });
        await expect(envoyer()).rejects.toThrow("injoignable");
        expect(usage.create.mock.calls[0][0]).toMatchObject({ nature: "assistant", statut: "erreur" });
        expect(journal.create).not.toHaveBeenCalled();
    });

    test("report sans aucune option le jour demandé : dates proches, la fenêtre lit au plus cinq semaines, chacune une fois (étape 4)", async () => {
        const DIMANCHE = "2035-01-21"; // aucun créneau le dimanche ; la fenêtre du 14 janvier au 11 février couvre 5 semaines
        choisies.mockImplementation(async (ids) => ids.map((id) => ({ id_affectation: id, date_seance: SEANCE.date_seance, garde: null,
            demande: { id: 9, statut: "en_attente", nouvelle_date: DIMANCHE } })));
        repondre([{ type: "reporter_seance", seance: "SEA-1" }]);
        try {
            const { reports: [report] } = await envoyer();
            expect(report).toMatchObject({ demande: 9, date_demandee: DIMANCHE, options: [] });
            expect(report.dates_proches.length).toBeGreaterThan(0);
            expect(report.dates_proches.length).toBeLessThanOrEqual(4);
            for (const o of report.dates_proches) expect(o.place.date > "2035-01-08" && o.place.date !== DIMANCHE).toBe(true);
            const semaines = lireJeu.mock.calls.map(([lundi]) => lundi);
            expect([...new Set(semaines)].sort()).toEqual(["2035-01-08", "2035-01-15", "2035-01-22", "2035-01-29", "2035-02-05"]);
            expect(semaines).toHaveLength(5);
        } finally {
            choisies.mockImplementation(async (ids) => ids.map((id) => ({ id_affectation: id, date_seance: SEANCE.date_seance, garde: null })));
        }
    });

    test.each([[undefined, 403], ["non", 403], ["oui", null]])("ASSISTANT_PLANIFICATION_ACTIF=%s", (valeur, statut) => {
        if (valeur === undefined) delete process.env.ASSISTANT_PLANIFICATION_ACTIF;
        else process.env.ASSISTANT_PLANIFICATION_ACTIF = valeur;
        const res = { status: jest.fn(() => res), json: jest.fn(() => res) };
        const next = jest.fn();
        exigerAssistantActif({}, res, next);
        if (statut) expect(res.status).toHaveBeenCalledWith(statut);
        if (statut) expect(res.json.mock.calls[0][0].code).toBe("ASSISTANT_NON_ACTIVE");
        expect(next).toHaveBeenCalledTimes(statut ? 0 : 1);
    });
});
