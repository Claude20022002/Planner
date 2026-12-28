/**
 * Rôle : comparer une déclaration de disponibilité nouvelle à celles que l'enseignant a déjà sur le
 * même créneau (MOB-23, plan « déclarer en une fois », § 4.3). Lue par le téléphone et le serveur.
 *
 * Une déclaration : { disponible, preference, date_debut, date_fin }, dates AAAA-MM-JJ, bords
 * compris. La planification donne raison à une indisponibilité aux dates qu'elle couvre
 * (backend/services/planning/enseignants.js) : une absence de quelques jours est donc une
 * exception, pas une contradiction. La raison d'une indisponibilité ne compte pas.
 */

/** Créneaux d'un seul envoi, au plus. */
export const CRENEAUX_MAX = 100;

export const A_CREER = 'a_creer';
export const DEJA = 'deja';
export const CONTRAIRE = 'contraire';

const jour = (date) => String(date).slice(0, 10);
const seCroisent = (a, b) => jour(a.date_debut) <= jour(b.date_fin) && jour(b.date_debut) <= jour(a.date_fin);
const couvre = (grande, petite) => jour(grande.date_debut) <= jour(petite.date_debut) && jour(grande.date_fin) >= jour(petite.date_fin);

/** Le vœu ne vaut que pour « disponible ». */
const voeu = (d) => (d.disponible ? d.preference || 'neutre' : 'neutre');

const comparerUne = (nouvelle, existante) => {
  if (!seCroisent(nouvelle, existante)) return A_CREER;
  if (Boolean(nouvelle.disponible) === Boolean(existante.disponible)) {
    if (voeu(nouvelle) !== voeu(existante)) return CONTRAIRE;
    return couvre(existante, nouvelle) ? DEJA : A_CREER;
  }
  // Disponible, mais indisponible toute la période : la nouvelle n'aurait aucun effet.
  if (nouvelle.disponible) return couvre(existante, nouvelle) ? CONTRAIRE : A_CREER;
  // Indisponible sur toute une disponibilité déclarée : elle l'annulerait en silence.
  return couvre(nouvelle, existante) ? CONTRAIRE : A_CREER;
};

/**
 * Compare la nouvelle déclaration à toutes les existantes du même enseignant et du même créneau.
 * « Contraire » l'emporte, puis « déjà déclaré ».
 * @returns {{ resultat: string, existante: object|null }} la déclaration en cause, à montrer
 */
export const comparerDeclaration = (nouvelle, existantes) => {
  const liste = Array.isArray(existantes) ? existantes : [];
  for (const resultat of [CONTRAIRE, DEJA]) {
    const existante = liste.find((e) => comparerUne(nouvelle, e) === resultat);
    if (existante) return { resultat, existante };
  }
  return { resultat: A_CREER, existante: null };
};
