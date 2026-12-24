// ADM-01 lot d (plan, § 8) : la garde des pages et la grille du site lisent la matrice du serveur, jamais une copie divergente.
import { CODES_ROLES, ROLES_PERSONNEL } from "../../services/habilitations/codes.js";
import { DROITS, droitsDe } from "../../services/habilitations/matrice.js";
import { DROITS_PAGES, ROLES_PERSONNEL as PERSONNEL_DU_SITE } from "../../../frontend/src/components/layouts/navigation/droitsPages.js";
import { pageOuverte } from "../../../frontend/src/utils/droits.js";
import { construireApplications } from "../../../frontend/src/components/applications/catalogue.js";
import { RUBRIQUES } from "../../../frontend/src/components/layouts/navigation/rubriques.js";
import { compte } from "../habilitations/compte.js";

/** Le compte tel que /auth/me le rend au site : ses rôles et les droits que la matrice lui donne. */
const vuParLeSite = (roles, portees = []) => ({ roles, droits: droitsDe(compte(roles, portees)) });
const ecole = (role) => ({ role, type: "ecole" });
const seul = (role, portee = true) => vuParLeSite([role], portee && ["resp_pedagogique", "resp_planification", "observateur"].includes(role) ? [ecole(role)] : []);

const ouvertes = (user) => Object.keys(DROITS_PAGES).filter((page) => pageOuverte(user, page));

test("chaque droit cité par le site existe dans la matrice, chaque rôle cité existe", () => {
    // Une page peut avoir une liste de règles (« un rôle ou un droit » : /documents)
    for (const [page, regle] of Object.entries(DROITS_PAGES).flatMap(([p, r]) => [].concat(r).map((une) => [p, une]))) {
        expect(regle.droits || regle.roles).toBeTruthy();
        for (const droit of regle.droits ?? []) expect([page, Object.hasOwn(DROITS, droit)]).toEqual([page, true]);
        for (const role of regle.roles ?? []) expect([page, CODES_ROLES.includes(role)]).toEqual([page, true]);
    }
});

test("les rôles du personnel du site sont ceux du serveur", () => {
    expect(PERSONNEL_DU_SITE).toEqual(ROLES_PERSONNEL);
});

test("un compte qui n'a qu'un rôle du personnel atteint enfin ses pages (le défaut d'avant le lot d)", () => {
    expect(ouvertes(seul("scolarite"))).toEqual(expect.arrayContaining(["/gestion/etudiants", "/gestion/demandes-report", "/gestion/enseignants"]));
    expect(ouvertes(seul("resp_planification"))).toEqual(expect.arrayContaining(["/gestion/emplois-du-temps", "/gestion/generation-automatique", "/gestion/calendrier"]));
    expect(ouvertes(seul("resp_salles"))).toEqual(expect.arrayContaining(["/gestion/salles", "/gestion/campus", "/reservations", "/gestion/imprevus"]));
    expect(ouvertes(seul("comptabilite"))).toEqual(expect.arrayContaining(["/gestion/suivi"]));
    expect(ouvertes(seul("vie_scolaire"))).toEqual(expect.arrayContaining(["/gestion/signalements-presence", "/appel/:id"]));
});

test("l'administrateur système seul n'ouvre que ses pages : ni étudiants, ni planning, ni appel", () => {
    const sys = seul("admin_systeme");
    expect(ouvertes(sys)).toEqual(expect.arrayContaining(["/gestion/utilisateurs", "/gestion/journal-securite", "/gestion/identite", "/gestion/signatures"]));
    for (const page of ["/gestion/etudiants", "/gestion/emplois-du-temps", "/appel/:id", "/dashboard/admin", "/gestion/suivi"]) expect([page, pageOuverte(sys, page)]).toEqual([page, false]);
});

test("Q2, Q12 et Q1 : la direction a l'ancien tableau, lit groupes et cours, et n'entre pas dans l'appel", () => {
    const dir = seul("direction");
    for (const page of ["/dashboard/admin", "/gestion/groupes", "/gestion/cours", "/gestion/filieres", "/statistiques"]) expect([page, pageOuverte(dir, page)]).toEqual([page, true]);
    for (const page of ["/appel/:id", "/mes-classes/:idCours/:idGroupe"]) expect([page, pageOuverte(dir, page)]).toEqual([page, false]);
    expect(pageOuverte(seul("scolarite"), "/dashboard/admin")).toBe(false);
});

test("Q5 : l'intervenant a l'Espace enseignant, pas le planning de gestion", () => {
    const int = seul("intervenant");
    for (const page of ["/emploi-du-temps/enseignant", "/mes-classes", "/appel/:id", "/studio-quiz", "/jeux", "/mes-services", "/disponibilites", "/demandes-report"]) {
        expect([page, pageOuverte(int, page)]).toEqual([page, true]);
    }
    for (const page of ["/gestion/emplois-du-temps", "/gestion/affectations"]) expect([page, pageOuverte(int, page)]).toEqual([page, false]);
});

test("l'observateur ne lit que des pages de lecture : aucune page qui nomme des étudiants", () => {
    const obs = seul("observateur");
    for (const page of ["/gestion/emplois-du-temps", "/gestion/enseignements", "/gestion/suivi", "/statistiques"]) expect([page, pageOuverte(obs, page)]).toEqual([page, true]);
    for (const page of ["/gestion/etudiants", "/gestion/signalements-presence", "/appel/:id", "/mes-classes", "/gestion/groupes"]) {
        expect([page, pageOuverte(obs, page)]).toEqual([page, false]);
    }
});

test("Q3 : l'étudiant ouvre ses pages « soi » par son rôle, et aucune page du personnel", () => {
    const etu = seul("etudiant");
    for (const page of ["/dashboard/etudiant", "/emploi-du-temps/etudiant", "/mes-cours", "/quiz", "/jeux"]) expect([page, pageOuverte(etu, page)]).toEqual([page, true]);
    for (const page of ["/securite", "/mes-classes", "/studio-quiz", "/gestion/etudiants", "/jeux/sessions/:id"]) expect([page, pageOuverte(etu, page)]).toEqual([page, false]);
});

test("un compte « admin » repris (les huit rôles du personnel) garde toutes les pages de l'administration d'avant", () => {
    const admin = vuParLeSite(ROLES_PERSONNEL, [ecole("resp_pedagogique"), ecole("resp_planification")]);
    const avant = ["/gestion/utilisateurs", "/gestion/enseignants", "/gestion/etudiants", "/gestion/filieres", "/gestion/groupes", "/gestion/salles",
        "/gestion/cours", "/gestion/creneaux", "/gestion/affectations", "/gestion/conflits", "/gestion/demandes-report", "/gestion/generation-automatique",
        "/gestion/campus", "/gestion/calendrier", "/gestion/enseignements", "/gestion/configuration", "/gestion/identite", "/gestion/emplois-du-temps",
        "/securite", "/statistiques", "/reservations", "/gestion/examens", "/gestion/imprevus", "/gestion/suivi", "/gestion/preparation",
        "/gestion/signalements-presence", "/gestion/journal-securite", "/dashboard/admin", "/appel/:id", "/mes-classes/:idCours/:idGroupe", "/appel/:id/projection"];
    expect(avant.filter((page) => !pageOuverte(admin, page))).toEqual([]);
});

test("le portail des documents s'ouvre à l'étudiant, à l'enseignant et aux rôles qui ont un droit de documents", () => {
    for (const role of ["etudiant", "enseignant", "scolarite", "direction"]) expect([role, pageOuverte(seul(role), "/documents")]).toEqual([role, true]);
    for (const role of ["intervenant", "resp_salles", "comptabilite", "observateur", "admin_systeme"]) expect([role, pageOuverte(seul(role), "/documents")]).toEqual([role, false]);
});

test("Q-F4 : le responsable de filière n'entre pas dans Filières ; direction, scolarité et pédagogique d'école y entrent", () => {
    const responsable = vuParLeSite(["enseignant", "resp_pedagogique"], [{ role: "resp_pedagogique", id_filiere: 1, type: "filiere" }]);
    expect(pageOuverte(responsable, "/gestion/filieres")).toBe(false);
    expect(pageOuverte(responsable, "/gestion/groupes")).toBe(true);
    for (const role of ["direction", "scolarite", "resp_pedagogique"]) expect([role, pageOuverte(seul(role), "/gestion/filieres")]).toEqual([role, true]);
});

test("une page nommée mais absente de la table reste fermée", () => {
    expect(pageOuverte(seul("direction"), "/gestion/inconnue")).toBe(false);
    expect(pageOuverte(seul("direction"), null)).toBe(true);
});

// Catalogue (d2) : la grille de chaque compte, calculée par la matrice ; la Bibliothèque de l'école ouverte
const ROLES_SEULS = ["admin_systeme", "direction", "scolarite", "resp_pedagogique", "resp_planification", "resp_salles",
    "comptabilite", "enseignant", "intervenant", "etudiant", "vie_scolaire", "observateur"];
const grille = (user) => construireApplications({ ...user, bibliotheque_active: true }, RUBRIQUES);
const ids = (user) => grille(user).map((a) => a.id);
const APPLICATION_DU_ROLE = { admin_systeme: "systeme", resp_pedagogique: "pedagogie", resp_planification: "planification",
    resp_salles: "salles", intervenant: "enseignant", observateur: "observation" };

test("un compte d'un seul rôle a son application en tête de la grille", () => {
    for (const role of ROLES_SEULS) expect([role, ids(seul(role))[0]]).toEqual([role, APPLICATION_DU_ROLE[role] ?? role]);
});

test("une adresse n'apparaît qu'une fois dans la grille d'un compte, quels que soient ses rôles", () => {
    for (const user of [...ROLES_SEULS.map((r) => seul(r)), vuParLeSite(ROLES_PERSONNEL, [ecole("resp_pedagogique"), ecole("resp_planification")])]) {
        const chemins = grille(user).flatMap((a) => a.rubriques.map((r) => r.path));
        expect(chemins.length).toBe(new Set(chemins).size);
    }
});

test("l'observateur ne voit ni la scolarité, ni la vie scolaire ; l'étudiant, aucune application du personnel", () => {
    expect(ids(seul("observateur"))).not.toEqual(expect.arrayContaining(["scolarite"]));
    expect(ids(seul("observateur"))).not.toContain("vie_scolaire");
    expect(ids(seul("etudiant"))).toEqual(["etudiant", "bibliotheque"]);
    expect(ids(seul("intervenant"))).toEqual(["enseignant", "bibliotheque"]);
});

test("un compte « admin » repris retrouve chaque entrée du menu de l'administration d'avant, une fois", () => {
    const admin = vuParLeSite(ROLES_PERSONNEL, [ecole("resp_pedagogique"), ecole("resp_planification")]);
    const chemins = grille(admin).flatMap((a) => a.rubriques.map((r) => r.path));
    const menuDAvant = ["/dashboard/admin", "/annonces", "/offres-stage", "/conventions-stage", "/gestion/preparation", "/gestion/emplois-du-temps",
        "/gestion/demandes-report", "/gestion/conflits", "/gestion/generation-automatique", "/gestion/imprevus", "/reservations", "/gestion/examens",
        "/gestion/suivi", "/gestion/signalements-presence", "/statistiques", "/gestion/filieres", "/gestion/groupes", "/gestion/cours",
        "/gestion/enseignements", "/gestion/utilisateurs", "/gestion/journal-securite", "/gestion/enseignants", "/gestion/etudiants",
        "/gestion/calendrier", "/gestion/campus", "/gestion/salles", "/gestion/creneaux", "/gestion/configuration", "/gestion/identite"];
    expect(menuDAvant).toHaveLength(29);
    expect(menuDAvant.filter((c) => !chemins.includes(c))).toEqual([]);
});
