/**
 * Les cinq regroupements du tableau du jour (EDT-09 P1, avenant 2 § 8.3), purs. Chacun dit ses lignes (une par
 * ressource, dans l'ordre, avec leurs sections) et le placement d'une séance (lignes qu'elle occupe, lignes qu'elle
 * « prend »). Les lignes viennent de toute la semaine, pour rester les mêmes d'un jour à l'autre.
 * Départements : le département de l'enseignant, en sections de lignes d'enseignants (question 2).
 */
import { comparerNoms, libelleDe, nomDeTri } from './contexteTableau.js';
import { lignesDesGroupes, placementGroupes } from './lignesGroupes.js';

export const REGROUPEMENTS = ['enseignants', 'salles', 'enseignements', 'departements', 'groupes'];
export const REGROUPEMENT_PAR_DEFAUT = 'salles';
export const CLE_SANS_SALLE = 'salle:aucune';

const sectionsDe = (lignes, fabrique) => [...new Map(lignes.map((l) => [l.section, fabrique(l)])).values()];

// Salles : toutes les salles disponibles, et une salle indisponible qui porte une séance ; par campus, puis par nom
const lignesSalles = (c) => {
  const portent = new Set((c.jeu.seances ?? []).map((s) => s.id_salle));
  const nomCampus = (id) => libelleDe(c.libelles, 'campus', id)?.nom ?? null;
  const salles = (c.jeu.salles ?? [])
    .filter((s) => s.disponible !== false || portent.has(s.id_salle))
    .filter((s) => c.campus == null || s.id_campus === c.campus)
    .map((s) => ({
      cle: `salle:${s.id_salle}`, type: 'salle', id: s.id_salle, retrait: 0, section: `campus:${s.id_campus ?? ''}`,
      nom: libelleDe(c.libelles, 'salles', s.id_salle)?.nom ?? null, capacite: s.capacite ?? null,
      nature: s.type_salle ?? null, id_campus: s.id_campus ?? null, disponible: s.disponible !== false,
    }))
    .sort((a, b) => comparerNoms(nomCampus(a.id_campus), nomCampus(b.id_campus)) || (a.id_campus ?? 0) - (b.id_campus ?? 0)
      || comparerNoms(a.nom, b.nom) || a.id - b.id);
  // Une séance sans salle (distanciel) a sa ligne, en dernier
  if (c.campus == null && portent.has(null)) salles.push({ cle: CLE_SANS_SALLE, type: 'salle', id: null, retrait: 0, section: 'campus:aucun' });
  const sections = sectionsDe(salles, (l) => ({
    cle: l.section, type: 'campus', id: l.id_campus ?? null, nom: nomCampus(l.id_campus), sansSalle: l.cle === CLE_SANS_SALLE,
  }));
  return { lignes: salles, sections };
};

// Enseignants : titulaires et co-enseignants des séances de la semaine dans la portée du compte
const enseignantsDeLaSemaine = (c) => {
  const ids = new Set();
  for (const s of (c.jeu.seances ?? []).filter(c.seanceDansLaPortee)) {
    for (const id of [s.id_user_enseignant, ...c.coEnseignantsDe(s)]) if (id != null) ids.add(id);
  }
  return [...ids].map((id) => {
    const libelle = libelleDe(c.libelles, 'enseignants', id);
    return {
      cle: `enseignant:${id}`, type: 'enseignant', id, retrait: 0, section: null,
      nom: libelle?.nom ?? null, prenom: libelle?.prenom ?? null, departement: libelle?.departement ?? null,
      statut: c.enseignants.get(id)?.statut ?? null,
    };
  });
};
const parNom = (a, b) => comparerNoms(nomDeTri(a), nomDeTri(b)) || a.id - b.id;
const lignesEnseignants = (c) => ({ lignes: enseignantsDeLaSemaine(c).sort(parNom), sections: [] });
const lignesDepartements = (c) => {
  const lignes = enseignantsDeLaSemaine(c)
    .map((l) => ({ ...l, section: `departement:${l.departement ?? ''}` }))
    .sort((a, b) => comparerNoms(a.departement, b.departement) || parNom(a, b));
  return { lignes, sections: sectionsDe(lignes, (l) => ({ cle: l.section, type: 'departement', nom: l.departement })) };
};
const placementEnseignants = (s, c) => ({
  lignes: [...new Set([s.id_user_enseignant, ...c.coEnseignantsDe(s)])].filter((id) => id != null).map((id) => `enseignant:${id}`),
  prisPar: [],
});

// Enseignements : une ligne par enseignement de la semaine (sinon par cours et groupe), par module, nature, groupe
const cleEnseignement = (s) => (s.id_enseignement != null ? `enseignement:${s.id_enseignement}` : `cours:${s.id_cours}|groupe:${s.id_groupe}`);
const lignesEnseignements = (c) => {
  const parCle = new Map();
  for (const s of (c.jeu.seances ?? []).filter(c.seanceDansLaPortee)) {
    const cle = cleEnseignement(s);
    if (parCle.has(cle)) continue;
    const cours = libelleDe(c.libelles, 'cours', s.id_cours);
    parCle.set(cle, {
      cle, type: 'enseignement', id: s.id_enseignement ?? null, retrait: 0, section: null,
      id_cours: s.id_cours ?? null, nom: cours?.nom ?? null, code: cours?.code ?? null,
      nature: c.enseignements.get(s.id_enseignement)?.composante?.type ?? null,
      id_groupe: s.id_groupe, groupe: libelleDe(c.libelles, 'groupes', s.id_groupe)?.nom ?? null,
    });
  }
  const lignes = [...parCle.values()].sort((a, b) => comparerNoms(a.nom, b.nom) || comparerNoms(a.nature, b.nature)
    || comparerNoms(a.groupe, b.groupe) || a.cle.localeCompare(b.cle));
  return { lignes, sections: [] };
};

const REGLES = {
  salles: { lignes: lignesSalles, placement: (s) => ({ lignes: [s.id_salle == null ? CLE_SANS_SALLE : `salle:${s.id_salle}`], prisPar: [] }) },
  enseignants: { lignes: lignesEnseignants, placement: placementEnseignants },
  departements: { lignes: lignesDepartements, placement: placementEnseignants },
  enseignements: { lignes: lignesEnseignements, placement: (s) => ({ lignes: [cleEnseignement(s)], prisPar: [] }) },
  groupes: { lignes: lignesDesGroupes, placement: placementGroupes },
};

/** Nom valide d'un regroupement, ou celui par défaut ; `Object.hasOwn` écarte `__proto__` et ses pareils (préférence lue). */
export const regroupementValide = (regroupement) => (Object.hasOwn(REGLES, regroupement) ? regroupement : REGROUPEMENT_PAR_DEFAUT);

/** Règles d'un regroupement ; un nom inconnu retombe sur le regroupement par défaut (préférence ancienne, par exemple). */
export const regleDe = (regroupement) => REGLES[regroupementValide(regroupement)];
