/**
 * Nature d'une entrée de la banque (QJE-14a) : interrupteur, nature figée, anonymat figé,
 * question prête à enregistrer. Les quiz notés ne lisent pas l'interrupteur.
 */
import { ConfigurationEtablissement, ParticipationAnonyme, TentativeQuiz, SessionQuiz } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { RAPPEL_SUJETS_INTERDITS, validerSelonNature, versionDExport } from "../../../shared/quiz/studio/typesQuestionnaire.js";
import { verifierSauts, verifierSuite } from "../../../shared/quiz/studio/sections.js";
import { sansBalises, tropLongPourNettoyer } from "../../../shared/texte/sansBalises.js";

export { RAPPEL_SUJETS_INTERDITS };

export const MESSAGE_FERMES = "Les questionnaires ne sont pas ouverts pour cet établissement";

const FORMAT = "hestim-studio-quiz";

export const estQuestionnaire = (entree) => (entree?.nature ?? "quiz") === "questionnaire";

/** Lu à chaque appel : l'exploitant allume ou éteint sans redémarrer le serveur. */
export const questionnairesActifs = async () => {
    const ligne = await ConfigurationEtablissement.findByPk(1, { attributes: ["questionnaires_actifs"] });
    return ligne?.questionnaires_actifs === true;
};

/** Capacité lue par le Studio : l'interrupteur de l'école, sans changer la liste. */
export const lireCapacite = async () => ({ questionnaires_ouverts: await questionnairesActifs() });

export const exigerQuestionnairesOuverts = async () => {
    if (!(await questionnairesActifs())) throw new ErreurMetier(MESSAGE_FERMES, 403, "QUESTIONNAIRES_FERMES");
};

export const exigerOuvertSiQuestionnaire = async (quiz) => {
    if (estQuestionnaire(quiz)) await exigerQuestionnairesOuverts();
};

export const lireNature = (brut) => {
    if (brut === undefined || brut === null || brut === "") return "quiz";
    if (brut === "quiz" || brut === "questionnaire") return brut;
    throw new ErreurMetier("Nature : quiz ou questionnaire", 400);
};

export const lireAnonyme = (brut, nature) => {
    if (nature !== "questionnaire") {
        if (brut === true) throw new ErreurMetier("Un quiz noté n'est pas anonyme", 400);
        return false;
    }
    return brut === true;
};

export const refuserNatureDifferente = (quiz, demandee) => {
    if (demandee === undefined || demandee === null || demandee === "") return;
    if (demandee !== (quiz.nature ?? "quiz")) throw new ErreurMetier("La nature se choisit à la création et ne change plus", 409, "NATURE_FIGEE");
};

/** L'anonymat change tant qu'aucune réponse réelle (hors essai) n'existe, nominative ou anonyme. */
export const refuserAnonymeFige = async (quiz, demande) => {
    const voulu = lireAnonyme(demande, quiz.nature ?? "quiz");
    if (voulu === (quiz.anonyme === true)) return voulu;
    const passations = { include: [{ model: SessionQuiz, as: "session", where: { id_questionnaire: quiz.id_questionnaire, essai: false }, required: true }] };
    if ((await TentativeQuiz.count(passations)) || (await ParticipationAnonyme.count(passations))) throw new ErreurMetier("L'anonymat ne change plus : des réponses existent déjà", 409);
    return voulu;
};

/** Type nominatif : celui que la règle partagée refuse déjà en anonyme, sans recopier la liste. */
export const estTypeNominatif = (question) => validerSelonNature(
    { type: question?.type, enonce: question?.enonce || "Question", donnees: question?.donnees ?? {} },
    { nature: "questionnaire", anonyme: true, politique: "qje14" },
).code === "TYPE_INTERDIT_EN_ANONYME";

/** Passage en anonyme : refus tant qu'il reste une réponse courte ou rédigée. Statut 400, comme à l'écriture. */
export const refuserPassageAnonyme = (questions) => {
    const n = (questions ?? []).filter(estTypeNominatif).length;
    if (!n) return;
    const message = n === 1
        ? "Modifiez d'abord 1 question à réponse courte ou rédigée."
        : `Modifiez d'abord les ${n} questions à réponse courte ou rédigée.`;
    throw new ErreurMetier(message, 400, "TYPE_INTERDIT_EN_ANONYME");
};

/** Position d'insertion : omise = ajout en fin ; sinon un entier de 0 au nombre de questions. */
export const lirePosition = (brut, nombre) => {
    if (brut === undefined || brut === null) return null;
    if (typeof brut !== "number" || !Number.isInteger(brut) || brut < 0 || brut > nombre) {
        throw new ErreurMetier("Position : un entier de 0 au nombre de questions", 400);
    }
    return brut;
};

/** Carte facultative id_question → id_section ou null, pour l'écriture d'ordre. */
export const lireCarteSections = (brut, questions, sections) => {
    if (brut === undefined || brut === null) return null;
    if (!brut || typeof brut !== "object" || Array.isArray(brut)) throw new ErreurMetier("Sections : un objet par question", 400);
    const idsQuestions = new Set(questions.map((q) => q.id_question));
    const idsSections = new Set(sections.map((s) => s.id_section));
    const carte = new Map();
    for (const [cle, valeur] of Object.entries(brut)) {
        const idQuestion = Number(cle);
        if (!idsQuestions.has(idQuestion)) throw new ErreurMetier("Question introuvable dans cet ordre", 400);
        if (valeur === null) {
            carte.set(idQuestion, null);
            continue;
        }
        const idSection = Number(valeur);
        if (!Number.isInteger(idSection) || !idsSections.has(idSection)) throw new ErreurMetier("Section introuvable", 404);
        carte.set(idQuestion, idSection);
    }
    return carte;
};

const titreDeSection = (sections, id) => sections.find((s) => s.id_section === Number(id))?.titre ?? String(id);

const refusDeplacement = (erreur, sections, idCible) => {
    const cible = idCible == null ? "" : ` Section visée : « ${titreDeSection(sections, idCible)} ».`;
    throw new ErreurMetier(`${erreur.message}.${cible}`, 400, erreur.code);
};

/** Rejoue les sauts et les suites après un déplacement ; le message nomme la règle et la section cible. */
export const rejouerSautsEtSuites = (sections, questions) => {
    for (const section of sections) {
        try {
            verifierSuite(section, sections);
        } catch (erreur) {
            refusDeplacement(erreur, sections, section.suite === "section" ? section.id_section_suite : null);
        }
    }
    for (const question of questions) {
        if (!question.sauts || !Object.keys(question.sauts).length) continue;
        try {
            verifierSauts({
                nature: "questionnaire",
                type: question.type,
                sauts: question.sauts,
                idSection: question.id_section,
                sections,
                options: Object.keys(question.sauts),
            });
        } catch (erreur) {
            const visee = Object.values(question.sauts).find((saut) => saut?.vers === "section")?.id_section ?? null;
            refusDeplacement(erreur, sections, visee);
        }
    }
};

/**
 * Épreuve, copies, résultats et saisie d'une feuille sont ceux des quiz notés. Un questionnaire a ses
 * propres routes ; en anonyme, ces écrans-là diraient qui a répondu (QJE-14c, écart E10).
 */
export const refuserCopieNotee = (entree) => {
    if (estQuestionnaire(entree)) throw new ErreurMetier("Un questionnaire n'a pas de copie notée", 409, "QUESTIONNAIRE_SANS_COPIE");
};

export const refuserHorsQuizNote = async (quiz, message) => {
    await exigerOuvertSiQuestionnaire(quiz);
    if (estQuestionnaire(quiz)) throw new ErreurMetier(message, 409);
};

export const enRegle = (fn) => {
    try {
        return fn();
    } catch (erreur) {
        if (erreur instanceof ErreurMetier) throw erreur;
        if (erreur instanceof Error) throw new ErreurMetier(erreur.message, 400, erreur.code);
        throw erreur;
    }
};

const sautsInternes = (sauts) => {
    if (!sauts || typeof sauts !== "object" || Array.isArray(sauts)) return sauts ?? {};
    return Object.fromEntries(Object.entries(sauts).map(([option, saut]) => {
        if (saut?.vers === "section") return [option, { vers: "section", id_section: saut.id_section ?? saut.cle }];
        return [option, saut];
    }));
};

const sautsExportes = (sauts, cleDe) => Object.fromEntries(Object.entries(sauts ?? {}).flatMap(([option, saut]) => {
    if (saut?.vers === "envoi") return [[option, { vers: "envoi" }]];
    if (saut?.vers === "section" && cleDe(saut.id_section) != null) return [[option, { vers: "section", cle: cleDe(saut.id_section) }]];
    return [];
}));

/**
 * Question prête pour la banque. À la création, une section omise va dans la dernière.
 * À la modification, un champ omis ne remplace pas celui déjà enregistré.
 */
export const preparerQuestion = (quiz, brute, sections, { creation = false, idSectionActuel = null, obligatoireActuel = false, sautsActuels = null } = {}) => {
    const nature = quiz?.nature ?? "quiz";
    const resultat = validerSelonNature(brute, { nature, anonyme: quiz?.anonyme === true, politique: "qje14" });
    if (!resultat.ok) throw new ErreurMetier(resultat.raison, 400, resultat.code);
    const fourni = brute?.id_section;
    let idSection;
    if (fourni === undefined) idSection = creation ? (sections.at(-1)?.id_section ?? null) : idSectionActuel;
    else if (fourni === null || fourni === "") idSection = sections.length ? (sections.at(-1)?.id_section ?? null) : null;
    else {
        idSection = Number(fourni);
        if (!Number.isInteger(idSection) || !sections.some((s) => s.id_section === idSection)) throw new ErreurMetier("Section introuvable", 404);
    }
    const sourceSauts = brute?.sauts === undefined ? (creation ? {} : sautsActuels) : sautsInternes(brute.sauts);
    const sauts = enRegle(() => verifierSauts({
        nature,
        type: resultat.question.type,
        sauts: sourceSauts ?? {},
        idSection,
        sections,
        options: resultat.question.donnees?.options?.map((o) => o.id) ?? [],
    }));
    const obligatoire = brute?.obligatoire === undefined ? (creation ? false : obligatoireActuel === true) : brute.obligatoire === true;
    const champs = { ...resultat.question };
    if (brute?.obligatoire !== undefined || creation) champs.obligatoire = obligatoire;
    if (brute?.sauts !== undefined || creation) champs.sauts = Object.keys(sauts).length ? sauts : null;
    if (fourni !== undefined || creation) champs.id_section = idSection;
    return champs;
};

const titreSection = (brut, index) => {
    if (tropLongPourNettoyer(brut, 200)) throw new ErreurMetier(`Section ${index + 1} : titre manquant ou trop long`, 400);
    const titre = sansBalises(brut).replace(/\s+/g, " ").trim();
    if (!titre || titre.length > 200) throw new ErreurMetier(`Section ${index + 1} : titre manquant ou trop long`, 400);
    return titre;
};

/** Lit un export version 1 (quiz noté, sans section) ou 2, et refuse le fichier avant toute écriture. */
export const planDImport = (donnees) => {
    if (donnees?.format !== FORMAT || ![1, 2].includes(donnees.version) || !Array.isArray(donnees.questions)) {
        throw new ErreurMetier("Ce fichier n'est pas un export du Studio quiz", 400);
    }
    const meta = { titre: donnees.titre, description: donnees.description, etiquettes: donnees.etiquettes, reglages: donnees.reglages };
    if (donnees.version === 1) {
        const questions = donnees.questions.map((q) => ({ ...q, id_media: null }));
        questions.forEach((q, i) => {
            try {
                preparerQuestion({ nature: "quiz", anonyme: false }, q, [], { creation: true });
            } catch (erreur) {
                throw new ErreurMetier(`Question ${i + 1} : ${erreur.message}`, erreur.status ?? 400, erreur.code);
            }
        });
        return { nature: "quiz", anonyme: false, sections: [], questions, meta };
    }
    const nature = lireNature(donnees.nature);
    const anonyme = lireAnonyme(donnees.anonyme, nature);
    const sections = (Array.isArray(donnees.sections) ? donnees.sections : []).map((s, i) => ({
        cle: s?.cle ?? i,
        titre: titreSection(s?.titre, i),
        description: s?.description ?? null,
        suite: s?.suite ?? "suivante",
        suite_cle: s?.suite === "section" ? s.suite_cle : null,
    }));
    if (new Set(sections.map((s) => s.cle)).size !== sections.length) throw new ErreurMetier("Sections : identifiants en double", 400);
    const fictives = sections.map((s, i) => ({ id_section: s.cle, ordre: i, suite: s.suite, id_section_suite: s.suite_cle }));
    enRegle(() => fictives.forEach((s) => verifierSuite(s, fictives)));
    const questions = donnees.questions.map((q) => ({ ...q, id_media: null, id_section: q.section ?? null, sauts: sautsInternes(q.sauts) }));
    questions.forEach((q, i) => {
        try {
            preparerQuestion({ nature, anonyme }, q, fictives, { creation: true });
        } catch (erreur) {
            throw new ErreurMetier(`Question ${i + 1} : ${erreur.message}`, erreur.status ?? 400, erreur.code);
        }
    });
    return { nature, anonyme, sections, questions, meta };
};

/** Corps JSON de l'export. La version 2 n'est posée que si la nature, une section ou un saut l'exigent. */
export const corpsExport = (quiz, sections, format) => {
    const version = versionDExport({ nature: quiz.nature, sections, questions: quiz.questions });
    const base = { format, version, titre: quiz.titre, description: quiz.description, etiquettes: quiz.etiquettes, reglages: quiz.reglages };
    if (version === 1) {
        return { ...base, questions: quiz.questions.map(({ type, enonce, points, explication, extrait, donnees }) => ({ type, enonce, points, explication, extrait, donnees })) };
    }
    const cles = new Map(sections.map((s) => [s.id_section, s.ordre]));
    return {
        ...base,
        nature: quiz.nature ?? "quiz",
        anonyme: quiz.anonyme === true,
        sections: sections.map((s) => ({
            cle: s.ordre,
            titre: s.titre,
            description: s.description,
            suite: s.suite,
            suite_cle: s.id_section_suite == null ? null : cles.get(s.id_section_suite) ?? null,
        })),
        questions: quiz.questions.map((q) => ({
            type: q.type,
            enonce: q.enonce,
            points: q.points,
            explication: q.explication,
            extrait: q.extrait,
            donnees: q.donnees,
            obligatoire: q.obligatoire === true,
            section: q.id_section == null ? null : cles.get(q.id_section) ?? null,
            sauts: sautsExportes(q.sauts, (id) => cles.get(id)),
        })),
    };
};
