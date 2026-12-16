// Rôle : choix par défaut de l'année et du semestre, et bornes du et au (366 jours au plus). Aucune lecture réseau.

const JOUR_MS = 86_400_000;
/** Écart maximum : la fin vaut la date de début plus 365 jours (366 jours, bornes comprises). */
const ECART_MAX = 365;

const iso = (valeur) => String(valeur || '').slice(0, 10);

/** Ajoute des jours civils à une date AAAA-MM-JJ. */
export const ajouterJours = (date, jours) => {
  const [annee, mois, jour] = iso(date).split('-').map(Number);
  if (!annee || !mois || !jour) return '';
  const suivante = new Date(Date.UTC(annee, mois - 1, jour + jours));
  const m = String(suivante.getUTCMonth() + 1).padStart(2, '0');
  const j = String(suivante.getUTCDate()).padStart(2, '0');
  return `${suivante.getUTCFullYear()}-${m}-${j}`;
};

const ecartJours = (du, au) => {
  const [a1, m1, j1] = du.split('-').map(Number);
  const [a2, m2, j2] = au.split('-').map(Number);
  return Math.round((Date.UTC(a2, m2 - 1, j2) - Date.UTC(a1, m1 - 1, j1)) / JOUR_MS);
};

/** Années et semestres tels que le filtre les compare. Les heures sont retirées. */
export const normaliserAnnees = (brut) => {
  const liste = Array.isArray(brut) ? brut : [];
  return liste.map((annee) => ({
    id_annee: annee?.id_annee ?? null,
    libelle: annee?.libelle || '',
    date_debut: iso(annee?.date_debut),
    date_fin: iso(annee?.date_fin),
    active: Boolean(annee?.active),
    periodes: (annee?.periodes || []).map((periode) => ({
      id_periode: periode?.id_periode ?? null,
      libelle: periode?.libelle || '',
      date_debut: iso(periode?.date_debut),
      date_fin: iso(periode?.date_fin),
    })),
  }));
};

const periodeDuJour = (annee, jour) => (annee?.periodes || []).find((periode) => (
  periode.date_debut && periode.date_fin && periode.date_debut <= jour && jour <= periode.date_fin
));

/** Année active (sinon la première, la plus récente) et semestre qui contient le jour, ou toute l'année. */
export const choixParDefaut = (annees, jour) => {
  const liste = Array.isArray(annees) ? annees : [];
  const annee = liste.find((candidat) => candidat.active) || liste[0] || null;
  if (!annee) return { idAnnee: null, idPeriode: null };
  return { idAnnee: annee.id_annee, idPeriode: periodeDuJour(annee, jour)?.id_periode ?? null };
};

/** Même règle pour une année déjà choisie. */
export const choixPourAnnee = (annee, jour) => (
  annee ? { idAnnee: annee.id_annee, idPeriode: periodeDuJour(annee, jour)?.id_periode ?? null } : { idAnnee: null, idPeriode: null }
);

/**
 * Bornes du semestre, ou de l'année si le semestre est « toute l'année » ou inconnu.
 * Une plage plus longue que 366 jours est coupée à la date de début plus 365 jours.
 */
export const bornes = (annee, idPeriode) => {
  if (!annee?.date_debut) return null;
  const periode = idPeriode == null ? null : (annee.periodes || []).find((candidat) => candidat.id_periode === idPeriode);
  const source = periode?.date_debut && periode?.date_fin ? periode : annee;
  const du = iso(source.date_debut);
  let au = iso(source.date_fin);
  if (!du || !au) return null;
  let coupee = false;
  if (ecartJours(du, au) > ECART_MAX) {
    au = ajouterJours(du, ECART_MAX);
    coupee = true;
  }
  return { du, au, coupee };
};

/** Bornes envoyées aux absences. `tronquee` : l'écran dit que la période a été coupée. */
export const bornesAbsence = (annee, idPeriode) => {
  const intervalle = bornes(annee, idPeriode);
  if (!intervalle) return null;
  return { du: intervalle.du, au: intervalle.au, tronquee: intervalle.coupee };
};

/** Paramètres de la liste. Toute l'année : `annee` seul. */
export const parametresPublications = (choix) => {
  if (choix?.idAnnee == null) return {};
  if (choix.idPeriode == null) return { annee: choix.idAnnee };
  return { annee: choix.idAnnee, periode: choix.idPeriode };
};

/** Un numéro par lecture. Une réponse ne s'applique que si son numéro est encore le dernier. */
export const suivreChoix = () => {
  let courant = 0;
  return {
    nouveau: () => { courant += 1; return courant; },
    garde: (ticket) => ticket === courant,
  };
};
