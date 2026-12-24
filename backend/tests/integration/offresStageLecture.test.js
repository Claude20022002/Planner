// Rôle : vérifier le droit nommé et la portée des deux lectures d'offres de stage (STA-01).
import { Filiere, OffreStage, ResponsableFiliere } from "../../models/index.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

const API = "/api/offres-stage";
let admin;
let responsable;
let enseignant;
let filiereA;
let filiereB;
let brouillonA;
let brouillonB;
let offrePropre;
let brouillonCommun;
let offreCommune;

const creerOffre = async (titre, filiere, champs = {}) => (await OffreStage.create({
    titre,
    entreprise: "Entreprise fictive",
    ville: "Ville fictive",
    description: "Une offre pour les tests de portée des lectures.",
    id_filiere: filiere?.id_filiere ?? null,
    id_user_auteur: admin.id_user,
    niveau: "2A",
    ...champs,
})).id_offre_stage;

const clientPersonnel = async (roles, portees = [], compatibilite = "personnel") => {
    const compte = await createUser(compatibilite);
    await remplacerRoles(admin, compte.id_user, { roles, portees });
    return loginAs(compte);
};

const idsVisibles = async (client, filtres = {}) => {
    const res = await client.get(API).query(filtres);
    expect(res.status).toBe(200);
    return res.body.data.map(({ id }) => id).sort((a, b) => a - b);
};

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    responsable = await createUser("enseignant");
    enseignant = await createUser("enseignant");
    filiereA = await Filiere.create({ code_filiere: "FIC-STA-A", nom_filiere: "Filière fictive A" });
    filiereB = await Filiere.create({ code_filiere: "FIC-STA-B", nom_filiere: "Filière fictive B" });
    await ResponsableFiliere.create({ id_user: responsable.id_user, id_filiere: filiereA.id_filiere });
    brouillonA = await creerOffre("Brouillon en A", filiereA);
    brouillonB = await creerOffre("Brouillon en B", filiereB, { niveau: "3A" });
    // L'auteur a pu changer de responsabilité après avoir écrit cette offre.
    offrePropre = await creerOffre("Ancienne offre de l'auteur", filiereB, { id_user_auteur: responsable.id_user });
    brouillonCommun = await creerOffre("Brouillon commun", null);
    offreCommune = await creerOffre("Offre publiée pour toutes les filières", null, { statut: "publiee" });
});
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

test.each(["direction", "resp_planification", "vie_scolaire"])("%s seul reçoit 403 sur les deux lectures", async (role) => {
    const portees = role === "resp_planification" ? [{ role, type: "ecole" }] : [];
    const client = await clientPersonnel([role], portees);
    for (const route of [API, `${API}/${brouillonA}`]) {
        const res = await client.get(route);
        expect(res.status).toBe(403);
        expect(res.body.code).toBe("DROIT_REQUIS");
    }
});

test("SCO lit toutes les filières et les brouillons, y compris avec le rôle ENS", async () => {
    const scolarite = await clientPersonnel(["scolarite"]);
    const cumul = await clientPersonnel(["scolarite", "enseignant"], [], "enseignant");
    for (const client of [scolarite, cumul]) {
        expect(await idsVisibles(client)).toEqual([brouillonA, brouillonB, offrePropre, brouillonCommun, offreCommune]);
        expect((await client.get(`${API}/${brouillonB}`)).status).toBe(200);
    }
});

test("ENS responsable lit sa filière, ses offres et les offres communes publiées", async () => {
    const client = await loginAs(responsable);
    expect(await idsVisibles(client)).toEqual([brouillonA, offrePropre, offreCommune]);
    expect(await idsVisibles(client, { statut: "brouillon" })).toEqual([brouillonA, offrePropre]);
    expect(await idsVisibles(client, { id_filiere: filiereB.id_filiere })).toEqual([offrePropre]);
    expect(await idsVisibles(client, { statut: "brouillon", id_filiere: filiereB.id_filiere, niveau: "3A" })).toEqual([]);

    for (const id of [brouillonA, offrePropre, offreCommune]) {
        expect((await client.get(`${API}/${id}`)).status).toBe(200);
    }
    const inexistante = await client.get(`${API}/999999`);
    expect(inexistante.status).toBe(404);
    for (const id of [brouillonB, brouillonCommun]) {
        const res = await client.get(`${API}/${id}`);
        expect(res.status).toBe(404);
        expect(res.body).toEqual(inexistante.body);
    }
});

test("ENS sans responsabilité ni offre propre reçoit une liste vide et un 404 sur le détail", async () => {
    const client = await loginAs(enseignant);
    expect(await idsVisibles(client)).toEqual([]);
    for (const id of [brouillonA, offreCommune]) {
        expect((await client.get(`${API}/${id}`)).status).toBe(404);
    }
});
