// ADM-01 lot d (plan, § 8) : la garde des pages du site lit la matrice du serveur, jamais une copie divergente.
import { CODES_ROLES, ROLES_PERSONNEL } from "../../services/habilitations/codes.js";
import { DROITS, droitsDe } from "../../services/habilitations/matrice.js";
import { DROITS_PAGES, ROLES_PERSONNEL as PERSONNEL_DU_SITE } from "../../../frontend/src/components/layouts/navigation/droitsPages.js";
import { pageOuverte } from "../../../frontend/src/utils/droits.js";
import { compte } from "../habilitations/compte.js";

/** Le compte tel que /auth/me le rend au site : ses rôles et les droits que la matrice lui donne. */
const vuParLeSite = (roles, portees = []) => ({ roles, droits: droitsDe(compte(roles, portees)) });
const ecole = (role) => ({ role, type: "ecole" });
const seul = (role, portee = true) => vuParLeSite([role], portee && ["resp_pedagogique", "resp_planification", "observateur"].includes(role) ? [ecole(role)] : []);

const ouvertes = (user) => Object.keys(DROITS_PAGES).filter((page) => pageOuverte(user, page));

test("chaque droit cité par le site existe dans la matrice, chaque rôle cité existe", () => {
    for (const [page, regle] of Object.entries(DROITS_PAGES)) {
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
    for (const page of ["/dashboard/etudiant", "/emploi-du-temps/etudiant", "/mes-cours", "/quiz", "/jeux", "/demandes/:id"]) expect([page, pageOuverte(etu, page)]).toEqual([page, true]);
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

test("une page nommée mais absente de la table reste fermée", () => {
    expect(pageOuverte(seul("direction"), "/gestion/inconnue")).toBe(false);
    expect(pageOuverte(seul("direction"), null)).toBe(true);
});
