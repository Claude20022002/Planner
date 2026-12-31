/**
 * Dates d'un questionnaire non noté (QJE-14c ; QJE-14, réponses 12 et 23). Jours civils AAAA-MM-JJ,
 * sans fuseau : le serveur les convertit en instants dans le fuseau de l'école.
 */
export const MOIS_OUVERTURE_MAX = 6;
export const JOURS_PROPOSES = 14;
export const MOIS_CONSERVATION = 12;

const enDate = (jour) => new Date(`${jour}T00:00:00Z`);
const enJour = (date) => date.toISOString().slice(0, 10);

export const estJour = (valeur) => {
    if (typeof valeur !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return false;
    const date = enDate(valeur);
    return !Number.isNaN(date.getTime()) && enJour(date) === valeur;
};

export const ajouterJours = (jour, n) => {
    const date = enDate(jour);
    date.setUTCDate(date.getUTCDate() + n);
    return enJour(date);
};

/** Même quantième n mois plus tard, ou le dernier jour du mois s'il n'existe pas (31 août + 6 : 28 ou 29 février). */
export const ajouterMois = (jour, n) => {
    const [annee, mois, quantieme] = jour.split("-").map(Number);
    const dernier = new Date(Date.UTC(annee, mois + n, 0)).getUTCDate();
    return enJour(new Date(Date.UTC(annee, mois - 1 + n, Math.min(quantieme, dernier))));
};

export const dateProposee = (jour) => ajouterJours(jour, JOURS_PROPOSES);
export const dateMaximale = (jourOuverture) => ajouterMois(jourOuverture, MOIS_OUVERTURE_MAX);

/**
 * L'auteur peut-il donner une nouvelle date de fin ? Ouvert : oui. Fermé : seulement en nominatif, et
 * tant que la limite des six mois (`close_le_max`, rendue par le serveur) n'est pas passée.
 */
export const finModifiable = ({ ouverte, anonyme, close_le_max: limite }, jour) => ouverte || (!anonyme && limite >= jour);

/** Date montrée d'abord : celle en cours si elle vaut encore, sinon deux semaines, sans dépasser la limite. */
export const finProposee = ({ close_le: fin, close_le_max: limite }, jour) => {
    const date = fin >= jour ? fin : dateProposee(jour);
    return date > limite ? limite : date;
};

/** Raison du refus d'une date de fin, ou null si elle convient. Le dernier jour est inclus. */
export const refusDateDeFin = (closeLe, { jour, jourOuverture = jour }) => {
    if (!estJour(closeLe)) return "Choisissez une date de fin";
    if (closeLe < jour) return "La date de fin est déjà passée";
    if (closeLe > dateMaximale(jourOuverture)) return `Un questionnaire reste ouvert ${MOIS_OUVERTURE_MAX} mois au plus`;
    return null;
};

/** Jour où tout est effacé : le lendemain des 12 mois qui suivent le dernier jour d'ouverture. */
export const dateEffacement = (dernierJour) => ajouterJours(ajouterMois(dernierJour, MOIS_CONSERVATION), 1);
