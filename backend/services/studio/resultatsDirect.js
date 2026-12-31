import { col, fn } from "sequelize";
import { JoueurDirect, ReponseDirect } from "../../models/index.js";
import { analyserQuestions, statistiques } from "./analyse.js";
import { bonneReponse } from "../../../shared/quiz/studio/correction.js";
import { nuageDeMots, repartition } from "../../../shared/quiz/studio/direct.js";
import { detailDirect, erreursFrequentes } from "../../../shared/quiz/studio/detailDirect.js";
import { vueEtudiant } from "../../../shared/quiz/studio/vueEtudiant.js";

/**
 * Historique et résultats d'un quiz en direct (QJE-19, lot 1a), dans la forme des quiz faits seul :
 * le site et l'application lisent les mêmes champs. La réussite compte la justesse (`part`), jamais
 * les points du jeu, qui récompensent aussi la rapidité. Tous ceux qui ont rejoint comptent ; une
 * question sans réponse vaut zéro. Aucun nom d'étudiant ne sort d'ici.
 */

const arrondi = (v) => Math.round(v * 10) / 10;

export const estDirect = (session) => session.mode === "direct";

/** Partie jouée jusqu'au bout ou arrêtée, ou diffusion fermée par l'enseignant en cours de route. */
export const estTermine = (session) => session.direct_etape === "termine" || session.statut === "fermee";

/**
 * Questions qui comptent : celles qui ont été posées. La dernière ne compte que si elle a reçu une
 * réponse, car l'enseignant a pu arrêter la partie à peine affichée.
 * @param {Set<number>} repondues index des questions qui ont au moins une réponse
 * @returns {{ index: number, question: object }[]}
 */
const questionsComptees = (session, repondues) => {
    const derniere = session.direct_index ?? -1;
    return (session.questions ?? [])
        .map((question, index) => ({ index, question }))
        .filter(({ index }) => index < derniere || (index === derniere && repondues.has(index)));
};

const totalPoints = (comptees) => comptees.reduce((s, { question }) => s + (question.points ?? 0), 0);

/** Compteurs d'un direct pour l'historique ; `copies_*` gardent leur sens pour l'application. */
const compteurs = (session, participants, moyenne) => {
    const termine = estTermine(session);
    return {
        copies_rendues: termine ? participants : 0,
        copies_en_cours: termine ? 0 : participants,
        moyenne: termine ? moyenne : null,
        participants,
        direct_etape: session.direct_etape,
    };
};

/**
 * Compteurs de plusieurs directs, en une requête par table.
 * @returns {Promise<Map<number, object>>} par id_session
 */
export const compteursDirects = async (sessions) => {
    if (!sessions.length) return new Map();
    const where = { id_session: sessions.map((s) => s.id_session) };
    const [joueurs, sommes] = await Promise.all([
        JoueurDirect.findAll({ where, attributes: ["id_session", [fn("COUNT", col("id_joueur")), "nombre"]], group: ["id_session"], raw: true }),
        ReponseDirect.findAll({ where, attributes: ["id_session", "index_question", [fn("SUM", col("part")), "parts"]], group: ["id_session", "index_question"], raw: true }),
    ]);
    const participants = new Map(joueurs.map((j) => [j.id_session, Number(j.nombre)]));
    const partsPar = new Map(sessions.map((s) => [s.id_session, new Map()]));
    for (const s of sommes) partsPar.get(s.id_session)?.set(s.index_question, Number(s.parts));
    return new Map(sessions.map((session) => {
        const nombre = participants.get(session.id_session) ?? 0;
        const parts = partsPar.get(session.id_session);
        const comptees = questionsComptees(session, new Set(parts.keys()));
        const total = totalPoints(comptees) * nombre;
        const obtenus = comptees.reduce((s, { index, question }) => s + (question.points ?? 0) * (parts.get(index) ?? 0), 0);
        return [session.id_session, compteurs(session, nombre, total ? arrondi((obtenus / total) * 100) : null)];
    }));
};

/** Une « copie » par joueur, au format lu par analyse.js. */
const copiesDesJoueurs = (joueurs, reponses, comptees) => {
    const parJoueur = new Map(joueurs.map((j) => [j.id_user, new Map()]));
    for (const r of reponses) parJoueur.get(r.id_user)?.set(r.index_question, r);
    const total = totalPoints(comptees);
    return [...parJoueur.values()].map((siennes) => {
        const copie = { reponses: {}, corrections: {}, pourcentage: null };
        let obtenus = 0;
        for (const { index, question } of comptees) {
            const r = siennes.get(index);
            const max = question.points ?? 0;
            const points = (r?.part ?? 0) * max;
            obtenus += points;
            if (r) copie.reponses[question.id_question] = r.reponse;
            copie.corrections[question.id_question] = { points, max, statut: r?.statut ?? "sans_reponse" };
        }
        if (total) copie.pourcentage = (obtenus / total) * 100;
        return copie;
    });
};

/**
 * Ce que la classe a répondu à une question, comme l'écran projeté l'a montré à la correction ;
 * en plus, pour l'enseignant seul, les textes faux les plus fréquents d'un texte à trous.
 */
const detailDe = (question, reponses) => ({
    question: vueEtudiant(question),
    bonne_reponse: bonneReponse(question),
    repartition: repartition(question, reponses),
    nuage: question.type === "reponse_courte" ? nuageDeMots(reponses.filter((r) => typeof r === "string")) : null,
    ...detailDirect(question, reponses),
    erreurs: erreursFrequentes(question, reponses),
});

/**
 * Résultats d'un direct. Tant qu'il n'est pas terminé, ni statistiques ni questions : la page peut
 * être projetée pendant la partie, elle ne doit pas donner la réponse.
 * @returns {Promise<{ compteurs: object, resultats: object }>}
 */
export const resultatsDirect = async (session) => {
    const where = { id_session: session.id_session };
    const seuil = session.reglages?.seuil_reussite;
    const joueurs = await JoueurDirect.findAll({ where, attributes: ["id_user"], raw: true });
    const commun = { copies: [], questions_saisie: [] };
    if (!estTermine(session)) return { compteurs: compteurs(session, joueurs.length, null), resultats: { ...commun, statistiques: statistiques([], seuil), questions: [], questions_posees: 0 } };

    const reponses = await ReponseDirect.findAll({ where, attributes: ["id_user", "index_question", "reponse", "statut", "part"], raw: true });
    const comptees = questionsComptees(session, new Set(reponses.map((r) => r.index_question)));
    const copies = comptees.length ? copiesDesJoueurs(joueurs, reponses, comptees) : [];
    const stats = statistiques(copies, seuil);
    const analyse = analyserQuestions({ questions: comptees.map(({ question }) => question) }, copies);
    return {
        compteurs: compteurs(session, joueurs.length, stats.moyenne),
        resultats: {
            ...commun,
            statistiques: stats,
            questions: analyse.map((ligne, i) => ({ ...ligne, detail: detailDe(comptees[i].question, reponses.filter((r) => r.index_question === comptees[i].index).map((r) => r.reponse)) })),
            questions_posees: comptees.length,
        },
    };
};
