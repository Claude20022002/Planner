// Champs affichés d'un compte : chaque réponse qui joint un compte ne rend que les champs de sa liste
// (utils/champsCompte.js), pour l'étudiant, l'enseignant et le personnel.
import { closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { DemandeReport, PlanningSnapshot } from "../../models/index.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";

const NOM = ["id_user", "nom", "prenom"];
const DEMANDEUR = [...NOM, "email"];
const FICHE = [...NOM, "identifiant", "email", "telephone"];
const COMPTES = ["enseignant", "admin_createur", "user"];

let admin;
let prof;
let etudiant;
let clients;
let ref;
let demande;
let version;

/** Tous les comptes joints d'une réponse, à toute profondeur : [clé, champs triés]. */
const comptesDe = (valeur) => {
    if (!valeur || typeof valeur !== "object") return [];
    return Object.entries(valeur).flatMap(([cle, v]) => [
        ...(COMPTES.includes(cle) && v && typeof v === "object" ? [[cle, Object.keys(v).sort()]] : []),
        ...comptesDe(v),
    ]);
};

/** La réponse est lue, et chaque compte y a exactement les champs attendus sous son nom. */
const verifier = (reponse, attendus, statut = 200) => {
    expect(reponse.status).toBe(statut);
    const comptes = comptesDe(reponse.body);
    expect(new Set(comptes.map(([cle]) => cle))).toEqual(new Set(Object.keys(attendus)));
    for (const [cle, champs] of comptes) expect([cle, champs]).toEqual([cle, [...attendus[cle]].sort()]);
    expect(JSON.stringify(reponse.body)).not.toMatch(/mfa_|desactivation_|avatar_url|password_hash/);
};

beforeAll(async () => {
    await resetDatabase();
    const plein = (n) => ({ telephone: `+21260000000${n}`, avatar_url: "data:image/png;base64,AAAA" });
    admin = await createUser("admin", plein(1));
    prof = await createUser("enseignant", plein(2));
    etudiant = await createUser("etudiant", plein(3));
    const autreProf = await createUser("enseignant", plein(4));
    const scolarite = await createUser("personnel", plein(5));
    const salles = await createUser("personnel", plein(6));
    await remplacerRoles(admin, scolarite.id_user, { roles: ["scolarite"], portees: [] });
    await remplacerRoles(admin, salles.id_user, { roles: ["resp_salles"], portees: [] });
    const pedagogie = await createUser("personnel", plein(7));
    const planification = await createUser("personnel", plein(8));
    await remplacerRoles(admin, pedagogie.id_user, { roles: ["resp_pedagogique"], portees: [{ role: "resp_pedagogique", type: "ecole" }] });
    await remplacerRoles(admin, planification.id_user, { roles: ["resp_planification"], portees: [{ role: "resp_planification", type: "ecole" }] });

    ref = await createPlanningFixture({ admin, enseignant: prof, etudiant });
    demande = await DemandeReport.create({
        id_affectation: ref.affectation.id_affectation, id_user_enseignant: prof.id_user, motif: "Jury", nouvelle_date: ref.affectation.date_seance,
    });
    version = await PlanningSnapshot.create({
        label: "Essai", date_debut: ref.affectation.date_seance, date_fin: ref.affectation.date_seance, id_user_admin: admin.id_user,
    });
    clients = {};
    for (const [nom, compte] of Object.entries({ admin, prof, etudiant, autreProf, scolarite, salles, pedagogie, planification })) clients[nom] = await loginAs(compte);
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("séances", () => {
    test.each(["etudiant", "prof"])("%s : le nom de l'enseignant, sans qui a saisi la séance", async (qui) => {
        verifier(await clients[qui].get(`/api/affectations/${ref.affectation.id_affectation}`), { enseignant: NOM });
    });

    test("l'administration voit aussi le nom de qui a saisi la séance", async () => {
        const attendus = { enseignant: NOM, admin_createur: NOM };
        verifier(await clients.admin.get(`/api/affectations/${ref.affectation.id_affectation}`), attendus);
        verifier(await clients.admin.get("/api/affectations"), attendus);
        verifier(await clients.admin.send("put", `/api/affectations/${ref.affectation.id_affectation}`, { commentaire: "Relu" }), attendus);
    });

    test("séances d'une classe et d'un enseignant : le nom seulement", async () => {
        for (const qui of ["etudiant", "admin"]) {
            verifier(await clients[qui].get(`/api/affectations/groupe/${ref.groupe.id_groupe}`), { enseignant: NOM });
        }
        for (const qui of ["prof", "admin"]) {
            // La plage est donnée : sans elle, l'enseignant lit l'année en cours, que ce jeu d'essai n'a pas
            const plage = `date_from=${ref.affectation.date_seance}&date_to=${ref.affectation.date_seance}`;
            verifier(await clients[qui].get(`/api/affectations/enseignant/${prof.id_user}?${plage}`), { enseignant: NOM });
        }
    });

    test("versions d'un planning : le nom de leur auteur", async () => {
        verifier(await clients.admin.get("/api/generation-automatique/snapshots"), { admin_createur: NOM });
        await ref.affectation.update({ id_snapshot: version.id_snapshot });
        verifier(await clients.admin.get(`/api/generation-automatique/snapshots/${version.id_snapshot}`), { enseignant: NOM });
        await ref.affectation.update({ id_snapshot: null });
    });
});

describe("demandes de report", () => {
    test("l'administration joint l'enseignant demandeur par courriel, sans plus", async () => {
        for (const chemin of ["", "/statut/en_attente", `/${demande.id_demande}`]) {
            const reponse = await clients.admin.get(`/api/demandes-report${chemin}`);
            expect(reponse.status).toBe(200);
            const [une] = [reponse.body].flat();
            expect(Object.keys(une.enseignant).sort()).toEqual([...DEMANDEUR].sort());
            expect(une.enseignant.email).toBe(prof.email);
            verifier({ status: 200, body: une.affectation }, { enseignant: NOM });
        }
    });

    test("l'enseignant relit ses demandes ; un autre enseignant ne les ouvre pas", async () => {
        verifier(await clients.prof.get(`/api/demandes-report/enseignant/${prof.id_user}`), { enseignant: NOM });
        expect((await clients.autreProf.get(`/api/demandes-report/${demande.id_demande}`)).status).toBe(404);
        expect((await clients.etudiant.get("/api/demandes-report")).status).toBe(403);
    });
});

describe("fiches", () => {
    test("étudiants : la fiche complète pour la scolarité et pour soi, refusée aux autres", async () => {
        const liste = await clients.scolarite.get("/api/etudiants");
        verifier(liste, { user: FICHE });
        expect(liste.body.data[0].user).toMatchObject({ email: etudiant.email, telephone: etudiant.telephone, identifiant: etudiant.email });
        verifier(await clients.scolarite.get(`/api/etudiants/${etudiant.id_user}`), { user: FICHE });
        verifier(await clients.etudiant.get(`/api/etudiants/${etudiant.id_user}`), { user: FICHE });
        expect((await clients.prof.get("/api/etudiants")).status).toBe(403);
        expect((await clients.etudiant.get("/api/etudiants")).status).toBe(403);
    });

    test("étudiants : la réponse d'une modification", async () => {
        verifier(await clients.scolarite.send("put", `/api/etudiants/${etudiant.id_user}`, { niveau: "3A" }), { user: FICHE });
    });

    test("enseignants : adresse et téléphone pour qui ouvre la fiche", async () => {
        const liste = await clients.scolarite.get("/api/enseignants");
        verifier(liste, { user: [...FICHE, "actif"] });
        expect(liste.body.data.map((e) => e.user.telephone)).toContain(prof.telephone);
        verifier(await clients.pedagogie.get("/api/enseignants"), { user: [...FICHE, "actif"] });
        for (const qui of ["scolarite", "pedagogie"]) {
            verifier(await clients[qui].get(`/api/enseignants/${prof.id_user}`), { user: [...FICHE, "actif"] });
        }
        verifier(await clients.prof.get(`/api/enseignants/${prof.id_user}`), { user: [...FICHE, "actif"] });
        // Ici, `enseignant` est la fiche modifiée, qui contient le compte
        const modifiee = await clients.admin.send("put", `/api/enseignants/${prof.id_user}`, { grade: "Docteur" });
        verifier({ status: modifiee.status, body: modifiee.body.enseignant }, { user: [...FICHE, "actif"] });
    });

    test.each(["prof", "salles", "planification"])("enseignants : %s reçoit la liste de choix, sans adresse ni téléphone", async (qui) => {
        verifier(await clients[qui].get("/api/enseignants"), { user: [...NOM, "actif"] });
        expect((await clients[qui].get(`/api/enseignants/${clients.autreProf.user.id_user}`)).status).toBe(403);
    });

    test("un étudiant ne lit pas la liste des enseignants", async () => {
        expect((await clients.etudiant.get("/api/enseignants")).status).toBe(403);
    });
});

describe("compte lu pour lui-même", () => {
    test("la gestion des comptes et le profil gardent leurs champs, jamais le mot de passe ni le secret", async () => {
        const liste = await clients.admin.get("/api/users");
        expect(liste.status).toBe(200);
        expect(liste.body.data.find((u) => u.id_user === prof.id_user)).toMatchObject({ email: prof.email, telephone: prof.telephone, role: "enseignant", actif: true, mfa_active: false });
        const soi = await clients.prof.get(`/api/users/${prof.id_user}`);
        expect(soi.body).toMatchObject({ email: prof.email, telephone: prof.telephone, avatar_url: prof.avatar_url });
        const profil = await clients.prof.get("/api/auth/me");
        expect(profil.body.user).toMatchObject({ id_user: prof.id_user, email: prof.email, role: "enseignant" });
        for (const { body } of [liste, soi, profil]) expect(JSON.stringify(body)).not.toMatch(/password_hash|mfa_secret|mfa_dernier_pas/);
    });
});
