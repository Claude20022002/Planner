import {
    Affectation,
    Appartenir,
    Cours,
    CoursComposante,
    Devoir,
    Enseignement,
    EnseignementEnseignant,
    Filiere,
    Groupe,
    SectionCours,
    SupportCours,
} from "../../../models/index.js";
import { resetRateLimiters } from "../../../middleware/rateLimiterMiddleware.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { definirClientStudyLib } from "../../../services/cours/studylib.js";
import { definirClientClassQuiz } from "../../../services/quiz/devoirs.js";
import { closeDatabase, createUser, createPlanningFixture, loginAs, resetDatabase } from "../helpers/testApp.js";

/**
 * ADM-01, lot P7 (annexe adm-01-routes.md, R85 à R91 et R128 à R147) : chaque route des devoirs et de
 * l'espace de cours exige un droit nommé avant d'atteindre le service. Trois vérifications par ligne :
 *  1. un rôle admis par l'annexe passe (il atteint le service, qui répond son statut) ;
 *  2. un rôle hors matrice reçoit 403 `DROIT_REQUIS` ;
 *  3. l'objet d'une autre classe (ou d'une autre filière pour le responsable pédagogique) reçoit 404,
 *     comme un objet qui n'existe pas.
 * Les rôles déjà couverts par les suites de domaine (enseignant, étudiant) ne sont pas rejoués ici
 * quand l'annexe ajoute un rôle : intervenant affecté (R128, R133, R135 à R137, R146), direction et
 * vie scolaire (R135 à R137), observateur dans sa portée (R128, R133), responsable pédagogique.
 * StudyLib et ClassQuiz sont remplacés par des faux : aucune requête ne sort de la machine.
 */

const QUIZ_ID = "3c98bb3c-b762-47ce-a418-e8daf3c7d3ed";
const QUESTIONS = [{ question: "Quelle fonction affiche du texte ?", time: "20", type: "ABCD", answers: [{ right: false, answer: "echo()" }, { right: true, answer: "print()" }] }];
const demain = () => new Date(Date.now() + 24 * 3600 * 1000).toISOString();

let admin, prof, profAutre, intervenant, etudiant, etudiantAutre;
let fixture, cours, groupe, autreGroupe, filiereB, coursHors, groupeHors;
let sectionA, sectionVolante, sectionB, supportA, supportVolant, supportB, supportDoc, devoirA, devoirB, devoirSuppr;
let clients;

const reponse = (status, corps) => new Response(corps === undefined ? null : JSON.stringify(corps), { status, headers: { "Content-Type": "application/json" } });

// Faux StudyLib : dépôt (POST), recherche de la Bibliothèque (GET), lecture et publication d'un document
const fauxStudyLib = async (url, options) => {
    const chemin = new URL(url).pathname.replace(/^\/api/, "");
    let corps = "";
    if (options.body) for await (const morceau of options.body) corps += morceau;
    const titre = /name="title"\r\n\r\n([^\r]*)/.exec(corps)?.[1] ?? "Document";
    if (options.method === "POST" && chemin === "/classe/documents") {
        return reponse(201, { data: { id: crypto.randomUUID(), title: titre, mime_type: "application/pdf", file_size: 1000, module: { code: cours.code_cours } } });
    }
    if (options.method === "GET" && chemin === "/documents/search") return reponse(200, { data: [] });
    const m = /^\/classe\/documents\/([^/]+)(\/publier)?$/.exec(chemin);
    if (m) {
        if (options.method === "DELETE") return reponse(204);
        return reponse(200, { data: { id: m[1], title: "Document", visibility: "school", module: { code: cours.code_cours } } });
    }
    return reponse(404, { message: "Not Found" });
};

// Faux ClassQuiz : les quiz de l'enseignant et le quiz donné en devoir
const fauxClassQuiz = async (chemin) => {
    if (chemin.startsWith("/api/v1/hestim/quizzes")) return [{ id: QUIZ_ID, titre: "Quiz", nb_questions: QUESTIONS.length }];
    if (chemin.startsWith(`/api/v1/hestim/quiz/${QUIZ_ID}`)) return { id: QUIZ_ID, titre: "Quiz", questions: QUESTIONS };
    return null;
};

/** Compte du personnel : deux rôles ne se cumulent pas au choix du test, on remplace l'ancien. */
const personnel = async (roles, portees = [], fin_le = null) => {
    const compte = await createUser("enseignant");
    await remplacerRoles(admin, compte.id_user, { roles, portees, fin_le });
    return compte;
};

const classeA = () => `/api/classes/${cours.id_cours}/${groupe.id_groupe}`;
const classeB = () => `/api/classes/${cours.id_cours}/${autreGroupe.id_groupe}`;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    prof = await createUser("enseignant");
    profAutre = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    etudiantAutre = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant: prof, etudiant });
    cours = fixture.cours;
    groupe = fixture.groupe;
    autreGroupe = fixture.autreGroupe;
    await Appartenir.create({ id_user_etudiant: etudiantAutre.id_user, id_groupe: autreGroupe.id_groupe });

    // Intervenant affecté à la classe A (emploi du temps), sans service : il lit, il ne modifie pas
    intervenant = await personnel(["intervenant"]);
    await Affectation.create({ date_seance: "2027-01-11", statut: "planifie", id_cours: cours.id_cours, id_groupe: groupe.id_groupe, id_user_enseignant: intervenant.id_user, id_salle: fixture.salle.id_salle, id_creneau: fixture.creneau.id_creneau, id_user_admin: admin.id_user });

    // Module d'une autre filière : objet hors portée du responsable pédagogique de la filière A
    filiereB = await Filiere.create({ code_filiere: "P7B", nom_filiere: "Contrôle P7 bis", cycle: "master" });
    coursHors = await Cours.create({ code_cours: "INFP7B", nom_cours: "Hors lot", niveau: "M1", volume_horaire: 10, type_cours: "CM", semestre: "S1", id_filiere: filiereB.id_filiere });
    groupeHors = await Groupe.create({ nom_groupe: "P7B-M1", niveau: "M1", effectif: 10, annee_scolaire: "2026-2027", id_filiere: filiereB.id_filiere });

    // Service de prof dans le module : il peut y donner un devoir (R87)
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "td" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 20 });
    await enseignement.setGroupes([groupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: prof.id_user, role: "principal", statut_service: "accepte" });

    // Sections et supports des deux classes, et objets jetables pour les suppressions
    const section = (jeu, titre) => SectionCours.create({ id_cours: cours.id_cours, id_groupe: jeu.id_groupe, titre, ordre: 0, id_user_auteur: prof.id_user });
    const lien = (sec, titre) => SupportCours.create({ type: "lien", titre, url: "https://exemple.org/p7", id_section: sec.id_section, ordre: 0, id_user_auteur: prof.id_user });
    sectionA = await section(groupe, "Séance 1");
    sectionVolante = await section(groupe, "Séance à supprimer");
    sectionB = await section(autreGroupe, "Séance du TD2");
    supportA = await lien(sectionA, "Lien A");
    supportVolant = await lien(sectionA, "Lien à retirer");
    supportB = await lien(sectionB, "Lien B");
    supportDoc = await SupportCours.create({ type: "document", titre: "Document de classe", id_document: "doc-p7", type_mime: "application/pdf", taille: 1000, id_section: sectionA.id_section, ordre: 1, id_user_auteur: prof.id_user });

    const devoir = (titre, idCours, idGroupe, auteur) => Devoir.create({ type: "quiz", titre, quiz_id: QUIZ_ID, questions: QUESTIONS, id_cours: idCours, id_groupe: idGroupe, id_user_enseignant: auteur, date_limite: demain() });
    devoirA = await devoir("Quiz de la classe A", cours.id_cours, groupe.id_groupe, prof.id_user);
    devoirB = await devoir("Quiz d'une autre filière", coursHors.id_cours, groupeHors.id_groupe, profAutre.id_user);
    devoirSuppr = await devoir("Quiz à supprimer", cours.id_cours, groupe.id_groupe, prof.id_user);

    definirClientStudyLib(fauxStudyLib);
    definirClientClassQuiz(fauxClassQuiz);

    // Clients : chaque connexion remet le compteur du limiteur à zéro (une par rôle)
    clients = {};
    const comptes = {
        enseignant: prof,
        enseignant_autre: profAutre,
        intervenant,
        direction: await personnel(["direction"]),
        vie_scolaire: await personnel(["vie_scolaire"]),
        ped: await personnel(["resp_pedagogique"], [{ type: "filiere", id_filiere: fixture.filiere.id_filiere }]),
        ped_hors: await personnel(["resp_pedagogique"], [{ type: "filiere", id_filiere: filiereB.id_filiere }]),
        observateur: await personnel(["observateur"], [{ role: "observateur", type: "filiere", id_filiere: fixture.filiere.id_filiere }], new Date(Date.now() + 30 * 24 * 3600 * 1000)),
        etudiant,
        etudiant_autre: etudiantAutre,
        hors_matrice: await personnel(["comptabilite"]),
    };
    for (const [nom, compte] of Object.entries(comptes)) {
        await resetRateLimiters();
        clients[nom] = await loginAs(compte);
    }
});

afterAll(async () => {
    definirClientStudyLib(null);
    definirClientClassQuiz(null);
    await closeDatabase();
});

beforeEach(resetRateLimiters);

/** Une requête de la ligne : GET, corps JSON, ou dépôt multipart (fichiers, jamais lus par Planner). */
const requete = async (client, l) => {
    const url = l.url();
    if (l.multipart) return client.agent.post(url).set("X-CSRF-Token", client.csrf).field("title", "Document").attach("file", Buffer.from("%PDF-1.4\n%%EOF\n"), "document.pdf");
    if (l.m === "get") return client.get(url);
    return client.send(l.m, url, l.corps ? await l.corps() : {});
};

const idsSections = async () => (await SectionCours.findAll({ where: { id_cours: cours.id_cours, id_groupe: groupe.id_groupe }, attributes: ["id_section"], raw: true })).map((s) => s.id_section);

/**
 * Une ligne de l'annexe : droit, rôle admis, requête, statut attendu du service, et le cas hors
 * classe/hors portée (404, 403 pour un module où l'enseignant ne donne pas de devoir).
 */
const LIGNES = [
    { id: "R85", droit: "devoirs.lire", acteur: "enseignant", m: "get", url: () => "/api/devoirs/quiz-disponibles", statut: 200 },
    { id: "R86", droit: "devoirs.lire", acteur: "enseignant", m: "get", url: () => "/api/devoirs", statut: 200 },
    {
        id: "R87", droit: "devoirs.lire", acteur: "enseignant", m: "post", statut: 201,
        url: () => "/api/devoirs",
        corps: () => ({ quiz_id: QUIZ_ID, id_cours: cours.id_cours, id_groupe: groupe.id_groupe, date_limite: demain() }),
        hors: () => ({ acteur: "enseignant", m: "post", statut: 403, url: () => "/api/devoirs", corps: () => ({ quiz_id: QUIZ_ID, id_cours: coursHors.id_cours, id_groupe: groupeHors.id_groupe, date_limite: demain() }) }),
    },
    { id: "R88", droit: "devoirs.lire", acteur: "enseignant", m: "get", url: () => `/api/devoirs/${devoirA.id_devoir}`, statut: 200, hors: () => ({ acteur: "ped", m: "get", url: () => `/api/devoirs/${devoirB.id_devoir}` }) },
    { id: "R89", droit: "devoirs.rendre", acteur: "etudiant", m: "post", url: () => `/api/devoirs/${devoirA.id_devoir}/rendu`, corps: () => ({ reponses: [1] }), statut: 201, hors: () => ({ acteur: "etudiant_autre", m: "post", url: () => `/api/devoirs/${devoirA.id_devoir}/rendu`, corps: () => ({ reponses: [1] }) }) },
    { id: "R90", droit: "devoirs.lire", acteur: "enseignant", m: "get", url: () => `/api/devoirs/${devoirA.id_devoir}/resultats`, statut: 200, hors: () => ({ acteur: "ped", m: "get", url: () => `/api/devoirs/${devoirB.id_devoir}/resultats` }) },
    { id: "R91", droit: "devoirs.ecrire", acteur: "enseignant", m: "delete", url: () => `/api/devoirs/${devoirSuppr.id_devoir}`, statut: 200, hors: () => ({ acteur: "ped", m: "delete", url: () => `/api/devoirs/${devoirB.id_devoir}`, statut: 403 }) },
    { id: "R128", droit: "espace_cours.lire", acteur: "intervenant", m: "get", url: () => `${classeA()}/supports`, statut: 200, hors: () => ({ acteur: "enseignant", m: "get", url: () => `${classeB()}/supports` }) },
    { id: "R129", droit: "espace_cours.ecrire", acteur: "enseignant", m: "post", url: () => `${classeA()}/sections`, corps: () => ({ titre: "Séance 2" }), statut: 201, hors: () => ({ acteur: "enseignant", m: "post", url: () => `${classeB()}/sections`, corps: () => ({ titre: "Ailleurs" }) }) },
    { id: "R130", droit: "espace_cours.ecrire", acteur: "enseignant", m: "put", url: () => `${classeA()}/sections/ordre`, corps: async () => ({ ids: await idsSections() }), statut: 204, hors: () => ({ acteur: "enseignant", m: "put", url: () => `${classeB()}/sections/ordre`, corps: () => ({ ids: [] }) }) },
    { id: "R131", droit: "espace_cours.ecrire", acteur: "enseignant", multipart: true, url: () => `${classeA()}/fichiers`, statut: 201, hors: () => ({ acteur: "enseignant", multipart: true, url: () => `${classeB()}/fichiers` }) },
    { id: "R132", droit: "espace_cours.ecrire", acteur: "enseignant", m: "post", url: () => `${classeA()}/liens`, corps: () => ({ titre: "Lien", url: "https://exemple.org" }), statut: 201, hors: () => ({ acteur: "enseignant", m: "post", url: () => `${classeB()}/liens`, corps: () => ({ titre: "Lien", url: "https://exemple.org" }) }) },
    { id: "R133", droit: "espace_cours.lire", acteur: "observateur", m: "get", url: () => `${classeA()}/bibliotheque?q=algo`, statut: 200, hors: () => ({ acteur: "enseignant", m: "get", url: () => `${classeB()}/bibliotheque?q=algo` }) },
    { id: "R134", droit: "espace_cours.ecrire", acteur: "enseignant", m: "post", url: () => `${classeA()}/bibliotheque`, corps: () => ({ id_document: "doc-epingle" }), statut: 201, hors: () => ({ acteur: "enseignant", m: "post", url: () => `${classeB()}/bibliotheque`, corps: () => ({ id_document: "doc-epingle" }) }) },
    { id: "R135", droit: "espace_cours.lire", acteur: "vie_scolaire", m: "get", url: () => `${classeA()}/appels`, statut: 200, hors: () => ({ acteur: "ped_hors", m: "get", url: () => `${classeA()}/appels` }) },
    { id: "R136", droit: "espace_cours.lire", acteur: "direction", m: "get", url: () => `${classeA()}/eleves`, statut: 200, hors: () => ({ acteur: "ped_hors", m: "get", url: () => `${classeA()}/eleves` }) },
    { id: "R137", droit: "espace_cours.lire", acteur: "vie_scolaire", m: "get", url: () => `${classeA()}/presences.csv`, statut: 200, hors: () => ({ acteur: "ped_hors", m: "get", url: () => `${classeA()}/presences.csv` }) },
    { id: "R138", droit: "espace_cours.ecrire", acteur: "enseignant", m: "put", url: () => `/api/sections-cours/${sectionA.id_section}`, corps: () => ({ titre: "Séance 1 bis" }), statut: 200, hors: () => ({ acteur: "enseignant", m: "put", url: () => `/api/sections-cours/${sectionB.id_section}`, corps: () => ({ titre: "Ailleurs" }) }) },
    { id: "R139", droit: "espace_cours.ecrire", acteur: "enseignant", m: "delete", url: () => `/api/sections-cours/${sectionVolante.id_section}`, statut: 204, hors: () => ({ acteur: "enseignant", m: "delete", url: () => `/api/sections-cours/${sectionB.id_section}` }) },
    { id: "R140", droit: "espace_cours.ecrire", acteur: "enseignant", multipart: true, url: () => `/api/sections-cours/${sectionA.id_section}/fichiers`, statut: 201, hors: () => ({ acteur: "enseignant", multipart: true, url: () => `/api/sections-cours/${sectionB.id_section}/fichiers` }) },
    { id: "R141", droit: "espace_cours.ecrire", acteur: "enseignant", m: "post", url: () => `/api/sections-cours/${sectionA.id_section}/liens`, corps: () => ({ titre: "Lien", url: "https://exemple.org" }), statut: 201, hors: () => ({ acteur: "enseignant", m: "post", url: () => `/api/sections-cours/${sectionB.id_section}/liens`, corps: () => ({ titre: "Lien", url: "https://exemple.org" }) }) },
    { id: "R142", droit: "espace_cours.ecrire", acteur: "enseignant", m: "post", url: () => `/api/sections-cours/${sectionA.id_section}/bibliotheque`, corps: () => ({ id_document: "doc-bibliotheque" }), statut: 201, hors: () => ({ acteur: "enseignant", m: "post", url: () => `/api/sections-cours/${sectionB.id_section}/bibliotheque`, corps: () => ({ id_document: "doc-bibliotheque" }) }) },
    { id: "R143", droit: "espace_cours.ecrire", acteur: "enseignant", m: "put", url: () => `/api/supports-cours/${supportA.id_support}`, corps: () => ({ titre: "Lien A bis" }), statut: 200, hors: () => ({ acteur: "enseignant", m: "put", url: () => `/api/supports-cours/${supportB.id_support}`, corps: () => ({ titre: "Lien B bis" }) }) },
    { id: "R144", droit: "espace_cours.ecrire", acteur: "enseignant", m: "delete", url: () => `/api/supports-cours/${supportVolant.id_support}`, statut: 204, hors: () => ({ acteur: "enseignant", m: "delete", url: () => `/api/supports-cours/${supportB.id_support}` }) },
    { id: "R145", droit: "espace_cours.ecrire", acteur: "enseignant", m: "post", url: () => `/api/supports-cours/${supportDoc.id_support}/publier`, statut: 200, hors: () => ({ acteur: "enseignant", m: "post", url: () => `/api/supports-cours/${supportB.id_support}/publier` }) },
    { id: "R146", droit: "espace_cours.lire", acteur: "intervenant", m: "get", url: () => `/api/supports-cours/${supportA.id_support}/ouvrir`, statut: 200, hors: () => ({ acteur: "intervenant", m: "get", url: () => `/api/supports-cours/${supportB.id_support}/ouvrir` }) },
    { id: "R147", droit: "espace_cours.lire", acteur: "etudiant", m: "get", url: () => "/api/etudiant/cours", statut: 200 },
];

test.each(LIGNES)("$id — $droit : rôle admis, rôle hors matrice, objet hors classe", async (l) => {
    // 1. Un rôle admis par l'annexe atteint le service, qui répond son propre statut
    expect((await requete(clients[l.acteur], l)).status).toBe(l.statut);

    // 2. Un rôle hors de la matrice est arrêté par la garde, quel que soit l'objet
    const refus = await requete(clients.hors_matrice, l);
    expect(refus.status).toBe(403);
    expect(refus.body.code).toBe("DROIT_REQUIS");

    // 3. L'objet d'une autre classe (ou d'une autre filière) est introuvable, comme un objet absent
    if (l.hors) {
        const h = l.hors();
        expect((await requete(clients[h.acteur ?? l.acteur], h)).status).toBe(h.statut ?? 404);
    }
});

test("R135 à R137 : l'observateur ne lit pas l'assiduité (des noms d'étudiants, A9), la vie scolaire si", async () => {
    for (const url of [`${classeA()}/appels`, `${classeA()}/eleves`, `${classeA()}/presences.csv`]) {
        expect((await clients.observateur.get(url)).status).toBe(404);
        expect((await clients.vie_scolaire.get(url)).status).toBe(200);
    }
});

test("R128 : l'intervenant lit la classe où il est affecté, pas celle du collègue, et ne publie rien", async () => {
    expect((await clients.intervenant.get(`${classeA()}/supports`)).body.gere).toBe(false);
    expect((await clients.intervenant.get(`${classeB()}/supports`)).status).toBe(404);
    const depot = await requete(clients.intervenant, { multipart: true, url: () => `${classeA()}/fichiers` });
    expect(depot.status).toBe(403);
});

test("R88 et R90 : le responsable pédagogique lit le devoir de sa filière, pas celui d'une autre", async () => {
    expect((await clients.ped.get(`/api/devoirs/${devoirA.id_devoir}`)).status).toBe(200);
    expect((await clients.ped.get(`/api/devoirs/${devoirB.id_devoir}`)).status).toBe(404);
    expect((await clients.ped.get(`/api/devoirs/${devoirA.id_devoir}/resultats`)).status).toBe(200);
});

test("R129 : l'étudiant de la classe ne crée pas de section (403), l'enseignant du TD2 non plus (404)", async () => {
    const etu = await clients.etudiant.send("post", `${classeA()}/sections`, { titre: "Section d'étudiant" });
    expect(etu.status).toBe(403);
    expect(etu.body.code).toBe("DROIT_REQUIS");
    expect((await clients.enseignant_autre.send("post", `${classeA()}/sections`, { titre: "Section d'un collègue" })).status).toBe(404);
});
