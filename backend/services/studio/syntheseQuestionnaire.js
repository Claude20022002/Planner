/**
 * Synthèse par question d'un questionnaire (QJE-14c, § 4.4), pour son auteur seul. C'est le contrat lu
 * par le téléphone (MOB-25, lot E). En anonyme, rien ne sort avant la fermeture ni sous 3 réponses, et
 * une question (ou une ligne de grille) qui a 1 ou 2 réponses n'a aucun chiffre. Les participations ne
 * servent jamais au calcul : seulement les réponses, sans savoir de qui elles viennent.
 */
import { ReponseAnonyme, TentativeQuiz } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { etudiantsDuGroupe } from "./classeQuestionnaire.js";
import { estQuestionnaire, exigerQuestionnairesOuverts } from "./natureQuestionnaire.js";
import { estOuvert, jourEffacement } from "./passationQuestionnaire.js";
import { sessionDe } from "./sessions.js";

export const SEUIL_ANONYMAT = 3;

const tropPeu = (nombre, anonyme) => anonyme && nombre > 0 && nombre < SEUIL_ANONYMAT;

const compter = (valeurs) => valeurs.reduce((m, v) => m.set(v, (m.get(v) ?? 0) + 1), new Map());

const mediane = (triees) => {
    const milieu = Math.floor(triees.length / 2);
    return triees.length % 2 ? triees[milieu] : (triees[milieu - 1] + triees[milieu]) / 2;
};

const parOption = ({ donnees }, valeurs) => {
    const nombres = compter(valeurs.flat());
    return { options: donnees.options.map((o) => ({ id: o.id, texte: o.texte, nombre: nombres.get(o.id) ?? 0 })) };
};

const RESUMES = {
    choix_unique: parOption,
    liste_deroulante: parOption,
    choix_multiple: parOption,
    echelle_lineaire: ({ donnees }, valeurs) => {
        const nombres = compter(valeurs);
        const notes = Array.from({ length: donnees.maximum - donnees.minimum + 1 }, (_, i) => donnees.minimum + i);
        return { libelle_min: donnees.libelle_min ?? null, libelle_max: donnees.libelle_max ?? null, notes: notes.map((note) => ({ note, nombre: nombres.get(note) ?? 0 })) };
    },
    grille_choix: ({ donnees }, valeurs, anonyme) => ({
        lignes: donnees.lignes.map((ligne) => {
            const nombres = compter(valeurs.map((v) => v[ligne.id]).filter(Boolean));
            const total = [...nombres.values()].reduce((s, n) => s + n, 0);
            const base = { id: ligne.id, texte: ligne.texte };
            // Une grille facultative peut n'avoir que deux réponses sur une ligne : même seuil que la question
            if (tropPeu(total, anonyme)) return { ...base, etat: "pas_assez" };
            return { ...base, etat: "visible", colonnes: donnees.colonnes.map((c) => ({ id: c.id, texte: c.texte, nombre: nombres.get(c.id) ?? 0 })) };
        }),
    }),
    numerique: ({ donnees }, valeurs) => {
        const triees = [...valeurs].sort((a, b) => a - b);
        return {
            unite: donnees.unite ?? null,
            minimum: triees[0] ?? null,
            mediane: triees.length ? mediane(triees) : null,
            maximum: triees.at(-1) ?? null,
            valeurs: [...compter(triees)].map(([valeur, nombre]) => ({ valeur, nombre })),
        };
    },
    // Nominatif seulement : la banque et l'ouverture refusent une question rédigée en anonyme
    reponse_courte: (question, valeurs, anonyme) => ({ textes: anonyme ? [] : valeurs }),
    reponse_libre: (question, valeurs, anonyme) => ({ textes: anonyme ? [] : valeurs }),
};

const resumerQuestion = (question, reponses, anonyme) => {
    const valeurs = reponses.map((r) => r?.[question.id_question]).filter((v) => v !== undefined && v !== null);
    const base = { id_question: question.id_question, type: question.type, enonce: question.enonce };
    if (tropPeu(valeurs.length, anonyme)) return { ...base, etat: "pas_assez" };
    return { ...base, etat: "visible", reponses: valeurs.length, ...RESUMES[question.type](question, valeurs, anonyme) };
};

/** Calcul pur. `questions` est absent tant que rien n'est montrable : le client n'a rien à cacher. */
export const resumer = ({ questions, anonyme, ouverte, reponses }) => {
    const nombre = reponses.length;
    if (anonyme && ouverte) return { reponses: nombre, etat: "apres_fermeture" };
    if (anonyme && nombre < SEUIL_ANONYMAT) return { reponses: nombre, etat: "pas_assez" };
    return { reponses: nombre, etat: "visible", questions: questions.map((q) => resumerQuestion(q, reponses, anonyme)) };
};

export const syntheseSession = async (user, id) => {
    const session = await sessionDe(user, id);
    if (!estQuestionnaire(session) || session.essai) throw new ErreurMetier("Cette synthèse est celle d'un questionnaire", 409);
    await exigerQuestionnairesOuverts();
    const anonyme = session.anonyme === true;
    const [lignes, etudiants] = await Promise.all([
        (anonyme ? ReponseAnonyme : TentativeQuiz).findAll({ where: { id_session: session.id_session }, attributes: ["reponses"] }),
        etudiantsDuGroupe(session.id_groupe),
    ]);
    const ouverte = estOuvert(session);
    return {
        session: { id_session: session.id_session, titre: session.titre, anonyme, ouverte, close_le: session.close_le, efface_le: jourEffacement(session.fermeture) },
        effectif: etudiants.length,
        ...resumer({ questions: session.questions, anonyme, ouverte, reponses: lignes.map((l) => l.reponses) }),
    };
};
