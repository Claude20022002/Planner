/**
 * Présence en entreprise et jalons de stage (STA-02, lot 2 ;
 * docs/conception/stages/sta-02-presence-jalons.md, § 5). Partagé par le serveur, le site et la page
 * publique du tuteur : une demi-journée refusée l'est partout, avec le même motif.
 *
 * Une présence en entreprise n'est pas une présence de classe : pas de séance, pas d'heures, deux
 * demi-journées par jour et trois états. Le taux du stage se calcule ici et n'est jamais additionné au
 * taux de classe, qui compte des séances.
 */

import { dateValide } from "./conventionsStage.js";

export const PRESENCE_STAGE = {
  motifMin: 3,
  motifMax: 200,
  commentaireMax: 500,
  // Un stage déclaré dure 366 jours au plus (comme la convention) : au-delà, c'est une faute de date
  joursMax: 366,
};

export const DEMI_JOURNEES = ["matin", "apres_midi"];
export const STATUTS_PRESENCE_STAGE = ["present", "absent", "justifie"];
export const SOURCES_PRESENCE_STAGE = ["tuteur", "referent", "admin"];
export const JALONS_STAGE = ["demarrage", "mi_parcours", "bilan"];

const texte = (valeur) => (typeof valeur === "string" ? valeur.trim() : "");

/** Une date AAAA-MM-JJ, ou null si la valeur est vide : la date prévue d'un jalon reste facultative. */
export const dateOuNulle = (valeur) => {
  const lue = texte(valeur) || null;
  return lue !== null && dateValide(lue) ? lue : undefined;
};

/**
 * Contrôle une demi-journée déclarée. Rend { motif } si elle est refusée — 'date',
 * 'demi_journee', 'statut' ou 'motif_presence' —, sinon { presence } nettoyée.
 * Un `justifie` sans motif n'existe pas : c'est le seul état qui exige une explication.
 */
export const verifierPresence = ({ date, demi_journee: demiJournee, statut, motif } = {}) => {
  const jour = texte(date);
  if (!dateValide(jour)) return { motif: "date" };
  if (!DEMI_JOURNEES.includes(demiJournee)) return { motif: "demi_journee" };
  if (!STATUTS_PRESENCE_STAGE.includes(statut)) return { motif: "statut" };

  const motifLu = texte(motif);
  if (statut === "justifie") {
    if (motifLu.length < PRESENCE_STAGE.motifMin || motifLu.length > PRESENCE_STAGE.motifMax) return { motif: "motif_presence" };
  }
  if (motifLu.length > PRESENCE_STAGE.motifMax) return { motif: "motif_presence" };

  return {
    presence: {
      date: jour,
      demi_journee: demiJournee,
      statut,
      // Un motif ne sert qu'à justifier : le garder sur un `present` laisserait croire à une excuse
      motif: statut === "justifie" ? motifLu : null,
    },
  };
};

/**
 * Contrôle les informations d'un jalon. Rend { motif } — 'date_jalon' ou 'commentaire' —, sinon
 * { jalon } nettoyé. Un jalon sans date prévue existe : l'école le valide quand il a lieu.
 */
export const verifierJalon = ({ prevu_le: prevu, commentaire } = {}) => {
  const datePrevue = prevu === undefined || prevu === null || prevu === "" ? null : dateOuNulle(prevu);
  if (datePrevue === undefined) return { motif: "date_jalon" };
  const commentaireLu = texte(commentaire);
  if (commentaireLu.length > PRESENCE_STAGE.commentaireMax) return { motif: "commentaire" };
  return { jalon: { prevu_le: datePrevue, commentaire: commentaireLu || null } };
};

/**
 * Le taux du stage : demi-journées déclarées au dénominateur, présences et justifications au
 * numérateur — `justifie` compte comme présent, exactement comme `retard` dans l'assiduité de classe.
 * Sans aucune déclaration, le taux vaut null : zéro pour cent serait un mensonge.
 */
export const tauxPresenceStage = ({ presences = [] } = {}) => {
  const declarees = presences.length;
  const absences = presences.filter((presence) => presence.statut === "absent").length;
  const presentes = declarees - absences;
  return {
    declarees,
    presentes,
    absences,
    taux: declarees ? Math.round((presentes / declarees) * 1000) / 10 : null,
  };
};

/** Le lundi et le dimanche de la semaine qui contient `reference`, en AAAA-MM-JJ. */
export const semaineDe = (reference = new Date()) => {
  const jour = new Date(Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), reference.getUTCDate()));
  // getUTCDay : 0 pour dimanche ; une semaine commence le lundi
  const recul = (jour.getUTCDay() + 6) % 7;
  const lundi = new Date(jour.getTime() - recul * 864e5);
  const dimanche = new Date(lundi.getTime() + 6 * 864e5);
  return { debut: lundi.toISOString().slice(0, 10), fin: dimanche.toISOString().slice(0, 10) };
};
