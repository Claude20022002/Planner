import { Op } from "sequelize";
import sequelize from "../../config/db.js";
import { MediaQuiz, Questionnaire, QuestionQuiz, SectionQuestionnaire, SessionQuiz, TentativeQuiz } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { lireDescription, lireEtiquettes, lireReglages, lireTitre } from "./reglages.js";
import {
    RAPPEL_SUJETS_INTERDITS,
    corpsExport,
    estQuestionnaire,
    exigerOuvertSiQuestionnaire,
    exigerQuestionnairesOuverts,
    lireAnonyme,
    lireCarteSections,
    lireCapacite,
    lireNature,
    lirePosition,
    planDImport,
    preparerQuestion,
    questionnairesActifs,
    refuserAnonymeFige,
    refuserNatureDifferente,
    refuserPassageAnonyme,
    rejouerSautsEtSuites,
} from "./natureQuestionnaire.js";

/**
 * Banque de quiz de l'enseignant (Studio quiz). Un quiz appartient à son auteur seul (décision du
 * 15 octobre 2026 : banque libre, sans classe ni module) ; un autre enseignant reçoit 404, jamais
 * 403, pour ne pas révéler qu'il existe.
 */

export const QUESTIONS_MAX = 200;
// Format figé (D-11) : l'import refuse tout autre format ; le changer rendrait illisibles les anciens exports
export const FORMAT_EXPORT = "hestim-studio-quiz";

export const exigerEnseignant = (user) => {
    if (user?.role !== "enseignant") throw new ErreurMetier("Réservé aux enseignants", 403);
};

export const questionnaireDe = async (user, id, options = {}) => {
    exigerEnseignant(user);
    const quiz = await Questionnaire.findOne({ where: { id_questionnaire: Number(id) || 0, id_user: user.id_user }, ...options });
    if (!quiz) throw new ErreurMetier("Quiz introuvable", 404);
    return quiz;
};

const questionDe = async (user, idQuestion) => {
    exigerEnseignant(user);
    const question = await QuestionQuiz.findByPk(Number(idQuestion) || 0, { include: [{ model: Questionnaire, as: "questionnaire", attributes: ["id_user", "id_questionnaire"] }] });
    if (!question || question.questionnaire.id_user !== user.id_user) throw new ErreurMetier("Question introuvable", 404);
    return question;
};

/** Le média d'une question doit appartenir à l'enseignant (sinon il lirait celui d'un collègue). */
const verifierMedia = async (user, idMedia, typeAttendu = null) => {
    if (idMedia === null) return;
    const media = await MediaQuiz.findOne({ where: { id_media: idMedia, id_user: user.id_user }, attributes: ["id_media", "type"] });
    if (!media) throw new ErreurMetier("Média introuvable", 404);
    if (typeAttendu && media.type !== typeAttendu) throw new ErreurMetier("Cette question demande une image", 400);
};

const sectionsDe = (id, transaction) => SectionQuestionnaire.findAll({ where: { id_questionnaire: id }, order: [["ordre", "ASC"], ["id_section", "ASC"]], transaction, raw: true });

const questionValide = async (user, quiz, brute, { numero = null, creation = false, actuelle = null } = {}) => {
    const sections = await sectionsDe(quiz.id_questionnaire);
    let question;
    try {
        question = preparerQuestion(quiz, brute, sections, {
            creation,
            idSectionActuel: actuelle?.id_section ?? null,
            obligatoireActuel: actuelle?.obligatoire === true,
            sautsActuels: actuelle?.sauts ?? null,
        });
    } catch (erreur) {
        if (numero && erreur instanceof ErreurMetier) throw new ErreurMetier(`Question ${numero} : ${erreur.message}`, erreur.status, erreur.code);
        throw erreur;
    }
    await verifierMedia(user, question.id_media, question.type === "zone_image" ? "image" : null);
    return question;
};

export const vueQuestion = (q) => ({
    id_question: q.id_question,
    ordre: q.ordre,
    type: q.type,
    enonce: q.enonce,
    points: q.points,
    explication: q.explication,
    id_media: q.id_media,
    extrait: q.extrait,
    duree_s: q.duree_s ?? null,
    donnees: q.donnees,
    a_relire: q.a_relire,
    origine: q.origine,
    source: q.source,
    id_section: q.id_section ?? null,
    obligatoire: q.obligatoire === true,
    sauts: q.sauts ?? {},
});

const vueQuiz = (quiz) => ({
    id_questionnaire: quiz.id_questionnaire,
    titre: quiz.titre,
    description: quiz.description,
    etiquettes: quiz.etiquettes ?? [],
    reglages: lireReglages(quiz.reglages),
    generation: quiz.generation_statut ? { statut: quiz.generation_statut, erreur: quiz.generation_erreur } : null,
    archive: quiz.archive,
    nature: quiz.nature ?? "quiz",
    anonyme: quiz.anonyme === true,
    cree_le: quiz.createdAt,
    modifie_le: quiz.updatedAt,
});

/** Capacité de l'école pour le Studio : questionnaires ouverts ou non. Même garde que la liste. */
export const capaciteStudio = async (user) => {
    exigerEnseignant(user);
    return lireCapacite();
};

/** Liste de la banque, avec ce que la carte affiche : questions, à relire, passations ouvertes. */
export const listerQuestionnaires = async (user, { recherche, etiquette, archives } = {}) => {
    exigerEnseignant(user);
    const actifs = await questionnairesActifs();
    const where = { id_user: user.id_user, archive: archives === "1" || archives === true };
    const texte = String(recherche ?? "").trim().slice(0, 100);
    if (texte) where.titre = { [Op.like]: `%${texte.replace(/[\\%_]/g, (c) => `\\${c}`)}%` };
    const quiz = await Questionnaire.findAll({ where, order: [["updatedAt", "DESC"]], limit: 500 });
    const ids = quiz.map((q) => q.id_questionnaire);
    const [questions, sessions] = ids.length
        ? await Promise.all([
              QuestionQuiz.findAll({ where: { id_questionnaire: ids }, attributes: ["id_questionnaire", "a_relire", "points"], raw: true }),
              SessionQuiz.findAll({ where: { id_questionnaire: ids, essai: false }, attributes: ["id_questionnaire", "statut", "createdAt"], raw: true }),
          ])
        : [[], []];
    const filtre = String(etiquette ?? "").trim().toLowerCase();
    return quiz
        .filter((q) => (actifs || !estQuestionnaire(q)) && (!filtre || (q.etiquettes ?? []).some((e) => e.toLowerCase() === filtre)))
        .map((q) => {
            const siennes = questions.filter((x) => x.id_questionnaire === q.id_questionnaire);
            const passations = sessions.filter((s) => s.id_questionnaire === q.id_questionnaire);
            return {
                ...vueQuiz(q),
                nb_questions: siennes.length,
                a_relire: siennes.filter((x) => x.a_relire).length,
                points: Math.round(siennes.reduce((s, x) => s + x.points, 0) * 100) / 100,
                passations_ouvertes: passations.filter((s) => s.statut === "ouverte").length,
                derniere_passation: passations.map((s) => s.createdAt).sort().pop() ?? null,
            };
        });
};

export const creerQuestionnaire = async (user, { titre, description, etiquettes, reglages, nature, anonyme } = {}) => {
    exigerEnseignant(user);
    const natureLue = lireNature(nature);
    const anonymeLu = lireAnonyme(anonyme, natureLue);
    if (natureLue === "questionnaire") await exigerQuestionnairesOuverts();
    const quiz = await Questionnaire.create({ id_user: user.id_user, titre: lireTitre(titre), description: lireDescription(description), etiquettes: lireEtiquettes(etiquettes), reglages: lireReglages(reglages), nature: natureLue, anonyme: anonymeLu });
    return { ...vueQuiz(quiz), sections: [], questions: [], ...(natureLue === "questionnaire" ? { rappel: RAPPEL_SUJETS_INTERDITS } : {}) };
};

export const detailQuestionnaire = async (user, id) => {
    const quiz = await questionnaireDe(user, id);
    await exigerOuvertSiQuestionnaire(quiz);
    const [questions, sections] = await Promise.all([
        QuestionQuiz.findAll({ where: { id_questionnaire: quiz.id_questionnaire }, order: [["ordre", "ASC"], ["id_question", "ASC"]] }),
        sectionsDe(quiz.id_questionnaire),
    ]);
    const vueSection = (s) => ({ id_section: s.id_section, ordre: s.ordre, titre: s.titre, description: s.description, suite: s.suite, id_section_suite: s.id_section_suite });
    return { ...vueQuiz(quiz), sections: sections.map(vueSection), questions: questions.map(vueQuestion) };
};

export const modifierQuestionnaire = async (user, id, champs = {}) => {
    const quiz = await questionnaireDe(user, id);
    await exigerOuvertSiQuestionnaire(quiz);
    refuserNatureDifferente(quiz, champs.nature);
    const maj = {};
    if (champs.anonyme !== undefined) {
        maj.anonyme = await refuserAnonymeFige(quiz, champs.anonyme);
        if (maj.anonyme && quiz.anonyme !== true) refuserPassageAnonyme(await QuestionQuiz.findAll({ where: { id_questionnaire: quiz.id_questionnaire }, attributes: ["type", "enonce", "donnees"] }));
    }
    if (champs.titre !== undefined) maj.titre = lireTitre(champs.titre);
    if (champs.description !== undefined) maj.description = lireDescription(champs.description);
    if (champs.etiquettes !== undefined) maj.etiquettes = lireEtiquettes(champs.etiquettes);
    if (champs.reglages !== undefined) maj.reglages = lireReglages(champs.reglages, quiz.reglages);
    if (champs.archive !== undefined) maj.archive = champs.archive === true;
    await quiz.update(maj);
    return detailQuestionnaire(user, id);
};

/** Supprime un quiz ; refusé s'il a déjà des copies d'étudiants (l'archiver garde leurs résultats). */
export const supprimerQuestionnaire = async (user, id) => {
    const quiz = await questionnaireDe(user, id);
    await exigerOuvertSiQuestionnaire(quiz);
    const copies = await TentativeQuiz.count({ include: [{ model: SessionQuiz, as: "session", where: { id_questionnaire: quiz.id_questionnaire, essai: false }, required: true }] });
    if (copies) throw new ErreurMetier("Des étudiants ont déjà passé ce quiz : archivez-le plutôt, pour garder leurs résultats", 409, "QUIZ_DEJA_PASSE");
    await quiz.destroy();
};

const prochainOrdre = async (idQuestionnaire, transaction) => ((await QuestionQuiz.max("ordre", { where: { id_questionnaire: idQuestionnaire }, transaction })) ?? -1) + 1;

const verifierPlace = async (idQuestionnaire, ajout = 1) => {
    const n = await QuestionQuiz.count({ where: { id_questionnaire: idQuestionnaire } });
    if (n + ajout > QUESTIONS_MAX) throw new ErreurMetier(`Un quiz compte ${QUESTIONS_MAX} questions au plus`, 400);
};

/** Ajoute des questions validées (éditeur, IA, import) à la fin du quiz. */
export const insererQuestions = async (user, quiz, brutes, { origine = "manuel", aRelire = false } = {}) => {
    await exigerOuvertSiQuestionnaire(quiz);
    await verifierPlace(quiz.id_questionnaire, brutes.length);
    const valides = [];
    for (const [i, brute] of brutes.entries()) valides.push({ ...(await questionValide(user, quiz, brute, { numero: brutes.length > 1 ? i + 1 : null, creation: true })), source: brute.source ? String(brute.source).slice(0, 50) : null });
    return sequelize.transaction(async (transaction) => {
        let ordre = await prochainOrdre(quiz.id_questionnaire, transaction);
        const creees = [];
        for (const q of valides) creees.push(await QuestionQuiz.create({ ...q, id_questionnaire: quiz.id_questionnaire, ordre: ordre++, origine, a_relire: aRelire }, { transaction }));
        await quiz.changed("updatedAt", true);
        await quiz.save({ transaction });
        return creees.map(vueQuestion);
    });
};

export const ajouterQuestion = async (user, id, brute = {}) => {
    const quiz = await questionnaireDe(user, id);
    const nombre = await QuestionQuiz.count({ where: { id_questionnaire: quiz.id_questionnaire } });
    const position = lirePosition(brute.position, nombre);
    if (position === null) return (await insererQuestions(user, quiz, [brute]))[0];
    await exigerOuvertSiQuestionnaire(quiz);
    await verifierPlace(quiz.id_questionnaire, 1);
    const valide = await questionValide(user, quiz, brute, { creation: true });
    return sequelize.transaction(async (transaction) => {
        const existantes = await QuestionQuiz.findAll({ where: { id_questionnaire: quiz.id_questionnaire }, order: [["ordre", "ASC"], ["id_question", "ASC"]], transaction });
        lirePosition(brute.position, existantes.length);
        existantes.splice(position, 0, null);
        const creee = await QuestionQuiz.create({ ...valide, id_questionnaire: quiz.id_questionnaire, ordre: position, origine: "manuel", a_relire: false }, { transaction });
        for (const [ordre, question] of existantes.entries()) {
            if (question) await question.update({ ordre }, { transaction });
        }
        await creee.update({ ordre: position }, { transaction });
        await quiz.changed("updatedAt", true);
        await quiz.save({ transaction });
        return vueQuestion(creee);
    });
};

/** Enregistrer une question vaut relecture : elle n'est plus « à relire ». */
const quizOuvertDe = async (user, question) => {
    const quiz = await questionnaireDe(user, question.id_questionnaire);
    await exigerOuvertSiQuestionnaire(quiz);
    return quiz;
};

export const modifierQuestion = async (user, idQuestion, brute) => {
    const question = await questionDe(user, idQuestion);
    const quiz = await quizOuvertDe(user, question);
    const valide = await questionValide(user, quiz, brute, { actuelle: question });
    await question.update({ ...valide, a_relire: false });
    return vueQuestion(question);
};

export const marquerRelue = async (user, idQuestion) => {
    const question = await questionDe(user, idQuestion);
    await quizOuvertDe(user, question);
    await question.update({ a_relire: false });
    return vueQuestion(question);
};

export const supprimerQuestion = async (user, idQuestion) => {
    const question = await questionDe(user, idQuestion);
    await quizOuvertDe(user, question);
    await question.destroy();
};

export const dupliquerQuestion = async (user, idQuestion) => {
    const question = await questionDe(user, idQuestion);
    const quiz = await questionnaireDe(user, question.id_questionnaire);
    return (await insererQuestions(user, quiz, [vueQuestion(question)], { origine: question.origine }))[0];
};

/** Nouvel ordre : la liste complète des identifiants des questions du quiz. `sections` facultatif. */
export const reordonnerQuestions = async (user, id, ids, sectionsBrutes) => {
    const quiz = await questionnaireDe(user, id);
    await exigerOuvertSiQuestionnaire(quiz);
    const existantes = await QuestionQuiz.findAll({ where: { id_questionnaire: quiz.id_questionnaire } });
    const attendu = new Set(existantes.map((q) => q.id_question));
    if (!Array.isArray(ids) || ids.length !== attendu.size || new Set(ids).size !== ids.length || !ids.every((x) => attendu.has(Number(x)))) {
        throw new ErreurMetier("Donnez l'ordre de toutes les questions du quiz", 400);
    }
    const sections = await sectionsDe(quiz.id_questionnaire);
    const carte = lireCarteSections(sectionsBrutes, existantes, sections);
    await sequelize.transaction(async (transaction) => {
        for (const [ordre, idQuestion] of ids.entries()) {
            const maj = { ordre };
            if (carte?.has(Number(idQuestion))) maj.id_section = carte.get(Number(idQuestion));
            await QuestionQuiz.update(maj, { where: { id_question: Number(idQuestion) }, transaction });
        }
        if (carte) {
            const apres = await sectionsDe(quiz.id_questionnaire, transaction);
            const questions = await QuestionQuiz.findAll({ where: { id_questionnaire: quiz.id_questionnaire }, transaction });
            rejouerSautsEtSuites(apres, questions);
        }
    });
    return detailQuestionnaire(user, id);
};

const traduireSauts = (sauts, correspondance) => {
    if (!sauts || typeof sauts !== "object") return {};
    const propre = {};
    for (const [option, saut] of Object.entries(sauts)) {
        if (saut?.vers === "envoi") propre[option] = { vers: "envoi" };
        else if (saut?.vers === "section") propre[option] = { vers: "section", id_section: correspondance.get(saut.id_section) };
    }
    return propre;
};

const poserSections = async (idQuestionnaire, sections) => {
    const correspondance = new Map();
    for (const [index, section] of sections.entries()) {
        const creee = await SectionQuestionnaire.create({ id_questionnaire: idQuestionnaire, ordre: index, titre: section.titre, description: section.description, suite: "suivante", id_section_suite: null });
        correspondance.set(section.cle, creee.id_section);
    }
    for (const section of sections) {
        if (!section.suite || section.suite === "suivante") continue;
        await SectionQuestionnaire.update(
            { suite: section.suite, id_section_suite: section.suite === "section" ? correspondance.get(section.suite_cle) ?? null : null },
            { where: { id_section: correspondance.get(section.cle) } }
        );
    }
    return correspondance;
};

export const dupliquerQuestionnaire = async (user, id) => {
    const source = await detailQuestionnaire(user, id);
    await exigerOuvertSiQuestionnaire(source);
    const copie = await creerQuestionnaire(user, { titre: `${source.titre} (copie)`.slice(0, 200), description: source.description, etiquettes: source.etiquettes, reglages: source.reglages, nature: source.nature, anonyme: source.anonyme });
    const quiz = await questionnaireDe(user, copie.id_questionnaire);
    const anciennes = await sectionsDe(source.id_questionnaire);
    const correspondance = new Map();
    for (const section of anciennes) {
        const creee = await SectionQuestionnaire.create({ id_questionnaire: quiz.id_questionnaire, ordre: section.ordre, titre: section.titre, description: section.description, suite: "suivante", id_section_suite: null });
        correspondance.set(section.id_section, creee.id_section);
    }
    for (const section of anciennes) {
        if (section.suite === "suivante") continue;
        await SectionQuestionnaire.update({ suite: section.suite, id_section_suite: section.id_section_suite == null ? null : correspondance.get(section.id_section_suite) ?? null }, { where: { id_section: correspondance.get(section.id_section) } });
    }
    if (source.questions.length) {
        const questions = source.questions.map((q) => ({ ...q, id_section: q.id_section == null ? null : correspondance.get(q.id_section) ?? null, sauts: traduireSauts(q.sauts, correspondance) }));
        await insererQuestions(user, quiz, questions, { origine: "manuel" });
    }
    return detailQuestionnaire(user, copie.id_questionnaire);
};

/** Export en JSON (sans les médias, qui restent sur le serveur) : sauvegarde ou partage entre collègues. */
export const exporterQuestionnaire = async (user, id) => {
    const quiz = await detailQuestionnaire(user, id);
    return corpsExport(quiz, await sectionsDe(quiz.id_questionnaire), FORMAT_EXPORT);
};

export const importerQuestionnaire = async (user, donnees) => {
    exigerEnseignant(user);
    const plan = planDImport(donnees);
    if (plan.questions.length > QUESTIONS_MAX) throw new ErreurMetier(`Un quiz compte ${QUESTIONS_MAX} questions au plus`, 400);
    const cree = await creerQuestionnaire(user, { ...plan.meta, nature: plan.nature, anonyme: plan.anonyme });
    const quiz = await questionnaireDe(user, cree.id_questionnaire);
    const correspondance = await poserSections(quiz.id_questionnaire, plan.sections);
    const questions = plan.questions.map((q) => ({
        ...q,
        id_section: q.id_section == null ? null : correspondance.get(q.id_section) ?? null,
        sauts: traduireSauts(q.sauts, correspondance),
    }));
    if (questions.length) await insererQuestions(user, quiz, questions, { origine: "import" });
    return detailQuestionnaire(user, cree.id_questionnaire);
};
