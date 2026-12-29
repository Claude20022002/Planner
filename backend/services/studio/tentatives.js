import { enTransaction } from "../../models/acces.js";
import { MediaQuiz, SessionQuiz, TentativeQuiz } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { aRole } from "../habilitations/roles.js";
import { groupesDeLEtudiant } from "../jeux/jeux.js";
import { melanger, tirerOrdre, vueEtudiant } from "../../../shared/quiz/studio/vueEtudiant.js";
import { corriger } from "../../../shared/quiz/studio/correction.js";
import { estExpiree, questionsDeLaSession, rendreCopie } from "./copies.js";
import { lectureDeLaCopie, ligneDHistorique, passationFinie, quizFerme, resultatDeLaCopie, retourQuestion } from "./corrige.js";
import { avecCopieVerrouillee, echeanceDe, exigerOuvert } from "./fermeture.js";
import { estQuestionnaire, exigerQuestionnairesOuverts, refuserCopieNotee } from "./natureQuestionnaire.js";

/**
 * Épreuve de l'étudiant (Studio quiz), sur le modèle de l'examen Cisco : une question à la fois,
 * navigation libre avec marques « à revoir », temps total, vue d'ensemble avant de rendre.
 * Chaque réponse est enregistrée aussitôt (une coupure ne perd rien) ; le temps est tenu par le
 * serveur, jamais par le navigateur. L'enseignant passe son propre quiz en aperçu (session d'essai).
 * Ce que l'étudiant lit de sa copie rendue se décide dans corrige.js, la fin du quiz dans fermeture.js.
 */

const REPONSE_MAX_OCTETS = 12000;

const maintenant = () => new Date();

const sessionParCode = async (code) => {
    const propre = String(code ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (propre.length < 4 || propre.length > 8) throw new ErreurMetier("Code invalide", 400, "CODE_INVALIDE");
    const session = await SessionQuiz.findOne({ where: { code: propre } });
    if (!session) throw new ErreurMetier("Aucun quiz ne porte ce code", 404);
    return session;
};

const estDeSaClasse = async (user, session) => (await groupesDeLEtudiant(user.id_user)).includes(session.id_groupe);

/** L'utilisateur peut-il lire l'accueil de ce quiz ? Lève une erreur explicite sinon. */
const verifierAcces = async (user, session) => {
    if (session.essai) {
        if (session.id_user !== user?.id_user) throw new ErreurMetier("Aucun quiz ne porte ce code", 404);
        return;
    }
    if (!aRole(user, "etudiant")) throw new ErreurMetier("Ce quiz est réservé aux étudiants", 403);
    if (session.id_groupe && !(await estDeSaClasse(user, session))) throw new ErreurMetier("Ce quiz est réservé à une autre classe", 403, "QUIZ_AUTRE_CLASSE");
};

const mesCopies = (user, session, transaction) => TentativeQuiz.findAll({ where: { id_session: session.id_session, id_user: user.id_user }, order: [["numero", "ASC"]], transaction });

/** Tant que le prof n'a pas fini de la saisir, la copie d'un élève sans appareil reste au prof (EP-18). */
const saisieParLeProf = (copie) => copie.origine === "enseignant" && copie.statut === "en_cours";

const refuserCopieDuProf = (copie) => {
    if (copie && saisieParLeProf(copie)) throw new ErreurMetier("Votre enseignant saisit votre copie. Vous n'avez rien à envoyer.", 409, "COPIE_SAISIE");
};

const restantes = (session, copies) => (session.reglages.tentatives_max ? Math.max(0, session.reglages.tentatives_max - copies.length) : null);

const resumeSession = (session, copies) => ({
    id_session: session.id_session,
    // « direct » : l'écran rejoint le quiz en direct (services/studio/directJoueur.js)
    mode: session.mode ?? "rythme",
    titre: session.titre,
    essai: session.essai,
    nb_questions: session.questions.length,
    points: Math.round(session.questions.reduce((s, q) => s + q.points, 0) * 100) / 100,
    duree_min: session.reglages.duree_min,
    navigation: session.reglages.navigation,
    correction: session.reglages.correction,
    seuil_reussite: session.reglages.seuil_reussite,
    tentatives_max: session.reglages.tentatives_max,
    tentatives_restantes: restantes(session, copies),
    ouverture: session.ouverture,
    fermeture: session.fermeture,
    ouverte: !quizFerme(session, maintenant()) && (!session.ouverture || new Date(session.ouverture) <= maintenant()),
    en_cours: copies.find((c) => c.statut === "en_cours" && !saisieParLeProf(c))?.id_tentative ?? null,
});

/** Écran d'accueil d'un quiz rejoint par son code : consignes, temps, tentatives restantes. */
export const rejoindre = async (user, code) => {
    const session = await sessionParCode(code);
    if (estQuestionnaire(session)) {
        if (session.essai) throw new ErreurMetier("Aucun quiz ne porte ce code", 404);
        await exigerQuestionnairesOuverts();
        await verifierAcces(user, session);
        // L'écran ouvre alors /api/questionnaires/:id, qui refait tous les contrôles
        return { nature: "questionnaire", id_session: session.id_session };
    }
    await verifierAcces(user, session);
    return resumeSession(session, await mesCopies(user, session));
};

/** Demande de l'étudiant qui commence : le code du quiz, ou rien. */
const lireCode = (brut) => {
    const corps = brut ?? {};
    if (typeof corps !== "object" || Array.isArray(corps)) throw new ErreurMetier("Demande illisible", 400);
    if (Object.keys(corps).some((cle) => cle !== "code")) throw new ErreurMetier("La demande contient un champ inconnu", 400);
    if (corps.code === undefined) return null;
    if (typeof corps.code !== "string" || !/^[A-Za-z0-9]{4,8}$/.test(corps.code)) throw new ErreurMetier("Code invalide", 400, "CODE_INVALIDE");
    return corps.code.toUpperCase();
};

/**
 * Le quiz que cette personne peut commencer : l'aperçu de son propre quiz, un quiz de sa classe, ou un
 * quiz sans classe avec son code (inutile si elle y a déjà une copie). Tout autre cas, quiz absent
 * compris, reçoit le même refus.
 */
const sessionACommencer = async (user, idSession, code) => {
    const session = await SessionQuiz.findByPk(Number(idSession) || 0);
    if (session?.essai && session.id_user === user?.id_user) return session;
    if (!aRole(user, "etudiant")) throw new ErreurMetier("Ce quiz est réservé aux étudiants", 403);
    const introuvable = () => new ErreurMetier("Quiz introuvable. Entrez son code pour le rejoindre.", 404);
    if (!session || session.essai || (code !== null && code !== session.code)) throw introuvable();
    if (session.id_groupe ? await estDeSaClasse(user, session) : code !== null || (await mesCopies(user, session)).length > 0) return session;
    throw introuvable();
};

/**
 * Commence une tentative, ou reprend celle qui est en cours (même ordre, mêmes réponses). Les débuts
 * d'une même session passent l'un après l'autre (verrou sur sa ligne) : des requêtes simultanées ne
 * créent ni deux copies en cours ni plus de tentatives que tentatives_max, ni une copie sur un quiz
 * que le prof vient de fermer.
 */
export const commencer = async (user, idSession, corps) => {
    const trouvee = await sessionACommencer(user, idSession, lireCode(corps));
    refuserCopieNotee(trouvee);
    if (trouvee.mode === "direct") throw new ErreurMetier("Ce quiz se joue en direct : rejoignez-le avec son code", 409, "QUIZ_EN_DIRECT");
    return enTransaction(async (transaction) => {
        const session = await SessionQuiz.findByPk(trouvee.id_session, { transaction, lock: transaction.LOCK.UPDATE });
        if (!session) throw new ErreurMetier("Quiz introuvable", 404);
        let copies = await mesCopies(user, session, transaction);
        const enCours = copies.find((c) => c.statut === "en_cours");
        refuserCopieDuProf(enCours);
        const debut = maintenant();
        if (!session.essai) exigerOuvert(session, debut);
        if (enCours && !estExpiree(enCours, debut)) return { id_tentative: enCours.id_tentative, reprise: true };
        if (enCours) {
            await rendreCopie(session, enCours, debut, { transaction });
            copies = await mesCopies(user, session, transaction);
        }
        if (restantes(session, copies) === 0) throw new ErreurMetier("Vous avez utilisé toutes vos tentatives", 409, "TENTATIVES_EPUISEES");
        const ids = session.questions.map((q) => q.id_question);
        const ordre = {
            questions: session.reglages.melanger_questions ? melanger(ids) : ids,
            options: Object.fromEntries(session.questions.map((q) => [q.id_question, tirerOrdre(q, { melangerOptions: session.reglages.melanger_options })])),
        };
        const tentative = await TentativeQuiz.create(
            { id_session: session.id_session, id_user: user.id_user, numero: copies.length + 1, debut, echeance: echeanceDe(session, debut), ordre, reponses: {}, marquees: [], verrouillees: [] },
            { transaction }
        );
        return { id_tentative: tentative.id_tentative, reprise: false };
    });
};

/** La copie de cette personne, avec son quiz. Celle que le prof est en train de saisir lui est refusée. */
const tentativeDe = async (user, id) => {
    const tentative = await TentativeQuiz.findOne({ where: { id_tentative: Number(id) || 0, id_user: user?.id_user ?? 0 }, include: [{ model: SessionQuiz, as: "session" }] });
    if (!tentative) throw new ErreurMetier("Tentative introuvable", 404);
    refuserCopieNotee(tentative.session);
    refuserCopieDuProf(tentative);
    return tentative;
};

/** Rend la copie sous les verrous du quiz et de la copie : une réponse en cours d'enregistrement compte. */
const rendreMaintenant = (tentative) => avecCopieVerrouillee(tentative.id_session, tentative.id_tentative, (session, copie, transaction) => rendreCopie(session, copie, maintenant(), { transaction }));

/** Métadonnées des médias de la copie (texte de remplacement, durée), sans leur contenu. */
const mediasDe = async (session, { avecTranscription = false } = {}) => {
    const ids = [...new Set(session.questions.map((q) => q.id_media).filter(Boolean))];
    if (!ids.length) return {};
    const medias = await MediaQuiz.findAll({ where: { id_media: ids }, attributes: ["id_media", "type", "type_mime", "description", "duree", "transcription"] });
    return Object.fromEntries(medias.map((m) => [m.id_media, { type: m.type, type_mime: m.type_mime, description: m.description, duree: m.duree, ...(avecTranscription && m.transcription?.texte ? { transcription: m.transcription.texte } : {}) }]));
};

/**
 * La copie telle que le joueur l'affiche ; une copie dont le temps est écoulé est rendue d'office.
 * Une copie rendue ne redonne ses questions, réponses et médias que si son corrigé est ouvert.
 */
export const vueTentative = async (user, id) => {
    let tentative = await tentativeDe(user, id);
    if (tentative.statut === "en_cours" && (estExpiree(tentative) || passationFinie(tentative.session))) {
        await rendreMaintenant(tentative);
        tentative = await tentativeDe(user, id);
    }
    const session = tentative.session;
    const rendue = tentative.statut === "rendue";
    const vue = {
        id_tentative: tentative.id_tentative,
        numero: tentative.numero,
        statut: tentative.statut,
        session: resumeSession(session, await mesCopies(user, session)),
        debut: tentative.debut,
        echeance: tentative.echeance,
        maintenant: maintenant(),
        position: tentative.position,
        resultat: rendue ? resultatDeLaCopie(session, tentative, maintenant()) : null,
    };
    if (rendue && !vue.resultat.corrige_ouvert) return { ...vue, questions: [], medias: {}, reponses: {}, marquees: [], verrouillees: [], retours: {} };
    const questions = questionsDeLaSession(session);
    const immediate = session.reglages.correction === "immediate";
    return {
        ...vue,
        questions: tentative.ordre.questions.map((idq) => (questions.get(idq) ? vueEtudiant(questions.get(idq), tentative.ordre.options[idq]) : null)).filter(Boolean),
        medias: await mediasDe(session, { avecTranscription: rendue }),
        reponses: tentative.reponses,
        marquees: tentative.marquees,
        verrouillees: tentative.verrouillees,
        // Entraînement : la correction de chaque question validée reste visible
        retours: immediate && !rendue ? Object.fromEntries(tentative.verrouillees.map((idq) => [idq, retourQuestion(questions.get(idq), corriger(questions.get(idq), tentative.reponses[idq], { partiel: session.reglages.notation_partielle }))])) : {},
    };
};

const verifierForme = (question, reponse) => {
    if (reponse === null || reponse === undefined) return null;
    if (JSON.stringify(reponse).length > REPONSE_MAX_OCTETS) throw new ErreurMetier("Réponse trop longue", 413);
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

/**
 * Enregistre la réponse à une question (et sa marque « à revoir »). `valider` verrouille la question
 * (navigation linéaire, ou entraînement : la correction est rendue aussitôt).
 */
export const enregistrerReponse = async (user, id, idQuestion, { reponse, marquee, valider = false } = {}) => {
    const idq = Number(idQuestion);
    const { id_session, id_tentative } = await tentativeDe(user, id);
    const sortie = await avecCopieVerrouillee(id_session, id_tentative, async (session, tentative, transaction) => {
        if (tentative.statut !== "en_cours") throw new ErreurMetier("Cette copie est déjà rendue", 409, "COPIE_RENDUE");
        if (estExpiree(tentative) || passationFinie(session)) return { expiree: true };
        const index = tentative.ordre.questions.indexOf(idq);
        const question = questionsDeLaSession(session).get(idq);
        if (index < 0 || !question) throw new ErreurMetier("Question introuvable dans cette copie", 404);
        if (tentative.verrouillees.includes(idq)) throw new ErreurMetier("Cette question est déjà validée", 409, "QUESTION_VALIDEE");
        const lineaire = session.reglages.navigation === "lineaire";
        if (lineaire && index < tentative.position) throw new ErreurMetier("Navigation linéaire : impossible de revenir sur une question passée", 409, "NAVIGATION_LINEAIRE");
        const maj = {};
        if (reponse !== undefined) {
            const propre = verifierForme(question, reponse);
            const reponses = { ...tentative.reponses };
            if (propre === null) delete reponses[idq];
            else reponses[idq] = propre;
            maj.reponses = reponses;
        }
        if (marquee !== undefined) maj.marquees = marquee ? [...new Set([...tentative.marquees, idq])] : tentative.marquees.filter((x) => x !== idq);
        // En navigation linéaire, « Suivant » valide la question : le joueur envoie valider
        const verrouiller = valider === true;
        if (verrouiller) maj.verrouillees = [...tentative.verrouillees, idq];
        if (lineaire) maj.position = Math.max(tentative.position, index + (verrouiller ? 1 : 0));
        await tentative.update(maj, { transaction });
        const correction = verrouiller && session.reglages.correction === "immediate" ? retourQuestion(question, corriger(question, tentative.reponses[idq], { partiel: session.reglages.notation_partielle })) : null;
        // `echeance` : le prof a pu changer la date de fermeture depuis le début de la copie
        return { enregistre: true, marquees: tentative.marquees, position: tentative.position, echeance: tentative.echeance, retour: correction };
    });
    // Temps écoulé ou quiz fermé : la copie est rendue avec ce qui était déjà enregistré
    if (sortie.expiree) {
        await vueTentative(user, id);
        throw new ErreurMetier("Le temps est écoulé : votre copie a été rendue", 409, "TEMPS_ECOULE");
    }
    return sortie;
};

export const rendre = async (user, id) => {
    const tentative = await tentativeDe(user, id);
    if (tentative.statut === "en_cours") await rendreMaintenant(tentative);
    return vueTentative(user, id);
};

/** Historique de l'étudiant : ses copies, avec le score quand le mode de correction le permet. */
export const mesTentatives = async (user) => {
    const copies = await TentativeQuiz.findAll({ where: { id_user: user.id_user }, include: [{ model: SessionQuiz, as: "session", attributes: ["id_session", "titre", "reglages", "essai", "code", "nature", "statut", "fermeture"], where: { nature: "quiz" }, required: true }], order: [["createdAt", "DESC"]], limit: 100 });
    return copies
        .filter((c) => !c.session.essai && !saisieParLeProf(c))
        .map((c) => ({
            id_tentative: c.id_tentative,
            id_session: c.id_session,
            titre: c.session.titre,
            code: c.session.code,
            numero: c.numero,
            statut: c.statut,
            debut: c.debut,
            rendue_le: c.rendue_le,
            ...ligneDHistorique(c.session, c),
        }));
};

/** Contenu d'un média, pour l'auteur d'une copie dont une question l'utilise et se lit encore. */
export const mediaDeTentative = async (user, idTentative, idMedia) => {
    const tentative = await tentativeDe(user, idTentative);
    const id = Number(idMedia);
    if (tentative.statut === "rendue" && lectureDeLaCopie(tentative.session) !== "corrige") throw new ErreurMetier("Média introuvable", 404);
    if (!tentative.session.questions.some((q) => q.id_media === id)) throw new ErreurMetier("Média introuvable", 404);
    const media = await MediaQuiz.findByPk(id);
    if (!media) throw new ErreurMetier("Média introuvable", 404);
    return media;
};
