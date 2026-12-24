/**
 * Modèle de la grille de la semaine du studio (EDT-09 E2 ; question 20 : grille propre en CSS, chef, 23 déc.).
 * Pur, sans React ni navigateur : colonnes = jours qui ont des créneaux, lignes = bandes horaires des créneaux de
 * la vue, case = (date, créneau de ce jour). Les heures d'une date sous un autre régime (Ramadan) viennent de
 * `jeu.horaires` ; la case garde son créneau et sa ligne.
 */
export const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

/** Date ISO du i-ème jour de la semaine (0 = lundi), sans fuseau : les dates du jeu sont des jours de l'école. */
export const dateDuJour = (lundi, i) => {
  const d = new Date(`${lundi}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + i);
  return d.toISOString().slice(0, 10);
};

/** Lundi de la semaine qui contient cette date (ISO). */
export const lundiDe = (date) => {
  const d = new Date(`${date}T00:00:00Z`);
  return dateDuJour(date, -((d.getUTCDay() + 6) % 7));
};

const ancetres = (jeu, idGroupe) => {
  const parId = new Map(jeu.groupes.map((g) => [g.id_groupe, g]));
  const ids = [];
  for (let g = parId.get(idGroupe); g && !ids.includes(g.id_groupe); g = parId.get(g.id_groupe_parent)) ids.push(g.id_groupe);
  return ids;
};

/**
 * Séances de l'entité de la vue. Un groupe voit aussi celles de ses groupes parents (le cours de la promotion d'un
 * groupe de TD) ; un enseignant, celles qu'il donne et celles des enseignements où il est co-enseignant.
 */
export const seancesDeLaVue = (jeu, { type, id }) => {
  if (type === 'groupe') {
    const lignee = ancetres(jeu, id);
    return jeu.seances.filter((s) => lignee.includes(s.id_groupe));
  }
  if (type === 'enseignant') {
    const co = new Set(jeu.enseignements.filter((e) => (e.co_enseignants ?? []).includes(id)).map((e) => e.id_enseignement));
    return jeu.seances.filter((s) => s.id_user_enseignant === id || co.has(s.id_enseignement));
  }
  return jeu.seances.filter((s) => s.id_salle === id);
};

/** Créneaux montrés : ceux du régime du groupe de la vue ; pour un enseignant ou une salle, tous. */
const creneauxDeLaVue = (jeu, vue) => {
  const regime = vue.type === 'groupe' ? jeu.groupes.find((g) => g.id_groupe === vue.id)?.regime : null;
  const duRegime = regime ? jeu.creneaux.filter((c) => c.regime === regime) : [];
  return duRegime.length ? duRegime : jeu.creneaux;
};

/**
 * @param {object} jeu le jeu complet de la semaine (route `GET /api/studio-planification/semaine`)
 * @param {object} vue { type, id }
 * @returns {{ colonnes: object[], lignes: object[], cases: Map<string, object> }} une case par clé `date|ligne`
 */
export const modeleGrille = (jeu, vue) => {
  const creneaux = creneauxDeLaVue(jeu, vue);
  const bandes = [...new Map(creneaux.map((c) => [`${c.heure_debut}-${c.heure_fin}`, c])).values()]
    .map(({ heure_debut, heure_fin }) => ({ cle: `${heure_debut}-${heure_fin}`, heure_debut, heure_fin }))
    .sort((a, b) => a.heure_debut.localeCompare(b.heure_debut) || a.heure_fin.localeCompare(b.heure_fin));
  const colonnes = JOURS.map((jour, i) => ({ jour, date: dateDuJour(jeu.semaine.lundi, i) }))
    .filter(({ jour }) => creneaux.some((c) => c.jour_semaine === jour));
  const seances = seancesDeLaVue(jeu, vue);
  const cases = new Map();
  for (const { jour, date } of colonnes) {
    for (const c of creneaux.filter((x) => x.jour_semaine === jour)) {
      const ligne = `${c.heure_debut}-${c.heure_fin}`;
      const ici = seances.filter((s) => s.date_seance === date && s.id_creneau === c.id_creneau);
      const deja = cases.get(`${date}|${ligne}`);
      // Deux régimes peuvent partager une bande (vue enseignant ou salle) : une seule case, toutes ses séances
      if (deja) { deja.seances.push(...ici); continue; }
      const heures = jeu.horaires?.[`${c.id_creneau}|${date}`] ?? { heure_debut: c.heure_debut, heure_fin: c.heure_fin };
      cases.set(`${date}|${ligne}`, { date, jour, ligne, id_creneau: c.id_creneau, ...heures, seances: ici });
    }
  }
  return { colonnes, lignes: bandes, cases };
};

/**
 * La semaine en liste (sous 700 px, plan de travail § 13) : jour après jour, les cases du jour dans l'ordre des bandes.
 * Une bande sans créneau ce jour-là n'a pas de ligne ; un jour garde son titre même s'il n'a aucune séance.
 */
export const joursDeLaListe = ({ colonnes, lignes, cases }) => colonnes.map((c) => ({
  ...c, cases: lignes.map((l) => cases.get(`${c.date}|${l.cle}`)).filter(Boolean),
}));
