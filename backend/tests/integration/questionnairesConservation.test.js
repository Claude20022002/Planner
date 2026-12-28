// QJE-14c : effacement à 12 mois, école par école, et réponses d'un compte anonymisé.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { ParticipationAnonyme, Questionnaire, ReponseAnonyme, SessionQuiz, TentativeQuiz, Users } from "../../models/index.js";
import { anonymiser } from "../../services/desactivation/anonymisation.js";
import { purgerQuestionnaires } from "../../services/studio/conservation.js";
import { purgerQuestionnairesDesEcoles } from "../../services/taches/periodiques.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createUser, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
const baseB = `planner_questionnaires_b_${process.pid}_test`;
let ecoleA;
let ecoleB;
let connexionB;
let prof;
let etudiant;
let codes = 0;

// Dernier jour d'ouverture : 15 janvier 2027 inclus. Tout part le 16 janvier 2028.
const FIN = new Date("2027-01-15T22:00:00Z");
const VEILLE = new Date("2028-01-15T12:00:00Z");
const JOUR = new Date("2028-01-16T12:00:00Z");

const passation = async ({ nature = "questionnaire", anonyme = false, fermeture = FIN, auteur = prof, repondant = etudiant } = {}) => {
    const quiz = await Questionnaire.create({ id_user: auteur.id_user, titre: "Avis", reglages: {}, nature, anonyme });
    const session = await SessionQuiz.create({ id_questionnaire: quiz.id_questionnaire, id_user: auteur.id_user, nature, anonyme, titre: "Avis", code: `CONS${(codes += 1)}`, questions: [], sections: [], reglages: {}, statut: "ouverte", fermeture, essai: false });
    const cle = { id_session: session.id_session };
    if (anonyme) {
        await ParticipationAnonyme.create({ ...cle, id_user: repondant.id_user });
        await ReponseAnonyme.create({ ...cle, id_reponse: `00000000-0000-4000-8000-${String(codes).padStart(12, "0")}`, reponses: {} });
    } else {
        await TentativeQuiz.create({ ...cle, id_user: repondant.id_user, numero: 1, statut: "rendue", debut: new Date(), rendue_le: new Date(), ordre: { questions: [], options: {} }, reponses: {}, marquees: [], verrouillees: [] });
    }
    return cle;
};
const reste = async (where) => [await SessionQuiz.count({ where }), await TentativeQuiz.count({ where }), await ReponseAnonyme.count({ where }), await ParticipationAnonyme.count({ where })];

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    ecoleA = etablissementParDefaut();
    prof = await createUser("enseignant");
    etudiant = await createUser("etudiant");
});
afterEach(async () => {
    await Questionnaire.destroy({ where: {} });
});
afterAll(async () => {
    oublierEtablissements();
    if (connexionB) {
        await connexionB.close();
        await connexionA.query(`DROP DATABASE \`${baseB}\``);
    }
    await closeDatabase();
});

test("gardé la veille, effacé le jour dit avec toutes ses réponses ; le questionnaire reste en banque", async () => {
    const nominatif = await passation();
    const anonyme = await passation({ anonyme: true });
    expect(await purgerQuestionnaires(VEILLE)).toBe(0);
    expect(await reste(nominatif)).toEqual([1, 1, 0, 0]);
    expect(await reste(anonyme)).toEqual([1, 0, 1, 1]);
    // L'interrupteur est éteint dans cette base : la purge passe quand même
    expect(await purgerQuestionnaires(JOUR)).toBe(2);
    expect(await reste(nominatif)).toEqual([0, 0, 0, 0]);
    expect(await reste(anonyme)).toEqual([0, 0, 0, 0]);
    expect(await Questionnaire.count()).toBe(2);
});

test("la fermeture réelle compte ; un quiz noté du même âge ou sans fin reste intact", async () => {
    const avancee = await passation({ fermeture: new Date("2026-11-02T10:00:00Z") });
    const plusTard = await passation({ fermeture: new Date("2027-03-01T10:00:00Z") });
    const note = await passation({ nature: "quiz" });
    const sansFin = await passation({ nature: "quiz", fermeture: null });
    expect(await purgerQuestionnaires(new Date("2027-11-04T12:00:00Z"))).toBe(1);
    expect((await reste(avancee))[0]).toBe(0);
    await purgerQuestionnaires(JOUR);
    expect((await reste(plusTard))[0]).toBe(1);
    expect(await reste(note)).toEqual([1, 1, 0, 0]);
    expect(await reste(sansFin)).toEqual([1, 1, 0, 0]);
});

test("compte anonymisé : ses réponses nominatives partent, ses quiz notés et la réponse anonyme restent", async () => {
    const [parti, autre] = [await createUser("etudiant", { actif: false }), etudiant];
    const nominatif = await passation({ repondant: parti });
    const voisin = await passation({ repondant: autre });
    const note = await passation({ nature: "quiz", repondant: parti });
    const anonyme = await passation({ anonyme: true, repondant: parti });
    await anonymiser(prof, parti.id_user);
    expect((await Users.findByPk(parti.id_user)).nom).toBe("Ancien compte");
    expect(await reste(nominatif)).toEqual([1, 0, 0, 0]);
    expect(await reste(voisin)).toEqual([1, 1, 0, 0]);
    expect(await reste(note)).toEqual([1, 1, 0, 0]);
    expect(await reste(anonyme)).toEqual([1, 0, 1, 1]);
});

test("deux écoles : chacune perd les siennes, et une école en panne n'arrête pas l'autre", async () => {
    await connexionA.query(`CREATE DATABASE \`${baseB}\``);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(baseB, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleB = creerEtablissement("questionnaires-b", connexionB);
    enregistrerEtablissement("avis-a.planner.test", ecoleA);
    enregistrerEtablissement("avis-b.planner.test", ecoleB);
    const chezB = (fn) => dansEtablissement(ecoleB, fn);
    const [profB, etudiantB] = await chezB(async () => [await createUser("enseignant"), await createUser("etudiant")]);
    const enB = () => chezB(() => passation({ anonyme: true, auteur: profB, repondant: etudiantB }));

    const a = await passation({ anonyme: true });
    const b = await enB();
    await purgerQuestionnairesDesEcoles(VEILLE);
    expect([(await reste(a))[0], (await chezB(() => reste(b)))[0]]).toEqual([1, 1]);

    const erreurs = jest.spyOn(console, "error").mockImplementation(() => {});
    const panne = jest.spyOn(ecoleA.modeles.SessionQuiz, "findAll").mockRejectedValueOnce(new Error("contenu à ne pas journaliser"));
    await purgerQuestionnairesDesEcoles(JOUR);
    expect(await chezB(() => reste(b))).toEqual([0, 0, 0, 0]);
    expect((await reste(a))[0]).toBe(1);
    expect(JSON.stringify(erreurs.mock.calls)).not.toContain("contenu à ne pas journaliser");
    panne.mockRestore();
    erreurs.mockRestore();
    await purgerQuestionnairesDesEcoles(JOUR);
    expect(await reste(a)).toEqual([0, 0, 0, 0]);
});
