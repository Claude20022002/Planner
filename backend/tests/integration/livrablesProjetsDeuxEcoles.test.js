// VSC-15b : migration sur projets peuplés et mêmes identifiants privés dans deux écoles.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexion from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { down, up } from "../../migrations/0118-livrables-projets-filiere.js";
import { migrateurPour } from "../../migrations/migrator.js";
import {
    AnneeUniversitaire, Appartenir, EquipeProjetFiliere, FichierRenduProjetFiliere, Filiere, Groupe,
    MembreEquipeProjetFiliere, RenduProjetFiliere,
} from "../../models/index.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { BASE_PROJETS, fichierUrl, jalonUrl, jourRelatif, projetUrl } from "./helpers/livrablesProjet.js";
import { closeDatabase, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);
const BASE_B = "planner_livrables_vsc15b_b_test";
const HOTE_A = "livrables-a.planner.test";
const HOTE_B = "livrables-b.planner.test";
let connexionB, ecoleB, serveur, alpha, beta;

const peupler = (ecole) => dansEtablissement(ecole, async () => {
    const admin = await createUser("admin");
    const prof = await createUser("enseignant");
    const etudiant = await createUser("etudiant");
    const filiere = await Filiere.create({ code_filiere: "LIV", nom_filiere: "Filière fictive" });
    const annee = await AnneeUniversitaire.create({ libelle: "Année fictive", date_debut: jourRelatif(-90), date_fin: jourRelatif(90) });
    const groupe = await Groupe.create({
        nom_groupe: "TD fictif", niveau: "3A", id_filiere: filiere.id_filiere, id_annee: annee.id_annee, annee_scolaire: annee.libelle,
    });
    await Appartenir.create({ id_groupe: groupe.id_groupe, id_user_etudiant: etudiant.id_user });
    return { admin, prof, etudiant, groupe };
});

const connecter = async (hote, compte) => {
    const r = await request(serveur).post("/api/auth/login").set("Host", hote).set("X-Client", "mobile")
        .send({ email: compte.email, password: PASSWORD }).expect(200);
    return (methode, url, origine = hote) => request(serveur)[methode](url).set("Host", origine).set("Authorization", `Bearer ${r.body.access_token}`);
};

const contexte = async (ecole, hote) => {
    const { admin, prof, etudiant, groupe } = await peupler(ecole);
    return {
        gestion: await connecter(hote, admin), etudiant: await connecter(hote, etudiant), idEtudiant: etudiant.id_user,
        corps: {
            titre: "Projet fictif", nom_projet_annuel: "Projet annuel fictif", id_encadrant_principal: prof.id_user,
            id_annee: groupe.id_annee, id_filiere: groupe.id_filiere, groupes: [groupe.id_groupe],
            jalons: [{ titre: "Jalon fictif", date_jalon: jourRelatif(0) }],
        },
    };
};

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexion.query(`CREATE DATABASE \`${BASE_B}\``);
    const { username, password } = connexion.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexion.options, logging: false });
    await migrateurPour(connexionB).up();
    const ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("livrables-b", connexionB);
    enregistrerEtablissement(HOTE_A, ecoleA);
    enregistrerEtablissement(HOTE_B, ecoleB);
    serveur = app.listen(0);
    alpha = await contexte(ecoleA, HOTE_A);
    beta = await contexte(ecoleB, HOTE_B);
});

afterAll(async () => {
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexion.query(`DROP DATABASE \`${BASE_B}\``);
    }
    await closeDatabase();
});

const creer = async ({ gestion, corps }) => (await gestion("post", BASE_PROJETS).send(corps).expect(201)).body;
const ouvrir = async ({ gestion }, p) => {
    await gestion("patch", `${projetUrl(p)}/configuration-livrables`).send({
        mode_livrable: "individuel", jalons: [{ id_jalon: p.jalons[0].id_jalon, type_livrable: "fichier" }],
    }).expect(200);
    await gestion("patch", projetUrl(p)).send({ etat: "publie" }).expect(200);
};
const deposer = (client, p, nom) => client("put", `${jalonUrl(p)}/mon-rendu`).set("If-None-Match", "*").set("Content-Type", "application/pdf")
    .set("X-Nom-Fichier", nom).send(Buffer.from(`%PDF-1.4\n${nom}\n`));

test("les quatre modèles résolvent leurs colonnes et clés dans chaque école", () => {
    const modeles = [
        [EquipeProjetFiliere, ["id_equipe"]],
        [MembreEquipeProjetFiliere, ["id_projet", "id_etudiant"]],
        [RenduProjetFiliere, ["id_rendu"]],
        [FichierRenduProjetFiliere, ["id_rendu"]],
    ];
    for (const ecole of [etablissementParDefaut(), ecoleB]) {
        dansEtablissement(ecole, () => {
            for (const [modele, cles] of modeles) {
                expect(modele.sequelize).toBe(ecole.sequelize);
                expect(modele.primaryKeyAttributes).toEqual(cles);
                for (const [nom, attribut] of Object.entries(modele.getAttributes())) {
                    expect(attribut).toMatchObject({ field: nom, fieldName: nom });
                }
            }
            const { target, sourceKeyField, identifierField } = RenduProjetFiliere.associations.fichier;
            expect(target).toBe(ecole.modeles.FichierRenduProjetFiliere);
            expect([sourceKeyField, identifierField]).toEqual(["id_rendu", "id_rendu"]);
        });
    }
});

test("0118 rejouable après DDL partiel, données V1 préservées et marche arrière protégée", async () => {
    const p = await creer(alpha);
    const piece = `${projetUrl(p)}/fichiers/1`;
    const original = await alpha.gestion("put", `${piece}?nom=Consigne.pdf`).set("Content-Type", "application/pdf")
        .send(Buffer.from("%PDF-1.4\nConsigne fictive")).expect(200);
    const lecture = await alpha.gestion("get", piece).set("Range", "bytes=0-7").expect(206);
    const queryInterface = connexion.getQueryInterface();
    await down({ queryInterface });
    expect((await queryInterface.describeTable("JalonsProjetFiliere")).type_livrable).toBeUndefined();
    let creations = 0;
    const ddlInterrompu = { query: async (sql) => {
        if (++creations === 3) throw new Error("DDL interrompu");
        return connexion.query(sql);
    } };
    await expect(up({ queryInterface, sequelize: ddlInterrompu })).rejects.toThrow("DDL interrompu");
    expect(await queryInterface.tableExists("MembresEquipeProjetFiliere")).toBe(true);
    expect(await queryInterface.tableExists("RendusProjetFiliere")).toBe(false);
    await up({ queryInterface });
    await up({ queryInterface });
    const detail = await alpha.gestion("get", projetUrl(p)).expect(200);
    expect(detail.body.jalons).toEqual(p.jalons);
    expect(detail.body.pieces_jointes[0]).toEqual(original.body);
    await alpha.gestion("get", piece).set("Range", "bytes=0-7").expect(206).expect("ETag", lecture.headers.etag);
    await ouvrir(alpha, p);
    await expect(down({ queryInterface })).rejects.toThrow("refusé");
    expect(await queryInterface.tableExists("FichiersRenduProjetFiliere")).toBe(true);
    await alpha.gestion("delete", projetUrl(p)).expect(204);
});

test("références composées, propriétaire unique et absence de lecture entre les deux hôtes", async () => {
    // Aligne les identifiants des deux écoles après la création du projet V1 dans la première.
    const ancien = await creer(beta);
    await beta.gestion("delete", projetUrl(ancien)).expect(204);
    const a = await creer(alpha);
    const b = await creer(beta);
    expect(a.id_projet).toBe(b.id_projet);
    expect(a.jalons[0].id_jalon).toBe(b.jalons[0].id_jalon);
    await ouvrir(alpha, a);
    await ouvrir(beta, b);
    const sa = await deposer(alpha.etudiant, a, "Alpha.pdf").expect(200);
    const sb = await deposer(beta.etudiant, b, "Beta.pdf").expect(200);
    expect(sa.body.id_rendu).toBe(sb.body.id_rendu);
    const octets = fichierUrl(a, sa.body);
    await alpha.etudiant("get", octets, HOTE_B).expect(401);
    await beta.etudiant("get", octets, HOTE_A).expect(401);
    const [pa, pb] = await Promise.all([alpha.etudiant("get", octets).set("Range", "bytes=0-7").expect(206),
        beta.etudiant("get", octets).set("Range", "bytes=0-7").expect(206)]);
    expect(pa.headers.etag).not.toBe(pb.headers.etag);

    const autre = await creer(alpha);
    const equipe = await EquipeProjetFiliere.create({ id_projet: autre.id_projet, id_responsable: alpha.idEtudiant });
    await expect(MembreEquipeProjetFiliere.create({
        id_projet: a.id_projet, id_equipe: equipe.id_equipe, id_etudiant: alpha.idEtudiant,
    })).rejects.toThrow();
    const valeurs = {
        id_projet: a.id_projet, id_jalon: a.jalons[0].id_jalon,
        id_deposant: alpha.idEtudiant, canal: "numerique", confirme_le: new Date(), retard: false,
        version: "54cbc488-d1b8-4ccb-bf2b-1ec19781db25",
    };
    await expect(RenduProjetFiliere.create(valeurs)).rejects.toThrow();
    await expect(RenduProjetFiliere.create({ ...valeurs, id_equipe: equipe.id_equipe })).rejects.toThrow();
    await expect(RenduProjetFiliere.create({ ...valeurs, id_etudiant: alpha.idEtudiant })).rejects.toThrow();
    await expect(RenduProjetFiliere.create({ ...valeurs, id_projet: autre.id_projet, id_etudiant: alpha.idEtudiant })).rejects.toThrow();
});
