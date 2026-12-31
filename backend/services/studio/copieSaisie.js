/**
 * Copie saisie par l'enseignant (EP-18) : tentative de l'élève sans appareil, origine « enseignant »,
 * sans chronomètre. Création, enregistrement des réponses et rendu.
 */
import { Appartenir, SessionQuiz, TentativeQuiz, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { avecDescendants } from "../planning/groupes.js";
import { tirerOrdre } from "../../../shared/quiz/studio/vueEtudiant.js";
import { refuserCopieNotee } from "./natureQuestionnaire.js";
import { exigerEnseignant } from "./questionnaires.js";
import { rendreCopie, questionsDeLaSession } from "./copies.js";
import { sessionDe } from "./sessions.js";

const ORIGINES = new Set(["eleve", "enseignant"]);
const ETUDIANT = { model: Users, as: "etudiant", attributes: ["id_user", "nom", "prenom", "email"] };

/** Étudiants actifs du groupe de la passation (et sous-groupes). */
export const etudiantsDeLaPassation = async (session) => {
    if (!session.id_groupe) return [];
    const liens = await Appartenir.findAll({
        where: { id_groupe: await avecDescendants([session.id_groupe]) },
        attributes: ["id_user_etudiant"],
    });
    if (!liens.length) return [];
    const ids = [...new Set(liens.map((l) => l.id_user_etudiant))];
    return Users.findAll({
        where: { id_user: ids, role: "etudiant", actif: true },
        attributes: ["id_user", "nom", "prenom", "email"],
        order: [["nom", "ASC"], ["prenom", "ASC"]],
    });
};

const verifierFormeSaisie = (question, reponse) => {
    if (reponse === null || reponse === undefined) return null;
    if (JSON.stringify(reponse).length > 12000) throw new ErreurMetier("Réponse trop longue", 413);
    const objet = typeof reponse === "object" && !Array.isArray(reponse);
    const ok = {
        choix_unique: typeof reponse === "string",
        choix_multiple: Array.isArray(reponse) && reponse.every((r) => typeof r === "string"),
        vrai_faux: typeof reponse === "boolean",
        reponse_courte: typeof reponse === "string",
        numerique: typeof reponse === "string" || typeof reponse === "number",
        texte_trous: objet && Object.values(reponse).every((v) => typeof v === "string"),
        association: objet && Object.values(reponse).every((v) => typeof v === "string"),
        ordre: Array.isArray(reponse) && reponse.every((r) => typeof r === "string"),
        zone_image: objet && Number.isFinite(Number(reponse.x)) && Number.isFinite(Number(reponse.y)),
        reponse_libre: typeof reponse === "string" && reponse.length <= (question.donnees.longueur_max ?? 5000),
    }[question.type];
    if (!ok) throw new ErreurMetier("Réponse illisible pour ce type de question", 400);
    return reponse;
};

const normaliserReponses = (session, ordre, brut) => {
    const questions = questionsDeLaSession(session);
    const reponses = {};
    if (!brut || typeof brut !== "object" || Array.isArray(brut)) return reponses;
    for (const idq of ordre.questions) {
        const question = questions.get(idq);
        const valeur = brut[idq] !== undefined ? brut[idq] : brut[String(idq)];
        if (!question || valeur === undefined) continue;
        const propre = verifierFormeSaisie(question, valeur);
        if (propre !== null) reponses[idq] = propre;
    }
    return reponses;
};

/** Ordre d'options figé comme sur la feuille imprimée (pas de mélange). */
const optionsSansMelange = (q) => {
    if (q.type === "ordre") return { elements: (q.donnees.elements ?? []).map((e) => e.id) };
    return tirerOrdre(q, { melangerOptions: false });
};

/**
 * Crée la copie saisie d'un élève de la classe, optionnellement remplie et rendue.
 * Corps : `{ id_user, reponses?, rendre? }` (rendre défaut true si des réponses sont fournies).
 */
export const creerCopieSaisie = async (user, idSession, { id_user, reponses: brut, rendre } = {}) => {
    const session = await sessionDe(user, idSession);
    refuserCopieNotee(session);
    if (session.mode === "direct") throw new ErreurMetier("Ce quiz se joue en direct : la copie saisie n'y a pas sa place", 409, "QUIZ_EN_DIRECT");
    if (!session.id_groupe) throw new ErreurMetier("Rattachez la passation à une classe avant de saisir une copie", 400);
    const idEleve = Number(id_user) || 0;
    const etudiants = await etudiantsDeLaPassation(session);
    const eleve = etudiants.find((e) => e.id_user === idEleve);
    if (!eleve) throw new ErreurMetier("Cet élève n'est pas dans la classe de la passation", 403);

    const existante = await TentativeQuiz.findOne({ where: { id_session: session.id_session, id_user: idEleve } });
    if (existante) throw new ErreurMetier("Cet élève a déjà une copie sur cette passation", 409);

    const ids = session.questions.map((q) => q.id_question);
    const ordre = {
        questions: ids,
        options: Object.fromEntries(session.questions.map((q) => [q.id_question, optionsSansMelange(q)])),
    };
    const reponses = normaliserReponses(session, ordre, brut);
    const doitRendre = rendre === true || (rendre === undefined && Object.keys(reponses).length > 0);
    const debut = new Date();
    let tentative = await TentativeQuiz.create({
        id_session: session.id_session,
        id_user: idEleve,
        numero: 1,
        debut,
        echeance: null,
        origine: "enseignant",
        ordre,
        reponses,
        marquees: [],
        verrouillees: [],
    });
    if (doitRendre) tentative = await rendreCopie(session, tentative, debut);
    return tentative;
};

const copieSaisieDe = async (user, idTentative) => {
    exigerEnseignant(user);
    const copie = await TentativeQuiz.findByPk(Number(idTentative) || 0, {
        include: [ETUDIANT, { model: SessionQuiz, as: "session" }],
    });
    if (!copie || copie.session.id_user !== user.id_user) throw new ErreurMetier("Copie introuvable", 404);
    refuserCopieNotee(copie.session);
    return copie;
};

/** Met à jour les réponses d'une copie `origine = enseignant` encore en cours, puis la rend. */
export const enregistrerSaisie = async (user, idTentative, { reponses: brut, rendre = true } = {}) => {
    const copie = await copieSaisieDe(user, idTentative);
    if (copie.origine !== "enseignant") throw new ErreurMetier("Seule une copie saisie peut être remplie ainsi", 409);
    if (copie.statut !== "en_cours") throw new ErreurMetier("Cette copie est déjà rendue", 409);
    const reponses = normaliserReponses(copie.session, copie.ordre, brut);
    await copie.update({ reponses });
    if (rendre !== false) await rendreCopie(copie.session, copie);
    return copie.id_tentative;
};

/** Liste des élèves de la passation pour le dialogue de saisie. */
export const listerElevesPassation = async (user, idSession) => {
    const session = await sessionDe(user, idSession);
    refuserCopieNotee(session);
    const etudiants = await etudiantsDeLaPassation(session);
    const prises = await TentativeQuiz.findAll({
        where: { id_session: session.id_session },
        attributes: ["id_user"],
        raw: true,
    });
    const deja = new Set(prises.map((p) => p.id_user));
    return etudiants.map((e) => ({
        id_user: e.id_user,
        nom: e.nom,
        prenom: e.prenom,
        email: e.email,
        a_copie: deja.has(e.id_user),
    }));
};

export const origineValide = (valeur) => ORIGINES.has(valeur);
