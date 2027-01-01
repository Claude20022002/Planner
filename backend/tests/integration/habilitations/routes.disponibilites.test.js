// Rôle : vérifier les réponses des routes de disponibilité avec des déclarations fictives.
import {
    CoursComposante, Disponibilite, Enseignement, EnseignementEnseignant,
} from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

const RACINE = "/api/disponibilites";
const RAISON = "Raison fictive";
const dates = { date_debut: "2027-01-10", date_fin: "2027-01-20" };
let titulaire;
let declaration;
let declarationSansService;
let clients;
let creneau;

const declarerPour = (enseignant) => Disponibilite.create({
    ...dates,
    id_user_enseignant: enseignant.id_user,
    id_creneau: creneau.id_creneau,
    disponible: false,
    raison_indisponibilite: RAISON,
});

const personnel = async (admin, portees) => {
    const compte = await createUser("personnel");
    await remplacerRoles(admin, compte.id_user, { roles: portees.map(({ role }) => role), portees });
    expect((await compte.reload()).role).toBe("personnel");
    return loginAs(compte);
};

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    titulaire = await createUser("enseignant", { telephone: "0000000000" });
    const autreTitulaire = await createUser("enseignant");
    const { cours, filiere, creneau: creneauFixture } = await createPlanningFixture();
    const { filiere: autreFiliere } = await createPlanningFixture();
    creneau = creneauFixture;
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "CM", volume_heures: 30 });
    const service = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 30 });
    await EnseignementEnseignant.create({ id_enseignement: service.id_enseignement, id_user: titulaire.id_user, role: "principal", statut_service: "accepte" });
    declaration = await declarerPour(titulaire);
    declarationSansService = await declarerPour(autreTitulaire);
    const pedagogique = { role: "resp_pedagogique", type: "filiere" };
    const planification = { role: "resp_planification" };
    clients = {
        admin: await loginAs(admin),
        titulaire: await loginAs(titulaire),
        autreTitulaire: await loginAs(autreTitulaire),
        pedagogique: await personnel(admin, [{ ...pedagogique, id_filiere: filiere.id_filiere }]),
        autreFiliere: await personnel(admin, [{ ...pedagogique, id_filiere: autreFiliere.id_filiere }]),
        planification: await personnel(admin, [{ ...planification, type: "ecole" }]),
        deuxRoles: await personnel(admin, [
            { ...pedagogique, id_filiere: autreFiliere.id_filiere },
            { ...planification, type: "filiere", id_filiere: filiere.id_filiere },
        ]),
    };
});
afterAll(closeDatabase);

test.each([
    ["R93", (ligne) => `/enseignant/${ligne.id_user_enseignant}`, 403],
    ["R94", (ligne) => `/enseignant/${ligne.id_user_enseignant}/indisponibilites`, 403],
    ["R95", (ligne) => `/${ligne.id_disponibilite}`, 404],
])("%s répond selon le compte et la filière", async (_ligne, chemin, statutAutreEnseignant) => {
    const url = RACINE + chemin(declaration);
    for (const nom of ["titulaire", "pedagogique", "planification"]) {
        const res = await clients[nom].get(url);
        expect(res.status).toBe(200);
        const declarations = Array.isArray(res.body) ? res.body : [res.body];
        expect(declarations.map((item) => item.id_disponibilite)).toEqual([declaration.id_disponibilite]);
    }
    expect((await clients.autreTitulaire.get(url)).status).toBe(statutAutreEnseignant);
    expect((await clients.autreFiliere.get(url)).status).toBe(404);
    expect((await clients.deuxRoles.get(url)).status).toBe(404);

    const resSansService = await clients.planification.get(RACINE + chemin(declarationSansService));
    expect(resSansService.status).toBe(200);
    const lignes = Array.isArray(resSansService.body) ? resSansService.body : [resSansService.body];
    expect(lignes.map((item) => item.id_disponibilite)).toEqual([declarationSansService.id_disponibilite]);
});

test("R93 à R95 : la raison va à son auteur et à qui traite les changements, pas au responsable pédagogique", async () => {
    const chemins = [`/enseignant/${titulaire.id_user}`, `/enseignant/${titulaire.id_user}/indisponibilites`, `/${declaration.id_disponibilite}`];
    for (const chemin of chemins) {
        const lue = async (nom) => [(await clients[nom].get(RACINE + chemin)).body].flat()[0].raison_indisponibilite;
        expect(await lue("titulaire")).toBe(RAISON);
        expect(await lue("planification")).toBe(RAISON);
        expect(await lue("pedagogique")).toBeNull();
    }
    const liste = await clients.admin.get(RACINE);
    expect(liste.body.find((item) => item.id_disponibilite === declaration.id_disponibilite).raison_indisponibilite).toBe(RAISON);
});

test("R95 donne la même réponse pour une déclaration indisponible ou absente", async () => {
    const client = clients.autreTitulaire;
    const res = await client.get(`${RACINE}/${declaration.id_disponibilite}`);
    const absente = await client.get(`${RACINE}/2147483647`);
    expect(res.status).toBe(404);
    expect(res.body).toEqual(absente.body);
});

test("R92 et R95 limitent la fiche enseignant aux champs de la réponse", async () => {
    const attendue = { id_user: titulaire.id_user, prenom: titulaire.prenom, nom: titulaire.nom };
    const liste = await clients.admin.get(RACINE);
    expect(liste.status).toBe(200);
    expect(liste.body.find((item) => item.id_disponibilite === declaration.id_disponibilite).enseignant).toEqual(attendue);
    const detail = await clients.titulaire.get(`${RACINE}/${declaration.id_disponibilite}`);
    expect(detail.status).toBe(200);
    expect(detail.body.enseignant).toEqual(attendue);
});

test("R96 et R97 rendent les dates enregistrées et les champs attendus de la fiche", async () => {
    const attendue = { id_user: titulaire.id_user, prenom: titulaire.prenom, nom: titulaire.nom };
    const creee = await clients.titulaire.send("post", RACINE, { ...dates, id_creneau: creneau.id_creneau });
    expect(creee.status).toBe(201);
    expect(creee.body).toMatchObject(dates);
    expect(creee.body.enseignant).toEqual(attendue);
    const url = `${RACINE}/${creee.body.id_disponibilite}`;
    const modifiee = await clients.titulaire.send("put", url, { date_fin: dates.date_debut });
    expect(modifiee.status).toBe(200);
    expect(modifiee.body).toMatchObject({ date_debut: dates.date_debut, date_fin: dates.date_debut });
    expect(modifiee.body.enseignant).toEqual(attendue);
    expect((await clients.titulaire.send("put", url, { date_fin: "2027-01-09" })).status).toBe(400);
    const relue = await clients.titulaire.get(url);
    expect(relue.body.date_fin).toBe(dates.date_debut);
});
