// ADM-01, lot a (plan, § 4.10 et § 7) : contre-épreuves des refus. 403 hors rôle, 404 hors portée,
// rôles relus en base à chaque requête (jamais le jeton), portée du seul rôle qui donne le droit
// (§ 4.3). Petite application de test montée sur les vrais authenticateToken, exigerDroit et
// exigerPortee : aucune route de Planner ne les emploie avant les lots c.
import express from "express";
import request from "supertest";
import { authenticateToken } from "../../../middleware/authMiddleware.js";
import { parseCookies } from "../../../middleware/cookieMiddleware.js";
import { exigerDroit, exigerPortee } from "../../../middleware/habilitationMiddleware.js";
import { Filiere, Groupe } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { couplesDuGroupe } from "../../../services/habilitations/portee.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

const essai = express();
essai.use(parseCookies);
essai.put(
    "/groupes/:id",
    authenticateToken,
    exigerDroit("referentiel.ecrire"),
    exigerPortee("referentiel.ecrire", (req) => couplesDuGroupe(req.params.id)),
    (req, res) => res.json({ ok: true })
);
essai.post("/generer", authenticateToken, exigerDroit("planning.generer"), (req, res) => res.json({ ok: true }));
essai.put("/groupes/:id/seances", authenticateToken, exigerDroit("planning.ecrire"), exigerPortee("planning.ecrire", (req) => couplesDuGroupe(req.params.id)), (req, res) => res.json({ ok: true }));
essai.use((erreur, req, res, _next) => res.status(500).json({ message: erreur.message }));

let admin;
let f1;
let f2;
let groupeL3;
let groupeL2;
let groupeAutre;

/** Requête sur l'application d'essai avec le jeton d'accès d'une vraie connexion. */
const appel = async (user, methode, url) => {
    const { accessCookie } = await loginAs(user);
    return request(essai)[methode](url).set("Cookie", accessCookie);
};

const responsable = async (portees) => {
    const compte = await createUser("enseignant");
    await remplacerRoles(admin, compte.id_user, { roles: ["enseignant", "resp_pedagogique"], portees });
    return compte;
};

/** Rôle 9 : la portée doit lui être attachée (le rôle par défaut d'une portée saisie reste le 4). */
const planificateur = async (portees) => {
    const compte = await createUser("enseignant");
    await remplacerRoles(admin, compte.id_user, { roles: ["resp_planification"], portees: portees.map((p) => ({ role: "resp_planification", ...p })) });
    return compte;
};

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    f1 = await Filiere.create({ code_filiere: "CT1", nom_filiere: "Contrôle un", cycle: "licence" });
    f2 = await Filiere.create({ code_filiere: "CT2", nom_filiere: "Contrôle deux", cycle: "master" });
    const groupe = (nom, filiere, niveau) => Groupe.create({ nom_groupe: nom, niveau, effectif: 20, annee_scolaire: "2026-2027", id_filiere: filiere.id_filiere });
    groupeL3 = await groupe("CT1-L3", f1, "L3");
    groupeL2 = await groupe("CT1-L2", f1, "L2");
    groupeAutre = await groupe("CT2-M1", f2, "M1");
});

afterAll(async () => {
    await closeDatabase();
});

test("hors rôle : 403 (enseignant, comptable, étudiant)", async () => {
    const comptable = await createUser("enseignant");
    await remplacerRoles(admin, comptable.id_user, { roles: ["comptabilite"] });
    for (const user of [await createUser("enseignant"), comptable, await createUser("etudiant")]) {
        const res = await appel(user, "put", `/groupes/${groupeL3.id_groupe}`);
        expect(res.status).toBe(403);
        expect(res.body.code).toBe("DROIT_REQUIS");
    }
});

test("sans connexion : 401", async () => {
    expect((await request(essai).put(`/groupes/${groupeL3.id_groupe}`)).status).toBe(401);
});

test("dans la portée : passe ; hors portée : 404, comme un groupe qui n'existe pas", async () => {
    const parFiliere = await responsable([{ type: "filiere", id_filiere: f1.id_filiere }]);
    expect((await appel(parFiliere, "put", `/groupes/${groupeL3.id_groupe}`)).status).toBe(200);
    const horsPortee = await appel(parFiliere, "put", `/groupes/${groupeAutre.id_groupe}`);
    const inexistant = await appel(parFiliere, "put", "/groupes/999999");
    expect(horsPortee.status).toBe(404);
    expect(inexistant.status).toBe(404);
    expect(horsPortee.body).toEqual(inexistant.body);
});

test("portée filière et niveau, puis cycle", async () => {
    const parNiveau = await responsable([{ type: "filiere_niveau", id_filiere: f1.id_filiere, niveau: "L3" }]);
    expect((await appel(parNiveau, "put", `/groupes/${groupeL3.id_groupe}`)).status).toBe(200);
    expect((await appel(parNiveau, "put", `/groupes/${groupeL2.id_groupe}`)).status).toBe(404);
    const parCycle = await responsable([{ type: "cycle", cycle: "master" }]);
    expect((await appel(parCycle, "put", `/groupes/${groupeAutre.id_groupe}`)).status).toBe(200);
    expect((await appel(parCycle, "put", `/groupes/${groupeL3.id_groupe}`)).status).toBe(404);
});

test("rôle sans portée (secrétariat) et portée école : aucun 404 de portée", async () => {
    const scolarite = await createUser("enseignant");
    await remplacerRoles(admin, scolarite.id_user, { roles: ["scolarite"] });
    expect((await appel(scolarite, "put", `/groupes/${groupeAutre.id_groupe}`)).status).toBe(200);
    const ecole = await responsable([{ type: "ecole" }]);
    expect((await appel(ecole, "put", `/groupes/${groupeAutre.id_groupe}`)).status).toBe(200);
});

test("PLN-é : la génération exige la portée école (403 pour une portée filière) ; le rôle 4 ne génère plus", async () => {
    const parFiliere = await planificateur([{ type: "filiere", id_filiere: f1.id_filiere }]);
    expect((await appel(parFiliere, "post", "/generer")).status).toBe(403);
    expect((await appel(await planificateur([{ type: "ecole" }]), "post", "/generer")).status).toBe(200);
    // L'écriture de l'emploi du temps est passée du rôle 4 au rôle 9 (V4, V13)
    expect((await appel(await responsable([{ type: "ecole" }]), "post", "/generer")).status).toBe(403);
});

test("§ 4.3 : un compte PED d'une filière et PLN d'une autre n'agit que dans la portée du rôle qui donne le droit", async () => {
    const cumul = await createUser("enseignant");
    await remplacerRoles(admin, cumul.id_user, {
        roles: ["resp_pedagogique", "resp_planification"],
        portees: [
            { role: "resp_pedagogique", type: "filiere", id_filiere: f1.id_filiere },
            { role: "resp_planification", type: "filiere", id_filiere: f2.id_filiere },
        ],
    });
    // Le référentiel n'est écrit que par le rôle 4 : sa portée est la filière 1, pas celle du rôle 9
    expect((await appel(cumul, "put", `/groupes/${groupeL3.id_groupe}`)).status).toBe(200);
    expect((await appel(cumul, "put", `/groupes/${groupeAutre.id_groupe}`)).status).toBe(404);
    // Les séances n'appartiennent qu'au rôle 9 : il n'écrit que dans la seconde filière
    expect((await appel(cumul, "put", `/groupes/${groupeAutre.id_groupe}/seances`)).status).toBe(200);
    expect((await appel(cumul, "put", `/groupes/${groupeL3.id_groupe}/seances`)).status).toBe(404);
});

test("les rôles sont relus à chaque requête : un retrait prend effet sans nouvelle connexion", async () => {
    const compte = await planificateur([{ type: "ecole" }]);
    const { accessCookie } = await loginAs(compte);
    expect((await request(essai).post("/generer").set("Cookie", accessCookie)).status).toBe(200);
    await remplacerRoles(admin, compte.id_user, { roles: ["enseignant"] });
    expect((await request(essai).post("/generer").set("Cookie", accessCookie)).status).toBe(403);
});
