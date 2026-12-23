/**
 * Dates et noms du studio (EDT-09 E2), purs. Les dates du jeu sont des jours de l'école : on les formate en UTC
 * pour qu'aucun fuseau du poste ne décale le jour. Les noms viennent du bloc `libelles` de la route.
 */
// Construire un Intl.DateTimeFormat coûte cher (le premier poste du profil du choix d'une séance, 23 déc.) :
// un seul par langue et par jeu d'options, gardé pour la session
const formateurs = new Map();
const formateur = (langue, options) => {
  const cle = `${langue}|${JSON.stringify(options)}`;
  if (!formateurs.has(cle)) formateurs.set(cle, new Intl.DateTimeFormat(langue, { ...options, timeZone: 'UTC' }));
  return formateurs.get(cle);
};

export const formaterDate = (date, langue, options = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  formateur(langue, options).format(new Date(`${date}T00:00:00Z`));

export const nomDuJour = (date, langue) => formaterDate(date, langue, { weekday: 'long' });

export const dateCourte = (date, langue) => formaterDate(date, langue, { day: 'numeric', month: 'short' });

/** Date du jour du poste, au format ISO (le serveur garde la date de l'école pour le verdict). */
export const aujourdhuiIso = (maintenant = new Date()) => {
  const d = new Date(maintenant.getTime() - maintenant.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 10);
};

/** Nom d'une entité de la vue d'après les libellés ; `null` si la semaine ne la nomme pas. */
export const nomDe = (libelles, type, id) => {
  if (type === 'groupe') return libelles?.groupes?.[id]?.nom ?? null;
  if (type === 'salle') return libelles?.salles?.[id]?.nom ?? null;
  const e = libelles?.enseignants?.[id];
  return e ? `${e.prenom} ${e.nom}` : null;
};

/** Choix d'entités pour le sélecteur : groupes de la liste de l'école, puis ceux que la semaine nomme. */
export const choixDe = (type, { libelles, groupes = [] }) => {
  const depuisLibelles = Object.keys(
    (type === 'groupe' ? libelles?.groupes : type === 'salle' ? libelles?.salles : libelles?.enseignants) ?? {},
  ).map((id) => ({ id: Number(id), nom: nomDe(libelles, type, id) }));
  const liste = type === 'groupe' ? [...groupes.map((g) => ({ id: g.id_groupe, nom: g.nom_groupe })), ...depuisLibelles] : depuisLibelles;
  return [...new Map(liste.map((c) => [c.id, c])).values()].sort((a, b) => a.nom.localeCompare(b.nom));
};

/** Une vraie date ISO (le 30 février n'en est pas une). */
export const dateValide = (texte) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texte ?? '')) return false;
  const d = new Date(`${texte}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(texte);
};
