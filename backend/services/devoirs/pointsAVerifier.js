/**
 * Points à vérifier d'un devoir fichier (COU-17) : contrôle strict de ce qui est reçu. Calculs seuls, sans base.
 * Un rappel pour l'étudiant : le serveur ne sait pas les vérifier et ne refuse aucune copie à cause d'eux.
 */
import { POINTS_MAX, POINT_LONGUEUR_MAX } from "../../../shared/devoirs/pointsAVerifier.js";
import { ErreurMetier } from "../planning/enseignements.js";

// Contrôle (retour à la ligne compris) et moitiés de caractère : refusés
const INTERDITS = /[\p{Cc}\p{Cs}]/u;
// Sans largeur, marques de sens d'écriture : retirés, l'enseignant ne peut ni les voir ni les corriger
const INVISIBLES = /[\p{Default_Ignorable_Code_Point}\uFFF9-\uFFFB]/gu;

const refuser = (message) => {
    throw new ErreurMetier(message, 400);
};

/** Points reçus, vérifiés et nettoyés ; null quand il n'y en a aucun. Nombre et longueur sont jugés avant le nettoyage. */
export const lirePoints = (points) => {
    if (points === undefined || points === null) return null;
    if (!Array.isArray(points)) refuser("Points à vérifier invalides");
    if (points.length > POINTS_MAX) refuser(`${POINTS_MAX} points à vérifier au plus`);
    if (points.some((p) => typeof p !== "string")) refuser("Points à vérifier invalides");
    if (points.some((p) => p.length > POINT_LONGUEUR_MAX)) refuser(`Un point à vérifier tient en ${POINT_LONGUEUR_MAX} caractères au plus`);
    if (points.some((p) => INTERDITS.test(p))) refuser("Un point à vérifier tient sur une ligne, sans caractère spécial");
    const textes = points.map((p) => p.replace(INVISIBLES, "").replace(/\s+/g, " ").trim()).filter(Boolean);
    return textes.length ? textes : null;
};

/** Corps d'une modification : un objet avec le seul champ `points_a_verifier`, présent. Un champ oublié n'efface donc rien. */
export const lireCorpsPoints = (corps) => {
    if (!corps || typeof corps !== "object" || Array.isArray(corps)) refuser("Points à vérifier invalides");
    const champs = Object.keys(corps);
    if (champs.length !== 1 || champs[0] !== "points_a_verifier") refuser("Seul le champ points_a_verifier est accepté");
    return lirePoints(corps.points_a_verifier);
};

/** Entier positif reçu dans une adresse, ou null. Une liste ou un objet n'en est pas un. */
export const entierPositif = (valeur) => (typeof valeur === "string" && /^[1-9]\d{0,9}$/.test(valeur) ? Number(valeur) : null);

/** Classe demandée dans l'adresse : `{ idCours, idGroupe }`, `idGroupe` nul pour tout le module. */
export const lireClasse = (parametres) => {
    if (Object.keys(parametres).some((nom) => nom !== "id_cours" && nom !== "id_groupe")) refuser("Paramètre inconnu");
    const { id_cours: cours, id_groupe: groupe } = parametres;
    const classe = { idCours: entierPositif(cours), idGroupe: groupe === undefined ? null : entierPositif(groupe) };
    if (!classe.idCours || (groupe !== undefined && !classe.idGroupe)) refuser("Classe invalide");
    return classe;
};

/** Vrai si `apres` compte plus de points qu'`avant` : refusé après la publication. Corriger les mots d'un point est permis. */
export const ajouteUnPoint = (avant, apres) => (apres?.length ?? 0) > (avant?.length ?? 0);
