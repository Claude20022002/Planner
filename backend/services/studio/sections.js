/**
 * Sections de la banque du Studio (QJE-14a) : créer, renommer, régler la suite, réordonner, supprimer.
 * Supprimer rattache les questions à la section précédente. Un saut ou une suite qui vise la section bloque.
 */
import { QuestionQuiz, SectionQuestionnaire } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { lireDescription } from "./reglages.js";
import { questionnaireDe } from "./questionnaires.js";
import { enRegle, exigerOuvertSiQuestionnaire } from "./natureQuestionnaire.js";
import { verifierSauts, verifierSuite } from "../../../shared/quiz/studio/sections.js";
import { sansBalises, tropLongPourNettoyer } from "../../../shared/texte/sansBalises.js";

const vue = (s) => ({
    id_section: s.id_section,
    ordre: s.ordre,
    titre: s.titre,
    description: s.description,
    suite: s.suite,
    id_section_suite: s.id_section_suite,
});

const titreDe = (brut) => {
    if (tropLongPourNettoyer(brut, 200)) throw new ErreurMetier("Titre de section : 200 caractères au plus", 400);
    const titre = sansBalises(brut).replace(/\s+/g, " ").trim();
    if (!titre) throw new ErreurMetier("Donnez un titre à la section", 400);
    if (titre.length > 200) throw new ErreurMetier("Titre de section : 200 caractères au plus", 400);
    return titre;
};

const duQuiz = (id) => SectionQuestionnaire.findAll({ where: { id_questionnaire: id }, order: [["ordre", "ASC"], ["id_section", "ASC"]] });

const controler = (sections, questions) => enRegle(() => {
    for (const section of sections) verifierSuite(section, sections);
    for (const question of questions) {
        if (!question.sauts || !Object.keys(question.sauts).length) continue;
        verifierSauts({
            nature: "questionnaire",
            type: question.type,
            sauts: question.sauts,
            idSection: question.id_section,
            sections,
            options: Object.keys(question.sauts),
        });
    }
});

export const creerSection = async (user, idQuestionnaire, { titre, description, suite, id_section_suite } = {}) => {
    const quiz = await questionnaireDe(user, idQuestionnaire);
    await exigerOuvertSiQuestionnaire(quiz);
    const propre = titreDe(titre);
    return enTransaction(async (transaction) => {
        const presentes = await SectionQuestionnaire.findAll({ where: { id_questionnaire: quiz.id_questionnaire }, order: [["ordre", "ASC"]], transaction });
        const ordre = presentes.length ? presentes[presentes.length - 1].ordre + 1 : 0;
        const proposition = { id_section: -1, ordre, suite: suite ?? "suivante", id_section_suite: id_section_suite ?? null };
        const suitePropre = enRegle(() => verifierSuite(proposition, [...presentes, proposition]));
        const section = await SectionQuestionnaire.create({
            id_questionnaire: quiz.id_questionnaire,
            ordre,
            titre: propre,
            description: lireDescription(description),
            suite: suitePropre.suite,
            id_section_suite: suitePropre.id_section_suite,
        }, { transaction });
        if (!presentes.length) await QuestionQuiz.update({ id_section: section.id_section }, { where: { id_questionnaire: quiz.id_questionnaire, id_section: null }, transaction });
        return vue(section);
    });
};

export const modifierSection = async (user, idSection, champs = {}) => {
    const section = await SectionQuestionnaire.findByPk(Number(idSection) || 0);
    const quiz = section ? await questionnaireDe(user, section.id_questionnaire) : null;
    if (!section || !quiz) throw new ErreurMetier("Section introuvable", 404);
    await exigerOuvertSiQuestionnaire(quiz);
    const maj = {};
    if (champs.titre !== undefined) maj.titre = titreDe(champs.titre);
    if (champs.description !== undefined) maj.description = lireDescription(champs.description);
    if (champs.suite !== undefined || champs.id_section_suite !== undefined) {
        const sections = await duQuiz(quiz.id_questionnaire);
        const proposition = {
            ...section.get({ plain: true }),
            suite: champs.suite ?? section.suite,
            id_section_suite: champs.id_section_suite === undefined ? section.id_section_suite : champs.id_section_suite,
        };
        const suitePropre = enRegle(() => verifierSuite(proposition, sections.map((s) => (s.id_section === section.id_section ? proposition : s))));
        maj.suite = suitePropre.suite;
        maj.id_section_suite = suitePropre.id_section_suite;
    }
    await section.update(maj);
    return vue(section);
};

export const reordonnerSections = async (user, idQuestionnaire, ids) => {
    const quiz = await questionnaireDe(user, idQuestionnaire);
    await exigerOuvertSiQuestionnaire(quiz);
    const presentes = await duQuiz(quiz.id_questionnaire);
    const attendu = new Set(presentes.map((s) => s.id_section));
    if (!Array.isArray(ids) || ids.length !== attendu.size || new Set(ids).size !== ids.length || !ids.every((id) => attendu.has(Number(id)))) {
        throw new ErreurMetier("Donnez l'ordre de toutes les sections", 400);
    }
    await enTransaction(async (transaction) => {
        for (const [ordre, id] of ids.entries()) await SectionQuestionnaire.update({ ordre }, { where: { id_section: Number(id) }, transaction });
        const sections = await SectionQuestionnaire.findAll({ where: { id_questionnaire: quiz.id_questionnaire }, transaction });
        const questions = await QuestionQuiz.findAll({ where: { id_questionnaire: quiz.id_questionnaire }, transaction });
        controler(sections, questions);
    });
    return (await duQuiz(quiz.id_questionnaire)).map(vue);
};

export const supprimerSection = async (user, idSection) => {
    const section = await SectionQuestionnaire.findByPk(Number(idSection) || 0);
    const quiz = section ? await questionnaireDe(user, section.id_questionnaire) : null;
    if (!section || !quiz) throw new ErreurMetier("Section introuvable", 404);
    await exigerOuvertSiQuestionnaire(quiz);
    const sections = await duQuiz(quiz.id_questionnaire);
    const questions = await QuestionQuiz.findAll({ where: { id_questionnaire: quiz.id_questionnaire } });
    const visee = sections.some((s) => s.id_section_suite === section.id_section)
        || questions.some((q) => Object.values(q.sauts ?? {}).some((saut) => Number(saut?.id_section) === section.id_section));
    if (visee) throw new ErreurMetier("Cette section est visée par une suite ou un saut", 409, "SECTION_VISEE");
    const index = sections.findIndex((s) => s.id_section === section.id_section);
    const accueil = sections[index - 1]?.id_section ?? sections[index + 1]?.id_section ?? null;
    await enTransaction(async (transaction) => {
        await QuestionQuiz.update({ id_section: accueil }, { where: { id_section: section.id_section }, transaction });
        await section.destroy({ transaction });
    });
};
