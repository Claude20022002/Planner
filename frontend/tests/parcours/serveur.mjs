/**
 * Serveur des parcours de démonstration (lot B-8), lancé par playwright.parcours.config.cjs :
 * prépare la base de test jetable, écrit les comptes créés dans .donnees.json (lu par les tests,
 * jamais versionné), puis démarre le serveur de Planner sur cette base.
 *
 * Variables (toutes facultatives) : PARCOURS_PORT_API (5001, port du groupe B), PARCOURS_PORT_SITE
 * (5174), PARCOURS_DB (hestim_b_parcours_test ; le nom doit finir par _test, sinon la
 * réinitialisation refuse de vider la base), et DB_HOST, DB_PORT, DB_USER, DB_PASSWORD
 * (conteneur hestim_mysql_test par défaut, voir backend/tests/integration/setupEnv.js).
 * PARCOURS_PORT_QUIZ (5199) : le faux service de quiz (fauxServiceQuiz.mjs), avec un quiz de
 * l'enseignante, déposé ici et décrit dans .donnees.json. PARCOURS_PORT_IA (5198) : la fausse IA
 * (fausseIa.mjs), pour « Créer un quiz ».
 */
import crypto from "node:crypto";
import { writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { preparerDonnees } from "./donnees.mjs";
import { demarrerFauxServiceQuiz } from "./fauxServiceQuiz.mjs";
import { demarrerFausseIa } from "./fausseIa.mjs";
import { demarrerFausseBibliotheque } from "./fausseBibliotheque.mjs";

const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.resolve(ici, "../../..");
const portSite = process.env.PARCOURS_PORT_SITE || "5174";

process.env.DB_NAME = process.env.PARCOURS_DB || "hestim_b_parcours_test";
process.env.PORT = process.env.PARCOURS_PORT_API || "5001";
process.env.FRONTEND_URL = `http://localhost:${portSite}`;
process.env.ALLOWED_ORIGINS = `http://localhost:${portSite}`;
// Le service de quiz est remplacé par un faux, posé avant setupEnv.js qui viderait ces variables
const portQuiz = process.env.PARCOURS_PORT_QUIZ || "5199";
process.env.QUIZ_URL = `http://127.0.0.1:${portQuiz}`;
process.env.QUIZ_API_INTERNE = `http://127.0.0.1:${portQuiz}`;
process.env.QUIZ_WEBHOOK_SECRET = crypto.randomBytes(24).toString("hex");
// L'IA aussi : un faux fournisseur « compatible OpenAI »
const portIa = process.env.PARCOURS_PORT_IA || "5198";
process.env.IA_FOURNISSEUR = "openai-compatible";
process.env.IA_URL = `http://127.0.0.1:${portIa}/v1`;
process.env.IA_CLE = "cle-des-parcours";
process.env.IA_MODELE = "fausse-ia";
// La Bibliothèque (StudyLib) aussi, pour l'espace de cours (fausseBibliotheque.mjs)
const portBibliotheque = process.env.PARCOURS_PORT_BIBLIOTHEQUE || "5197";
process.env.STUDYLIB_API_URL = `http://127.0.0.1:${portBibliotheque}/api`;
// Tous les parcours viennent de 127.0.0.1 : la limite globale de l'API (500 requêtes en 15 min)
// ferait échouer les derniers quand la série est rapide (CI)
process.env.RATE_LIMIT_API_MAX = "20000";
process.env.APPEL_HORS_LIGNE_CLES = `parcours:${crypto.randomBytes(32).toString("hex")}`;
await import(pathToFileURL(path.join(racine, "backend/tests/integration/setupEnv.js")).href);

// La base doit exister avant que le serveur s'y connecte
const mysql = (await import(pathToFileURL(path.join(racine, "backend/node_modules/mysql2/promise.js")).href)).default;
const connexion = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD });
await connexion.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\` CHARACTER SET utf8mb4`);
await connexion.end();

const donnees = await preparerDonnees(racine);
const { createUser, createPlanningFixture } = await import(pathToFileURL(path.join(racine, "backend/tests/integration/helpers/testApp.js")).href);
const { Users, Affectation, Creneau } = await import(pathToFileURL(path.join(racine, "backend/models/index.js")).href);
const admin = await Users.findOne({ where: { email: donnees.admin.email } });
const enseignantHorsLigne = await createUser("enseignant");
const eleveHorsLigne = await createUser("etudiant");
const { affectation, salle } = await createPlanningFixture({ admin, enseignant: enseignantHorsLigne, etudiant: eleveHorsLigne });
// Trop petite pour la promotion de 40 à générer, comme la salle de la classe (donnees.mjs)
await salle.update({ capacite: 28 });
// Même jour que donnees.mjs : le fuseau de l'école, pas la date UTC. Le lendemain existe déjà pour
// la classe ; l'appel hors ligne ne l'avait pas, et minuit rendait l'unique séance « hier » (409).
const fuseau = process.env.APP_TIMEZONE || "UTC";
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const jourSemaine = (date) => JOURS[new Date(`${date}T12:00:00Z`).getUTCDay()];
const plusTard = (date, jours) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
};
// Vérifié : validerAffectation refuse une date dont le jour n'est pas celui du créneau
// (affectationRules.js, code jour_creneau, bloquant). L'écriture ici est directe, comme l'update
// d'origine, donc la règle ne s'applique pas toute seule : on prend le créneau du bon jour.
const creneauTouteLaJournee = async (jour) => {
  const cree = await Creneau.create({ jour_semaine: jour, heure_debut: "00:00:00", heure_fin: "24:00:00", duree_minutes: 1440 });
  const relu = await Creneau.findByPk(cree.id_creneau);
  const fin = String(relu?.heure_fin ?? "").slice(0, 5);
  if (fin !== "24:00") throw new Error(`Le créneau du ${jour} n'a pas gardé 24:00 (lu : ${relu?.heure_fin}). Arrêt, sans autre codage.`);
  return cree;
};
const aujourdhui = new Date().toLocaleDateString("en-CA", { timeZone: fuseau });
const demain = plusTard(aujourdhui, 1);
const creneauJour = await creneauTouteLaJournee(jourSemaine(aujourdhui));
const creneauDemain = await creneauTouteLaJournee(jourSemaine(demain));
await affectation.update({ date_seance: aujourdhui, statut: "confirme", id_creneau: creneauJour.id_creneau });
const seanceDemain = await Affectation.create({
  date_seance: demain,
  statut: "confirme",
  id_cours: affectation.id_cours,
  id_groupe: affectation.id_groupe,
  id_user_enseignant: affectation.id_user_enseignant,
  id_salle: affectation.id_salle,
  id_creneau: creneauDemain.id_creneau,
  id_user_admin: affectation.id_user_admin,
});
donnees.appelHorsLigne = {
  seances: [
    { id: affectation.id_affectation, date: aujourdhui },
    { id: seanceDemain.id_affectation, date: demain },
  ],
  email: enseignantHorsLigne.email,
  etudiant: `${eleveHorsLigne.prenom} ${eleveHorsLigne.nom}`,
};
const service = await demarrerFauxServiceQuiz(portQuiz, process.env.QUIZ_WEBHOOK_SECRET);
await demarrerFausseIa(portIa);
await demarrerFausseBibliotheque(portBibliotheque);
const idQuiz = crypto.randomUUID();
const qcm = (question, reponses, juste) => ({ question, time: "30", type: "ABCD", image: null, answers: reponses.map((answer, i) => ({ answer, right: i === juste, color: null })) });
service.quiz.set(idQuiz, {
  proprietaire: donnees.enseignante.email,
  titre: "Routage IP",
  description: "",
  questions: [qcm("Quel protocole route entre systèmes autonomes ?", ["BGP", "OSPF", "RIP"], 0), qcm("Port par défaut de HTTPS ?", ["80", "443"], 1)],
  modifie_le: new Date().toISOString(),
});
donnees.quiz = { id: idQuiz, titre: "Routage IP" };
const { preparerEvaluations } = await import("./donneesEvaluations.mjs");
donnees.evaluations = await preparerEvaluations();
writeFileSync(path.join(ici, ".donnees.json"), JSON.stringify(donnees, null, 2));

await import(pathToFileURL(path.join(racine, "backend/server.js")).href);
