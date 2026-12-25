// ADM-01 (plan, § 8.1) : la matrice des droits nommés, seule source des droits par rôle.
import { CODES_ROLES } from "../../services/habilitations/codes.js";
import { DROITS, aDroit, droitSansPortee, droitsDe, porteesDuDroit, rolesDuDroit } from "../../services/habilitations/matrice.js";
import { objetDansPortee } from "../../services/habilitations/portee.js";
import { compte } from "./compte.js";

const droitsDuRole = (role, portees) => droitsDe(compte([role], portees));
const portee = (role, type, champs = {}) => ({ role, type, id_filiere: null, niveau: null, cycle: null, ...champs });

test("chaque droit a au moins un rôle, et chaque rôle cité existe", () => {
    for (const [nom, { roles }] of Object.entries(DROITS)) {
        expect(roles.length).toBeGreaterThan(0);
        for (const entree of roles) {
            // « role:ecole » restreint le rôle à sa portée école ; seule restriction de la matrice
            const [role, restriction] = entree.split(":");
            expect(CODES_ROLES).toContain(role);
            if (restriction) expect(restriction).toBe("ecole");
        }
        if (nom.startsWith("notes.")) expect(nom).toMatch(/^notes(?:\.[a-z_]+){1,2}$/);
        // MOB-23 7a : les documents des enseignants ont un niveau de plus (documents.enseignants.demandes.lire)
        else if (nom.startsWith("documents.")) expect(nom).toMatch(/^documents(?:\.[a-z_]+){1,3}$/);
        else if (!["bibliotheque.liens.ecrire", "enseignants.competences.lire", "stages.offres.lire"].includes(nom)) expect(nom).toMatch(/^[a-z_]+\.[a-z_]+$/);
    }
});

test("l'administrateur système n'a aucun droit sur les étudiants, les notes ni la finance", () => {
    const droits = droitsDuRole("admin_systeme");
    expect(droits.filter((d) => /^(etudiants|appartenances|notes|finance|presences)\./.test(d))).toEqual([]);
    expect(droits).toEqual(expect.arrayContaining(["comptes.ecrire", "comptes.roles", "journal.lire", "etablissement.ecrire"]));
});

test("la direction écrit dans la configuration, la validation, les annonces et les liens de l'école", () => {
    const ecritures = droitsDuRole("direction").filter((d) => DROITS[d].ecriture && !["notifications.soi"].includes(d));
    expect(ecritures.sort()).toEqual(["annonces.ecole", "annonces.toutes", "bibliotheque.liens.ecrire", "documents.enseignants.demandes.traiter",
        "documents.enseignants.revoquer", "moteur.appliquer", "notes.jury.deliberer", "notes.jury.designer",
        "notes.jury.publier", "parametres.modifier", "planning.valider"]);
});

test("la gestion des liens de l'école est réservée à l'administrateur système et à la direction", () => {
    expect(DROITS["bibliotheque.liens.ecrire"].ecriture).toBe(true);
    expect(droitsDuRole("admin_systeme")).toContain("bibliotheque.liens.ecrire");
    expect(droitsDuRole("direction")).toContain("bibliotheque.liens.ecrire");
    expect(droitsDuRole("scolarite")).not.toContain("bibliotheque.liens.ecrire");
    expect(droitsDuRole("enseignant")).not.toContain("bibliotheque.liens.ecrire");
});

test("le parent n'a aucun droit avant ADM-05", () => {
    expect(droitsDuRole("parent")).toEqual([]);
});

test("jeux.jouer est réservé à ENS, INT et ETU", () => {
    const roles = CODES_ROLES.filter((role) => aDroit(compte([role]), "jeux.jouer"));
    expect(roles.sort()).toEqual(["enseignant", "etudiant", "intervenant"]);
});

test("la scolarité traite la file des demandes de documents", () => {
    const droit = "documents.demandes.delivrer";
    expect(DROITS[droit].ecriture).toBe(true);
    expect(droitsDuRole("scolarite")).toContain(droit);
    for (const role of ["enseignant", "etudiant", "admin_systeme"]) {
        expect(droitsDuRole(role)).not.toContain(droit);
    }
});

test("le rôle 4 n'écrit plus l'emploi du temps : il le lit et envoie le mois (V13, A3, V4)", () => {
    const ecole = compte(["resp_pedagogique"], [portee("resp_pedagogique", "ecole")]);
    expect(droitsDe(ecole)).toEqual(expect.arrayContaining(["planning.lire", "edt_mensuel.publier", "edt_mensuel.etat", "conflits.lire", "statistiques.charges"]));
    for (const droit of ["planning.ecrire", "planning.generer", "planning.publier", "planning.forcer", "conflits.gerer", "examens.gerer", "calendrier.ecrire", "changements.traiter", "disponibilites.gerer", "moteur.lire", "parametres.lire"]) {
        expect(aDroit(ecole, droit)).toBe(false);
    }
});

test("PED* : droit présent, limité à la portée sauf pour la portée école ou un rôle sans portée", () => {
    const etroit = compte(["resp_pedagogique"], [{ type: "filiere", id_filiere: 3 }]);
    expect(aDroit(etroit, "referentiel.ecrire")).toBe(true);
    expect(droitSansPortee(etroit, "referentiel.ecrire")).toBe(false);
    expect(droitSansPortee(compte(["resp_pedagogique"], [{ type: "ecole" }]), "referentiel.ecrire")).toBe(true);
    expect(droitSansPortee(compte(["scolarite"]), "referentiel.ecrire")).toBe(true);
    // Cumul : le secrétariat lève la limite de portée du rôle 4
    expect(droitSansPortee(compte(["scolarite", "resp_pedagogique"], [{ type: "filiere", id_filiere: 3 }]), "referentiel.ecrire")).toBe(true);
});

test("PLN : propose, génère et publie dans sa portée ; la direction seule valide (A4, EDT-10)", () => {
    const etroit = compte(["resp_planification"], [portee("resp_planification", "filiere", { id_filiere: 3 })]);
    expect(droitsDe(etroit)).toEqual(expect.arrayContaining(["planning.lire", "planning.ecrire", "preparation.lire", "enseignants.lire", "reservations.lire", "edt_mensuel.etat"]));
    expect(aDroit(etroit, "planning.generer")).toBe(false); // entrée :ecole
    expect(droitSansPortee(etroit, "planning.ecrire")).toBe(false); // entrée nue : portée limitée
    const ecole = compte(["resp_planification"], [portee("resp_planification", "ecole")]);
    expect(aDroit(ecole, "planning.generer")).toBe(true);
    expect(aDroit(ecole, "planning.publier")).toBe(true);
    expect(aDroit(ecole, "planning.valider")).toBe(false);
    expect(droitsDuRole("direction")).toContain("planning.valider");
});

test("INT : lit le planning et l'espace de cours, crée des quiz, sans y écrire (A6, V14)", () => {
    const droits = droitsDuRole("intervenant");
    expect(droits).toEqual(expect.arrayContaining(["planning.lire", "espace_cours.lire", "quiz.creer", "presences.saisir", "seances.viser", "changements.demander", "examens.lire"]));
    expect(droits).not.toContain("espace_cours.ecrire");
    expect(droits).not.toContain("devoirs.lire"); // les services de l'enseignant restent à lui
    expect(droits).not.toContain("devoirs.ecrire");
    expect(droits).not.toContain("devoirs.rendre");
    expect(droits).not.toContain("sondages.repondre");
    expect(droits).not.toContain("annonces.groupes");
    expect(droits).not.toContain("etudiants.lire");
});

test("devoirs : l'enseignant seul donne et supprime, le rôle 4 lit, l'étudiant rend (R85 à R91)", () => {
    expect(droitsDuRole("enseignant")).toEqual(expect.arrayContaining(["devoirs.lire", "devoirs.ecrire"]));
    expect(droitsDuRole("resp_pedagogique")).toContain("devoirs.lire");
    expect(droitsDuRole("resp_pedagogique")).not.toContain("devoirs.ecrire");
    expect(droitsDuRole("etudiant")).toContain("devoirs.rendre");
    expect(droitsDuRole("etudiant")).not.toContain("devoirs.lire"); // l'élève lit par son droit de rendre
    expect(droitsDuRole("etudiant")).not.toContain("devoirs.ecrire");
});

test("VIE : la vie scolaire corrige et signale les présences, tient le téléphone ; l'enseignant saisit (A13)", () => {
    expect(droitsDuRole("vie_scolaire")).toEqual(expect.arrayContaining(["presences.corriger", "presences.signalements", "presences.telephone", "etudiants.lire", "planning.lire"]));
    expect(droitsDuRole("vie_scolaire")).not.toContain("presences.saisir");
    expect(droitsDuRole("enseignant")).toContain("presences.saisir");
    expect(droitsDuRole("enseignant")).not.toContain("presences.telephone");
});

test("OBS : lecture seule, dans sa portée école, jamais de nominatif (A9, V15)", () => {
    const observateur = compte(["observateur"], [portee("observateur", "ecole")]);
    expect(aDroit(observateur, "observation.lire")).toBe(true);
    expect(aDroit(observateur, "statistiques.ecole")).toBe(true);
    expect(aDroit(observateur, "planning.lire")).toBe(true);
    // Portée plus étroite : les entrées :ecole ne s'ouvrent pas
    expect(aDroit(compte(["observateur"], [portee("observateur", "filiere", { id_filiere: 3 })]), "observation.lire")).toBe(false);
    // Aucune écriture, hors de ses propres notifications
    expect(droitsDe(observateur).filter((d) => DROITS[d].ecriture)).toEqual(["notifications.soi"]);
});

test("OBS : la liste de ses lectures est connue (A9) — l'absence de nominatif se prouve route par route", () => {
    const droits = Object.keys(DROITS).filter((d) => DROITS[d].roles.some((entree) => entree.split(":")[0] === "observateur"));
    expect(droits.sort()).toEqual(["annonces.lire", "compte.soi", "enseignements.lire", "espace_cours.lire", "notifications.soi", "observation.lire",
        "planning.lire", "preparation.lire", "statistiques.ecole"]);
});

test("R118 : la direction lit les enseignements de l'école, PED et OBS dans leur portée", () => {
    const droit = "enseignements.lire";
    expect(droitSansPortee(compte(["direction"]), droit)).toBe(true);
    for (const role of ["resp_pedagogique", "observateur"]) {
        const borne = compte([role], [portee(role, "filiere_niveau", { id_filiere: 3, niveau: "L1" })]);
        expect(aDroit(borne, droit)).toBe(true);
        expect(droitSansPortee(borne, droit)).toBe(false);
    }
    for (const role of ["scolarite", "resp_planification"]) {
        expect(aDroit(compte([role], [portee(role, "ecole")]), droit)).toBe(false);
    }
});

test("porteesDuDroit : seules comptent les portées des rôles qui donnent le droit (§ 4.3)", () => {
    const cumul = compte(
        ["resp_pedagogique", "resp_planification", "scolarite"],
        [
            { role: "resp_pedagogique", type: "filiere", id_filiere: 2 },
            { role: "resp_planification", type: "filiere", id_filiere: 4 },
        ]
    );
    expect(porteesDuDroit(cumul, "planning.ecrire")).toEqual([{ type: "filiere", id_filiere: 4, niveau: null, cycle: null }]);
    expect(porteesDuDroit(cumul, "referentiel.ecrire").map((p) => p.id_filiere)).toEqual([2]); // le rôle 9 n'écrit pas le référentiel
    expect(porteesDuDroit(cumul, "comptes.ecrire")).toEqual([]); // aucun rôle à portée ne le donne

    // Une entrée réservée à la portée école (« resp_planification:ecole », « observateur:ecole ») compte
    // aussi : le suffixe n'est pas un code de rôle et ne doit pas faire perdre la portée du compte
    const planificateurEcole = compte(["resp_planification"], [portee("resp_planification", "ecole")]);
    expect(porteesDuDroit(planificateurEcole, "planning.ecrire")).toEqual([{ type: "ecole", id_filiere: null, niveau: null, cycle: null }]);
    const observateurEcole = compte(["observateur"], [portee("observateur", "ecole")]);
    expect(porteesDuDroit(observateurEcole, "observation.lire")).toEqual([{ type: "ecole", id_filiere: null, niveau: null, cycle: null }]);
});

test("porteesDuDroit : une entrée réservée à l'école ne prête pas une portée étroite (QUA-19)", () => {
    // « planning.forcer » est écrit « resp_planification:ecole » : un planificateur limité à une
    // filière n'a pas ce droit, et sa portée ne doit pas le lui rendre par objetDansPortee.
    const planificateurFiliere = compte(["resp_planification"], [portee("resp_planification", "filiere", { id_filiere: 4 })]);
    expect(aDroit(planificateurFiliere, "planning.forcer")).toBe(false);
    expect(porteesDuDroit(planificateurFiliere, "planning.forcer")).toEqual([]);
    expect(objetDansPortee(planificateurFiliere, [{ id_filiere: 4 }], "planning.forcer")).toBe(false);
    // L'entrée nue (« planning.ecrire ») garde la portée de la filière
    expect(porteesDuDroit(planificateurFiliere, "planning.ecrire")).toEqual([{ type: "filiere", id_filiere: 4, niveau: null, cycle: null }]);
    expect(objetDansPortee(planificateurFiliere, [{ id_filiere: 4 }], "planning.ecrire")).toBe(true);
});

test("les disponibilités se lisent par le rôle 4 et s'écrivent par le rôle 9 (V13)", () => {
    const ped = compte(["resp_pedagogique"], [portee("resp_pedagogique", "filiere", { id_filiere: 2 })]);
    expect(aDroit(ped, "disponibilites.lire")).toBe(true);
    expect(aDroit(ped, "disponibilites.gerer")).toBe(false);
    expect(aDroit(compte(["enseignant"]), "disponibilites.lire")).toBe(false);
    expect(aDroit(compte(["resp_planification"], [portee("resp_planification", "ecole")]), "disponibilites.lire")).toBe(true);
});

test("un compte cumulant a la réunion des droits de ses rôles", () => {
    const cumul = droitsDe(compte(["enseignant", "resp_salles"]));
    expect(cumul).toEqual(expect.arrayContaining([...droitsDuRole("enseignant"), ...droitsDuRole("resp_salles")]));
});

test("un droit inconnu est une erreur de programmation", () => {
    expect(() => aDroit(compte(["direction"]), "inconnu.droit")).toThrow("Droit inconnu");
});
test.each([
    ["enseignants.fiche", ["direction", "scolarite", "resp_pedagogique"]],
    ["enseignants.competences.lire", ["enseignant", "direction", "resp_pedagogique"]],
    ["enseignants.disponibilite", ["resp_planification", "resp_pedagogique"]],
    ["conflits.consulter", ["direction", "resp_planification:ecole"]],
    ["examens.consulter", ["direction", "scolarite", "resp_planification:ecole"]],
    ["changements.demandes_autrui", ["scolarite"]],
    ["reservations.consulter", ["resp_salles", "direction"]],
    ["reservations.examens", ["resp_salles", "resp_pedagogique:ecole"]],
])("%s : seuls les rôles et portées de l'annexe sont admis", (droit, roles) => {
    expect(rolesDuDroit(droit)).toEqual(roles);
});
