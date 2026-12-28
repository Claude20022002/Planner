// Rôle : vérifier, sans base, qu'une séance remplacée quitte les deux lectures du téléphone, et qu'une vraie annulation et l'agenda ne bougent pas.
import { jest } from "@jest/globals";
import {
    Affectation, AnneeUniversitaire, Appartenir, Cours, Creneau, EnseignementEnseignant, EnseignementGroupe, EnvoiEdt, Evenement, Groupe, HistoriqueAffectation, Salle, SessionExamenGroupe, Users,
} from "../../models/index.js";
import { evenementsDuCompte } from "../../services/calendrier/ics.js";
import { edtEnseignantMobile } from "../../services/planning/edtEnseignant.js";
import { seancesDeLEtudiant } from "../../services/planning/monEmploiDuTemps.js";
import { retirerRemplacees } from "../../services/planning/seancesRemplacees.js";

const jour = "2027-03-09";
const prof = { id_user: 11, role: "enseignant" };
const etudiant = { id_user: 41, role: "etudiant" };
const groupe = { id_groupe: 21, id_filiere: 31, nom_groupe: "TD 1" };
const cours = { id_cours: 51, id_filiere: 31, code_cours: "RES", nom_cours: "Réseaux" };

const seance = (id, champs = {}) => Affectation.build({
    id_affectation: id, date_seance: jour, id_cours: cours.id_cours, id_groupe: groupe.id_groupe, id_user_enseignant: prof.id_user,
    id_creneau: 61, id_salle: null, id_enseignement: 71, statut: "annule", is_generated: true,
    creneau: { id_creneau: 61, heure_debut: "09:00:00", heure_fin: "10:45:00" }, cours, groupe, ...champs,
}, { isNewRecord: false, include: [{ model: Creneau, as: "creneau" }, { model: Cours, as: "cours" }, { model: Groupe, as: "groupe" }] });
const trace = (id_affectation, statut) => ({ id_affectation, statut });
const ids = (seances) => seances.map((s) => s.id_affectation);

beforeEach(() => jest.spyOn(HistoriqueAffectation, "findAll").mockResolvedValue([]));
afterEach(() => jest.restoreAllMocks());

describe("la règle", () => {
    test("une séance générée, annulée en masse (sans historique), est retirée ; la nouvelle reste", async () => {
        expect(ids(await retirerRemplacees([seance(1), seance(2, { statut: "planifie" })]))).toEqual([2]);
    });

    test("une vraie annulation reste, même après une modification qui la laisse annulée", async () => {
        HistoriqueAffectation.findAll.mockResolvedValue([trace(1, "planifie"), trace(1, "annule")]);
        expect(ids(await retirerRemplacees([seance(1)]))).toEqual([1]);
    });

    test("annulée, rétablie à la main, puis remplacée en masse : retirée", async () => {
        HistoriqueAffectation.findAll.mockResolvedValue([trace(1, "annule"), trace(1, "planifie")]);
        expect(await retirerRemplacees([seance(1)])).toEqual([]);
    });

    test("une séance saisie à la main reste, même sans historique", async () => {
        expect(ids(await retirerRemplacees([seance(1, { is_generated: false })]))).toEqual([1]);
        expect(HistoriqueAffectation.findAll).not.toHaveBeenCalled();
    });

    test("vraie annulation, puis le même enseignement replacé au même horaire : une seule carte", async () => {
        HistoriqueAffectation.findAll.mockResolvedValue([trace(1, "annule")]);
        expect(ids(await retirerRemplacees([seance(1), seance(2, { statut: "planifie" })]))).toEqual([2]);
    });

    test.each([
        ["une autre heure", { statut: "planifie", creneau: { id_creneau: 62, heure_debut: "14:00:00", heure_fin: "15:45:00" } }],
        ["un autre jour", { statut: "planifie", date_seance: "2027-03-10" }],
        ["un autre enseignement", { statut: "planifie", id_enseignement: 72 }],
        ["une séance elle aussi sans date", { statut: "a_reprogrammer" }],
    ])("elle reste à côté de %s", async (_, autre) => {
        HistoriqueAffectation.findAll.mockResolvedValue([trace(1, "annule")]);
        expect(ids(await retirerRemplacees([seance(1), seance(2, autre)]))).toEqual([1, 2]);
    });

    test("deux séances sans enseignement au même horaire ne se confondent pas", async () => {
        const sans = { id_enseignement: null, is_generated: false };
        expect(ids(await retirerRemplacees([seance(1, sans), seance(2, { ...sans, statut: "planifie" })]))).toEqual([1, 2]);
    });

    test("une seule lecture de l'historique, des seules séances annulées et générées, en deux colonnes", async () => {
        await retirerRemplacees([seance(1), seance(2), seance(3, { statut: "planifie" }), seance(4, { is_generated: false }), seance(5, { statut: "a_reprogrammer" })]);
        expect(HistoriqueAffectation.findAll).toHaveBeenCalledTimes(1);
        const [{ where, attributes, raw }] = HistoriqueAffectation.findAll.mock.calls[0];
        expect(where).toEqual({ id_affectation: [1, 2] });
        expect(attributes).toEqual(["id_affectation", [expect.anything(), "statut"]]);
        expect(raw).toBe(true);
    });

    // fn() double le « $ » d'un texte : MySQL refusait '$$.statut' et /moi répondait 500
    test("le SQL envoyé lit le statut par un chemin JSON que MySQL accepte", async () => {
        HistoriqueAffectation.findAll.mockRestore();
        const requete = jest.spyOn(HistoriqueAffectation.sequelize, "query").mockResolvedValue([trace(1, "annule")]);
        expect(ids(await retirerRemplacees([seance(1)]))).toEqual([1]);
        expect(requete).toHaveBeenCalledTimes(1);
        const [sql] = requete.mock.calls[0];
        expect(sql).toContain("'$.statut'");
        expect(sql).not.toContain("$$");
    });

    test("aucune séance à trancher : aucune requête de plus", async () => {
        await retirerRemplacees([seance(1, { statut: "planifie" }), seance(2, { statut: "reporte" })]);
        expect(HistoriqueAffectation.findAll).not.toHaveBeenCalled();
    });
});

describe("les lectures", () => {
    // 1 : remplacée ; 2 : la nouvelle ; 3 : annulée par l'administration
    const lues = () => [seance(1), seance(2, { statut: "planifie", id_creneau: 62, creneau: { id_creneau: 62, heure_debut: "14:00:00", heure_fin: "15:45:00" } }), seance(3, { date_seance: "2027-03-10" })];
    const ligne = (s) => ({ id: s.id_affectation, date: s.date_seance, debut: s.creneau.heure_debut.slice(0, 5), fin: s.creneau.heure_fin.slice(0, 5), id_creneau: s.id_creneau, id_salle: null, id_user_enseignant: prof.id_user, statut: s.statut });
    let publiees;

    beforeEach(() => {
        publiees = lues().map(ligne);
        HistoriqueAffectation.findAll.mockResolvedValue([trace(3, "annule")]);
        jest.spyOn(Affectation, "findAll").mockImplementation(async () => lues());
        jest.spyOn(EnvoiEdt, "findAll").mockImplementation(async () => [{ id_groupe: groupe.id_groupe, mois: "2027-03", envoye_le: new Date(jour), seances: publiees }]);
        jest.spyOn(Appartenir, "findAll").mockResolvedValue([{ groupe }]);
        jest.spyOn(Groupe, "findAll").mockResolvedValue([groupe]);
        for (const modele of [AnneeUniversitaire, Creneau, EnseignementEnseignant, EnseignementGroupe, Evenement, Salle, SessionExamenGroupe, Users]) jest.spyOn(modele, "findAll").mockResolvedValue([]);
    });
    const lireEtudiant = async (options) => ids((await seancesDeLEtudiant(etudiant.id_user, { du: "2027-03-08", au: "2027-03-14", aujourdhui: jour, ...options })).seances);

    test("étudiant, avec l'option de la route : ni doublon, ni perte de la vraie annulation", async () => {
        expect(await lireEtudiant({ sansRemplacees: true })).toEqual([2, 3]);
    });

    test("étudiant : onze lectures sans l'option, une seule de plus avec elle", async () => {
        const modeles = [Affectation, AnneeUniversitaire, Appartenir, Creneau, EnseignementEnseignant, EnseignementGroupe, EnvoiEdt, Evenement, Groupe, HistoriqueAffectation, Salle, SessionExamenGroupe, Users];
        const lectures = () => modeles.reduce((total, m) => total + m.findAll.mock.calls.length, 0);
        await lireEtudiant();
        const sans = lectures();
        await lireEtudiant({ sansRemplacees: true });
        expect([sans, lectures() - sans]).toEqual([11, 12]);
    });

    test("étudiant, régénération pas encore publiée : l'ancienne séance reste, active, telle que publiée", async () => {
        publiees = [{ ...publiees[0], statut: "planifie" }];
        expect(await lireEtudiant({ sansRemplacees: true })).toEqual([1]);
    });

    test("l'option est éteinte par défaut, et l'agenda de l'étudiant ne change pas", async () => {
        expect(await lireEtudiant()).toEqual([1, 2, 3]);
        const agenda = await evenementsDuCompte(etudiant, new Date(`${jour}T12:00:00Z`));
        expect(agenda.map((e) => [e.uid, Boolean(e.annule)])).toEqual([["seance-1", true], ["seance-2", false], ["seance-3", true]]);
        expect(HistoriqueAffectation.findAll).not.toHaveBeenCalled();
    });

    // Sans eux, l'application ne retrouvait pas la classe : ni devoirs, ni supports, ni avis de retard (essai du 27 déc.)
    test("étudiant et enseignant : chaque séance donne l'identifiant de son cours et de son groupe", async () => {
        const periode = { du: "2027-03-08", au: "2027-03-14", aujourdhui: jour };
        for (const { seances } of [await seancesDeLEtudiant(etudiant.id_user, periode), await edtEnseignantMobile(prof, periode)]) {
            expect(seances.length).toBeGreaterThan(0);
            for (const s of seances) expect([s.cours.id_cours, s.groupe.id_groupe]).toEqual([cours.id_cours, groupe.id_groupe]);
        }
    });

    test("enseignant : même règle, sans option", async () => {
        const { seances } = await edtEnseignantMobile(prof, { du: "2027-03-08", au: "2027-03-14", aujourdhui: jour });
        expect(ids(seances)).toEqual([2, 3]);
        expect(HistoriqueAffectation.findAll).toHaveBeenCalledTimes(1);
    });
});
