/**
 * Réponses à un questionnaire non noté (QJE-14c). Fonctions pures, partagées par le serveur et le site.
 * `lireReponses` est la règle de l'envoi : elle vérifie chaque réponse, refait le chemin des sections
 * et des sauts, écarte ce qui est dehors et nomme les questions obligatoires oubliées. Le serveur la
 * rejoue sur la copie figée de la passation : le chemin calculé par le client n'est jamais cru.
 */
import { LIMITES, texteBrut } from "./types.js";
import { RegleQuestionnaire, calculerChemin, ecarterHorsChemin, obligatoiresManquants } from "./sections.js";

export const LONGUEUR_COURTE = 300;
const NOMBRE_MAX = 1e12;
// Écriture décimale ordinaire, virgule ou point : ni « 1e3 » ni « 0x10 »
const DECIMAL = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/;

const refuser = (message) => {
    throw new RegleQuestionnaire("REPONSE_INVALIDE", message);
};

const estObjet = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const possede = (liste, id) => typeof id === "string" && (liste ?? []).some((e) => e.id === id);

const choix = (question, valeur) => (possede(question.donnees.options, valeur) ? valeur : refuser("Ce choix n'existe pas"));

const texte = (valeur, max, options) => {
    if (typeof valeur !== "string") refuser("Un texte est attendu");
    if (!valeur.trim()) return null;
    return texteBrut(valeur, max, options) ?? refuser(`Réponse : ${max} caractères au plus`);
};

const LECTEURS = {
    choix_unique: choix,
    liste_deroulante: choix,
    choix_multiple: (question, valeur) => {
        if (!Array.isArray(valeur)) refuser("Une liste de choix est attendue");
        if (new Set(valeur).size !== valeur.length) refuser("Un choix est donné deux fois");
        valeur.forEach((id) => choix(question, id));
        // Dans l'ordre de la question : l'ordre des clics ne dit rien d'utile et ne se garde pas
        const propre = question.donnees.options.map((o) => o.id).filter((id) => valeur.includes(id));
        return propre.length ? propre : null;
    },
    echelle_lineaire: (question, valeur) => {
        const { minimum, maximum } = question.donnees;
        if (!Number.isInteger(valeur) || valeur < minimum || valeur > maximum) refuser(`Une note de ${minimum} à ${maximum} est attendue`);
        return valeur;
    },
    grille_choix: (question, valeur) => {
        if (!estObjet(valeur)) refuser("Une réponse par ligne est attendue");
        const propre = {};
        for (const [ligne, colonne] of Object.entries(valeur)) {
            if (!possede(question.donnees.lignes, ligne)) refuser("Cette ligne n'existe pas");
            if (colonne === null || colonne === "") continue;
            if (!possede(question.donnees.colonnes, colonne)) refuser("Cette colonne n'existe pas");
            propre[ligne] = colonne;
        }
        return Object.keys(propre).length ? propre : null;
    },
    numerique: (question, valeur) => {
        if (typeof valeur === "string" && !valeur.trim()) return null;
        if (typeof valeur === "string" && !DECIMAL.test(valeur.trim())) refuser("Un nombre est attendu");
        const nombre = typeof valeur === "string" ? Number(valeur.trim().replace(",", ".")) : valeur;
        if (typeof nombre !== "number" || !Number.isFinite(nombre) || Math.abs(nombre) > NOMBRE_MAX) refuser("Un nombre est attendu");
        return nombre;
    },
    reponse_courte: (question, valeur) => texte(valeur, LONGUEUR_COURTE),
    reponse_libre: (question, valeur) => texte(valeur, question.donnees.longueur_max ?? LIMITES.reponseLibre, { lignes: true }),
};

/** Réponse propre, ou null si la question est laissée vide. Lève REPONSE_INVALIDE sinon. */
export const verifierReponse = (question, valeur) => {
    if (valeur === undefined || valeur === null || valeur === "") return null;
    // Object.hasOwn : un type venu d'une copie ancienne ou altérée ne doit pas trouver « constructor »
    if (!Object.hasOwn(LECTEURS, question.type)) refuser("Cette question n'accepte pas de réponse");
    return LECTEURS[question.type](question, valeur);
};

/**
 * Lit un envoi complet. Une réponse à une question inconnue est refusée ; hors du chemin, elle est écartée.
 * @returns {{ reponses: object, manquants: number[] }} réponses du chemin, et obligatoires sans réponse
 */
export const lireReponses = ({ sections = [], questions = [], reponses: brutes }) => {
    if (!estObjet(brutes)) refuser("Réponses illisibles");
    const connues = new Set(questions.map((q) => String(q.id_question)));
    if (Object.keys(brutes).some((cle) => !connues.has(cle))) refuser("Une réponse vise une question absente du questionnaire");
    const propres = {};
    for (const question of questions) {
        const cle = String(question.id_question);
        if (!Object.hasOwn(brutes, cle)) continue;
        const valeur = verifierReponse(question, brutes[cle]);
        if (valeur !== null) propres[cle] = valeur;
    }
    const { chemin, dehors } = calculerChemin({ sections: sections ?? [], questions: avecOrdre(questions), reponses: propres });
    const reponses = ecarterHorsChemin(propres, dehors);
    return { reponses, manquants: obligatoiresManquants({ questions, chemin, reponses }) };
};

/** La copie figée ne porte pas `ordre` : c'est le rang dans la liste qui fait foi. */
export const avecOrdre = (questions) => questions.map((question, ordre) => ({ ...question, ordre }));

/** Question telle que l'étudiant la reçoit : ses choix et ses sauts, sans points ni explication. */
export const vueQuestionnaire = (question, ordre) => ({
    id_question: question.id_question,
    ordre,
    type: question.type,
    enonce: question.enonce,
    id_media: question.id_media ?? null,
    extrait: question.extrait ?? null,
    donnees: question.donnees,
    id_section: question.id_section ?? null,
    obligatoire: question.obligatoire === true,
    sauts: question.sauts ?? {},
});
