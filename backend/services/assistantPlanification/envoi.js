/**
 * Envoi d'une demande au fournisseur d'IA (IAG-02, étape 1, questions 19 et 21), en deux temps :
 *  1. `preparerEnvoi` : pseudonymise la demande et construit le message exact ; la personne voit cet
 *     aperçu avant l'envoi. Un nom d'étudiant bloque : rien n'est préparé, l'événement à journaliser
 *     ne contient pas le texte.
 *  2. `envoyerAuFournisseur` : envoie **exactement** l'aperçu, **sans transaction ni verrou de base**
 *     (ce module n'importe ni la base ni les modèles), puis lit la réponse par le schéma fermé. Il
 *     rend l'événement `assistant_envoi_ia` à journaliser : des nombres et des repères, jamais le texte.
 * Étape 1 : seul le client simulé (`definirClientIa`) est appelé, dans les tests.
 */
import { genererJson } from "../ia/client.js";
import { consigneSysteme, messageUtilisateur } from "./consigne.js";
import { lireIntentions } from "./intentions.js";
import { pseudonymiser } from "./pseudonymiser.js";

/**
 * @param {{ demande: string, annuaire: object, aujourdhui: string, annee: { debut: string, fin: string },
 *   semaine?: { lundi: string, dimanche: string }, seances?: number[] }} p semaine affichée et séances choisies (étape 2)
 * @returns {object} `{ bloque: true, raisons, evenement }` ou `{ bloque: false, envoi, apercu, table, jetons, retires }`
 */
export const preparerEnvoi = ({ demande, annuaire, aujourdhui, annee, semaine, seances = [] }) => {
    const p = pseudonymiser(demande, annuaire, { seances });
    if (p.bloque) {
        // Ce qui se journalise d'un envoi bloqué : la raison et la longueur, jamais le texte
        const evenement = { evenement: "assistant_envoi_bloque", details: { raisons: p.raisons, longueur: demande.length } };
        return { bloque: true, raisons: p.raisons, evenement };
    }
    const envoi = { systeme: consigneSysteme(), utilisateur: messageUtilisateur({ demande: p.texte, aujourdhui, annee, semaine, jetons: p.jetons }) };
    return { bloque: false, envoi, apercu: envoi.utilisateur, table: p.table, jetons: new Set(p.jetons.map((j) => j.jeton)), retires: p.retires };
};

/**
 * Envoie l'aperçu préparé et lit les intentions.
 * @param {object} preparation le résultat non bloqué de `preparerEnvoi`
 * @param {object} [options] aucune transaction n'est acceptée : l'appel se fait toujours hors transaction
 * @returns {Promise<{ intentions: object[], rejetees: number, usage: { jetons: object, modele: string }, evenement: object }>}
 */
export const envoyerAuFournisseur = async (preparation, options = {}) => {
    if (options.transaction) throw new Error("L'appel au fournisseur d'IA ne se fait jamais dans une transaction (IAG-02, question 21)");
    if (!preparation || preparation.bloque) throw new Error("Demande bloquée : rien ne part");
    const { donnees, jetons, modele } = await genererJson({ ...preparation.envoi, temperature: 0, maxJetons: 1024 });
    const { intentions, rejetees } = lireIntentions(donnees, preparation.jetons);
    const details = {
        longueur: preparation.apercu.length,
        reperes: [...preparation.jetons],
        retires: preparation.retires,
        intentions: intentions.map((i) => i.type),
        rejetees,
        modele,
        jetons,
    };
    return { intentions, rejetees, usage: { jetons, modele }, evenement: { evenement: "assistant_envoi_ia", details } };
};
