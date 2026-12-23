/** EDT-01 : après une génération, la structure des groupes, enseignements et composantes planifiés ne change plus. */
import { creerRecetteSolveur } from "./helpers/recetteSolveur.js";
import { placementGeneration } from "./helpers/placementGeneration.js";
import { resetDatabase, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Affectation, AnneeUniversitaire, Campus, Cours, CoursComposante, Creneau, Enseignement, EnseignementEnseignant, Filiere, Groupe, Periode, Salle } from "../../models/index.js";
import { attendreGeneration } from "../../services/generation/timefold/generation.js";
import { prendreVerrouPlanning } from "../../services/planning/structurePlanifiee.js";

let admin;
let ref;
const recette = creerRecetteSolveur(placementGeneration);

const REFUS = { status: 409, code: "STRUCTURE_DEJA_PLANIFIEE" };
const refus = (reponse) => ({ status: reponse.status, code: reponse.body.code });

beforeAll(async () => {
    await resetDatabase();
    await recette.demarrer();
    const prof = await createUser("enseignant");
    admin = await loginAs(await createUser("admin"));

    const nord = await Campus.findOne({ where: { code: "N" } });
    const filiere = await Filiere.create({ code_filiere: "STR", nom_filiere: "Structure" });
    const autreFiliere = await Filiere.create({ code_filiere: "LIB", nom_filiere: "Sans génération" });
    const groupe = (nom, type, extra = {}) =>
        Groupe.create({ nom_groupe: nom, niveau: "4ème année", annee: 4, effectif: 30, annee_scolaire: "2026-2027", type_groupe: type, id_filiere: filiere.id_filiere, ...extra });
    const promo = await groupe("4A STR", "promotion");
    // Mutualisé avec la promotion : la séance générée porte la promotion, jamais ce groupe-ci
    const promoMutualisee = await groupe("4A STR bis", "promotion");
    const td = await groupe("STR-TD1", "td", { id_groupe_parent: promo.id_groupe, effectif: 15 });
    const libre = await groupe("STR-LIBRE", "promotion");
    const autre = await groupe("LIB-4A", "promotion", { id_filiere: autreFiliere.id_filiere });
    await Salle.create({ nom_salle: "N-STR1", type_salle: "Salle de cours", capacite: 80, id_campus: nord.id_campus });
    await Creneau.create({ jour_semaine: "lundi", heure_debut: "09:00", heure_fin: "10:30", duree_minutes: 90, rang: 1 });
    await Creneau.create({ jour_semaine: "mardi", heure_debut: "09:00", heure_fin: "10:30", duree_minutes: 90, rang: 1 });

    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S2", date_debut: "2027-03-01", date_fin: "2027-05-22", nb_semaines: 12 });
    const cours = await Cours.create({ code_cours: "STR-ALG", nom_cours: "Algèbre", niveau: "4ème année", volume_horaire: 12, type_cours: "CM", semestre: "S8", id_filiere: filiere.id_filiere });
    const cm = await CoursComposante.create({ id_cours: cours.id_cours, type: "CM", volume_heures: 12, niveau_groupe: "promotion", creneaux_par_seance: 1 });
    const ensCm = await Enseignement.create({ id_composante: cm.id_composante, id_periode: periode.id_periode, heures_prevues: 12 });
    await ensCm.setGroupes([promo.id_groupe, promoMutualisee.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: ensCm.id_enseignement, id_user: prof.id_user, role: "principal", statut_service: "accepte" });
    const ensLibre = await Enseignement.create({ id_composante: cm.id_composante, id_periode: null, heures_prevues: 12 });
    await ensLibre.setGroupes([libre.id_groupe]);

    const lancement = await admin.send("post", "/api/generation-automatique/generer", { id_periode: periode.id_periode, id_filieres: [filiere.id_filiere], duree_secondes: 10 });
    expect(lancement.status).toBe(202);
    await attendreGeneration(lancement.body.session.id_generation_session);
    ref = { promo, promoMutualisee, td, libre, autre, cours, cm, ensCm, ensLibre };
});
afterAll(async () => {
    await recette.fermer();
    await closeDatabase();
});
beforeEach(resetRateLimiters);

describe("Après une génération", () => {
    test("la génération a écrit des séances pour la promotion", async () => {
        expect(await Affectation.count({ where: { is_generated: true, id_groupe: ref.promo.id_groupe } })).toBeGreaterThan(0);
    });

    test("changer l'effectif du groupe est refusé, avec la règle et quoi faire, et rien ne change", async () => {
        const reponse = await admin.send("put", `/api/groupes/${ref.promo.id_groupe}`, { effectif: 45 });
        expect(refus(reponse)).toEqual(REFUS);
        expect(reponse.body.message).toMatch(/déjà été générées.*période à venir.*Affectations/);
        expect((await Groupe.findByPk(ref.promo.id_groupe)).effectif).toBe(30);
    });

    test("un groupe mutualisé, que la séance ne nomme pas, est figé lui aussi", async () => {
        expect(refus(await admin.send("put", `/api/groupes/${ref.promoMutualisee.id_groupe}`, { effectif: 50 }))).toEqual(REFUS);
    });

    test("sous une promotion planifiée : ni nouveau sous-groupe, ni groupe rattaché, ni TD déplacé", async () => {
        expect(refus(await admin.send("put", `/api/groupes/${ref.libre.id_groupe}`, { type_groupe: "td", id_groupe_parent: ref.promo.id_groupe }))).toEqual(REFUS);
        expect(refus(await admin.send("put", `/api/groupes/${ref.td.id_groupe}`, { id_groupe_parent: ref.promoMutualisee.id_groupe }))).toEqual(REFUS);
        expect((await Groupe.findByPk(ref.td.id_groupe)).id_groupe_parent).toBe(ref.promo.id_groupe);
        const enfant = await admin.send("post", "/api/groupes", { nom_groupe: "STR-TD2", niveau: "4ème année", annee: 4, effectif: 15, annee_scolaire: "2026-2027", type_groupe: "td", id_groupe_parent: ref.promo.id_groupe, id_filiere: ref.promo.id_filiere });
        expect(refus(enfant)).toEqual(REFUS);
        expect(await Groupe.count({ where: { nom_groupe: "STR-TD2" } })).toBe(0);
    });

    test("le nom seul reste modifiable, et un groupe sans séance générée reste libre", async () => {
        // Le TD n'a pas de séance générée : son effectif ne change rien à celles de sa promotion
        expect((await admin.send("put", `/api/groupes/${ref.td.id_groupe}`, { effectif: 18 })).status).toBe(200);
        expect((await admin.send("put", `/api/groupes/${ref.promo.id_groupe}`, { nom_groupe: "4A STR (renommée)" })).status).toBe(200);
        expect((await admin.send("put", `/api/groupes/${ref.libre.id_groupe}`, { effectif: 25 })).status).toBe(200);
        expect((await admin.send("put", `/api/groupes/${ref.autre.id_groupe}`, { effectif: 25 })).status).toBe(200);
    });

    test("le volume d'un enseignement planifié est figé, son libellé non ; un renvoi des mêmes groupes passe", async () => {
        const url = `/api/enseignements/${ref.ensCm.id_enseignement}`;
        expect(refus(await admin.send("put", url, { heures_prevues: 18 }))).toEqual(REFUS);
        expect(refus(await admin.send("put", url, { groupes: [ref.promo.id_groupe] }))).toEqual(REFUS);
        expect((await admin.send("put", url, { libelle: "Algèbre commune" })).status).toBe(200);
        expect((await admin.send("put", url, { groupes: [ref.promoMutualisee.id_groupe, ref.promo.id_groupe] })).status).toBe(200);
        expect((await Enseignement.findByPk(ref.ensCm.id_enseignement)).heures_prevues).toBe(12);
    });

    test("ni fusion ni découpage, sans écriture partielle", async () => {
        const fusion = await admin.send("post", "/api/enseignements/fusionner", { ids: [ref.ensCm.id_enseignement, ref.ensLibre.id_enseignement] });
        expect(refus(fusion)).toEqual(REFUS);
        expect(await Enseignement.findByPk(ref.ensLibre.id_enseignement)).not.toBeNull();
        expect(refus(await admin.send("post", `/api/enseignements/${ref.ensCm.id_enseignement}/scinder`))).toEqual(REFUS);
        expect((await ref.ensCm.getGroupes()).length).toBe(2);
    });

    test("la composante et son module sont figés, sauf la mention", async () => {
        expect(refus(await admin.send("put", `/api/composantes/${ref.cm.id_composante}`, { volume_heures: 20 }))).toEqual(REFUS);
        expect((await admin.send("put", `/api/composantes/${ref.cm.id_composante}`, { mention: "Tronc commun" })).status).toBe(200);
        expect(refus(await admin.send("delete", `/api/cours/${ref.cours.id_cours}`))).toEqual(REFUS);
        expect(await Cours.findByPk(ref.cours.id_cours)).not.toBeNull();
    });

    test("pendant une mise à jour du planning, l'écriture reçoit l'invitation à réessayer", async () => {
        const liberer = await prendreVerrouPlanning();
        try {
            const reponse = await admin.send("put", `/api/groupes/${ref.autre.id_groupe}`, { effectif: 26 });
            expect(refus(reponse)).toEqual({ status: 409, code: "PLANNING_EN_COURS" });
            expect(reponse.body.message).toMatch(/réessayez/);
        } finally {
            await liberer();
        }
        expect((await admin.send("put", `/api/groupes/${ref.autre.id_groupe}`, { effectif: 26 })).status).toBe(200);
    });
});
