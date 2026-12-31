/**
 * Entrées des routes d'un questionnaire non noté (QJE-14c, § 4.2 ; règle du chef du 28 décembre
 * 2026 : contrôle strict, sans confiance). Fonctions pures : liste fermée de champs, puis le type de
 * chacun, avant toute écriture. Ce qui demande la base (classe de l'auteur, questions de la passation,
 * dates permises) se vérifie ensuite, dans passationQuestionnaire.js et reponsesQuestionnaire.js.
 */
import { estJour } from "../../../shared/quiz/studio/datesQuestionnaire.js";
import { lireIdentifiant } from "../../utils/identifiantAdresse.js";
import { ErreurMetier } from "../planning/enseignements.js";

const refuser = (message, code = "ENTREE_INVALIDE") => {
    throw new ErreurMetier(message, 400, code);
};

const absent = (valeur) => valeur === undefined || valeur === null;

/** Un objet, sans champ hors de la liste. Un corps absent vaut un objet vide. */
const lireObjet = (brut, connus) => {
    const objet = brut ?? {};
    if (typeof objet !== "object" || Array.isArray(objet)) refuser("Demande illisible");
    if (Object.keys(objet).some((cle) => !connus.includes(cle))) refuser("La demande contient un champ inconnu");
    return objet;
};

const lireBooleen = (valeur, libelle) => {
    if (valeur === undefined) return undefined;
    return typeof valeur === "boolean" ? valeur : refuser(`${libelle} : vrai ou faux`);
};

/** Identifiant d'un corps JSON : un nombre entier, jamais un texte ni une liste. */
const lireNumero = (valeur, libelle) => {
    if (absent(valeur)) return null;
    return typeof valeur === "number" && lireIdentifiant(valeur) !== null ? valeur : refuser(`${libelle} : identifiant invalide`);
};

/** Filtre d'une adresse (?id_cours=12) : absent, ou un seul nombre entier. */
export const lireFiltre = (valeur, libelle) => {
    if (valeur === undefined) return null;
    return (typeof valeur === "string" && lireIdentifiant(valeur)) || refuser(`${libelle} : identifiant invalide`);
};

/** Ouvrir un questionnaire. La date et la classe obligatoires se vérifient avec leurs règles. */
export const lireOuverture = (brut) => {
    const corps = lireObjet(brut, ["titre", "id_groupe", "id_cours", "close_le", "modification", "prevenir", "essai"]);
    if (!absent(corps.titre) && typeof corps.titre !== "string") refuser("Titre : un texte est attendu");
    lireBooleen(corps.essai, "Essai");
    return {
        titre: corps.titre,
        id_groupe: lireNumero(corps.id_groupe, "Classe"),
        id_cours: lireNumero(corps.id_cours, "Module"),
        close_le: corps.close_le,
        modification: lireBooleen(corps.modification, "Modification"),
        prevenir: lireBooleen(corps.prevenir, "Notification"),
    };
};

/** Fermer, rouvrir ou repousser la fin. Une fermeture prend effet aussitôt : elle n'a pas de date. */
export const lireChangement = (brut) => {
    const { statut, close_le } = lireObjet(brut, ["statut", "close_le"]);
    if (statut !== undefined && !["ouverte", "fermee"].includes(statut)) refuser("Statut : ouverte ou fermee");
    if (close_le !== undefined && !estJour(close_le)) refuser("Choisissez une date de fin", "DATE_DE_FIN");
    if (statut === "fermee" && close_le !== undefined) refuser("Une fermeture n'a pas de date de fin", "DATE_DE_FIN");
    return { statut, close_le };
};

/** Envoi d'un étudiant : `reponses` et rien d'autre. Son contenu se lit sur la copie figée. */
export const lireEnvoi = (brut) => lireObjet(brut, ["reponses"]).reponses;

/** « À remplir » : le module est le seul filtre. */
export const lireFiltreARemplir = (brut) => ({ id_cours: lireFiltre(lireObjet(brut, ["id_cours"]).id_cours, "Module") });
