/** Vérifie, sur la base, qu'une régénération ou un retour de version ne laisse plus de séance en double sur le téléphone. */
import { resetDatabase, closeDatabase, createUser, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Affectation, AnneeUniversitaire, Appartenir, Campus, Cours, CoursComposante, Creneau, Enseignement, EnseignementEnseignant, EnvoiEdt, Filiere, Groupe, Periode, Salle } from "../../models/index.js";
import { lignesDuMois } from "../../services/calendrier/envoiEdt.js";
import { evenementsDuCompte } from "../../services/calendrier/ics.js";
import { SnapshotService } from "../../services/generation/SnapshotService.js";
import { deployerSemaineType } from "../../services/generation/timefold/deploiement.js";
import { annulerJournee } from "../../services/planning/imprevus.js";

const MOIS = "2027-03";
const LUNDIS = ["2027-03-01", "2027-03-08", "2027-03-15", "2027-03-22"];
let admin;
let prof;
let etudiant;
let clients;
let ref;
let versionUne;

/** Une version du planning : une séance chaque lundi, sur ce créneau */
const deployer = async (creneau) => {
    const { creees, snapshot } = await deployerSemaineType({
        periode: ref.periode, user: admin, libelle: "Version de test",
        placements: [{ id: "l1", salleId: ref.salle.id_salle, creneauId: creneau.id_creneau }],
        index: { l1: { id_enseignement: ref.enseignement.id_enseignement, id_cours: ref.cours.id_cours, id_groupe: ref.groupe.id_groupe, id_user_enseignant: prof.id_user, module: "Réseaux", type: "CM", heures_prevues: 7, longueur: 1, semaine_debut: 1, semaine_fin: 4 } },
    });
    expect(creees).toBe(4);
    return snapshot.id_snapshot;
};
/** Publie (ou republie) le mois, comme « Publier et envoyer », sans notification */
const publier = async () => {
    const seances = await lignesDuMois(ref.groupe, MOIS);
    const envoi = await EnvoiEdt.findOne({ where: { id_groupe: ref.groupe.id_groupe, mois: MOIS } });
    if (envoi) await envoi.update({ seances });
    else await EnvoiEdt.create({ id_groupe: ref.groupe.id_groupe, mois: MOIS, seances, envoye_le: new Date(), nb_destinataires: 1 });
};
const lire = async (role) => {
    const reponse = await clients[role].get(`/api/emplois-du-temps/${role === "enseignant" ? "enseignant/" : ""}moi?du=2027-03-01&au=2027-03-31`);
    expect(reponse.status).toBe(200);
    return reponse.body.seances.map((s) => `${s.date_seance} ${s.creneau.heure_debut.slice(0, 5)} ${s.statut}`);
};
const lignes = (heure, statut = "planifie", dates = LUNDIS) => dates.map((d) => `${d} ${heure} ${statut}`);

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    prof = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    clients = { admin: await loginAs(admin), enseignant: await loginAs(prof), etudiant: await loginAs(etudiant) };

    const nord = await Campus.findOne({ where: { code: "N" } });
    const filiere = await Filiere.create({ code_filiere: "REM", nom_filiere: "Remplacées" });
    const groupe = await Groupe.create({ nom_groupe: "4A REM", niveau: "4ème année", annee: 4, effectif: 20, annee_scolaire: "2026-2027", type_groupe: "promotion", id_filiere: filiere.id_filiere });
    await Appartenir.create({ id_user_etudiant: etudiant.id_user, id_groupe: groupe.id_groupe });
    const salle = await Salle.create({ nom_salle: "N-REM1", type_salle: "Salle de cours", capacite: 40, id_campus: nord.id_campus });
    const matin = await Creneau.create({ jour_semaine: "lundi", heure_debut: "09:00", heure_fin: "10:45", duree_minutes: 105, rang: 1 });
    const apresMidi = await Creneau.create({ jour_semaine: "lundi", heure_debut: "13:30", heure_fin: "15:15", duree_minutes: 105, rang: 3 });
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S2", date_debut: "2027-03-01", date_fin: "2027-03-28", nb_semaines: 4 });
    const cours = await Cours.create({ code_cours: "REM-RES", nom_cours: "Réseaux", niveau: "4ème année", volume_horaire: 7, type_cours: "CM", semestre: "S8", id_filiere: filiere.id_filiere });
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "CM", volume_heures: 7, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 7 });
    await enseignement.setGroupes([groupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: prof.id_user, role: "principal", statut_service: "accepte" });
    ref = { groupe, salle, matin, apresMidi, periode, cours, enseignement };
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

// Les tests se suivent : chacun part de l'emploi du temps laissé par le précédent
test("une régénération publiée ne laisse que les nouvelles séances ; l'agenda, lui, ne change pas", async () => {
    versionUne = await deployer(ref.matin);
    await publier();
    expect(await lire("etudiant")).toEqual(lignes("09:00"));

    await deployer(ref.apresMidi);
    // Pas encore publiée : tout le monde garde l'ancienne version, active
    expect(await lire("etudiant")).toEqual(lignes("09:00"));
    expect(await lire("enseignant")).toEqual(lignes("09:00"));

    await publier();
    expect(await lire("etudiant")).toEqual(lignes("13:30"));
    expect(await lire("enseignant")).toEqual(lignes("13:30"));
    expect(await Affectation.count({ where: { id_snapshot: versionUne, statut: "annule" } })).toBe(4);
    const agenda = await evenementsDuCompte(etudiant, new Date("2027-03-01T12:00:00Z"));
    expect(agenda.filter((e) => e.uid.startsWith("seance-") && e.annule)).toHaveLength(4);
});

test("une version antérieure remise en service : une seule carte par séance", async () => {
    await new SnapshotService().activateSnapshot(versionUne);
    await publier();
    expect(await lire("etudiant")).toEqual(lignes("09:00"));
    expect(await lire("enseignant")).toEqual(lignes("09:00"));
});

test("une séance annulée à la main ou par une journée annulée reste visible", async () => {
    const premiere = await Affectation.findOne({ where: { id_snapshot: versionUne, date_seance: LUNDIS[0] } });
    expect((await clients.admin.send("put", `/api/affectations/${premiere.id_affectation}`, { statut: "annule" })).status).toBe(200);
    await annulerJournee({ date: LUNDIS[1], motif: "Jour férié confirmé", user: admin });
    const attendu = [...lignes("09:00", "annule", LUNDIS.slice(0, 2)), ...lignes("09:00", "planifie", LUNDIS.slice(2))];
    expect(await lire("etudiant")).toEqual(attendu);
    expect(await lire("enseignant")).toEqual(attendu);
});

test("replacée au même horaire, la séance annulée laisse la place ; à une autre heure, elle reste", async () => {
    await deployer(ref.matin);
    await publier();
    expect(await lire("etudiant")).toEqual(lignes("09:00"));
    expect(await lire("enseignant")).toEqual(lignes("09:00"));

    await deployer(ref.apresMidi);
    await publier();
    expect(await lire("etudiant")).toEqual([...lignes("09:00", "annule", LUNDIS.slice(0, 2)), ...lignes("13:30")].sort());
});

test("les séances annulées par le départ de l'enseignant restent visibles", async () => {
    expect((await clients.admin.send("post", `/api/users/${prof.id_user}/desactivation`, { motif: "fin_contrat", seances: "annuler" })).status).toBe(200);
    expect(await lire("etudiant")).toEqual([...lignes("09:00", "annule", LUNDIS.slice(0, 2)), ...lignes("13:30", "annule")].sort());
});
