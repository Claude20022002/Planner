/**
 * Modèle du tableau du jour du studio (EDT-09 P1, avenant 2 § 8.3 ; avenant 1 § 4.5.1, N-a), pur, sans React :
 * une ligne par ressource (selon le regroupement), une colonne par bande horaire des créneaux du jour, une case par
 * (ligne, bande) avec ses séances et ce qui la « prend », et le compte de séances de chaque ligne et de chaque colonne.
 * Les heures d'un jour sous un autre régime (Ramadan) viennent de `jeu.horaires` ; la bande garde ses heures d'origine.
 */
import { contexteDe } from './contexteTableau.js';
import { REGROUPEMENT_PAR_DEFAUT, regleDe, regroupementValide } from './regroupements.js';

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

/** Nom du jour d'une date ISO (jour de l'école, sans fuseau). */
export const jourDe = (date) => JOURS[new Date(`${date}T12:00:00Z`).getUTCDay()];

/** Clé de la bande horaire d'un créneau. */
export const bandeDe = (creneau) => `${creneau.heure_debut}-${creneau.heure_fin}`;

/** Clé d'une case, posée en `data-case` : ligne, date, bande. */
export const cleDeCase = (cleLigne, date, bande) => `${cleLigne}|${date}|${bande}`;

/**
 * Colonnes du jour : une par bande des créneaux de ce jour (tous régimes), dans l'ordre des heures. Les heures
 * montrées sont celles du jour (`jeu.horaires`) du premier créneau de la bande.
 */
export const colonnesDuJour = (jeu, date) => {
  const jour = jourDe(date);
  const parBande = new Map();
  for (const c of (jeu.creneaux ?? []).filter((x) => x.jour_semaine === jour)) {
    const cle = bandeDe(c);
    if (!parBande.has(cle)) parBande.set(cle, { cle, id_creneaux: [] });
    parBande.get(cle).id_creneaux.push(c.id_creneau);
  }
  return [...parBande.values()]
    .map((b) => {
      const [debut, fin] = b.cle.split('-');
      const duJour = jeu.horaires?.[`${b.id_creneaux[0]}|${date}`];
      return { ...b, heure_debut: duJour?.heure_debut ?? debut, heure_fin: duJour?.heure_fin ?? fin, origine: { heure_debut: debut, heure_fin: fin } };
    })
    .sort((a, b) => a.origine.heure_debut.localeCompare(b.origine.heure_debut) || a.origine.heure_fin.localeCompare(b.origine.heure_fin));
};

/** Jours de la semaine qui ont au moins un créneau, du lundi au dimanche (pour sauter les autres, question 13). */
export const joursOuverts = (jeu) => {
  const ouverts = new Set((jeu.creneaux ?? []).map((c) => c.jour_semaine));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${jeu.semaine.lundi}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  }).filter((date) => ouverts.has(jourDe(date)));
};

/**
 * @param {object} jeu le jeu complet de la semaine (lot appliqué)
 * @param {object} libelles les libellés
 * @param {object} options date (AAAA-MM-JJ), regroupement, campus, estDansLaPortee(groupe)
 * @returns {object} date, jour, regroupement, colonnes, lignes, sections, cases (Map), sansColonne, contexte (index du jeu)
 */
export const modeleTableau = (jeu, libelles, { date, regroupement = REGROUPEMENT_PAR_DEFAUT, campus = null, estDansLaPortee } = {}) => {
  const nom = regroupementValide(regroupement);
  const regle = regleDe(nom);
  const contexte = contexteDe(jeu, libelles, { campus, estDansLaPortee });
  const colonnes = colonnesDuJour(jeu, date);
  const { lignes, sections } = regle.lignes(contexte);
  const cases = new Map();
  for (const l of lignes) {
    for (const col of colonnes) {
      const cle = cleDeCase(l.cle, date, col.cle);
      cases.set(cle, { cle, cleLigne: l.cle, date, bande: col.cle, id_creneaux: col.id_creneaux, seances: [], prisPar: [] });
    }
  }
  const bandes = new Set(colonnes.map((c) => c.cle));
  const sansColonne = [];
  for (const s of (jeu.seances ?? []).filter((x) => x.date_seance === date)) {
    const creneau = contexte.creneaux.get(s.id_creneau);
    const bande = creneau ? bandeDe(creneau) : null;
    if (!bandes.has(bande)) {
      sansColonne.push(s);
      continue;
    }
    const seance = contexte.seanceDansLaPortee(s) ? s : { ...s, horsPortee: true };
    const { lignes: occupe, prisPar } = regle.placement(s, contexte);
    for (const cleLigne of occupe) cases.get(cleDeCase(cleLigne, date, bande))?.seances.push(seance);
    for (const cleLigne of prisPar) cases.get(cleDeCase(cleLigne, date, bande))?.prisPar.push(seance);
  }
  const parLigne = new Map(lignes.map((l) => [l.cle, new Set()]));
  const parColonne = new Map(colonnes.map((c) => [c.cle, new Set()]));
  for (const laCase of cases.values()) {
    for (const s of laCase.seances) {
      parLigne.get(laCase.cleLigne).add(s.id_affectation);
      parColonne.get(laCase.bande).add(s.id_affectation);
    }
  }
  const lignesComptees = lignes.map((l) => ({ ...l, compte: parLigne.get(l.cle).size }));
  return {
    date,
    jour: jourDe(date),
    regroupement: nom,
    colonnes: colonnes.map((c) => ({ ...c, compte: parColonne.get(c.cle).size })),
    lignes: lignesComptees,
    // Une séance de deux lignes de la même section (co-enseignants d'un département) n'y compte qu'une fois
    sections: sections.map((s) => {
      const siennes = lignes.filter((l) => l.section === s.cle);
      return { ...s, lignes: siennes.length, compte: new Set(siennes.flatMap((l) => [...parLigne.get(l.cle)])).size };
    }),
    cases,
    sansColonne,
    contexte,
  };
};
