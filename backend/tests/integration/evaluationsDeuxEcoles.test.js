// Même identifiants en base, instantanés et sessions isolés entre deux établissements.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import {
    ConfigurationEtablissement, ContexteEvaluation, EpreuvePublieeEvaluation, InscriptionEvaluation, MaquetteEvaluation,
    PublicationEvaluation, ResultatEvaluation, TypeEpreuveEvaluation,
} from "../../models/index.js";
import { API_EVALUATIONS, compteEvaluation, referentielEvaluation } from "./helpers/evaluations.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);
const BASE_B = "planner_evaluations_b_test";
const HOTE_A = "evaluation-a.planner.test";
const HOTE_B = "evaluation-b.planner.test";
let connexionB, serveur, ecoleA, ecoleB;

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    await connexionA.query("CREATE DATABASE " + BASE_B);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("evaluation-b", connexionB);
    enregistrerEtablissement(HOTE_A, ecoleA);
    enregistrerEtablissement(HOTE_B, ecoleB);
    serveur = app.listen(0);
});

afterAll(async () => {
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexionA.query("DROP DATABASE " + BASE_B);
    }
    await closeDatabase();
});

function preparer(ecole, moyenne, suffixe = "", libelleType) {
    return dansEtablissement(ecole, async () => {
        const { contexte: coordonnees, td } = await referentielEvaluation(suffixe);
        const etudiant = await compteEvaluation("etudiant");
        const jury = await compteEvaluation("direction");
        const contexte = await ContexteEvaluation.create(coordonnees);
        const id_contexte = contexte.id_contexte;
        const maquette = await MaquetteEvaluation.create({
            id_contexte, echelle: 20, version: 1, regles: { seuil_module: 10 }, mode_unites: !!libelleType,
        });
        const inscription = await InscriptionEvaluation.create({
            id_contexte, id_etudiant: etudiant.id_user, groupes: [td.id_groupe],
        });
        const maintenant = new Date();
        const publication = await PublicationEvaluation.create({
            id_contexte, id_maquette: maquette.id_maquette, revision: 1, delibere_par: jury.id_user, delibere_le: maintenant,
            publie_par: jury.id_user, publie_le: maintenant,
        });
        const resultat = await ResultatEvaluation.create({
            id_contexte, id_etudiant: etudiant.id_user, id_inscription: inscription.id_inscription,
            id_publication: publication.id_publication, moyenne_semestre: moyenne,
            lignes_modules: [{ id_module: 1, libelle: "Module fictif", moyenne, etat: "valide", credits_acquis: "3" }],
            credits_acquis: "3", decision: "valide",
            ...(libelleType && { lignes_unites: [{ id_unite: 1, libelle: "Unité", matieres: [1] }], echelle_publiee: 20 }),
        });
        const type = libelleType && await TypeEpreuveEvaluation.create({ code: "epreuve", ordre: 0, libelle: libelleType });
        if (type) await EpreuvePublieeEvaluation.create({
            id_resultat: resultat.id_resultat, id_epreuve: 1, id_module: 1, id_unite: 1,
            libelle: "Épreuve", libelle_unite: "Unité", libelle_matiere: "Matière", type: type.libelle,
            etat: "note", note: moyenne, bareme: 20, tentative: 1, date: "2031-01-15",
        });
        await contexte.update({ id_publication_active: publication.id_publication, etat: "publie" });
        return { id_contexte, etudiant, coordonnees, id_publication: publication.id_publication };
    });
}

async function jetonMobile(hote, compte) {
    const { body } = await request(serveur).post("/api/auth/login").set("Host", hote).set("X-Client", "mobile")
        .send({ email: compte.email, password: PASSWORD }).expect(200);
    return body.access_token;
}

async function connecter(hote, donnees) {
    const jeton = await jetonMobile(hote, donnees.etudiant);
    return (origine = hote) => request(serveur).get(`${API_EVALUATIONS}/mes-publications/${donnees.id_contexte}`)
        .set("Host", origine).set("Authorization", `Bearer ${jeton}`);
}

test("l'étudiant obtient seulement l'instantané de la base de son école", async () => {
    const alpha = await preparer(ecoleA, "11.00");
    const beta = await preparer(ecoleB, "17.00");
    expect(alpha.id_contexte).toBe(beta.id_contexte);
    expect(alpha.etudiant.id_user).toBe(beta.etudiant.id_user);
    const lireAlpha = await connecter(HOTE_A, alpha);
    const lireBeta = await connecter(HOTE_B, beta);
    await lireAlpha(HOTE_B).expect(401);
    await lireBeta(HOTE_A).expect(401);
    expect((await lireAlpha().expect(200)).body.moyenne_semestre).toBe("11.00");
    expect((await lireBeta().expect(200)).body.moyenne_semestre).toBe("17.00");
});

test("catalogue et épreuves publiées sont isolés pour les mêmes identifiants dans deux bases", async () => {
    const alpha = await preparer(ecoleA, "12.00", "-UNIT", "Écrit");
    const beta = await preparer(ecoleB, "16.00", "-UNIT", "Oral");
    expect(alpha.id_contexte).toBe(beta.id_contexte);
    expect(alpha.etudiant.id_user).toBe(beta.etudiant.id_user);
    expect(alpha.id_publication).toBe(beta.id_publication);
    const requete = (hote, jeton, chemin) => request(serveur).get(API_EVALUATIONS + chemin)
        .set("Host", hote).set("Authorization", `Bearer ${jeton}`);
    const jetonAlpha = await jetonMobile(HOTE_A, alpha.etudiant);
    await requete(HOTE_B, jetonAlpha, "/mes-epreuves").expect(401);
    for (const [hote, ecole, jeu, type, note] of [
        [HOTE_A, ecoleA, alpha, "Écrit", "12.000000"], [HOTE_B, ecoleB, beta, "Oral", "16.000000"],
    ]) {
        const jeton = await jetonMobile(hote, jeu.etudiant);
        const { body } = await requete(hote, jeton, "/mes-epreuves").expect(200);
        expect(body.epreuves).toMatchObject([{ id_epreuve: 1, type, note }]);
        const { body: detail } = await requete(hote, jeton, "/mes-publications/" + jeu.id_contexte).expect(200);
        expect(detail.unites[0].matieres[0].epreuves).toMatchObject([{ id_epreuve: 1, type, note }]);
        const direction = await dansEtablissement(ecole, () => compteEvaluation("direction"));
        const { body: catalogue } = await requete(hote, await jetonMobile(hote, direction), "/types-epreuve").expect(200);
        expect(catalogue.types).toMatchObject([{ id_type_epreuve: 1, libelle: type }]);
    }
});

async function preparerCandidats(ecole, nom) {
    const { id_contexte, coordonnees } = await preparer(ecole, "14.00", "-CAND");
    return dansEtablissement(ecole, async () => {
        const ped = await compteEvaluation("resp_pedagogique", {
            type: "filiere_niveau", id_filiere: coordonnees.id_filiere, niveau: coordonnees.niveau,
        });
        const enseignant = await compteEvaluation("enseignant");
        await enseignant.update({ prenom: "Camille", nom });
        return { id_contexte, ped, enseignant };
    });
}

test("deux écoles avec les mêmes identifiants délivrent et vérifient leurs propres relevés", async () => {
    const alpha = await preparer(ecoleA, "13.00", "-REL");
    const beta = await preparer(ecoleB, "18.00", "-REL");
    const agentAlpha = await dansEtablissement(ecoleA, () => compteEvaluation("scolarite"));
    const agentBeta = await dansEtablissement(ecoleB, () => compteEvaluation("scolarite"));
    const jetonAlpha = await jetonMobile(HOTE_A, agentAlpha);
    const jetonBeta = await jetonMobile(HOTE_B, agentBeta);
    const demande = ({ id_contexte, id_publication, etudiant }) => ({ id_contexte, id_publication, id_etudiant: etudiant.id_user });
    const emettre = (hote, jeton, corps) => request(serveur).post("/api/documents/releves-academiques")
        .set("Host", hote).set("Authorization", "Bearer " + jeton).send(corps);
    expect(demande(alpha)).toEqual(demande(beta));
    await emettre(HOTE_B, jetonAlpha, demande(alpha)).expect(401);
    const { body: releveAlpha } = await emettre(HOTE_A, jetonAlpha, demande(alpha)).expect(201);
    const { body: releveBeta } = await emettre(HOTE_B, jetonBeta, demande(beta)).expect(201);
    expect(releveAlpha.id).toBe(releveBeta.id);
    expect(releveAlpha.releve_academique.moyenne_semestre).toBe("13.00");
    expect(releveBeta.releve_academique.moyenne_semestre).toBe("18.00");
    const urlAlpha = "/api/documents/verification/" + releveAlpha.code;
    expect((await request(serveur).get(urlAlpha).set("Host", HOTE_A).expect(200)).body.statut).toBe("valide");
    expect((await request(serveur).get(urlAlpha).set("Host", HOTE_B).expect(200)).body).toEqual({ statut: "invalide" });
});

test("une recherche identique ne donne que les candidats de l'école courante", async () => {
    const alpha = await preparerCandidats(ecoleA, "Candidat Alpha");
    const beta = await preparerCandidats(ecoleB, "Candidat Bêta");
    expect(alpha.id_contexte).toBe(beta.id_contexte);
    expect(alpha.enseignant.id_user).toBe(beta.enseignant.id_user);
    for (const [hote, jeu] of [[HOTE_A, alpha], [HOTE_B, beta]]) {
        const jeton = await jetonMobile(hote, jeu.ped);
        const chemin = API_EVALUATIONS + "/contextes/" + jeu.id_contexte + "/candidats?usage=mandat&q=Candidat";
        await request(serveur).get(chemin).set("Host", hote).set("Authorization", "Bearer " + jeton).expect(200, {
            candidats: [{ id_user: jeu.enseignant.id_user, prenom: "Camille", nom: jeu.enseignant.nom, enseigne_dans_le_semestre: false }],
            total: 1, page: 1, limite: 20,
        });
    }
});

test("la liste des semestres suit le mode d'affichage de chaque école", async () => {
    const alpha = await preparer(ecoleA, "11.00", "-MODE");
    const beta = await preparer(ecoleB, "17.00", "-MODE");
    expect(alpha.id_contexte).toBe(beta.id_contexte);
    expect(alpha.etudiant.id_user).toBe(beta.etudiant.id_user);
    const jetonAlpha = await jetonMobile(HOTE_A, alpha.etudiant);
    const jetonBeta = await jetonMobile(HOTE_B, beta.etudiant);
    const lister = (hote, jeton) => request(serveur).get(API_EVALUATIONS + "/mes-publications")
        .set("Host", hote).set("Authorization", `Bearer ${jeton}`);

    await dansEtablissement(ecoleA, () => ConfigurationEtablissement.update(
        { mode_affichage_resultats: "coefficients" }, { where: { id: 1 } },
    ));
    await lister(HOTE_B, jetonAlpha).expect(401);
    for (const [hote, jeton, jeu, mode, moyenne] of [
        [HOTE_A, jetonAlpha, alpha, "coefficients", "11.00"],
        [HOTE_B, jetonBeta, beta, "credits", "17.00"],
    ]) {
        const { body } = await lister(hote, jeton).expect(200);
        expect(body.mode_affichage_resultats).toBe(mode);
        expect(body).toEqual({
            mode_affichage_resultats: mode, total: 1, page: 1, limite: 20,
            publications: [{
                ...jeu.coordonnees, id_contexte: jeu.id_contexte, publie_le: expect.any(String),
                moyenne_semestre: moyenne, credits_acquis: "3.000000", decision: "valide",
                lignes_modules: [{ id_module: 1, libelle: "Module fictif", moyenne, etat: "valide", credits_acquis: "3" }],
            }],
        });
    }
});
