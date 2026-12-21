// ADM-01, lot c2a (annexe adm-01-routes.md, lignes R44 à R200) : contre-épreuves du référentiel.
// Trois assertions par ligne — rôle admis : passe ; rôle non admis : 403 DROIT_REQUIS ; objet hors
// portée du rôle 4 : 404, indiscernable d'un objet absent. Les listes du rôle 4 sont filtrées
// (R27, R31 et R118 ont leur fichier ou leur test propre ci-dessous).
import { Cours, CoursComposante, Enseignement, EnseignementGroupe, Filiere, Groupe } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "../helpers/testApp.js";

const COMPTES = {};
const CLIENTS = {};

/** Compte du jeu d'essai : rôle compatible, puis rôles et portées réels (ADM-01, § 4.6). */
const compte = async (cle, ancien, roles, portees = [], finLe = null) => {
    const user = await createUser(ancien);
    await remplacerRoles(COMPTES.admin, user.id_user, { roles, portees, fin_le: finLe });
    COMPTES[cle] = user;
};

/** Requête avec la session d'un compte du jeu d'essai (connexion gardée en mémoire). */
const appel = async (cle, methode, chemin, corps) => {
    CLIENTS[cle] ??= await loginAs(COMPTES[cle]);
    const client = CLIENTS[cle];
    // Toute écriture passe par send() : sans l'en-tête X-CSRF-Token, elle serait refusée (403)
    return corps === undefined && ["get", "head"].includes(methode) ? client.agent[methode](chemin) : client.send(methode, chemin, corps);
};

let f1;
let f2;
let groupeA;
let groupeB;
let cours1;
let cours2;
let composante1;
let enseignement1;
let coursL1;
let groupeL1;
let composanteL1;
let enseignementL1;
let enseignementMixte;
const jetables = {};

const creer = async (cle, chemin, corps, admis = "admin") => {
    const res = await appel(admis, "post", chemin, corps);
    if (res.status >= 400) throw new Error(`Jeu d'essai : ${cle} refuse (${res.status}) ${JSON.stringify(res.body)}`);
    // Les créations répondent { message, objet } : on ne garde que l'objet créé
    const objet = ["composante", "creneau", "campus", "filiere", "groupe", "cours"].map((nom) => res.body[nom]).find(Boolean) ?? res.body;
    jetables[cle] = objet.id_composante ?? objet.id_cours ?? objet.id_groupe ?? objet.id_filiere ?? objet.id_creneau ?? objet.id_campus ?? objet.id;
    return objet;
};

beforeAll(async () => {
    await resetDatabase();
    COMPTES.admin = await createUser("admin");
    await compte("dir", "enseignant", ["direction"]);
    await compte("sco", "enseignant", ["scolarite"]);
    await compte("sal", "enseignant", ["resp_salles"]);
    await compte("pln", "enseignant", ["resp_planification"], [{ role: "resp_planification", type: "ecole" }]);
    await compte("pedEcole", "enseignant", ["resp_pedagogique"], [{ role: "resp_pedagogique", type: "ecole" }]);
    await compte("obs", "enseignant", ["observateur"], [{ role: "observateur", type: "ecole" }], "2027-06-30");
    await compte("ens", "enseignant", ["enseignant"]);
    await compte("etu", "etudiant", ["etudiant"]);
    await compte("cpt", "enseignant", ["comptabilite"]);

    f1 = await Filiere.create({ code_filiere: "RF1", nom_filiere: "Référentiel un", cycle: "licence" });
    f2 = await Filiere.create({ code_filiere: "RF2", nom_filiere: "Référentiel deux", cycle: "master" });
    await compte("pedF1", "enseignant", ["resp_pedagogique"], [{ role: "resp_pedagogique", type: "filiere", id_filiere: f1.id_filiere }]);
    await compte("pedF2", "enseignant", ["resp_pedagogique"], [{ role: "resp_pedagogique", type: "filiere", id_filiere: f2.id_filiere }]);
    const porteeL3 = { type: "filiere_niveau", id_filiere: f1.id_filiere, niveau: "L3" };
    await compte("pedL3", "enseignant", ["resp_pedagogique"], [{ ...porteeL3, role: "resp_pedagogique" }]);
    await compte("obsL3", "enseignant", ["observateur"], [{ ...porteeL3, role: "observateur" }], "2027-06-30");

    const groupe = (nom, niveau, filiere) =>
        Groupe.create({ nom_groupe: nom, niveau, effectif: 20, annee_scolaire: "2026-2027", id_filiere: filiere.id_filiere });
    groupeA = await groupe("RF1-L3", "L3", f1);
    groupeB = await groupe("RF2-M1", "M1", f2);
    groupeL1 = await groupe("RF1-L1", "L1", f1);
    const cours = (code, niveau, filiere) => Cours.create({
        code_cours: code, nom_cours: `Module ${code}`, niveau, volume_horaire: 30, type_cours: "CM", semestre: "S1", id_filiere: filiere.id_filiere,
    });
    cours1 = await cours("RC1", "L3", f1);
    cours2 = await cours("RC2", "M1", f2);
    coursL1 = await cours("RC3", "L1", f1);

    composante1 = await creer("composante", `/api/cours/${cours1.id_cours}/composantes`, { type: "CM", volume_heures: 30 });
    composanteL1 = await CoursComposante.create({ id_cours: coursL1.id_cours, type: "CM", volume_heures: 30 });
    const composanteMixte = await CoursComposante.create({ id_cours: cours1.id_cours, type: "Projet", volume_heures: 30 });
    const enseignement = async (composante, groupe) => {
        const objet = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 30 });
        await EnseignementGroupe.create({ id_enseignement: objet.id_enseignement, id_groupe: groupe.id_groupe });
        return objet;
    };
    enseignement1 = await enseignement(composante1, groupeA);
    enseignementL1 = await enseignement(composanteL1, groupeL1);
    enseignementMixte = await enseignement(composanteMixte, groupeL1);

    await creer("campus", "/api/campus", { code: "J", nom: "Campus jetable" });
    await creer("creneau", "/api/creneaux", { jour_semaine: "lundi", heure_debut: "08:00", heure_fin: "09:00", duree_minutes: 60 });
    await creer("filiere", "/api/filieres", { code_filiere: "RJ", nom_filiere: "Filière jetable", cycle: "licence" });
    await creer("groupe", "/api/groupes", { nom_groupe: "RJ-L1", niveau: "L1", effectif: 10, annee_scolaire: "2026-2027", id_filiere: f1.id_filiere });
    await creer("cours", "/api/cours", {
        code_cours: "RJC", nom_cours: "Module jetable", niveau: "L1", volume_horaire: 20, type_cours: "CM", semestre: "S1", id_filiere: f1.id_filiere,
    });
    await creer("composanteJetable", `/api/cours/${cours1.id_cours}/composantes`, { type: "TD", volume_heures: 20 });
});

afterAll(async () => {
    await closeDatabase();
});

const LIGNES = [
    // [ligne, méthode, chemin, corps, compte admis, compte non admis]
    ["R46", "put", "/api/campus/trajets", { id_campus_a: 1, id_campus_b: 2, minutes: 15 }, "sal", "etu"],
    ["R47", "post", "/api/campus", { code: "K", nom: "Campus bis" }, "sal", "ens"],
    ["R48", "put", "/api/campus/:id", () => ({ nom: "Campus renommé" }), "sal", "cpt"],
    ["R62", "post", "/api/cours", {
        code_cours: "RC9", nom_cours: "Module neuf", niveau: "L3", volume_horaire: 20, type_cours: "CM", semestre: "S1", id_filiere: null,
    }, "sco", "etu"],
    ["R69", "post", "/api/creneaux", { jour_semaine: "mardi", heure_debut: "08:00", heure_fin: "09:00", duree_minutes: 60 }, "pln", "sco"],
    ["R184", "post", "/api/filieres", { code_filiere: "RK", nom_filiere: "Filière bis", cycle: "licence" }, "pedEcole", "sco"],
    ["R198", "post", "/api/groupes", { nom_groupe: "RJ-L2", niveau: "L2", effectif: 10, annee_scolaire: "2026-2027", id_filiere: null }, "sco", "sal"],
];

test.each(LIGNES)("%s : rôle admis passe, rôle non admis reçoit 403 DROIT_REQUIS", async (ligne, methode, chemin, corps, admis, refuse) => {
    const url = chemin
        .replace(":id", jetables.campus ?? 0)
        .replace(":id", jetables.cours ?? 0);
    const charge = typeof corps === "function" ? corps() : { ...corps, id_filiere: corps.id_filiere === null ? f1.id_filiere : corps.id_filiere };
    const passage = await appel(admis, methode, url, charge);
    expect([200, 201]).toContain(passage.status);
    const refus = await appel(refuse, methode, url, charge);
    expect(refus.status).toBe(403);
    expect(refus.body.code).toBe("DROIT_REQUIS");
});

test("R50, R63, R66, R122, R199 : le rôle 4 hors portée reçoit 404, indiscernable d'un objet absent", async () => {
    const cas = [
        ["R50", "put", `/api/composantes/${jetables.composanteJetable}`, { volume_heures: 21 }],
        ["R63", "put", `/api/cours/${cours1.id_cours}`, { nom_cours: "Module un bis" }],
        ["R66", "post", `/api/cours/${cours1.id_cours}/composantes`, { type: "TP", volume_heures: 10 }],
        ["R122", "put", `/api/enseignements/${enseignement1.id_enseignement}`, { heures_prevues: 20 }],
        ["R199", "put", `/api/groupes/${groupeA.id_groupe}`, { effectif: 21 }],
    ];
    for (const [_ligne, methode, chemin, corps] of cas) {
        const dedans = await appel("pedF1", methode, chemin, corps);
        expect([200, 201]).toContain(dedans.status);
        const dehors = await appel("pedF2", methode, chemin, corps);
        const absent = await appel("pedF2", methode, chemin.replace(/\d+$/, "999999"), corps);
        expect(dehors.status).toBe(404);
        expect(dehors.body).toEqual(absent.body);
    }
});

test("R118 : DIR lit les enseignements, PED et OBS dans leur portée, SCO et PLN sont refusés", async () => {
    const complet = [enseignement1.id_enseignement, enseignementL1.id_enseignement, enseignementMixte.id_enseignement];
    for (const [cle, ids] of [
        ["dir", complet], ["obs", complet], ["pedEcole", complet], ["pedF1", complet],
        ["pedL3", [enseignement1.id_enseignement]], ["obsL3", [enseignement1.id_enseignement]], ["pedF2", []],
    ]) {
        const reponse = await appel(cle, "get", "/api/enseignements");
        expect(reponse.status).toBe(200);
        expect(reponse.body.map((objet) => objet.id_enseignement)).toEqual(ids);
    }
    for (const cle of ["sco", "pln", "ens", "etu"]) {
        const refuse = await appel(cle, "get", "/api/enseignements");
        expect(refuse.status).toBe(403);
        expect(refuse.body.code).toBe("DROIT_REQUIS");
    }
});

test("R50, R63, R122 et R199 : le rôle 4 modifie le bon niveau dans sa filière", async () => {
    const cas = [
        ["composantes", composante1.id_composante, composanteL1.id_composante, { volume_heures: 22 }],
        ["cours", cours1.id_cours, coursL1.id_cours, { nom_cours: "Module L3" }],
        ["enseignements", enseignement1.id_enseignement, enseignementL1.id_enseignement, { heures_prevues: 25 }],
        ["groupes", groupeA.id_groupe, groupeL1.id_groupe, { effectif: 22 }],
    ];
    for (const [ressource, dedans, dehors, corps] of cas) {
        expect((await appel("pedL3", "put", `/api/${ressource}/${dedans}`, corps)).status).toBe(200);
        const refus = await appel("pedL3", "put", `/api/${ressource}/${dehors}`, corps);
        const absent = await appel("pedL3", "put", `/api/${ressource}/999999`, corps);
        expect(refus.status).toBe(404);
        expect(refus.body).toEqual(absent.body);
    }
});

test("R63, R122 et R199 : la modification ne peut pas déplacer un objet vers un niveau hors portée", async () => {
    expect((await appel("pedL3", "put", `/api/cours/${cours1.id_cours}`, { niveau: "L1" })).status).toBe(404);
    expect((await appel("pedL3", "put", `/api/groupes/${groupeA.id_groupe}`, { niveau: "L1" })).status).toBe(404);
    expect((await appel("pedL3", "put", `/api/enseignements/${enseignement1.id_enseignement}`, { groupes: [groupeL1.id_groupe] })).status).toBe(404);
});

test("R120 et R124 : la fusion et la lecture des candidats contrôlent les cours et les groupes", async () => {
    const ids = [enseignement1.id_enseignement, enseignementL1.id_enseignement];
    expect((await appel("pedL3", "post", "/api/enseignements/fusionner", { ids })).status).toBe(404);
    expect((await appel("pedL3", "get", `/api/enseignements/${enseignement1.id_enseignement}/candidats`)).status).toBe(200);
    expect((await appel("pedL3", "get", `/api/enseignements/${enseignementMixte.id_enseignement}/candidats`)).status).toBe(404);
});

test("R119 : la génération par filière exige une portée couvrant tous ses niveaux", async () => {
    const corps = { id_filiere: f1.id_filiere, id_periode: 1, niveau: "L3" };
    expect((await appel("pedL3", "post", "/api/enseignements/generer", corps)).status).toBe(404);
});

test("R51, R64, R71, R186, R200 : la suppression hors portée est refusée (404) et la suppression admise passe", async () => {
    expect((await appel("pedF2", "delete", `/api/groupes/${groupeA.id_groupe}`)).status).toBe(404);
    expect((await appel("pedF2", "delete", `/api/cours/${cours1.id_cours}`)).status).toBe(404);
    expect((await appel("pedF2", "delete", `/api/composantes/${jetables.composanteJetable}`)).status).toBe(404);
    expect((await appel("sco", "delete", `/api/composantes/${jetables.composanteJetable}`)).status).toBe(200);
    expect((await appel("sco", "delete", `/api/cours/${jetables.cours}`)).status).toBe(200);
    expect((await appel("sco", "delete", `/api/groupes/${jetables.groupe}`)).status).toBe(200);
    expect((await appel("pln", "delete", `/api/creneaux/${jetables.creneau}`)).status).toBe(200);
    expect((await appel("pedEcole", "delete", `/api/filieres/${jetables.filiere}`)).status).toBe(200);
    expect((await appel("sal", "delete", `/api/campus/${jetables.campus}`)).status).toBe(200);
});

test("R179 et R182 : la lecture du référentiel reste ouverte à tout compte connecté", async () => {
    for (const chemin of ["/api/filieres", `/api/filieres/${f1.id_filiere}`, `/api/filieres/${f1.id_filiere}/responsables`]) {
        expect((await appel("etu", "get", chemin)).status).toBe(200);
        expect((await appel("ens", "get", chemin)).status).toBe(200);
    }
    expect((await appel("etu", "get", "/api/cours")).status).toBe(200);
    expect((await appel("etu", "get", `/api/cours/${cours1.id_cours}/composantes`)).status).toBe(200);
});

test("groupe hors portée : 404 pour le rôle 4 d'une autre filière, 200 pour celui de la filière", async () => {
    expect((await appel("pedF1", "get", "/api/groupes")).status).toBe(200);
    expect((await appel("pedF1", "delete", `/api/groupes/${groupeB.id_groupe}`)).status).toBe(404);
    expect((await appel("pedF1", "delete", `/api/cours/${cours2.id_cours}`)).status).toBe(404);
});
