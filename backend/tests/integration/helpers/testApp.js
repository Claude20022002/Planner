import request from "supertest";
import { anneeScolaire, dateSeanceDeLaFixture } from "./calendrierEssai.js";
import app from "../../../app.js";
import sequelize from "../../../config/db.js";
import {
    Users,
    Enseignant,
    Etudiant,
    Filiere,
    Groupe,
    Salle,
    Creneau,
    Cours,
    Affectation,
    Appartenir,
    Campus,
} from "../../../models/index.js";
import { hashPassword } from "../../../utils/passwordHelper.js";
import { resetRateLimiters } from "../../../middleware/rateLimiterMiddleware.js";
import { runMigrations } from "../../../migrations/migrator.js";
import { oublierIdentite } from "../../../services/etablissement/identite.js";

export const PASSWORD = "Hestim@2026";

/**
 * Vide la base puis la reconstruit par les migrations versionnées : les tests
 * valident ainsi le même schéma que la production. Refuse de s'exécuter hors
 * d'une base de test, pour qu'une mauvaise configuration ne puisse jamais vider une vraie base.
 * Les migrations ne créent plus aucun campus dans une base sans comptes (PLA-03) : les deux campus
 * fictifs des tests sont créés ici. Avec { neuve: true }, la base reste telle que les migrations
 * la laissent.
 */
export const CAMPUS_DE_TEST = [
    { code: "N", nom: "Campus Nord" },
    { code: "S", nom: "Campus Sud" },
];

export const resetDatabase = async ({ neuve = false } = {}) => {
    const dbName = sequelize.getDatabaseName();
    if (!dbName?.endsWith("_test")) {
        throw new Error(`Refus de réinitialiser "${dbName}" : seule une base *_test est autorisée`);
    }
    const [tables] = await sequelize.query(
        "SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()"
    );
    await sequelize.query("SET FOREIGN_KEY_CHECKS = 0");
    for (const { name } of tables) {
        await sequelize.query(`DROP TABLE IF EXISTS \`${name}\``);
    }
    await sequelize.query("SET FOREIGN_KEY_CHECKS = 1");
    await runMigrations();
    oublierIdentite();
    resetRateLimiters();
    if (neuve) return;
    await Campus.bulkCreate(CAMPUS_DE_TEST);
    // Base vide : la migration 0057 éteint ClassQuiz (installation neuve, lot ME-0c). Les tests
    // l'allument pour que son code reste vérifié ; classQuizEteint.test.js vérifie l'inverse
    await sequelize.query("UPDATE ConfigurationEtablissement SET classquiz_actif = 1 WHERE id = 1");
    // Idem pour la Bibliothèque (migration 0092) : fermée par défaut, ouverte école par école ;
    // bibliothequeEteinte.test.js vérifie la fermeture
    await sequelize.query("UPDATE ConfigurationEtablissement SET bibliotheque_active = 1 WHERE id = 1");
    oublierIdentite();
    resetRateLimiters();
};

export const closeDatabase = () => sequelize.close();

let userCounter = 0;
let jeuCounter = 0;

/**
 * Crée un compte (et son profil enseignant/étudiant) avec le mot de passe de test.
 */
export const createUser = async (role, overrides = {}) => {
    const numero = ++userCounter;
    // Le compteur ne doit pas être relu après un await.
    const user = await Users.create({
        nom: `Nom${numero}`,
        prenom: `Prenom${numero}`,
        email: `${role}${numero}@hestim.test`,
        role,
        actif: true,
        password_hash: await hashPassword(PASSWORD),
        ...overrides,
    });

    if (role === "enseignant") {
        await Enseignant.create({ id_user: user.id_user, specialite: "Informatique", departement: "Informatique" });
    }
    if (role === "etudiant") {
        await Etudiant.create({ id_user: user.id_user, numero_etudiant: `E${1000 + numero}`, niveau: "3A" });
    }
    return user;
};

const extractCookie = (response, name) => {
    const cookies = response.headers["set-cookie"] || [];
    const raw = cookies.find((cookie) => cookie.startsWith(`${name}=`));
    return raw ? decodeURIComponent(raw.split(";")[0].slice(name.length + 1)) : null;
};

/**
 * Client authentifié : agent supertest (cookies conservés) + jeton CSRF de la session.
 * Utiliser client.send(method, url, body) pour les requêtes modifiantes.
 */
export const loginAs = async (user, password = PASSWORD) => {
    const agent = request.agent(app);
    const response = await agent.post("/api/auth/login").send({ email: user.email, password });
    if (response.status !== 200) {
        throw new Error(`Connexion impossible pour ${user.email} : ${response.status} ${JSON.stringify(response.body)}`);
    }
    const csrf = extractCookie(response, "csrf_token");
    const accessToken = extractCookie(response, "access_token");

    return {
        user,
        agent,
        csrf,
        // Permet de rejouer le jeton d'accès hors de l'agent (tests de révocation)
        accessCookie: `access_token=${accessToken}`,
        get: (url) => agent.get(url),
        send: (method, url, body = {}) =>
            agent[method](url).set("X-CSRF-Token", csrf).send(body),
    };
};

/** Client anonyme */
export const anonymous = () => request(app);

/**
 * Jeu de données minimal de planification : une filière, deux groupes,
 * une salle, un créneau, un cours et une séance pour l'enseignant fourni.
 */
export const createPlanningFixture = async ({ admin, enseignant, etudiant } = {}) => {
    const numero = ++jeuCounter;
    // Le compteur ne doit pas être relu après un await.
    const scoped = (Model, data) => Model.create(data);
    const dateSeance = dateSeanceDeLaFixture();

    const filiere = await scoped(Filiere, { code_filiere: `IIA${numero}`, nom_filiere: "Informatique & IA" });
    const groupe = await scoped(Groupe, {
        nom_groupe: `IIA-3A-${numero}`,
        niveau: "3A",
        effectif: 25,
        annee_scolaire: anneeScolaire(dateSeance),
        id_filiere: filiere.id_filiere,
    });
    const autreGroupe = await scoped(Groupe, {
        nom_groupe: `IIA-3B-${numero}`,
        niveau: "3A",
        effectif: 25,
        annee_scolaire: anneeScolaire(dateSeance),
        id_filiere: filiere.id_filiere,
    });
    // Campus Nord : créé par resetDatabase
    const nord = await Campus.findOne({ where: { code: "N" } });
    const salle = await scoped(Salle, {
        nom_salle: `N-10${numero}`,
        type_salle: "Salle de cours",
        capacite: 40,
        id_campus: nord.id_campus,
    });
    const creneau = await scoped(Creneau, {
        jour_semaine: "lundi",
        heure_debut: "09:00:00",
        heure_fin: "10:45:00",
        duree_minutes: 105,
    });
    const cours = await scoped(Cours, {
        code_cours: `INF${numero}`,
        nom_cours: "Algorithmique",
        niveau: "3A",
        volume_horaire: 30,
        type_cours: "CM",
        semestre: "S1",
        id_filiere: filiere.id_filiere,
    });

    let affectation = null;
    if (enseignant) {
        affectation = await scoped(Affectation, {
            date_seance: dateSeance,
            statut: "planifie",
            id_cours: cours.id_cours,
            id_groupe: groupe.id_groupe,
            id_user_enseignant: enseignant.id_user,
            id_salle: salle.id_salle,
            id_creneau: creneau.id_creneau,
            id_user_admin: admin.id_user,
        });
    }
    if (etudiant) {
        await Appartenir.create({ id_user_etudiant: etudiant.id_user, id_groupe: groupe.id_groupe });
    }

    return { filiere, groupe, autreGroupe, salle, creneau, cours, affectation };
};

/** Vérifie récursivement qu'aucune clé password_hash n'apparaît dans une réponse */
export const containsPasswordHash = (payload) => JSON.stringify(payload ?? null).includes("password_hash");
